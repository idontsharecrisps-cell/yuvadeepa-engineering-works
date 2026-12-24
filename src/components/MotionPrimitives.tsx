import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  kicker,
  title,
  description,
  align = 'left',
}: {
  kicker?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
}) {
  return (
    <div className={align === 'center' ? 'text-center max-w-2xl mx-auto mb-12' : 'max-w-2xl mb-12'}>
      {kicker && (
        <p className="text-xs font-semibold tracking-widest uppercase text-gold-600 dark:text-gold-400 mb-3">
          {kicker}
        </p>
      )}
      <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-ink-900 dark:text-white leading-tight">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {description}
        </p>
      )}
      <div
        className={`mt-5 h-[2px] w-14 bg-gold-500 dark:bg-gold-400 ${align === 'center' ? 'mx-auto' : ''}`}
        aria-hidden="true"
      />
    </div>
  );
}
