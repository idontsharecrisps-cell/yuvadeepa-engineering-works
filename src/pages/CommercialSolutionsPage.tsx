import { GENERATED_MEDIA } from '../config/business.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';

export function CommercialSolutionsPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageBreadcrumbs items={[{ label: 'Commercial & Industrial' }]} onNavigate={onNavigate} />
      <SectionHeader
        kicker="Commercial & Industrial"
        title="Solutions for Plants, Warehouses & Commercial Buildings"
        description="Located in Oragadam, Chennai — supporting industrial facilities, offices, showrooms, and residential developments with custom railings and steel fabrication."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60">
          <SafeImage src={GENERATED_MEDIA.industrialFab} alt="Industrial mezzanine and safety railings illustration" />
          <div className="p-6 space-y-3">
            <h2 className="font-display font-semibold text-xl text-ink-900 dark:text-white">
              Industrial Facilities &amp; Manufacturing Units
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Mezzanine guardrails, catwalks, grated steel platforms, machine guards, ladders, access stairs, and structural support frames built to your site drawings or BOQ.
            </p>
            <button
              onClick={() => onNavigate('/quote?service=Industrial%20Fabrication')}
              className="text-sm font-semibold text-ink-900 dark:text-gold-400 hover:underline"
            >
              Enquire for Industrial Fabrication →
            </button>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60">
          <SafeImage src={GENERATED_MEDIA.glassHandrailWalkway} alt="Commercial glass walkway handrail illustration" />
          <div className="p-6 space-y-3">
            <h2 className="font-display font-semibold text-xl text-ink-900 dark:text-white">
              Commercial Spaces &amp; Architectural Interiors
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Clean stainless steel handrails, frameless toughened and laminated glass balustrades, reception stair railings, and open balcony systems.
            </p>
            <button
              onClick={() => onNavigate('/quote?service=Glass%20Handrails')}
              className="text-sm font-semibold text-ink-900 dark:text-gold-400 hover:underline"
            >
              Enquire for Commercial Railings →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
