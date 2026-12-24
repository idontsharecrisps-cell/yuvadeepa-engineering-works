import { Phone, Mail, MapPin } from 'lucide-react';
import { BUSINESS_INFO } from '../config/business.ts';
import { EmailQrCode } from './EmailQrCode.tsx';

export function Footer({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <footer className="bg-ink-950 text-slate-300 border-t border-ink-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="space-y-4">
          <div className="font-display font-bold text-lg tracking-tight uppercase text-white leading-snug">
            {BUSINESS_INFO.name.toUpperCase()}
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Proprietor: {BUSINESS_INFO.proprietor}
          </p>
          <p className="text-xs font-mono text-gold-400 num-tabular">
            GSTIN: {BUSINESS_INFO.gstin}
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h3 className="font-display text-sm font-semibold text-white mb-4">Company</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              ['/about', 'About Us'],
              ['/services', 'Services'],
              ['/projects', 'Projects & Portfolio'],
              ['/materials', 'Materials & Finishes'],
              ['/capabilities', 'Engineering Capabilities'],
              ['/commercial-industrial', 'Commercial & Industrial'],
            ].map(([path, label]) => (
              <li key={path}>
                <button
                  onClick={() => onNavigate(path)}
                  className="text-slate-400 hover:text-gold-400 transition-colors"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Resources & Access */}
        <div>
          <h3 className="font-display text-sm font-semibold text-white mb-4">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              ['/material-comparison', 'Material Comparison'],
              ['/glass-comparison', 'Glass Types & Comparison'],
              ['/studio', '3D Visualisation Studio'],
              ['/knowledge', 'Knowledge Centre'],
              ['/quote', 'Request a Quotation'],
              ['/portal', 'Customer Portal'],
              ['/contact', 'Contact Us'],
            ].map(([path, label]) => (
              <li key={path}>
                <button
                  onClick={() => onNavigate(path)}
                  className="text-slate-400 hover:text-gold-400 transition-colors"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div className="space-y-3 text-sm">
          <h3 className="font-display text-sm font-semibold text-white mb-4">Official Contact</h3>
          <div className="flex items-start gap-2.5 text-slate-300">
            <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{BUSINESS_INFO.address}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Phone className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1 num-tabular">
              {BUSINESS_INFO.phones.map((num) => (
                <a key={num} href={`tel:${num}`} className="hover:text-gold-400 transition-colors">
                  {num}
                </a>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-gold-400 shrink-0" />
            <a
              href={`mailto:${BUSINESS_INFO.email}`}
              className="hover:text-gold-400 transition-colors break-all"
            >
              {BUSINESS_INFO.email}
            </a>
          </div>
        </div>
      </div>

      {/* Scannable Email QR Code Strip */}
      <div className="border-t border-ink-800/80 bg-ink-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left space-y-1 max-w-md">
            <h3 className="font-display text-sm font-semibold text-white">
              Quick Email Access
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Scan the QR code with your phone camera to open your email app addressed directly to {BUSINESS_INFO.name.toUpperCase()}.
            </p>
          </div>
          <EmailQrCode variant="dark" />
        </div>
      </div>

      <div className="border-t border-ink-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {BUSINESS_INFO.name.toUpperCase()}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <button onClick={() => onNavigate('/privacy')} className="hover:text-gold-400 transition-colors">
              Privacy Policy
            </button>
            <button onClick={() => onNavigate('/terms')} className="hover:text-gold-400 transition-colors">
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
