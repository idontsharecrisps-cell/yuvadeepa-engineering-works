import { ArrowRight } from 'lucide-react';
import { SERVICES } from '../config/business.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { Reveal, SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';

export function ServicesPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <PageBreadcrumbs items={[{ label: 'Services' }]} onNavigate={onNavigate} />
      <SectionHeader
        kicker="Services"
        title="Railing & Fabrication Services"
        description="Select any service below to explore material options, typical applications, design examples, and quotation enquiries."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {SERVICES.map((svc, idx) => (
          <Reveal key={svc.id} delay={idx * 0.04}>
            <article
              onClick={() => onNavigate(`/services/${svc.slug}`)}
              className="group h-full flex flex-col cursor-pointer rounded-xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/70 hover:border-gold-500 transition-colors"
            >
              <div className="overflow-hidden">
                <SafeImage
                  src={svc.image || ''}
                  alt={svc.title}
                  className="transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <p className="font-mono text-xs text-gold-600 dark:text-gold-400 mb-1.5">
                  {svc.index}
                </p>
                <h2 className="font-display font-semibold text-xl text-ink-900 dark:text-white">
                  {svc.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                  {svc.shortDescription}
                </p>
                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                  {svc.materials.slice(0, 3).join(' · ')}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-ink-800 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900 dark:text-gold-400 group-hover:gap-2.5 transition-all">
                  <span>View Service Details</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
