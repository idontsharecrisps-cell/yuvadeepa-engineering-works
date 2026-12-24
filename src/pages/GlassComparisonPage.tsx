import { ArrowRight } from 'lucide-react';
import { GLASS_COMPARISON_ITEMS } from '../config/business.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';
import { SectionHeader } from '../components/MotionPrimitives.tsx';

export function GlassComparisonPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      <div className="space-y-6">
        <PageBreadcrumbs
          items={[
            { label: 'Materials & Finishes', path: '/materials' },
            { label: 'Glass Types & Comparison' },
          ]}
          onNavigate={onNavigate}
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader
            kicker="Glass Systems"
            title="Glass Types & Comparison"
            description="Compare Clear, Tinted, Frosted, Toughened, and Laminated railing glass side by side so you can easily see transparency, edge construction, and visual finish."
          />
          <button
            onClick={() => onNavigate('/studio')}
            className="self-start md:self-auto mb-2 md:mb-12 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Preview Glass in 3D</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 5 Separate Glass Cards Side-by-Side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {GLASS_COMPARISON_ITEMS.map((g, idx) => (
          <article
            key={g.id}
            className="rounded-2xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/70 flex flex-col"
          >
            <SafeImage
              src={g.image}
              alt={g.alt}
              aspectClass={idx < 3 ? 'aspect-[3/4]' : 'aspect-[4/3] xl:aspect-[3/4]'}
            />
            <div className="p-5 space-y-2.5 flex-1 flex flex-col">
              <p className="font-mono text-xs text-gold-600 dark:text-gold-400">0{idx + 1}</p>
              <h2 className="font-display font-semibold text-lg text-ink-900 dark:text-white leading-snug">
                {g.name}
              </h2>
              <p className="text-xs font-medium text-ink-700 dark:text-slate-300 bg-slate-100 dark:bg-ink-800 px-2 py-1 rounded self-start">
                {g.transparency}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                {g.summary}
              </p>
              <p className="pt-2.5 border-t border-slate-100 dark:border-ink-800 text-[11px] text-slate-500 dark:text-slate-400">
                <strong className="text-ink-900 dark:text-slate-200">Best For:</strong> {g.typicalUses}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Plain-English Side-by-Side Comparison Matrix */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
          Quick Side-by-Side Guide
        </h2>
        <div className="rounded-xl border border-slate-200 dark:border-ink-800 overflow-x-auto bg-white dark:bg-ink-900/50">
          <table className="w-full text-sm text-left min-w-[680px]">
            <thead className="bg-slate-50 dark:bg-ink-950 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4">Glass Type</th>
                <th className="py-3 px-4">Visibility / Privacy</th>
                <th className="py-3 px-4">Visual Appearance</th>
                <th className="py-3 px-4">Typical Uses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-ink-800 text-slate-600 dark:text-slate-300">
              {GLASS_COMPARISON_ITEMS.map((g) => (
                <tr key={g.id}>
                  <td className="py-3.5 px-4 font-semibold text-ink-900 dark:text-white whitespace-nowrap">
                    {g.name}
                  </td>
                  <td className="py-3.5 px-4">{g.privacy}</td>
                  <td className="py-3.5 px-4">{g.appearance}</td>
                  <td className="py-3.5 px-4">{g.typicalUses}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-ink-50 dark:bg-ink-900 border border-slate-200 dark:border-ink-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white">
            Unsure which glass suits your staircase or balcony?
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Preview all five glass types on a live 3D railing model or share site photos for a tailored recommendation.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => onNavigate('/studio')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 text-sm font-medium text-ink-900 dark:text-white hover:border-gold-500 transition-colors"
          >
            Open 3D Studio
          </button>
          <button
            onClick={() => onNavigate('/quote')}
            className="px-5 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors"
          >
            Request a Quotation
          </button>
        </div>
      </div>
    </div>
  );
}
