import { useState } from 'react';
import { KNOWLEDGE_ARTICLES } from '../config/business.ts';
import { SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';

export function KnowledgeCentrePage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [selectedCat, setSelectedCat] = useState('All');
  const categories = ['All', ...Array.from(new Set(KNOWLEDGE_ARTICLES.map((a) => a.category)))];
  const visible = KNOWLEDGE_ARTICLES.filter((a) => selectedCat === 'All' || a.category === selectedCat);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageBreadcrumbs items={[{ label: 'Knowledge Centre' }]} onNavigate={onNavigate} />
      <SectionHeader
        kicker="Knowledge Centre"
        title="Guides for Planning Railing & Fabrication Projects"
        description="Straightforward reference notes covering stainless steel grades, glass types, finishes, fabrication stages, and site preparation."
      />

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCat(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selectedCat === cat
                ? 'bg-ink-900 text-white dark:bg-gold-500 dark:text-ink-950'
                : 'bg-slate-100 dark:bg-ink-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visible.map((art) => (
          <article
            key={art.id}
            className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-3"
          >
            <p className="text-xs font-medium text-gold-600 dark:text-gold-400">{art.category}</p>
            <h2 className="font-display font-semibold text-xl text-ink-900 dark:text-white leading-snug">
              {art.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{art.summary}</p>
            <ul className="pt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc list-inside leading-relaxed">
              {art.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="pt-4 flex flex-wrap gap-3">
        <button
          onClick={() => onNavigate('/material-comparison')}
          className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 text-ink-900 dark:text-white font-medium text-sm hover:border-gold-500 transition-colors"
        >
          Compare SS 304 vs SS 316 &amp; Finishes
        </button>
        <button
          onClick={() => onNavigate('/glass-comparison')}
          className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 text-ink-900 dark:text-white font-medium text-sm hover:border-gold-500 transition-colors"
        >
          Compare 5 Glass Types
        </button>
        <button
          onClick={() => onNavigate('/quote')}
          className="px-5 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors"
        >
          Ready to Share Project Details?
        </button>
      </div>
    </div>
  );
}
