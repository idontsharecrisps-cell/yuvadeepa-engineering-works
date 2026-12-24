// Shared pure TypeScript parametric CAD & DXF R2000 engine.
// Used by both server.ts (for real downloadable .dxf files) and client-side live technical preview.

export interface CadGeometryParams {
  jobRef: string;
  revision: number;
  status: string;
  railingType: 'straight' | 'staircase' | 'balcony' | 'glass_spigot' | 'industrial_safety';
  lengthMm: number;
  heightMm: number;
  postCount: number;
  stairAngleDeg: number;
  glassThicknessMm: number;
  materialGrade: string;
  finish: string;
  customerName?: string;
  projectLocation?: string;
  isVerified: boolean;
}

export interface CadLineSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  layer: 'OUTLINE' | 'POSTS' | 'HANDRAIL' | 'GLASS' | 'DIMENSIONS' | 'FRAME';
}

export interface CadTextEntity {
  x: number;
  y: number;
  text: string;
  height: number;
  layer: 'ANNOTATIONS' | 'DIMENSIONS' | 'FRAME';
}

export function buildRailingElevationGeometry(params: CadGeometryParams): {
  lines: CadLineSegment[];
  texts: CadTextEntity[];
  widthMm: number;
  totalHeightMm: number;
  postPositions: Array<{ x: number; baseY: number; topY: number }>;
  totalRunLengthMm: number;
} {
  const L = Math.max(600, Math.min(20000, params.lengthMm || 3000));
  const H = Math.max(700, Math.min(1800, params.heightMm || 950));
  const posts = Math.max(2, Math.min(30, Math.round(params.postCount || Math.ceil(L / 1000) + 1)));
  const isStair = params.railingType === 'staircase';
  const angleRad = isStair ? (Math.max(10, Math.min(45, params.stairAngleDeg || 28)) * Math.PI) / 180 : 0;
  const rise = isStair ? Math.round(Math.tan(angleRad) * L) : 0;

  const lines: CadLineSegment[] = [];
  const texts: CadTextEntity[] = [];
  const postPositions: Array<{ x: number; baseY: number; topY: number }> = [];

  // Base datum (slab or stair flight soffit/nosing)
  lines.push({ x1: -200, y1: 0, x2: L + 200, y2: rise, layer: 'OUTLINE' });
  lines.push({ x1: -200, y1: -120, x2: L + 200, y2: rise - 120, layer: 'OUTLINE' });

  // Vertical posts / spigots
  const postHalfW = params.railingType === 'glass_spigot' ? 22 : 25;
  const postHeight = params.railingType === 'glass_spigot' ? 180 : H;

  for (let i = 0; i < posts; i++) {
    const t = posts === 1 ? 0 : i / (posts - 1);
    const x = t * L;
    const baseY = t * rise;
    const topY = baseY + H;
    postPositions.push({ x, baseY, topY });

    // Base flange plate
    lines.push({ x1: x - 55, y1: baseY, x2: x + 55, y2: baseY, layer: 'POSTS' });
    lines.push({ x1: x - 55, y1: baseY + 12, x2: x + 55, y2: baseY + 12, layer: 'POSTS' });

    // Post or spigot body
    lines.push({ x1: x - postHalfW, y1: baseY + 12, x2: x - postHalfW, y2: baseY + postHeight, layer: 'POSTS' });
    lines.push({ x1: x + postHalfW, y1: baseY + 12, x2: x + postHalfW, y2: baseY + postHeight, layer: 'POSTS' });
    lines.push({ x1: x - postHalfW, y1: baseY + postHeight, x2: x + postHalfW, y2: baseY + postHeight, layer: 'POSTS' });
  }

  // Top handrail (50mm tube / cap rail)
  lines.push({ x1: -60, y1: H, x2: L + 60, y2: rise + H, layer: 'HANDRAIL' });
  lines.push({ x1: -60, y1: H + 50, x2: L + 60, y2: rise + H + 50, layer: 'HANDRAIL' });
  lines.push({ x1: -60, y1: H, x2: -60, y2: H + 50, layer: 'HANDRAIL' });
  lines.push({ x1: L + 60, y1: rise + H, x2: L + 60, y2: rise + H + 50, layer: 'HANDRAIL' });

  // Mid rails or Glass Panels
  const useGlass = params.railingType === 'balcony' || params.railingType === 'glass_spigot';
  if (useGlass) {
    for (let i = 0; i < posts - 1; i++) {
      const p1 = postPositions[i];
      const p2 = postPositions[i + 1];
      const inset = params.railingType === 'glass_spigot' ? 18 : 38;
      const gTopOffset = -45;
      const gBotOffset = 75;
      lines.push({ x1: p1.x + inset, y1: p1.baseY + gBotOffset, x2: p2.x - inset, y2: p2.baseY + gBotOffset, layer: 'GLASS' });
      lines.push({ x1: p2.x - inset, y1: p2.baseY + gBotOffset, x2: p2.x - inset, y2: p2.topY + gTopOffset, layer: 'GLASS' });
      lines.push({ x1: p2.x - inset, y1: p2.topY + gTopOffset, x2: p1.x + inset, y2: p1.topY + gTopOffset, layer: 'GLASS' });
      lines.push({ x1: p1.x + inset, y1: p1.topY + gTopOffset, x2: p1.x + inset, y2: p1.baseY + gBotOffset, layer: 'GLASS' });
    }
  } else {
    const midRailCount = params.railingType === 'industrial_safety' ? 2 : 3;
    for (let r = 1; r <= midRailCount; r++) {
      const ratio = r / (midRailCount + 1);
      const yStart = 120 + ratio * (H - 180);
      lines.push({ x1: 0, y1: yStart, x2: L, y2: rise + yStart, layer: 'POSTS' });
      lines.push({ x1: 0, y1: yStart + 18, x2: L, y2: rise + yStart + 18, layer: 'POSTS' });
    }
    if (params.railingType === 'industrial_safety') {
      // Kickplate / toe board
      lines.push({ x1: 0, y1: 12, x2: L, y2: rise + 12, layer: 'OUTLINE' });
      lines.push({ x1: 0, y1: 112, x2: L, y2: rise + 112, layer: 'OUTLINE' });
    }
  }

  // Stair step risers visualization for staircase mode
  if (isStair) {
    const steps = Math.max(4, Math.min(18, Math.round(L / 280)));
    for (let s = 0; s < steps; s++) {
      const xA = (s / steps) * L;
      const xB = ((s + 1) / steps) * L;
      const yA = (s / steps) * rise;
      const yB = ((s + 1) / steps) * rise;
      lines.push({ x1: xA, y1: yA, x2: xA, y2: yB, layer: 'OUTLINE' });
      lines.push({ x1: xA, y1: yB, x2: xB, y2: yB, layer: 'OUTLINE' });
    }
  }

  // Overall Horizontal Dimension line
  const dimY = -300;
  lines.push({ x1: 0, y1: -140, x2: 0, y2: dimY - 40, layer: 'DIMENSIONS' });
  lines.push({ x1: L, y1: rise - 140, x2: L, y2: dimY - 40, layer: 'DIMENSIONS' });
  lines.push({ x1: 0, y1: dimY, x2: L, y2: dimY, layer: 'DIMENSIONS' });
  texts.push({
    x: L / 2 - 220,
    y: dimY + 35,
    text: `LENGTH: ${Math.round(L)} mm (${(L / 304.8).toFixed(2)} ft)`,
    height: 60,
    layer: 'DIMENSIONS',
  });

  // Overall Height Dimension line on left
  const dimX = -320;
  lines.push({ x1: -120, y1: 0, x2: dimX - 40, y2: 0, layer: 'DIMENSIONS' });
  lines.push({ x1: -80, y1: H + 50, x2: dimX - 40, y2: H + 50, layer: 'DIMENSIONS' });
  lines.push({ x1: dimX, y1: 0, x2: dimX, y2: H + 50, layer: 'DIMENSIONS' });
  texts.push({
    x: dimX - 80,
    y: H / 2,
    text: `H: ${Math.round(H)} mm`,
    height: 55,
    layer: 'DIMENSIONS',
  });

  const totalRunLengthMm = isStair ? Math.hypot(L, rise) : L;

  // Title annotation
  texts.push({
    x: 0,
    y: rise + H + 260,
    text: `YUVADEEPA ENGINEERING WORKS — ${params.jobRef} REV ${params.revision} [${params.status.toUpperCase()}]`,
    height: 70,
    layer: 'ANNOTATIONS',
  });
  texts.push({
    x: 0,
    y: rise + H + 165,
    text: `${params.materialGrade} | ${params.finish} | ${posts} Posts | ${params.isVerified ? 'PROPRIETOR VERIFIED' : 'PRELIMINARY — VERIFY ON SITE'}`,
    height: 50,
    layer: 'ANNOTATIONS',
  });

  return {
    lines,
    texts,
    widthMm: L,
    totalHeightMm: rise + H + 50,
    postPositions,
    totalRunLengthMm,
  };
}

export function generateDxfString(params: CadGeometryParams): string {
  const geom = buildRailingElevationGeometry(params);
  const layerColors: Record<string, number> = {
    OUTLINE: 7,
    POSTS: 5,
    HANDRAIL: 2,
    GLASS: 4,
    DIMENSIONS: 3,
    ANNOTATIONS: 7,
    FRAME: 8,
  };

  const out: string[] = [];
  const push = (...items: (string | number)[]) => {
    for (const item of items) out.push(String(item));
  };

  // HEADER
  push('0', 'SECTION', '2', 'HEADER');
  push('9', '$ACADVER', '1', 'AC1009'); // AutoCAD R12 DXF — maximum compatibility across CAD viewers
  push('9', '$INSUNITS', '70', '4'); // Millimetres
  push('0', 'ENDSEC');

  // TABLES -> LAYERS
  push('0', 'SECTION', '2', 'TABLES');
  push('0', 'TABLE', '2', 'LAYER', '70', Object.keys(layerColors).length);
  for (const [name, color] of Object.entries(layerColors)) {
    push('0', 'LAYER', '2', name, '70', '0', '62', color, '6', 'CONTINUOUS');
  }
  push('0', 'ENDTAB');
  push('0', 'ENDSEC');

  // ENTITIES
  push('0', 'SECTION', '2', 'ENTITIES');

  for (const seg of geom.lines) {
    push(
      '0', 'LINE',
      '8', seg.layer,
      '10', seg.x1.toFixed(2),
      '20', seg.y1.toFixed(2),
      '30', '0.0',
      '11', seg.x2.toFixed(2),
      '21', seg.y2.toFixed(2),
      '31', '0.0'
    );
  }

  for (const txt of geom.texts) {
    push(
      '0', 'TEXT',
      '8', txt.layer,
      '10', txt.x.toFixed(2),
      '20', txt.y.toFixed(2),
      '30', '0.0',
      '40', txt.height.toFixed(2),
      '1', txt.text.replace(/[\r\n]/g, ' ')
    );
  }

  push('0', 'ENDSEC');
  push('0', 'EOF');
  return out.join('\r\n') + '\r\n';
}
