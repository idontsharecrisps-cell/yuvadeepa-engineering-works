import { useEffect, useState } from 'react';
import { ArrowLeft, Compass, Info, Smartphone, Glasses } from 'lucide-react';
import { RailingStudio3D, type StudioSelection } from '../components/RailingStudio3D.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';
import { SectionHeader } from '../components/MotionPrimitives.tsx';

export function Studio3DPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [xrSupported, setXrSupported] = useState<'checking' | 'supported' | 'unsupported'>('checking');

  useEffect(() => {
    const checkXr = async () => {
      try {
        const nav = navigator as Navigator & {
          xr?: { isSessionSupported: (mode: string) => Promise<boolean> };
        };
        if (nav.xr && typeof nav.xr.isSessionSupported === 'function') {
          const ar = await nav.xr.isSessionSupported('immersive-ar');
          setXrSupported(ar ? 'supported' : 'unsupported');
        } else {
          setXrSupported('unsupported');
        }
      } catch {
        setXrSupported('unsupported');
      }
    };
    void checkXr();
  }, []);

  const handleApplyToQuote = (sel: StudioSelection) => {
    const svcMap: Record<StudioSelection['model'], string> = {
      straight: 'Stainless Steel Handrails',
      glass_handrail: 'Glass Handrails',
      staircase: 'Staircase Railings',
      balcony: 'Glass Balcony Railings',
      glass_staircase: 'Glass Staircase Railings',
    };
    const svc = svcMap[sel.model];
    const mat = `${sel.metalGrade} ${sel.metalFinish}, ${sel.handrailColor.replace('_', ' ')} rail`;
    onNavigate(`/quote?service=${encodeURIComponent(svc)}&material=${encodeURIComponent(mat)}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageBreadcrumbs items={[{ label: '3D Studio' }]} onNavigate={onNavigate} />
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink-900 dark:text-gold-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <SectionHeader
          kicker="Interactive Preview"
          title="3D Material, Finish & Railing Studio"
          description="Explore stainless steel grades, Mirror / Matte / Brushed finishes, all five glass types, and handrail colours including Golden Mirror, Black Matte, and Brown. Rotate 360°, zoom, and pan freely."
        />
        <div className="flex flex-wrap gap-2.5 self-start md:self-auto mb-2 md:mb-12">
          <button
            onClick={() => onNavigate('/material-comparison')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 text-xs sm:text-sm font-medium text-ink-900 dark:text-white hover:border-gold-500 transition-colors"
          >
            Material Comparison
          </button>
          <button
            onClick={() => onNavigate('/glass-comparison')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 text-xs sm:text-sm font-medium text-ink-900 dark:text-white hover:border-gold-500 transition-colors"
          >
            Glass Comparison
          </button>
        </div>
      </div>

      <RailingStudio3D onApplyToQuote={handleApplyToQuote} />

      <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-ink-900 border border-slate-200 dark:border-ink-800 text-sm text-slate-600 dark:text-slate-300">
        <Info className="w-5 h-5 text-gold-600 dark:text-gold-400 shrink-0 mt-0.5" />
        <p>
          These 3D models are illustrative design previews intended for visual comparison only. Actual reflections and colours may vary depending on lighting and final fabrication samples.
        </p>
      </div>

      {/* Honest 360 / AR / VR Compatibility Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-2.5">
          <Compass className="w-5 h-5 text-gold-600 dark:text-gold-400" />
          <h3 className="font-display font-semibold text-ink-900 dark:text-white">360° Interactive Orbit</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Use touch or mouse drag to rotate around every angle, pinch or scroll to zoom in on finishes and fittings, and switch between camera presets.
          </p>
        </div>
        <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-2.5">
          <Smartphone className="w-5 h-5 text-gold-600 dark:text-gold-400" />
          <h3 className="font-display font-semibold text-ink-900 dark:text-white">AR Placement Readiness</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {xrSupported === 'supported'
              ? 'This device reports WebXR AR support. Project-specific AR assets can be prepared once site dimensions are approved.'
              : 'This browser/device does not currently expose WebXR immersive AR. Please use the interactive 360° 3D viewport above to preview designs.'}
          </p>
        </div>
        <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-2.5">
          <Glasses className="w-5 h-5 text-gold-600 dark:text-gold-400" />
          <h3 className="font-display font-semibold text-ink-900 dark:text-white">VR Viewing Architecture</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Built on Three.js WebGL so compatible headsets can be connected in future releases without rebuilding geometry pipelines.
          </p>
        </div>
      </div>
    </div>
  );
}
