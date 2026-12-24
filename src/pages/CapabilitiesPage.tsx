import { FABRICATION_STEPS, GENERATED_MEDIA } from '../config/business.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { Reveal, SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';

export function CapabilitiesPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <PageBreadcrumbs items={[{ label: 'Engineering Capabilities' }]} onNavigate={onNavigate} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <SectionHeader
            kicker="Engineering Capabilities"
            title="Workshop Fabrication & Site Installation"
            description="Practical fabrication workflows supporting custom stainless steel railings, glass systems, structural frames, and industrial platforms."
          />
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
            <li>Section cutting, bending, mitering, and jig fit-up</li>
            <li>TIG welding for stainless steel architectural handrails</li>
            <li>Structural steel assembly, gusset plates, and frame welding</li>
            <li>Mirror, matte, and brushed stainless steel finishing</li>
            <li>Glass fitting coordination (spigots, standoffs, base channels)</li>
            <li>On-site alignment, anchoring, and handover</li>
          </ul>
          <button
            onClick={() => onNavigate('/quote')}
            className="mt-2 px-5 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors"
          >
            Submit Drawings for Review
          </button>
        </div>
        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-ink-800">
          <SafeImage src={GENERATED_MEDIA.structuralSteel} alt="Structural steel fabrication bay illustration" />
          <p className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-ink-900">
            Illustrative reference — structural steel fabrication bay.
          </p>
        </div>
      </div>

      <div>
        <SectionHeader
          kicker="Visual Demonstration"
          title="Illustrative Fabrication Sequence"
          description="Steps vary based on project size, site readiness, and drawing requirements."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FABRICATION_STEPS.map((st, idx) => (
            <Reveal key={st.step} delay={idx * 0.05}>
              <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 h-full">
                <p className="font-mono text-xs text-gold-600 dark:text-gold-400 mb-2">{st.step}</p>
                <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white">{st.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{st.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
