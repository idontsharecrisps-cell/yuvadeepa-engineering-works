import { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { buildRailingElevationGeometry, type CadGeometryParams } from '../lib/cadEngine.ts';

export function CadSvgPreview({
  params,
  svgId = 'cad-elevation-svg',
}: {
  params: CadGeometryParams;
  svgId?: string;
}) {
  const geom = useMemo(() => buildRailingElevationGeometry(params), [params]);
  const [zoom, setZoom] = useState(1);

  const minX = -520;
  const maxX = geom.widthMm + 300;
  const minY = -390;
  const maxY = geom.totalHeightMm + 380;
  const viewW = maxX - minX;
  const viewH = maxY - minY;
  const aspectPct = Math.max(48, Math.min(85, (viewH / viewW) * 100));

  const flipY = (y: number) => maxY - y;

  const strokeFor = (layer: string) => {
    switch (layer) {
      case 'HANDRAIL':
        return { stroke: '#e0ad29', width: Math.max(8, viewW * 0.0042) };
      case 'GLASS':
        return { stroke: '#5bb4d4', width: Math.max(5, viewW * 0.0024) };
      case 'POSTS':
        return { stroke: '#e2e8f0', width: Math.max(5, viewW * 0.0028) };
      case 'DIMENSIONS':
        return { stroke: '#94a3b8', width: Math.max(3, viewW * 0.0018) };
      default:
        return { stroke: '#64748b', width: Math.max(3.5, viewW * 0.0022) };
    }
  };

  return (
    <div className="w-full rounded-xl overflow-hidden border border-ink-700 bg-[#071324]">
      {/* Toolbar: Zoom / Pan Controls */}
      <div className="px-3 py-2 bg-ink-950 border-b border-ink-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300">
        <span>Technical Drawing Preview (Drag / scroll to pan)</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out drawing"
            className="p-1.5 rounded bg-ink-800 hover:bg-ink-700 text-slate-200 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="min-w-[44px] text-center num-tabular">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in drawing"
            className="p-1.5 rounded bg-ink-800 hover:bg-ink-700 text-slate-200 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset drawing zoom"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded bg-ink-800 hover:bg-ink-700 text-slate-200 transition-colors"
          >
            <RotateCcw className="w-3 h-3 text-gold-400" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Scrollable Aspect-Preserving CAD Canvas */}
      <div className="w-full overflow-auto max-h-[65vh] bg-[#071324]">
        <div
          className="relative min-w-[600px] sm:min-w-full"
          style={{
            width: `${zoom * 100}%`,
            paddingTop: `${(aspectPct * zoom)}%`,
          }}
        >
          <svg
            id={svgId}
            viewBox={`0 0 ${viewW} ${viewH}`}
            preserveAspectRatio="xMidYMid meet"
            className="absolute inset-0 w-full h-full block"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="cad-grid-pat" width="200" height="200" patternUnits="userSpaceOnUse">
                <path d="M 200 0 L 0 0 0 200" fill="none" stroke="rgba(224,173,41,0.08)" strokeWidth="2" />
              </pattern>
            </defs>
            <rect width={viewW} height={viewH} fill="#071324" />
            <rect width={viewW} height={viewH} fill="url(#cad-grid-pat)" />

            {geom.lines.map((seg, idx) => {
              const st = strokeFor(seg.layer);
              return (
                <line
                  key={idx}
                  x1={seg.x1 - minX}
                  y1={flipY(seg.y1)}
                  x2={seg.x2 - minX}
                  y2={flipY(seg.y2)}
                  stroke={st.stroke}
                  strokeWidth={st.width}
                  strokeDasharray={seg.layer === 'DIMENSIONS' ? '24 14' : undefined}
                />
              );
            })}

            {geom.texts.map((t, idx) => (
              <text
                key={idx}
                x={t.x - minX}
                y={flipY(t.y)}
                fill={t.layer === 'DIMENSIONS' ? '#cbd5e1' : '#e0ad29'}
                fontSize={Math.max(55, t.height * 1.15)}
                fontFamily="IBM Plex Mono, monospace"
              >
                {t.text}
              </text>
            ))}
          </svg>
        </div>
      </div>

      <div className="px-4 py-2 bg-ink-950 border-t border-ink-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300">
        <span>
          Run: {Math.round(geom.totalRunLengthMm)} mm ({(geom.totalRunLengthMm / 304.8).toFixed(2)} ft) · Posts: {params.postCount}
        </span>
        <span className={params.isVerified ? 'text-emerald-400' : 'text-gold-400'}>
          {params.isVerified ? 'Proprietor Verified' : 'Preliminary — Verify on Site'}
        </span>
      </div>
    </div>
  );
}
