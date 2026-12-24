import { ArrowLeft, ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { SERVICES } from '../config/business.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';

export function ServiceDetailPage({
  slug,
  onNavigate,
}: {
  slug: string;
  onNavigate: (path: string) => void;
}) {
  const svc = SERVICES.find((s) => s.slug === slug) || SERVICES[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      <PageBreadcrumbs
        items={[
          { label: 'Services', path: '/services' },
          { label: svc.title },
        ]}
        onNavigate={onNavigate}
      />
      <button
        onClick={() => onNavigate('/services')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-ink-900 dark:hover:text-gold-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>All Services</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-6">
          <p className="font-mono text-xs text-gold-600 dark:text-gold-400 tracking-wider">
            Service {svc.index}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink-900 dark:text-white leading-tight">
            {svc.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {svc.intro}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigate(`/quote?service=${encodeURIComponent(svc.title)}`)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors"
            >
              <span>Request a Quotation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate(`/quote?service=${encodeURIComponent(svc.title)}&visit=1`)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-ink-700 text-ink-900 dark:text-white font-medium text-sm hover:border-gold-500 transition-colors"
            >
              <MapPin className="w-4 h-4 text-gold-600 dark:text-gold-400" />
              <span>Request a Site Visit</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900">
          <SafeImage src={svc.image || ''} alt={svc.title} aspectClass="aspect-[4/3]" />
          <div className="px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-ink-800">
            {svc.imageLabel}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60">
          <h2 className="font-display font-semibold text-lg text-ink-900 dark:text-white mb-4">
            Material Options
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            {svc.materials.map((m) => (
              <li key={m} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60">
          <h2 className="font-display font-semibold text-lg text-ink-900 dark:text-white mb-4">
            Possible Applications
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            {svc.applications.map((a) => (
              <li key={a} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60">
          <h2 className="font-display font-semibold text-lg text-ink-900 dark:text-white mb-4">
            Design Examples
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            {svc.designExamples.map((d) => (
              <li key={d} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Preview in 3D Link */}
      <div className="p-6 rounded-xl bg-ink-50 dark:bg-ink-900 border border-slate-200 dark:border-ink-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white">
            Explore Similar Designs in 3D
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Inspect stainless steel grades, finishes, and glass styles in our interactive 3D studio.
          </p>
        </div>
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
