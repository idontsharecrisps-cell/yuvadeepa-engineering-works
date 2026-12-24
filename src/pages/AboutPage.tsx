import { BUSINESS_INFO, GENERATED_MEDIA } from '../config/business.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';
import { MapPin, Phone, Mail } from 'lucide-react';

export function AboutPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <PageBreadcrumbs items={[{ label: 'About Us' }]} onNavigate={onNavigate} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <SectionHeader
            kicker="About Us"
            title={BUSINESS_INFO.name.toUpperCase()}
            description={`Led by Proprietor ${BUSINESS_INFO.proprietor}, serving residential, commercial, and industrial fabrication requirements from Oragadam, Chennai.`}
          />
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Our workshop undertakes custom fabrication and site installation for stainless steel handrails, glass railings, staircase systems, safety balustrades, structural steel assemblies, and industrial platforms.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Every enquiry is reviewed personally using site photographs, customer drawings, and verified measurements before issuing a manual quotation.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigate('/services')}
              className="px-5 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors"
            >
              Explore Services
            </button>
            <button
              onClick={() => onNavigate('/contact')}
              className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 text-ink-900 dark:text-white font-medium text-sm hover:border-gold-500 transition-colors"
            >
              Contact Office
            </button>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-ink-800">
          <SafeImage
            src={GENERATED_MEDIA.weldingProcess}
            alt="Precision TIG welding fabrication process illustration"
            aspectClass="aspect-[16/10]"
          />
          <p className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-ink-900">
            Illustrative reference — metal fabrication and TIG welding process.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-2">
          <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white">Core Activities</h3>
          <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
            <li>Architectural SS &amp; glass railings</li>
            <li>Staircase &amp; balcony balustrades</li>
            <li>Structural steel framing &amp; trusses</li>
            <li>Industrial walkways &amp; safety guards</li>
          </ul>
        </div>
        <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-2">
          <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white">Materials Handled</h3>
          <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
            <li>Stainless Steel SS 304 &amp; SS 316</li>
            <li>Mirror, Matte &amp; Brushed finishes</li>
            <li>Toughened &amp; Laminated Glass</li>
            <li>Aluminium &amp; Structural Mild Steel</li>
          </ul>
        </div>
        <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-2">
          <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white">Business Details</h3>
          <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0 mt-0.5" />
              <span>{BUSINESS_INFO.address}</span>
            </p>
            <p className="flex items-center gap-2 num-tabular">
              <Phone className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
              <span>{BUSINESS_INFO.phones.join(' / ')}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
              <span className="break-all">{BUSINESS_INFO.email}</span>
            </p>
            <p className="font-mono text-xs text-ink-900 dark:text-gold-400 pt-1">
              GSTIN: {BUSINESS_INFO.gstin}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
