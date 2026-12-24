import { useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { X, Video } from 'lucide-react';
import { db } from '../lib/firebase.ts';
import {
  BUSINESS_INFO,
  ILLUSTRATIVE_GALLERY_ITEMS,
  PORTFOLIO_CATEGORIES,
  type PortfolioCategory,
} from '../config/business.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';
import type { PortfolioItemRecord } from '../types/models.ts';

interface UnifiedMediaItem {
  id: string;
  title: string;
  category: PortfolioCategory;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  caption: string;
  locationLabel: string;
  isCompanyProject: boolean;
}

export function ProjectsPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const [filter, setFilter] = useState<'All' | PortfolioCategory>('All');
  const [companyItems, setCompanyItems] = useState<PortfolioItemRecord[]>([]);
  const [selected, setSelected] = useState<UnifiedMediaItem | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const q = query(
          collection(db, 'portfolioItems'),
          where('approved', '==', true),
          limit(40)
        );
        const snap = await getDocs(q);
        setCompanyItems(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioItemRecord, 'id'>) }))
        );
      } catch {
        // Fallback smoothly to illustrative items only
      }
    };
    void load();
  }, []);

  const allItems: UnifiedMediaItem[] = [
    ...companyItems.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      mediaType: p.mediaType,
      mediaUrl: p.mediaUrl,
      caption: p.caption || '',
      locationLabel: p.locationLabel || BUSINESS_INFO.name.toUpperCase(),
      isCompanyProject: true,
    })),
    ...ILLUSTRATIVE_GALLERY_ITEMS.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      mediaType: r.mediaType,
      mediaUrl: r.mediaUrl,
      caption: r.caption,
      locationLabel: 'Illustrative Reference (Not a completed company project)',
      isCompanyProject: false,
    })),
  ];

  const visible = allItems.filter((item) => filter === 'All' || item.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      {onNavigate && (
        <PageBreadcrumbs items={[{ label: 'Projects & Portfolio' }]} onNavigate={onNavigate} />
      )}
      <SectionHeader
        kicker="Portfolio"
        title="Projects & Reference Gallery"
        description="Only proprietor-approved company project photos and videos are published here. Illustrative design references are explicitly labelled."
      />

      <div className="flex flex-wrap gap-2 mb-10">
        {(['All', ...PORTFOLIO_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
              filter === cat
                ? 'bg-ink-900 text-white dark:bg-gold-500 dark:text-ink-950'
                : 'bg-slate-100 dark:bg-ink-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-ink-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((item) => (
          <article
            key={item.id}
            onClick={() => setSelected(item)}
            className="group cursor-pointer rounded-xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 hover:border-gold-500 transition-colors"
          >
            <div className="relative overflow-hidden">
              {item.mediaType === 'video' ? (
                <div className="aspect-[4/3] w-full bg-ink-900 flex items-center justify-center text-white">
                  <Video className="w-10 h-10 text-gold-400" />
                </div>
              ) : (
                <SafeImage
                  src={item.mediaUrl}
                  alt={item.title}
                  className="transition-transform duration-500 group-hover:scale-[1.03]"
                />
              )}
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span>{item.category}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className={item.isCompanyProject ? 'text-gold-600 dark:text-gold-400 font-medium' : ''}>
                  {item.isCompanyProject ? 'Company Project' : 'Illustrative Reference'}
                </span>
              </p>
              <h2 className="mt-1 font-display font-semibold text-lg text-ink-900 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                {item.caption}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-ink-950/90 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-w-4xl w-full bg-white dark:bg-ink-900 rounded-2xl overflow-hidden border border-ink-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-ink-800">
              <div>
                <h3 className="font-display font-semibold text-ink-900 dark:text-white">
                  {selected.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selected.category} · {selected.locationLabel}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                aria-label="Close gallery preview"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-ink-800 text-slate-700 dark:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {selected.mediaType === 'video' ? (
              <video src={selected.mediaUrl} controls className="w-full max-h-[70vh] bg-black" />
            ) : (
              <img
                src={selected.mediaUrl}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[70vh] object-contain bg-ink-950"
              />
            )}
            <p className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
              {selected.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
