import { MapPin, Phone, Mail, ArrowRight } from 'lucide-react';
import { BUSINESS_INFO } from '../config/business.ts';
import { SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';
import { EmailQrCode } from '../components/EmailQrCode.tsx';

export function ContactPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=79.920%2C12.818%2C79.974%2C12.858&layer=mapnik&marker=${BUSINESS_INFO.coordinates.lat}%2C${BUSINESS_INFO.coordinates.lng}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageBreadcrumbs items={[{ label: 'Contact Us' }]} onNavigate={onNavigate} />
      <SectionHeader
        kicker="Contact Us"
        title={BUSINESS_INFO.name}
        description="Reach our workshop directly by phone or email, or submit site details and photographs online for a quotation or site visit."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-5">
            <div>
              <p className="text-xs font-medium text-gold-600 dark:text-gold-400 mb-1">Proprietor</p>
              <p className="font-display font-semibold text-lg text-ink-900 dark:text-white">
                {BUSINESS_INFO.proprietor}
              </p>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gold-600 dark:text-gold-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">Address</p>
                <p className="text-sm text-ink-900 dark:text-slate-100 leading-relaxed">
                  {BUSINESS_INFO.address}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-gold-600 dark:text-gold-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Contact Numbers</p>
                <div className="flex flex-col gap-1 num-tabular">
                  {BUSINESS_INFO.phones.map((num) => (
                    <a
                      key={num}
                      href={`tel:${num}`}
                      className="text-sm font-medium text-ink-900 dark:text-white hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
                    >
                      {num}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-gold-600 dark:text-gold-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">Official Email</p>
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="text-sm font-medium text-ink-900 dark:text-white hover:text-gold-600 dark:hover:text-gold-400 transition-colors break-all"
                >
                  {BUSINESS_INFO.email}
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-ink-800">
              <p className="text-xs font-mono text-slate-600 dark:text-slate-300 num-tabular">
                GSTIN: {BUSINESS_INFO.gstin}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-ink-800">
              <EmailQrCode variant="light" />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('/quote')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors"
            >
              <span>Request a Quotation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('/quote?visit=1')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-ink-700 text-ink-900 dark:text-white font-medium text-sm hover:border-gold-500 transition-colors"
            >
              <span>Request Site Visit</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-slate-100 dark:bg-ink-900 min-h-[380px] flex flex-col">
          <iframe
            title="Yuvadeepa Engineering Works — Oragadam, Chennai location map"
            src={mapUrl}
            className="w-full flex-1 min-h-[360px] border-0"
            loading="lazy"
          />
          <p className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-ink-950 border-t border-slate-200 dark:border-ink-800">
            Map centred on Oragadam, Chennai – 600 053 (OpenStreetMap).
          </p>
        </div>
      </div>
    </div>
  );
}
