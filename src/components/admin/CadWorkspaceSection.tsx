import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Download,
  FileCode2,
  Image as ImageIcon,
  Loader2,
  ArrowRight,
  Wand2,
} from 'lucide-react';
import { db, makeSafeId } from '../../lib/firebase.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { CAD_STATUSES } from '../../config/business.ts';
import { CadSvgPreview } from '../CadSvgPreview.tsx';
import type {
  CadDimensionItem,
  CadJobRecord,
  CadRailingType,
  CadStatus,
  EnquiryRecord,
  UploadedFileRecord,
} from '../../types/models.ts';

interface Props {
  enquiries: EnquiryRecord[];
  selectedEnquiryId: string | null;
  onSelectEnquiry: (id: string) => void;
  onTransferToQuotation: (payload: {
    enquiryId?: string;
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    customerLocation?: string;
    service: string;
    lengthFt: number;
    materialSummary: string;
    dimensionsSummary: string;
  }) => void;
  onLogAudit: (action: string, targetType: string, targetId?: string) => Promise<void>;
}

export function CadWorkspaceSection({
  enquiries,
  selectedEnquiryId,
  onSelectEnquiry,
  onTransferToQuotation,
  onLogAudit,
}: Props) {
  const { getIdToken } = useAuth();
  const [jobs, setJobs] = useState<CadJobRecord[]>([]);
  const [files, setFiles] = useState<UploadedFileRecord[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string>('');
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [localFileDataUrl, setLocalFileDataUrl] = useState<string | null>(null);

  // CAD Calibration State
  const [railingType, setRailingType] = useState<CadRailingType>('straight');
  const [lengthMm, setLengthMm] = useState(3600);
  const [heightMm, setHeightMm] = useState(950);
  const [postCount, setPostCount] = useState(5);
  const [stairAngleDeg, setStairAngleDeg] = useState(28);
  const [glassThicknessMm, setGlassThicknessMm] = useState(12);
  const [materialGrade, setMaterialGrade] = useState('SS 304');
  const [finish, setFinish] = useState('Brushed');
  const [knownReferenceMm, setKnownReferenceMm] = useState('');
  const [status, setStatus] = useState<CadStatus>('Preliminary');
  const [revision, setRevision] = useState(1);
  const [aiSummary, setAiSummary] = useState('');
  const [detectedFeatures, setDetectedFeatures] = useState<string[]>([]);
  const [dimensions, setDimensions] = useState<CadDimensionItem[]>([]);
  const [proprietorNotes, setProprietorNotes] = useState('');
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const activeEnquiry = enquiries.find((e) => e.id === selectedEnquiryId) || null;

  const loadJobs = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'cadJobs'), limit(40)));
      setJobs(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CadJobRecord, 'id'>) })));
    } catch (err) {
      console.error('Failed loading CAD jobs', err);
    }
  };

  useEffect(() => {
    void loadJobs();
  }, []);

  useEffect(() => {
    const loadEnquiryFiles = async () => {
      setFiles([]);
      setSelectedFileId('');
      setPreviewBlobUrl(null);
      if (!selectedEnquiryId) return;
      try {
        const snap = await getDocs(collection(db, 'enquiries', selectedEnquiryId, 'files'));
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UploadedFileRecord, 'id'>) }));
        setFiles(list);
        const firstImg = list.find((f) => f.mimeType.startsWith('image/'));
        if (firstImg) setSelectedFileId(firstImg.fileId);
      } catch (err) {
        console.error('Could not load enquiry files', err);
      }
    };
    void loadEnquiryFiles();
  }, [selectedEnquiryId]);

  useEffect(() => {
    let urlToRevoke: string | null = null;
    const fetchPhoto = async () => {
      if (!selectedFileId) {
        setPreviewBlobUrl(null);
        return;
      }
      try {
        const tok = await getIdToken();
        const res = await fetch(`/api/uploads/${selectedFileId}`, {
          headers: tok ? { Authorization: `Bearer ${tok}` } : undefined,
        });
        if (!res.ok) return;
        const blob = await res.blob();
        urlToRevoke = URL.createObjectURL(blob);
        setPreviewBlobUrl(urlToRevoke);
      } catch {
        setPreviewBlobUrl(null);
      }
    };
    void fetchPhoto();
    return () => {
      if (urlToRevoke) URL.revokeObjectURL(urlToRevoke);
    };
  }, [selectedFileId]);

  const handleAnalyzePhoto = async () => {
    setAnalyzing(true);
    setMessage(null);
    try {
      const tok = await getIdToken();
      const body: Record<string, unknown> = {
        serviceContext: activeEnquiry?.service || 'Railing / Fabrication',
        customerDimensions: activeEnquiry?.approximateDimensions || '',
      };
      if (knownReferenceMm && Number(knownReferenceMm) > 0) {
        body.knownReferenceMm = Number(knownReferenceMm);
      }
      if (localFileDataUrl) {
        body.imageBase64 = localFileDataUrl;
        body.mimeType = localFileDataUrl.split(';')[0]?.replace('data:', '') || 'image/jpeg';
      } else if (selectedFileId) {
        body.fileId = selectedFileId;
      } else {
        throw new Error('Select a customer-uploaded site photo or upload a reference image first.');
      }

      const res = await fetch('/api/ai/analyze-cad-photo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI analysis failed');

      setAiSummary(data.summary || '');
      setDetectedFeatures(Array.isArray(data.detectedFeatures) ? data.detectedFeatures : []);
      setDimensions(Array.isArray(data.dimensions) ? data.dimensions : []);
      if (data.recommendedRailingType) setRailingType(data.recommendedRailingType);
      setStatus('Generated');
      setMessage('Preliminary AI site analysis complete. Verify all dimensions manually before approval.');
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : 'Unable to analyze photograph.');
    } finally {
      setAnalyzing(false);
    }
  };

  const currentParams = {
    jobRef: activeJobId ? activeJobId.slice(0, 12).toUpperCase() : `CAD-${selectedEnquiryId?.slice(-5) || 'DRAFT'}`,
    revision,
    status,
    railingType,
    lengthMm,
    heightMm,
    postCount,
    stairAngleDeg,
    glassThicknessMm,
    materialGrade,
    finish,
    customerName: activeEnquiry?.customerName || 'Internal Study',
    projectLocation: activeEnquiry?.location || '',
    isVerified: status === 'Approved',
  };

  const saveCadJob = async (nextStatus?: CadStatus, bumpRevision = false) => {
    setSaving(true);
    setMessage(null);
    const id = activeJobId || makeSafeId('cad');
    const finalStatus = nextStatus || status;
    const finalRev = bumpRevision ? revision + 1 : revision;
    try {
      const payload = {
        enquiryId: selectedEnquiryId || 'internal',
        sourceFileId: selectedFileId || '',
        railingType,
        status: finalStatus,
        revision: finalRev,
        aiAnalysisSummary: aiSummary.slice(0, 3900),
        detectedFeatures: detectedFeatures.slice(0, 20),
        dimensions: dimensions.slice(0, 20),
        confirmedLengthMm: lengthMm,
        confirmedHeightMm: heightMm,
        confirmedPostCount: postCount,
        stairAngleDeg,
        glassThicknessMm,
        materialGrade,
        finish,
        proprietorNotes: proprietorNotes.slice(0, 2900),
        updatedAt: serverTimestamp(),
      };
      if (activeJobId) {
        await updateDoc(doc(db, 'cadJobs', id), payload);
      } else {
        await setDoc(doc(db, 'cadJobs', id), { ...payload, createdAt: serverTimestamp() });
        setActiveJobId(id);
      }
      setStatus(finalStatus);
      setRevision(finalRev);
      await onLogAudit(`CAD ${finalStatus} (Rev ${finalRev})`, 'cadJob', id);
      await loadJobs();
      setMessage(`Saved CAD record (${finalStatus} · Rev ${finalRev}).`);
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : 'Could not save CAD job.');
    } finally {
      setSaving(false);
    }
  };

  const exportFile = async (kind: 'dxf' | 'pdf') => {
    try {
      const tok = await getIdToken();
      const res = await fetch(`/api/cad/generate-${kind}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
        },
        body: JSON.stringify(currentParams),
      });
      if (!res.ok) throw new Error(`Failed exporting ${kind.toUpperCase()}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentParams.jobRef}_rev${revision}.${kind}`;
      a.click();
      URL.revokeObjectURL(url);
      await onLogAudit(`Exported CAD ${kind.toUpperCase()}`, 'cadJob', activeJobId || 'draft');
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  const exportPng = () => {
    const svg = document.getElementById('cad-elevation-svg');
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 900;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#071324';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${currentParams.jobRef}_rev${revision}.png`;
      a.click();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  };

  const loadJob = (job: CadJobRecord) => {
    setActiveJobId(job.id);
    onSelectEnquiry(job.enquiryId);
    setRailingType(job.railingType);
    setStatus(job.status);
    setRevision(job.revision);
    setLengthMm(job.confirmedLengthMm || 3600);
    setHeightMm(job.confirmedHeightMm || 950);
    setPostCount(job.confirmedPostCount || 5);
    setStairAngleDeg(job.stairAngleDeg || 28);
    setGlassThicknessMm(job.glassThicknessMm || 12);
    setMaterialGrade(job.materialGrade || 'SS 304');
    setFinish(job.finish || 'Brushed');
    setAiSummary(job.aiAnalysisSummary || '');
    setDetectedFeatures(job.detectedFeatures || []);
    setDimensions(job.dimensions || []);
    setProprietorNotes(job.proprietorNotes || '');
  };

  const isStair = railingType === 'staircase';
  const totalRunMm = isStair
    ? Math.hypot(lengthMm, Math.tan((stairAngleDeg * Math.PI) / 180) * lengthMm)
    : lengthMm;
  const totalRunFt = Number((totalRunMm / 304.8).toFixed(2));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
            AI-Assisted Photo-to-CAD Workspace
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Strictly private proprietor tool. Export real AutoCAD R12 DXF, vector PDF, or PNG preliminary elevations.
          </p>
        </div>
        <select
          value={selectedEnquiryId || ''}
          onChange={(e) => {
            setActiveJobId(null);
            onSelectEnquiry(e.target.value);
          }}
          className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm text-ink-900 dark:text-white"
        >
          <option value="">Select Customer Enquiry…</option>
          {enquiries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.referenceNo} — {e.customerName} ({e.service})
            </option>
          ))}
        </select>
      </div>

      {message && (
        <div className="p-3.5 rounded-lg bg-ink-50 dark:bg-ink-900 border border-gold-400/50 text-sm text-ink-900 dark:text-gold-300">
          {message}
        </div>
      )}

      {/* Split Workspace: Site Photo + Live CAD Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Photo & AI Analysis Panel */}
        <div className="xl:col-span-5 space-y-4">
          <div className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base text-ink-900 dark:text-white">
                Source Site Photograph
              </h3>
              <label className="text-xs font-medium text-gold-600 dark:text-gold-400 cursor-pointer hover:underline">
                + Upload Local Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => setLocalFileDataUrl(String(reader.result));
                    reader.readAsDataURL(f);
                  }}
                />
              </label>
            </div>

            {files.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {files
                  .filter((f) => f.mimeType.startsWith('image/'))
                  .map((f) => (
                    <button
                      key={f.fileId}
                      onClick={() => {
                        setLocalFileDataUrl(null);
                        setSelectedFileId(f.fileId);
                      }}
                      className={`px-2.5 py-1 rounded text-xs border ${
                        selectedFileId === f.fileId && !localFileDataUrl
                          ? 'border-gold-500 bg-gold-50 dark:bg-ink-800 text-ink-900 dark:text-gold-300'
                          : 'border-slate-200 dark:border-ink-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f.originalName}
                    </button>
                  ))}
              </div>
            )}

            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 dark:bg-ink-950 border border-slate-200 dark:border-ink-800 flex items-center justify-center">
              {localFileDataUrl || previewBlobUrl ? (
                <img
                  src={localFileDataUrl || previewBlobUrl || ''}
                  alt="Site reference"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center text-slate-400 p-6 space-y-2">
                  <ImageIcon className="w-8 h-8 mx-auto opacity-50" />
                  <p className="text-xs">Select an enquiry photo or upload a site image for AI analysis.</p>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="number"
                value={knownReferenceMm}
                onChange={(e) => setKnownReferenceMm(e.target.value)}
                placeholder="Known scale ref (mm)"
                className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-slate-900 dark:text-white"
              />
              <button
                onClick={() => void handleAnalyzePhoto()}
                disabled={analyzing || (!selectedFileId && !localFileDataUrl)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-xs font-semibold disabled:opacity-40"
              >
                {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                <span>{analyzing ? 'Analyzing…' : 'AI Analyze Photo'}</span>
              </button>
            </div>

            {aiSummary && (
              <div className="text-xs space-y-2 pt-2 border-t border-slate-200 dark:border-ink-800">
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{aiSummary}</p>
                {detectedFeatures.length > 0 && (
                  <p className="text-slate-500 dark:text-slate-400">
                    Detected: {detectedFeatures.join(' · ')}
                  </p>
                )}
              </div>
            )}

            {dimensions.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-ink-800">
                <p className="text-xs font-semibold text-ink-900 dark:text-white">Classified Dimensions</p>
                {dimensions.map((d, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-xs py-1 border-b border-slate-100 dark:border-ink-800/60"
                  >
                    <span className="text-slate-700 dark:text-slate-300">{d.label}</span>
                    <span className="font-mono text-slate-600 dark:text-slate-400">
                      {d.value} ({d.source})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Live Technical Drawing & Calibration Panel */}
        <div className="xl:col-span-7 space-y-4">
          <CadSvgPreview params={currentParams} />

          <div className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">Railing Type</span>
                <select
                  value={railingType}
                  onChange={(e) => setRailingType(e.target.value as CadRailingType)}
                  className="w-full px-2.5 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-white"
                >
                  <option value="straight">Straight SS Rail</option>
                  <option value="staircase">Staircase Flight</option>
                  <option value="balcony">Balcony Glass</option>
                  <option value="glass_spigot">Glass Spigot</option>
                  <option value="industrial_safety">Industrial Safety</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">Length (mm)</span>
                <input
                  type="number"
                  value={lengthMm}
                  onChange={(e) => setLengthMm(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-mono text-ink-900 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">Height (mm)</span>
                <input
                  type="number"
                  value={heightMm}
                  onChange={(e) => setHeightMm(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-mono text-ink-900 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">Post Count</span>
                <input
                  type="number"
                  value={postCount}
                  onChange={(e) => setPostCount(Number(e.target.value) || 2)}
                  className="w-full px-2.5 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-mono text-ink-900 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">Material</span>
                <input
                  value={materialGrade}
                  onChange={(e) => setMaterialGrade(e.target.value)}
                  className="w-full px-2.5 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">Finish</span>
                <input
                  value={finish}
                  onChange={(e) => setFinish(e.target.value)}
                  className="w-full px-2.5 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">Stair Angle (°)</span>
                <input
                  type="number"
                  value={stairAngleDeg}
                  onChange={(e) => setStairAngleDeg(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-mono text-ink-900 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CadStatus)}
                  className="w-full px-2.5 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-white"
                >
                  {CAD_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>

            <textarea
              rows={2}
              value={proprietorNotes}
              onChange={(e) => setProprietorNotes(e.target.value)}
              placeholder="Proprietor internal verification notes (private — never shown to customer)…"
              className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-slate-900 dark:text-white"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => void saveCadJob(status, false)}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-ink-900 dark:bg-white text-white dark:text-ink-950 text-xs font-semibold"
              >
                Save Revision {revision}
              </button>
              <button
                onClick={() => void saveCadJob('Under Review', true)}
                disabled={saving}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-ink-700 text-xs font-medium text-ink-900 dark:text-white"
              >
                Save New Revision (Rev {revision + 1})
              </button>
              <button
                onClick={() => void saveCadJob('Approved', false)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-ink-950 text-xs font-semibold"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve Final Drawing</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-ink-800">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => void exportFile('dxf')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 dark:border-ink-700 text-xs font-mono text-ink-900 dark:text-white hover:border-gold-500"
                >
                  <FileCode2 className="w-3.5 h-3.5 text-gold-500" />
                  <span>Export DXF</span>
                </button>
                <button
                  onClick={() => void exportFile('pdf')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 dark:border-ink-700 text-xs font-mono text-ink-900 dark:text-white hover:border-gold-500"
                >
                  <Download className="w-3.5 h-3.5 text-gold-500" />
                  <span>Export PDF</span>
                </button>
                <button
                  onClick={exportPng}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 dark:border-ink-700 text-xs font-mono text-ink-900 dark:text-white hover:border-gold-500"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-gold-500" />
                  <span>Export PNG</span>
                </button>
              </div>

              <button
                onClick={() =>
                  onTransferToQuotation({
                    enquiryId: activeEnquiry?.id,
                    customerName: activeEnquiry?.customerName || '',
                    customerEmail: activeEnquiry?.email,
                    customerPhone: activeEnquiry?.phone,
                    customerLocation: activeEnquiry?.location,
                    service: activeEnquiry?.service || 'Stainless Steel Handrails',
                    lengthFt: totalRunFt,
                    materialSummary: `${materialGrade} · ${finish}`,
                    dimensionsSummary: `Run: ${Math.round(totalRunMm)} mm (${totalRunFt} ft), Height: ${heightMm} mm, Posts: ${postCount}`,
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-600 dark:text-gold-400 hover:underline"
              >
                <span>Transfer Dimensions to Quotation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Conversion & Revision History */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-3">
        <h3 className="font-display font-semibold text-base text-ink-900 dark:text-white">
          CAD Conversion &amp; Revision History
        </h3>
        {jobs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">No saved CAD jobs yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-ink-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4">Job ID</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Length (mm)</th>
                  <th className="py-2 pr-4">Rev</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="num-tabular">
                {jobs.map((j) => (
                  <tr key={j.id} className="border-b border-slate-100 dark:border-ink-800/60">
                    <td className="py-2.5 pr-4 font-mono">{j.id.slice(0, 14)}</td>
                    <td className="py-2.5 pr-4 capitalize">{j.railingType.replace('_', ' ')}</td>
                    <td className="py-2.5 pr-4 font-mono">{j.confirmedLengthMm || '—'}</td>
                    <td className="py-2.5 pr-4 font-mono">Rev {j.revision}</td>
                    <td className="py-2.5 pr-4 font-medium">{j.status}</td>
                    <td className="py-2.5">
                      <button
                        onClick={() => loadJob(j)}
                        className="text-gold-600 dark:text-gold-400 font-semibold hover:underline"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
