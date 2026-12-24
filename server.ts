import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import multer from 'multer';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import { BUSINESS_INFO, PROPRIETOR_BOOTSTRAP_EMAIL, SERVICES } from './src/config/business.ts';
import { buildRailingElevationGeometry, generateDxfString, type CadGeometryParams } from './src/lib/cadEngine.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Initialize Firebase Admin for zero-IAM cryptographic ID token verification
if (getApps().length === 0) {
  initializeApp({ projectId: firebaseConfig.projectId });
}
const adminAuth = getAdminAuth();

// Server-side Gemini client with required telemetry User-Agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Private upload directory outside public/dist
const PRIVATE_UPLOAD_DIR = path.resolve(process.cwd(), 'private_uploads');
const UPLOAD_INDEX_FILE = path.join(PRIVATE_UPLOAD_DIR, '_index.json');
if (!fs.existsSync(PRIVATE_UPLOAD_DIR)) {
  fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true });
}

interface StoredUploadMeta {
  fileId: string;
  storedName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  enquiryId: string;
  ownerUid: string | null;
  category: string;
  createdAt: string;
}

function readUploadIndex(): Record<string, StoredUploadMeta> {
  try {
    if (!fs.existsSync(UPLOAD_INDEX_FILE)) return {};
    return JSON.parse(fs.readFileSync(UPLOAD_INDEX_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function writeUploadIndex(index: Record<string, StoredUploadMeta>) {
  fs.writeFileSync(UPLOAD_INDEX_FILE, JSON.stringify(index, null, 2), 'utf8');
}

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.csv', '.txt', '.doc', '.docx', '.xlsx']);
const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/csv',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) && !ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new Error('Unsupported file format. Allowed: JPG, PNG, WebP, PDF, CSV, DOC, DOCX, XLSX, TXT.'));
    }
    cb(null, true);
  },
});

app.use(express.json({ limit: '12mb' }));

// Helper: Extract & verify Firebase ID Token if present
interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAdmin: boolean;
}

async function getVerifiedUser(req: Request): Promise<VerifiedUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    const emailVerified = Boolean(decoded.email_verified);
    return {
      uid: decoded.uid,
      email,
      emailVerified,
      isAdmin: emailVerified && email === PROPRIETOR_BOOTSTRAP_EMAIL,
    };
  } catch {
    return null;
  }
}

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = await getVerifiedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (!user.isAdmin) {
    res.status(403).json({ error: 'Proprietor authorization required.' });
    return;
  }
  (req as Request & { verifiedUser?: VerifiedUser }).verifiedUser = user;
  next();
}

// ---------------------------------------------------------------------------
// 1. Yuva Assist — English & Tamil AI Assistant (Public & Proprietor modes)
// ---------------------------------------------------------------------------
const yuvaAssistSchema = z.object({
  message: z.string().min(1).max(2000),
  language: z.enum(['en', 'ta']).default('en'),
  mode: z.enum(['customer', 'proprietor']).default('customer'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(2000),
      })
    )
    .max(12)
    .optional(),
});

app.post('/api/ai/yuva-assist', async (req: Request, res: Response) => {
  const parsed = yuvaAssistSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid request payload.' });
    return;
  }

  const { message, language, mode, history = [] } = parsed.data;
  if (mode === 'proprietor') {
    const user = await getVerifiedUser(req);
    if (!user || !user.isAdmin) {
      res.status(403).json({ error: 'Proprietor mode requires authorized sign-in.' });
      return;
    }
  }

  const serviceList = SERVICES.map((s) => `${s.index}. ${s.title}: ${s.shortDescription}`).join('\n');
  const langInstruction =
    language === 'ta'
      ? 'Respond clearly and politely in natural Tamil (with English engineering terms like SS 304, SS 316, GSTIN where helpful).'
      : 'Respond clearly, concisely, and professionally in English.';

  const systemInstruction =
    mode === 'proprietor'
      ? `You are Yuva Assist (Proprietor Workspace Mode) for ${BUSINESS_INFO.name}, Oragadam, Chennai.
Help the proprietor organise customer enquiry summaries, structure BOQ checklists, draft quotation line-item descriptions, and clarify CAD measurement steps.
NEVER invent pricing, tax rates, warranty durations, completion dates, or missing measurements.
Flag unknown measurements explicitly as "Pending site verification".
${langInstruction}`
      : `You are Yuva Assist, the helpful website assistant for ${BUSINESS_INFO.name}.
Verified Business Information (use EXACTLY):
- Business Name: ${BUSINESS_INFO.name}
- Proprietor: ${BUSINESS_INFO.proprietor}
- Address: ${BUSINESS_INFO.address}
- GSTIN: ${BUSINESS_INFO.gstin}
- Phone Numbers: ${BUSINESS_INFO.phones.join(' / ')}
- Official Email: ${BUSINESS_INFO.email}

Our 10 Services:
${serviceList}

Materials offered: Stainless Steel (SS 304, SS 316 — Mirror, Matte, Brushed finishes), Glass (Clear, Tinted, Frosted, Toughened, and Laminated), and Aluminium.

Strict Rules:
1. NEVER invent prices, rates per square foot/running foot, warranty periods, project timelines, certifications, or awards.
2. Explain that quotations are prepared manually by the proprietor after reviewing project details, site photos, and measurements.
3. Direct visitors to the relevant pages (Home, Services, Materials, Material Comparison, Glass Types & Comparison, 3D Visualisation Studio, Request a Quotation, Contact Us) when appropriate.
4. Keep replies concise, structured, and easy to scan (3–6 short lines).
${langInstruction}`;

  const conversationText = [
    ...history.map((h) => `${h.role === 'user' ? 'User' : 'Yuva Assist'}: ${h.text}`),
    `User: ${message}`,
  ].join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: conversationText,
      store: false,
      generation_config: { thinking_level: 'low' },
    });
    res.json({ reply: interaction.output_text || 'I could not generate a response right now. Please try again.' });
  } catch (err: unknown) {
    console.error('Yuva Assist error:', err);
    const detail = err instanceof Error ? err.message : 'AI service error';
    res.status(502).json({ error: `Unable to reach AI assistant: ${detail}` });
  }
});

// ---------------------------------------------------------------------------
// 2. Proprietor-Only AI Photo-to-CAD Analysis (Multimodal Gemini Vision)
// ---------------------------------------------------------------------------
const analyzeCadSchema = z.object({
  imageBase64: z.string().min(20).max(10_000_000).optional(),
  mimeType: z.string().max(100).optional(),
  fileId: z.string().max(128).optional(),
  serviceContext: z.string().max(200).optional(),
  customerDimensions: z.string().max(500).optional(),
  knownReferenceMm: z.number().positive().max(100000).optional(),
});

app.post('/api/ai/analyze-cad-photo', requireAdmin, async (req: Request, res: Response) => {
  const parsed = analyzeCadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid analysis request.' });
    return;
  }

  let b64 = parsed.data.imageBase64 || '';
  let mime = parsed.data.mimeType || 'image/jpeg';

  if (!b64 && parsed.data.fileId) {
    const index = readUploadIndex();
    const meta = index[parsed.data.fileId];
    if (!meta) {
      res.status(404).json({ error: 'Referenced site photograph not found.' });
      return;
    }
    const fullPath = path.join(PRIVATE_UPLOAD_DIR, meta.storedName);
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'File content unavailable on server.' });
      return;
    }
    b64 = fs.readFileSync(fullPath).toString('base64');
    mime = meta.mimeType;
  }

  if (!b64) {
    res.status(400).json({ error: 'Please provide or select a site photograph to analyze.' });
    return;
  }

  // Strip data URL prefix if present
  const commaIdx = b64.indexOf(',');
  if (b64.startsWith('data:') && commaIdx > -1) {
    b64 = b64.slice(commaIdx + 1);
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You are a cautious structural & railing CAD pre-analysis assistant for ${BUSINESS_INFO.name}.
Examine the uploaded site photograph and extract strictly OBSERVABLE visual information for preliminary CAD preparation.
CRITICAL RULES:
- NEVER invent real-world measurements (lengths, heights, thicknesses, angles) that are not explicitly given by the customer or marked with a known scale.
- Clearly classify each dimension item as source "detected" (relative/observable only), "customer" (from customer notes), or "unknown" (must be verified on site).
- Recommend one railingType preset from: straight, staircase, balcony, glass_spigot, industrial_safety.
- Treat every observation as preliminary until proprietor verification.`,
      input: [
        { type: 'image', mime_type: mime, data: b64 },
        {
          type: 'text',
          text: `Service context: ${parsed.data.serviceContext || 'Railing / Fabrication'}
Customer-provided approximate dimensions: ${parsed.data.customerDimensions || 'None provided'}
Proprietor reference scale (mm): ${parsed.data.knownReferenceMm ? `${parsed.data.knownReferenceMm} mm` : 'Not provided'}

Analyze the image and return structured JSON matching the schema.`,
        },
      ],
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string', description: 'Concise factual summary of visible site structures.' },
            recommendedRailingType: {
              type: 'string',
              enum: ['straight', 'staircase', 'balcony', 'glass_spigot', 'industrial_safety'],
            },
            detectedFeatures: {
              type: 'array',
              items: { type: 'string' },
              description: 'Visible structural elements (stair flight, balcony edge, wall line, floor level, existing railing, posts).',
            },
            dimensions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  value: { type: 'string' },
                  source: { type: 'string', enum: ['detected', 'customer', 'unknown'] },
                  note: { type: 'string' },
                },
                required: ['label', 'value', 'source'],
              },
            },
            calibrationWarnings: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['summary', 'recommendedRailingType', 'detectedFeatures', 'dimensions', 'calibrationWarnings'],
        },
      },
    });

    const jsonText = interaction.output_text?.trim() || '{}';
    res.json(JSON.parse(jsonText));
  } catch (err: unknown) {
    console.error('CAD vision analysis error:', err);
    const detail = err instanceof Error ? err.message : 'Vision analysis failed';
    res.status(502).json({ error: `AI photo analysis failed: ${detail}` });
  }
});

// ---------------------------------------------------------------------------
// 3. Proprietor-Only Real CAD Export: DXF (R12 ASCII) & Vector Technical PDF
// ---------------------------------------------------------------------------
const cadParamsSchema = z.object({
  jobRef: z.string().min(1).max(60),
  revision: z.number().int().min(1).max(200).default(1),
  status: z.string().min(1).max(40).default('Preliminary'),
  railingType: z.enum(['straight', 'staircase', 'balcony', 'glass_spigot', 'industrial_safety']),
  lengthMm: z.number().min(300).max(30000),
  heightMm: z.number().min(400).max(2400),
  postCount: z.number().int().min(2).max(40),
  stairAngleDeg: z.number().min(0).max(60).default(28),
  glassThicknessMm: z.number().min(0).max(30).default(12),
  materialGrade: z.string().min(1).max(80).default('SS 304'),
  finish: z.string().min(1).max(80).default('Brushed'),
  customerName: z.string().max(120).optional(),
  projectLocation: z.string().max(240).optional(),
  isVerified: z.boolean().default(false),
});

app.post('/api/cad/generate-dxf', requireAdmin, (req: Request, res: Response) => {
  const parsed = cadParamsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid CAD geometry parameters.' });
    return;
  }
  const dxf = generateDxfString(parsed.data as CadGeometryParams);
  const safeName = parsed.data.jobRef.replace(/[^a-zA-Z0-9_-]/g, '_');
  res.setHeader('Content-Type', 'application/dxf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}_rev${parsed.data.revision}.dxf"`);
  res.send(dxf);
});

app.post('/api/cad/generate-pdf', requireAdmin, async (req: Request, res: Response) => {
  const parsed = cadParamsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid CAD parameters.' });
    return;
  }
  const p = parsed.data as CadGeometryParams;
  const geom = buildRailingElevationGeometry(p);

  try {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([842, 595]); // A4 Landscape
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const inkBlue = rgb(0.04, 0.1, 0.18);
    const gold = rgb(0.79, 0.58, 0.07);
    const muted = rgb(0.35, 0.4, 0.48);
    const glassBlue = rgb(0.15, 0.45, 0.58);

    // Outer drawing border
    page.drawRectangle({ x: 24, y: 24, width: 794, height: 547, borderColor: inkBlue, borderWidth: 1.5 });
    page.drawRectangle({ x: 30, y: 30, width: 782, height: 535, borderColor: inkBlue, borderWidth: 0.5 });

    // Viewport area
    const vx = 85;
    const vy = 155;
    const vw = 680;
    const vh = 335;

    const minX = -460;
    const maxX = geom.widthMm + 280;
    const minY = -360;
    const maxY = geom.totalHeightMm + 360;

    const scale = Math.min(vw / (maxX - minX), vh / (maxY - minY));
    const mapX = (x: number) => vx + (x - minX) * scale;
    const mapY = (y: number) => vy + (y - minY) * scale;

    for (const seg of geom.lines) {
      let color = inkBlue;
      let thickness = 0.8;
      if (seg.layer === 'HANDRAIL') {
        color = gold;
        thickness = 1.8;
      } else if (seg.layer === 'GLASS') {
        color = glassBlue;
        thickness = 0.9;
      } else if (seg.layer === 'DIMENSIONS') {
        color = muted;
        thickness = 0.6;
      } else if (seg.layer === 'POSTS') {
        color = inkBlue;
        thickness = 1.1;
      }
      page.drawLine({
        start: { x: mapX(seg.x1), y: mapY(seg.y1) },
        end: { x: mapX(seg.x2), y: mapY(seg.y2) },
        color,
        thickness,
      });
    }

    page.drawText(`${BUSINESS_INFO.name.toUpperCase()} — PRELIMINARY ELEVATION DRAWING`, {
      x: 42,
      y: 542,
      size: 11,
      font: fontBold,
      color: inkBlue,
    });
    page.drawText(
      `REF: ${p.jobRef}   |   REV: ${p.revision}   |   STATUS: ${p.status.toUpperCase()}   |   ${p.isVerified ? 'PROPRIETOR VERIFIED' : 'NOT FOR FABRICATION — VERIFY ON SITE'}`,
      { x: 42, y: 526, size: 7.5, font, color: p.isVerified ? rgb(0.08, 0.45, 0.25) : rgb(0.7, 0.35, 0.05) }
    );

    // Bottom title block
    page.drawRectangle({ x: 30, y: 30, width: 782, height: 84, borderColor: inkBlue, borderWidth: 1, color: rgb(0.97, 0.98, 0.99) });
    page.drawLine({ start: { x: 420, y: 30 }, end: { x: 420, y: 114 }, color: inkBlue, thickness: 0.7 });
    page.drawLine({ start: { x: 630, y: 30 }, end: { x: 630, y: 114 }, color: inkBlue, thickness: 0.7 });

    page.drawText(BUSINESS_INFO.name, { x: 42, y: 95, size: 10.5, font: fontBold, color: inkBlue });
    page.drawText(`Proprietor: ${BUSINESS_INFO.proprietor}`, { x: 42, y: 81, size: 7.5, font, color: muted });
    page.drawText(BUSINESS_INFO.address, { x: 42, y: 69, size: 6.5, font, color: muted });
    page.drawText(`GSTIN: ${BUSINESS_INFO.gstin}  |  Ph: ${BUSINESS_INFO.phones.join(' / ')}`, { x: 42, y: 56, size: 7, font, color: inkBlue });
    page.drawText(`Email: ${BUSINESS_INFO.email}`, { x: 42, y: 44, size: 7, font, color: muted });

    page.drawText('SPECIFICATIONS (UNITS: MM)', { x: 432, y: 95, size: 7.5, font: fontBold, color: inkBlue });
    page.drawText(`Type: ${p.railingType.replace('_', ' ')}`, { x: 432, y: 81, size: 7.5, font, color: muted });
    page.drawText(`Run Length: ${Math.round(geom.totalRunLengthMm)} mm (${(geom.totalRunLengthMm / 304.8).toFixed(2)} ft)`, { x: 432, y: 69, size: 7.5, font, color: muted });
    page.drawText(`Height: ${Math.round(p.heightMm)} mm  |  Posts: ${p.postCount}`, { x: 432, y: 57, size: 7.5, font, color: muted });
    page.drawText(`Material: ${p.materialGrade} (${p.finish})`, { x: 432, y: 45, size: 7.5, font, color: muted });

    page.drawText('CLIENT & APPROVAL', { x: 642, y: 95, size: 7.5, font: fontBold, color: inkBlue });
    page.drawText(`Client: ${(p.customerName || 'Internal Study').slice(0, 28)}`, { x: 642, y: 81, size: 7, font, color: muted });
    page.drawText(`Job: ${p.jobRef} Rev ${p.revision}`, { x: 642, y: 69, size: 7, font, color: muted });
    page.drawText(`Status: ${p.status}`, { x: 642, y: 57, size: 7.5, font: fontBold, color: inkBlue });
    page.drawText('CONFIDENTIAL — INTERNAL USE ONLY', { x: 642, y: 43, size: 6.2, font, color: rgb(0.65, 0.2, 0.2) });

    const bytes = await pdfDoc.save();
    const safeName = p.jobRef.replace(/[^a-zA-Z0-9_-]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}_rev${p.revision}.pdf"`);
    res.send(Buffer.from(bytes));
  } catch (err) {
    console.error('CAD PDF generation failed:', err);
    res.status(500).json({ error: 'Could not generate CAD PDF.' });
  }
});

// ---------------------------------------------------------------------------
// 4. Quotation PDF Generator (Company-Branded Manual Quotation PDF)
// ---------------------------------------------------------------------------
const quotePdfSchema = z.object({
  quotationNumber: z.string().min(1).max(60),
  revision: z.number().int().min(1).max(200),
  dateStr: z.string().max(40),
  customerName: z.string().min(1).max(160),
  customerPhone: z.string().max(40).optional(),
  customerEmail: z.string().max(254).optional(),
  customerLocation: z.string().max(240).optional(),
  service: z.string().max(120),
  materialSummary: z.string().max(240).optional(),
  dimensionsSummary: z.string().max(300).optional(),
  gstPercent: z.number().min(0).max(40),
  subtotal: z.number().min(0),
  taxAmount: z.number().min(0),
  grandTotal: z.number().min(0),
  status: z.string().max(40),
  sharedWithCustomer: z.boolean().default(false),
  customerUid: z.string().nullable().optional(),
  lineItems: z
    .array(
      z.object({
        description: z.string().max(220),
        category: z.string().max(60),
        unit: z.string().max(30),
        quantity: z.number().min(0),
        rate: z.number().min(0),
        amount: z.number().min(0),
      })
    )
    .max(60),
  advanceStageNote: z.string().max(240).optional(),
  progressStageNote: z.string().max(240).optional(),
  finalStageNote: z.string().max(240).optional(),
  terms: z.string().max(2500).optional(),
});

app.post('/api/quotations/generate-pdf', async (req: Request, res: Response) => {
  const user = await getVerifiedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required to download quotations.' });
    return;
  }

  const parsed = quotePdfSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid quotation payload.' });
    return;
  }
  const q = parsed.data;

  // Enforce RBAC: admin OR owning customer of an explicitly shared quotation
  if (!user.isAdmin) {
    if (!q.sharedWithCustomer || q.customerUid !== user.uid) {
      res.status(403).json({ error: 'Not authorized to download this quotation.' });
      return;
    }
  }

  try {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 Portrait
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const inkBlue = rgb(0.04, 0.1, 0.18);
    const gold = rgb(0.79, 0.58, 0.07);
    const darkText = rgb(0.12, 0.16, 0.22);
    const muted = rgb(0.38, 0.43, 0.5);
    const lightBg = rgb(0.955, 0.965, 0.98);

    // Header band in deep ink blue
    page.drawRectangle({ x: 0, y: 742, width: 595, height: 100, color: inkBlue });
    page.drawRectangle({ x: 0, y: 738, width: 595, height: 4, color: gold });

    page.drawText(BUSINESS_INFO.name.toUpperCase(), { x: 40, y: 804, size: 17, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText(`Proprietor: ${BUSINESS_INFO.proprietor}`, { x: 40, y: 787, size: 8.5, font, color: rgb(0.82, 0.87, 0.94) });
    page.drawText(BUSINESS_INFO.address, { x: 40, y: 774, size: 7.5, font, color: rgb(0.78, 0.84, 0.92) });
    page.drawText(
      `GSTIN: ${BUSINESS_INFO.gstin}   |   Ph: ${BUSINESS_INFO.phones.join(' / ')}   |   ${BUSINESS_INFO.email}`,
      { x: 40, y: 758, size: 7.5, font, color: gold }
    );

    // Title & meta
    page.drawText('QUOTATION', { x: 40, y: 706, size: 14, font: fontBold, color: inkBlue });
    page.drawText(`Quotation No: ${q.quotationNumber} (Rev ${q.revision})`, { x: 350, y: 710, size: 9, font: fontBold, color: inkBlue });
    page.drawText(`Date: ${q.dateStr}   |   Status: ${q.status}`, { x: 350, y: 696, size: 8, font, color: muted });

    // Customer box
    page.drawRectangle({ x: 40, y: 618, width: 515, height: 66, color: lightBg, borderColor: rgb(0.84, 0.87, 0.92), borderWidth: 0.7 });
    page.drawText('PREPARED FOR', { x: 52, y: 668, size: 7, font: fontBold, color: muted });
    page.drawText(q.customerName, { x: 52, y: 653, size: 10.5, font: fontBold, color: inkBlue });
    page.drawText(`Phone: ${q.customerPhone || '—'}   |   Email: ${q.customerEmail || '—'}`, { x: 52, y: 640, size: 8, font, color: darkText });
    page.drawText(`Location: ${(q.customerLocation || '—').slice(0, 70)}`, { x: 52, y: 627, size: 8, font, color: muted });

    page.drawText('PROJECT SCOPE', { x: 325, y: 668, size: 7, font: fontBold, color: muted });
    page.drawText(q.service.slice(0, 38), { x: 325, y: 653, size: 9.5, font: fontBold, color: inkBlue });
    if (q.materialSummary) {
      page.drawText(`Material: ${q.materialSummary.slice(0, 42)}`, { x: 325, y: 640, size: 7.5, font, color: darkText });
    }
    if (q.dimensionsSummary) {
      page.drawText(`Dimensions: ${q.dimensionsSummary.slice(0, 42)}`, { x: 325, y: 627, size: 7.5, font, color: muted });
    }

    // Table header
    let y = 594;
    page.drawRectangle({ x: 40, y: y - 4, width: 515, height: 22, color: inkBlue });
    page.drawText('#', { x: 48, y: y + 3, size: 8, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText('Description', { x: 68, y: y + 3, size: 8, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText('Category', { x: 272, y: y + 3, size: 8, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText('Qty / Unit', { x: 356, y: y + 3, size: 8, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText('Rate (INR)', { x: 422, y: y + 3, size: 8, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText('Amount (INR)', { x: 488, y: y + 3, size: 8, font: fontBold, color: rgb(1, 1, 1) });

    y -= 24;
    const fmt = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    q.lineItems.slice(0, 18).forEach((item, idx) => {
      if (y < 230) return;
      if (idx % 2 === 1) {
        page.drawRectangle({ x: 40, y: y - 5, width: 515, height: 19, color: rgb(0.975, 0.98, 0.99) });
      }
      page.drawText(String(idx + 1), { x: 48, y, size: 8, font, color: muted });
      page.drawText(item.description.slice(0, 38), { x: 68, y, size: 8, font, color: darkText });
      page.drawText(item.category.slice(0, 16), { x: 272, y, size: 7.5, font, color: muted });
      page.drawText(`${item.quantity} ${item.unit}`.slice(0, 14), { x: 356, y, size: 7.5, font, color: darkText });
      page.drawText(fmt(item.rate), { x: 422, y, size: 8, font, color: darkText });
      page.drawText(fmt(item.amount), { x: 488, y, size: 8, font: fontBold, color: inkBlue });
      y -= 20;
    });

    // Totals block
    y -= 8;
    page.drawLine({ start: { x: 340, y: y + 10 }, end: { x: 555, y: y + 10 }, color: inkBlue, thickness: 0.8 });
    page.drawText('Subtotal:', { x: 375, y: y - 6, size: 9, font, color: muted });
    page.drawText(`INR ${fmt(q.subtotal)}`, { x: 470, y: y - 6, size: 9, font, color: darkText });
    page.drawText(`GST (${q.gstPercent}%):`, { x: 375, y: y - 22, size: 9, font, color: muted });
    page.drawText(`INR ${fmt(q.taxAmount)}`, { x: 470, y: y - 22, size: 9, font, color: darkText });

    page.drawRectangle({ x: 355, y: y - 48, width: 200, height: 22, color: inkBlue });
    page.drawText('TOTAL AMOUNT:', { x: 365, y: y - 41, size: 8.5, font: fontBold, color: gold });
    page.drawText(`INR ${fmt(q.grandTotal)}`, { x: 462, y: y - 41, size: 9.5, font: fontBold, color: rgb(1, 1, 1) });

    // Payment Stages
    let py = Math.min(y - 78, 220);
    page.drawText('PAYMENT STAGES (CONFIGURED PER PROJECT)', { x: 40, y: py, size: 8, font: fontBold, color: inkBlue });
    py -= 14;
    page.drawText(`• Advance: ${q.advanceStageNote || 'To be mutually confirmed'}`, { x: 46, y: py, size: 7.5, font, color: darkText });
    py -= 12;
    page.drawText(`• Progress: ${q.progressStageNote || 'To be mutually confirmed'}`, { x: 46, y: py, size: 7.5, font, color: darkText });
    py -= 12;
    page.drawText(`• Final: ${q.finalStageNote || 'To be mutually confirmed'}`, { x: 46, y: py, size: 7.5, font, color: darkText });

    // Terms & Approval
    py -= 20;
    page.drawText('TERMS & NOTES', { x: 40, y: py, size: 8, font: fontBold, color: inkBlue });
    py -= 13;
    const termLines = (q.terms || 'Subject to final on-site measurement verification and mutual written confirmation. GST fields to be verified prior to invoicing.')
      .slice(0, 420)
      .match(/.{1,92}(\s|$)/g) || [];
    termLines.slice(0, 5).forEach((ln) => {
      page.drawText(ln.trim(), { x: 40, y: py, size: 7.3, font, color: muted });
      py -= 11;
    });

    // Footer Signature
    page.drawLine({ start: { x: 40, y: 74 }, end: { x: 555, y: 74 }, color: rgb(0.84, 0.87, 0.92), thickness: 0.7 });
    page.drawText(`For ${BUSINESS_INFO.name}`, { x: 400, y: 58, size: 8.5, font: fontBold, color: inkBlue });
    page.drawText(BUSINESS_INFO.proprietor, { x: 400, y: 44, size: 7.5, font, color: muted });
    page.drawText('Authorized Signatory', { x: 400, y: 32, size: 7, font, color: muted });
    page.drawText('Computer-generated manual quotation format. Verify tax values before final billing.', {
      x: 40,
      y: 36,
      size: 6.5,
      font,
      color: muted,
    });

    const bytes = await pdfDoc.save();
    const safeNo = q.quotationNumber.replace(/[^a-zA-Z0-9_-]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeNo}_rev${q.revision}.pdf"`);
    res.send(Buffer.from(bytes));
  } catch (err) {
    console.error('Quotation PDF error:', err);
    res.status(500).json({ error: 'Could not generate quotation PDF.' });
  }
});

// ---------------------------------------------------------------------------
// 5. Private File Uploads (Enquiry Site Photos, Drawings, BOQ Documents)
// ---------------------------------------------------------------------------
app.post('/api/uploads', upload.single('file'), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded.' });
    return;
  }
  const user = await getVerifiedUser(req);
  const enquiryId = String(req.body.enquiryId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const category = ['site_photo', 'reference', 'drawing', 'boq', 'other'].includes(req.body.category)
    ? req.body.category
    : 'site_photo';

  if (!enquiryId) {
    res.status(400).json({ error: 'Missing valid enquiryId.' });
    return;
  }

  const fileId = `f_${crypto.randomUUID().replace(/-/g, '')}`;
  const ext = path.extname(req.file.originalname || '').toLowerCase() || '.bin';
  const storedName = `${fileId}${ext}`;
  const targetPath = path.join(PRIVATE_UPLOAD_DIR, storedName);
  fs.writeFileSync(targetPath, req.file.buffer);

  const meta: StoredUploadMeta = {
    fileId,
    storedName,
    originalName: path.basename(req.file.originalname).slice(0, 180),
    mimeType: req.file.mimetype || 'application/octet-stream',
    sizeBytes: req.file.size,
    enquiryId,
    ownerUid: user?.uid || null,
    category,
    createdAt: new Date().toISOString(),
  };

  const index = readUploadIndex();
  index[fileId] = meta;
  writeUploadIndex(index);

  res.status(201).json({
    fileId: meta.fileId,
    originalName: meta.originalName,
    mimeType: meta.mimeType,
    sizeBytes: meta.sizeBytes,
    category: meta.category,
  });
});

app.get('/api/uploads/:fileId', async (req: Request, res: Response) => {
  const user = await getVerifiedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const fileId = String(req.params.fileId).replace(/[^a-zA-Z0-9_-]/g, '');
  const index = readUploadIndex();
  const meta = index[fileId];
  if (!meta) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  if (!user.isAdmin && meta.ownerUid !== user.uid) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const fullPath = path.join(PRIVATE_UPLOAD_DIR, meta.storedName);
  if (!fs.existsSync(fullPath)) {
    res.status(404).json({ error: 'File content missing.' });
    return;
  }
  res.setHeader('Content-Type', meta.mimeType);
  res.setHeader('Content-Disposition', `inline; filename="${meta.originalName.replace(/"/g, '')}"`);
  fs.createReadStream(fullPath).pipe(res);
});

// Notification readiness check (transparent about SMTP credentials)
app.get('/api/system/integrations', requireAdmin, (_req: Request, res: Response) => {
  res.json({
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
    officialEmail: BUSINESS_INFO.email,
    dxfEngine: 'Built-in AutoCAD R12 DXF parametric generator',
    pdfEngine: 'Built-in pdf-lib vector drawing & quotation PDF generator',
    cadExternalProvider: 'Not configured (using built-in parametric + Gemini Vision pre-analysis)',
  });
});

// Health endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Global error handler for multer / body parser
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Server error:', err.message);
  res.status(400).json({ error: err.message || 'Bad request' });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`${BUSINESS_INFO.name} server running on http://localhost:${PORT}`);
  });
}

startServer();
