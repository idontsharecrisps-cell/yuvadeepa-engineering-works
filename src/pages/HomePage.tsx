import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Layers,
  Shield,
  Wrench,
  FileCheck2,
  MapPin,
} from 'lucide-react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import {
  BUSINESS_INFO,
  FABRICATION_STEPS,
  ILLUSTRATIVE_GALLERY_ITEMS,
  MATERIALS_CATALOG,
  PORTFOLIO_CATEGORIES,
  SERVICES,
  type PortfolioCategory,
} from '../config/business.ts';
import { HeroRailing3D } from '../components/HeroRailing3D.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { Reveal, SectionHeader } from '../components/MotionPrimitives.tsx';
import type { PortfolioItemRecord } from '../types/models.ts';

export function HomePage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [activeCategory, setActiveCategory] = useState<'All' | PortfolioCategory>('All');
  const [companyProjects, setCompanyProjects] = useState<PortfolioItemRecord[]>([]);

  useEffect(() => {
    const loadApproved = async () => {
      try {
        const q = query(
          collection(db, 'portfolioItems'),
          where('approved', '==', true),
          limit(12)
        );
        const snap = await getDocs(q);
        setCompanyProjects(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioItemRecord, 'id'>) }))
        );
      } catch {
        // Public page gracefully falls back to clearly labelled illustrative references
      }
    };
    void loadApproved();
  }, []);

  const galleryItems = [
    ...companyProjects.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      mediaUrl: p.mediaUrl,
      caption: p.caption || '',
      label: p.locationLabel || BUSINESS_INFO.name.toUpperCase(),
      isCompanyProject: true,
    })),
    ...ILLUSTRATIVE_GALLERY_ITEMS.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      mediaUrl: r.mediaUrl,
      caption: r.caption,
      label: 'Illustrative Reference',
      isCompanyProject: false,
    })),
  ].filter((item) => activeCategory === 'All' || item.category === activeCategory);

  return (
    <div>
      {/* SECTION 1 — Animated 3D Engineering Hero */}
      <section className="relative bg-ink-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-blueprint-dark opacity-70 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tight uppercase text-white leading-[1.08]"
            >
              {BUSINESS_INFO.name.toUpperCase()}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06 }}
              className="text-xs font-semibold tracking-widest uppercase text-gold-400"
            >
              Oragadam · Chennai · Fabrication &amp; Railings
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-100 leading-snug"
            >
              Precision Railings &amp; Structural Fabrication
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-lg"
            >
              Delivering stainless steel handrails, toughened glass railings, staircase systems, and industrial steel fabrication built to project drawings.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <button
                onClick={() => onNavigate('/quote')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500 text-ink-950 font-semibold text-sm hover:bg-gold-400 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Request a Quotation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('/services')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-600 text-white font-medium text-sm hover:border-gold-400 hover:text-gold-300 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Our Services</span>
              </button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="lg:col-span-7"
          >
            <HeroRailing3D />
          </motion.div>
        </div>
      </section>

      {/* SECTION 2 — 10 Services Overview */}
      <section className="py-20 bg-white dark:bg-[#071120] border-b border-slate-200/70 dark:border-ink-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeader
              kicker="Our Capabilities"
              title="Ten Core Engineering Services"
              description="Explore dedicated architectural railing, stainless steel gate, and custom fabrication solutions tailored to residential, commercial, and industrial sites."
            />
            <button
              onClick={() => onNavigate('/services')}
              className="mb-12 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900 dark:text-gold-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>View All Services</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {SERVICES.map((svc, idx) => (
              <Reveal key={svc.id} delay={idx * 0.04}>
                <article
                  onClick={() => onNavigate(`/services/${svc.slug}`)}
                  className="group h-full flex flex-col cursor-pointer rounded-xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/70 hover:border-gold-500 dark:hover:border-gold-400 transition-colors"
                >
                  <div className="overflow-hidden">
                    <SafeImage
                      src={svc.image || ''}
                      alt={svc.title}
                      className="transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs font-mono text-gold-600 dark:text-gold-400 mb-1.5">
                      {svc.index}
                    </p>
                    <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white leading-snug">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                      {svc.shortDescription}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-ink-800 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-900 dark:text-gold-400 group-hover:gap-2.5 transition-all">
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3 — Featured Projects & Reference Gallery */}
      <section className="py-20 bg-ink-50 dark:bg-ink-950 border-b border-slate-200/70 dark:border-ink-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <SectionHeader
              kicker="Visual Portfolio"
              title="Featured Work & Design References"
              description="Approved company project photographs are marked clearly alongside illustrative architectural design references."
            />
            <div className="flex flex-wrap items-center gap-1.5 mb-2 lg:mb-12">
              {(['All', ...PORTFOLIO_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === cat
                      ? 'bg-ink-900 text-white dark:bg-gold-500 dark:text-ink-950'
                      : 'bg-white dark:bg-ink-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-ink-800 hover:border-gold-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className={`grid grid-cols-1 sm:grid-cols-2 ${activeCategory === 'All' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-6`}>
            {galleryItems.slice(0, activeCategory === 'All' ? 4 + companyProjects.length : 6).map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.05}>
                <div
                  onClick={() => onNavigate('/projects')}
                  className="group cursor-pointer rounded-xl overflow-hidden bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 hover:border-gold-500 transition-colors"
                >
                  <div className="overflow-hidden">
                    <SafeImage
                      src={item.mediaUrl}
                      alt={item.title}
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span>{item.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className={item.isCompanyProject ? 'text-gold-600 dark:text-gold-400 font-medium' : ''}>
                        {item.label}
                      </span>
                    </p>
                    <h3 className="mt-1 font-display font-semibold text-base text-ink-900 dark:text-white">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — Materials & Finishes Preview */}
      <section className="py-20 bg-white dark:bg-[#071120] border-b border-slate-200/70 dark:border-ink-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeader
              kicker="Materials & Finishes"
              title="Stainless Steel, Glass & Aluminium"
              description="Final material grades and finishes are selected jointly based on site exposure and project requirements."
            />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-6 md:mb-12">
              <button
                onClick={() => onNavigate('/material-comparison')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900 dark:text-gold-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>SS Grades &amp; Finishes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('/glass-comparison')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900 dark:text-gold-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Glass Types Comparison</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('/materials')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-ink-900 dark:hover:text-white whitespace-nowrap shrink-0"
              >
                <span>All Materials</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {MATERIALS_CATALOG.slice(0, 4).map((m, idx) => (
              <Reveal key={m.name} delay={idx * 0.05}>
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60">
                  <div className="h-28 w-full" style={{ background: m.swatchStyle }} />
                  <div className="p-5">
                    <p className="text-xs text-gold-600 dark:text-gold-400 font-medium">{m.group}</p>
                    <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white mt-0.5">
                      {m.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {m.summary}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — Fabrication Process Visualisation & Why Choose Us */}
      <section className="py-20 bg-ink-50 dark:bg-ink-950 border-b border-slate-200/70 dark:border-ink-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <SectionHeader
              kicker="Workflow Illustration"
              title="Typical Fabrication Sequence"
              description="Illustrative workflow demonstrating how custom railing and steel assemblies move from material selection to installation."
            />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {FABRICATION_STEPS.map((st, idx) => (
                <Reveal key={st.step} delay={idx * 0.05}>
                  <div className="p-4 h-full rounded-xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800">
                    <p className="font-mono text-xs text-gold-600 dark:text-gold-400 mb-2">
                      {st.step}
                    </p>
                    <h3 className="font-display font-semibold text-sm text-ink-900 dark:text-white">
                      {st.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {st.desc}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Compass, title: 'Custom-Fit Fabrication', desc: 'Built around verified site dimensions and architectural angles.' },
              { icon: Layers, title: 'Multiple Material Options', desc: 'SS 304, SS 316, toughened & laminated glass, and aluminium.' },
              { icon: FileCheck2, title: 'Manual Quotation Review', desc: 'Every quotation is prepared and verified directly by the proprietor.' },
              { icon: Shield, title: 'Direct Communication', desc: 'Track enquiries, approved quotations, and project updates through the customer portal.' },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 space-y-2.5"
              >
                <item.icon className="w-5 h-5 text-gold-600 dark:text-gold-400" />
                <h3 className="font-display font-semibold text-base text-ink-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 — Enquiry Call to Action */}
      <section className="py-20 bg-ink-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-blueprint-dark opacity-50 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            Start Your Project
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Share Site Photos or Drawings for a Tailored Quotation
          </h2>
          <p className="text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Submit your requirements online, preview railing concepts in 3D, or request a site measurement visit in Chennai and surrounding areas.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('/quote')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500 text-ink-950 font-semibold text-sm hover:bg-gold-400 transition-colors"
            >
              <Wrench className="w-4 h-4" />
              <span>Request a Quotation</span>
            </button>
            <button
              onClick={() => onNavigate('/quote?visit=1')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-gold-400/70 text-gold-300 font-medium text-sm hover:bg-gold-500/10 transition-colors"
            >
              <MapPin className="w-4 h-4" />
              <span>Request a Site Visit</span>
            </button>
            <button
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-500 text-white font-medium text-sm hover:border-white transition-colors"
            >
              <span>Contact Us</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
