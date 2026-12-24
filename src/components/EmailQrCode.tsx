import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Mail } from 'lucide-react';
import { BUSINESS_INFO } from '../config/business.ts';

export function EmailQrCode({
  variant = 'dark',
}: {
  variant?: 'dark' | 'light';
}) {
  const mailtoUri = `mailto:${BUSINESS_INFO.email}`;
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(mailtoUri, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 240,
      color: {
        dark: '#071324',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [mailtoUri]);

  const textPrimary = variant === 'dark' ? 'text-white' : 'text-ink-900 dark:text-white';
  const textSecondary = variant === 'dark' ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300';
  const cardCls =
    variant === 'dark'
      ? 'bg-ink-900/90 border-ink-700'
      : 'bg-white dark:bg-ink-900/80 border-slate-200 dark:border-ink-800';

  return (
    <div className={`inline-flex flex-col items-center p-4 rounded-xl border ${cardCls} text-center gap-2.5`}>
      <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200">
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR code to email ${BUSINESS_INFO.email}`}
            width={148}
            height={148}
            className="w-[148px] h-[148px] block"
            style={{ imageRendering: 'pixelated' }}
          />
        ) : (
          <div className="w-[148px] h-[148px] flex items-center justify-center bg-slate-100 text-slate-500 text-xs">
            Loading QR…
          </div>
        )}
      </div>
      <div className="space-y-1">
        <p className={`text-xs font-semibold tracking-wide uppercase inline-flex items-center gap-1.5 ${textPrimary}`}>
          <Mail className="w-3.5 h-3.5 text-gold-400" />
          <span>Scan to Email Us</span>
        </p>
        <a
          href={mailtoUri}
          className={`block text-xs hover:text-gold-400 transition-colors break-all ${textSecondary}`}
        >
          {BUSINESS_INFO.email}
        </a>
      </div>
    </div>
  );
}
