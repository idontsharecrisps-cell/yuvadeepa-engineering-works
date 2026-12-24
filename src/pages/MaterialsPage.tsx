import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GENERATED_MEDIA, MATERIALS_CATALOG } from '../config/business.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';

export function MaterialsPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [group, setGroup] = useState<'All' | 'Stainless Steel' | 'Glass' | 'Aluminium'>('All');

  const items = MATERIALS_CATALOG.filter((m) => group === 'All' || m.group === group);

  const comparisons = [
    {
      group: 'Stainless Steel' as const,
      title: 'Stainless Steel Surface Finishes',
      caption: 'Mirror polished (left), satin matte (center), and hairline brushed (right) finishes.',
      src: GENERATED_MEDIA.materialSsFinishes,
      alt: 'Comparison of mirror, satin matte, and brushed stainless steel finishes',
    },
    {
      group: 'Glass' as const,
      title: 'Toughened, Tinted & Frosted Glass',
      caption: 'Clear toughened (left), smoky tinted laminated (center), and acid-etched frosted glass (right).',
      src: GENERATED_MEDIA.materialGlassFinishes,
      alt: 'Comparison of clear toughened, tinted laminated, and frosted architectural glass panels',
    },
    {
      group: 'Aluminium' as const,
      title: 'Aluminium Channels & Mounting Hardware',
      caption: 'Anodized silver and matte charcoal base shoes, glass spigots, standoffs, and brackets.',
      src: GENERATED_MEDIA.materialAluminiumChannels,
      alt: 'Extruded aluminium base channels, stainless steel glass spigots, and railing brackets',
    },
  ].filter((c) => group === 'All' || c.group === group);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageBreadcrumbs items={[{ label: 'Materials & Finishes' }]} onNavigate={onNavigate} />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <SectionHeader
          kicker="Materials & Finishes"
          title="Material Options & Surface Finishes"
          description="Explore stainless steel grades, finishes, glass options, and aluminium. Final specifications are confirmed jointly based on project requirements."
        />
        <div className="flex flex-wrap gap-1.5 mb-2 md:mb-12">
          {(['All', 'Stainless Steel', 'Glass', 'Aluminium'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGroup(g)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                group === g
                  ? 'bg-ink-900 text-white dark:bg-gold-500 dark:text-ink-950'
                  : 'bg-slate-100 dark:bg-ink-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-ink-800'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Direct Comparison Guides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => onNavigate('/material-comparison')}
          className="text-left p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-ink-50/70 dark:bg-ink-900/60 hover:border-gold-500 transition-colors flex items-center justify-between gap-4"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
              Side-by-Side Comparison
            </p>
            <h2 className="font-display font-semibold text-base text-ink-900 dark:text-white mt-0.5">
              SS 304 vs SS 316 &amp; Mirror / Matte / Brushed Finishes
            </h2>
          </div>
          <ArrowRight className="w-4 h-4 text-ink-900 dark:text-gold-400 shrink-0" />
        </button>

        <button
          onClick={() => onNavigate('/glass-comparison')}
          className="text-left p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-ink-50/70 dark:bg-ink-900/60 hover:border-gold-500 transition-colors flex items-center justify-between gap-4"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
              Glass Reference Guide
            </p>
            <h2 className="font-display font-semibold text-base text-ink-900 dark:text-white mt-0.5">
              Compare Clear, Tinted, Frosted, Toughened &amp; Laminated Glass
            </h2>
          </div>
          <ArrowRight className="w-4 h-4 text-ink-900 dark:text-gold-400 shrink-0" />
        </button>
      </div>

      {/* Visual Material & Finish Comparison Strip */}
      <div className={`grid grid-cols-1 ${comparisons.length === 1 ? 'md:grid-cols-1 max-w-2xl' : 'md:grid-cols-3'} gap-6`}>
        {comparisons.map((cmp) => (
          <div
            key={cmp.title}
            className="rounded-xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60"
          >
            <SafeImage src={cmp.src} alt={cmp.alt} aspectClass="aspect-[4/3]" />
            <div className="p-4 space-y-1">
              <h3 className="font-display font-semibold text-base text-ink-900 dark:text-white">
                {cmp.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {cmp.caption}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.name}
            className="rounded-xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60"
          >
            <div className="h-32 w-full border-b border-slate-200 dark:border-ink-800" style={{ background: item.swatchStyle }} />
            <div className="p-6 space-y-2.5">
              <p className="text-xs text-gold-600 dark:text-gold-400 font-medium">
                {item.group} · {item.subtitle}
              </p>
              <h2 className="font-display font-semibold text-xl text-ink-900 dark:text-white">
                {item.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.summary}
              </p>
              <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">
                Options: {item.tags.join(' · ')}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-xl bg-ink-50 dark:bg-ink-900 border border-slate-200 dark:border-ink-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          Preview how SS 304/316 finishes and clear, tinted, or frosted glass look in our 3D Studio.
        </p>
        <button
          onClick={() => onNavigate('/studio')}
          className="px-5 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors whitespace-nowrap shrink-0"
        >
          Open 3D Studio
        </button>
      </div>
    </div>
  );
}
