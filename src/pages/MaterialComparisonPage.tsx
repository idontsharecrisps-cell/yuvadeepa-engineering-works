import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SS_FINISH_COMPARISON, SS_GRADE_COMPARISON } from '../config/business.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';
import { SectionHeader } from '../components/MotionPrimitives.tsx';

export function MaterialComparisonPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      <div className="space-y-6">
        <PageBreadcrumbs
          items={[
            { label: 'Materials & Finishes', path: '/materials' },
            { label: 'Material Comparison' },
          ]}
          onNavigate={onNavigate}
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader
            kicker="Material Comparison"
            title="SS 304 vs SS 316 & Surface Finishes"
            description="Side-by-side visual comparisons to help you understand stainless steel grades and surface textures before choosing your railing or gate finish."
          />
          <div className="flex flex-wrap gap-2.5 mb-2 md:mb-12">
            <button
              onClick={() => onNavigate('/glass-comparison')}
              className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 text-xs sm:text-sm font-medium text-ink-900 dark:text-white hover:border-gold-500 transition-colors"
            >
              Glass Types Comparison
            </button>
            <button
              onClick={() => onNavigate('/studio')}
              className="px-4 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-xs sm:text-sm font-semibold hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors"
            >
              Preview in 3D Studio
            </button>
          </div>
        </div>
      </div>

      {/* Section A: SS 304 vs SS 316 */}
      <section className="space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400 mb-1.5">
            Stainless Steel Grades
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 dark:text-white">
            SS 304 vs SS 316 Comparison
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Both grades deliver crisp architectural metalwork. The key difference lies in outdoor and coastal corrosion resistance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {SS_GRADE_COMPARISON.map((g) => (
            <article
              key={g.grade}
              className="rounded-2xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/70 flex flex-col"
            >
              <SafeImage src={g.image} alt={g.alt} aspectClass="aspect-[4/3]" />
              <div className="p-6 space-y-4 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-gold-600 dark:text-gold-400">
                    {g.grade}
                  </span>
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-ink-800 px-2.5 py-1 rounded">
                    {g.environment}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-xl text-ink-900 dark:text-white">
                  {g.title}
                </h3>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Material Characteristics
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {g.characteristics.map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Typical Applications
                  </p>
                  <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
                    {g.applications.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>

                <p className="mt-auto pt-4 border-t border-slate-100 dark:border-ink-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {g.suitability}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Summary Table (Horizontally scrollable on small phones) */}
        <div className="rounded-xl border border-slate-200 dark:border-ink-800 overflow-x-auto bg-white dark:bg-ink-900/50">
          <table className="w-full text-sm text-left min-w-[540px]">
            <thead className="bg-slate-50 dark:bg-ink-950 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4">Aspect</th>
                <th className="py-3 px-4 text-ink-900 dark:text-white">SS 304</th>
                <th className="py-3 px-4 text-ink-900 dark:text-white">SS 316</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-ink-800 text-slate-600 dark:text-slate-300">
              <tr>
                <td className="py-3 px-4 font-medium text-ink-900 dark:text-white">Best Environment</td>
                <td className="py-3 px-4">Indoor, covered &amp; dry architectural areas</td>
                <td className="py-3 px-4">Exterior balconies, terraces, humid &amp; coastal sites</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-ink-900 dark:text-white">Corrosion Resistance</td>
                <td className="py-3 px-4">Good for everyday indoor conditions</td>
                <td className="py-3 px-4">Higher resistance to salt air and outdoor moisture</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-ink-900 dark:text-white">Available Finishes</td>
                <td className="py-3 px-4">Mirror, Matte, Brushed &amp; coated handrail options</td>
                <td className="py-3 px-4">Mirror, Matte, Brushed &amp; coated handrail options</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-ink-900 dark:text-white">Common Uses</td>
                <td className="py-3 px-4">Staircase railings, lobby handrails, indoor frames</td>
                <td className="py-3 px-4">Balcony railings, outdoor gates, exposed stanchions</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section B: Mirror vs Matte vs Brushed Finish Comparison */}
      <section className="space-y-8 pt-4 border-t border-slate-200 dark:border-ink-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400 mb-1.5">
            Surface Appearance
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 dark:text-white">
            Mirror vs Matte vs Brushed Finish
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Three side-by-side samples photographed under identical studio lighting so you can clearly compare reflection, texture, and sheen.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SS_FINISH_COMPARISON.map((fin) => (
            <article
              key={fin.id}
              className="rounded-2xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/70 flex flex-col"
            >
              <SafeImage src={fin.image} alt={fin.alt} aspectClass="aspect-[3/4]" />
              <div className="p-5 space-y-2.5 flex-1 flex flex-col">
                <h3 className="font-display font-semibold text-xl text-ink-900 dark:text-white">
                  {fin.name}
                </h3>
                <p className="text-xs font-medium text-gold-600 dark:text-gold-400">
                  {fin.reflection}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                  {fin.description}
                </p>
                <p className="pt-3 border-t border-slate-100 dark:border-ink-800 text-xs text-slate-500 dark:text-slate-400">
                  <strong className="text-ink-900 dark:text-slate-200">Common Uses:</strong> {fin.bestFor}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Next Step */}
      <div className="p-6 rounded-2xl bg-ink-50 dark:bg-ink-900 border border-slate-200 dark:border-ink-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white">
            Compare These Finishes &amp; Handrail Colours in 3D
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Test Mirror, Matte, Brushed, Golden Mirror, Black Matte, and Brown handrails interactively in our 3D Studio.
          </p>
        </div>
        <button
          onClick={() => onNavigate('/studio')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors whitespace-nowrap shrink-0"
        >
          <span>Open 3D Studio</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
