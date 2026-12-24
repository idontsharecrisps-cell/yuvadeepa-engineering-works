import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Menu, Moon, Sun, X, User, ShieldCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { BUSINESS_INFO, SERVICES } from '../config/business.ts';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, isAdmin } = useAuth();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [materialsOpen, setMaterialsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const servicesDropdownRef = useRef<HTMLDivElement>(null);
  const materialsDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (servicesDropdownRef.current && !servicesDropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
      if (materialsDropdownRef.current && !materialsDropdownRef.current.contains(e.target as Node)) {
        setMaterialsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const go = (path: string) => {
    setServicesOpen(false);
    setMaterialsOpen(false);
    setMobileOpen(false);
    onNavigate(path);
  };

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      active
        ? 'text-ink-900 dark:text-white border-gold-500 dark:border-gold-400'
        : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-ink-900 dark:hover:text-white hover:border-gold-400/60'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#071120]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Text-Only Full Brand Identity */}
        <button
          onClick={() => go('/')}
          className="text-left shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500 rounded-md"
        >
          <span className="font-display font-bold text-xs sm:text-sm xl:text-base tracking-tight uppercase text-ink-900 dark:text-white whitespace-nowrap">
            {BUSINESS_INFO.name.toUpperCase()}
          </span>
        </button>

        {/* Zone 2: Clean Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-5" aria-label="Main navigation">
          <button onClick={() => go('/')} className={navLinkClass(currentPath === '/')}>
            Home
          </button>

          <div className="relative" ref={servicesDropdownRef}>
            <button
              onClick={() => {
                setMaterialsOpen(false);
                setServicesOpen((prev) => !prev);
              }}
              className={`${navLinkClass(currentPath.startsWith('/services'))} inline-flex items-center gap-1`}
              aria-expanded={servicesOpen}
            >
              <span>Services</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} />
            </button>

            {servicesOpen && (
              <div className="absolute left-0 top-full mt-2 w-80 max-h-[75vh] overflow-y-auto bg-white dark:bg-ink-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-2 z-50">
                <button
                  onClick={() => go('/services')}
                  className="w-full text-left px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400 hover:bg-slate-50 dark:hover:bg-ink-800/70 transition-colors"
                >
                  All 10 Services Overview
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                {SERVICES.map((svc) => (
                  <button
                    key={svc.id}
                    onClick={() => go(`/services/${svc.slug}`)}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-ink-800/70 hover:text-ink-900 dark:hover:text-white flex items-center gap-3 transition-colors"
                  >
                    <span className="font-mono text-xs text-gold-600 dark:text-gold-400 shrink-0">{svc.index}</span>
                    <span className="truncate">{svc.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative" ref={materialsDropdownRef}>
            <button
              onClick={() => {
                setServicesOpen(false);
                setMaterialsOpen((prev) => !prev);
              }}
              className={`${navLinkClass(
                currentPath === '/materials' ||
                  currentPath === '/material-comparison' ||
                  currentPath === '/glass-comparison'
              )} inline-flex items-center gap-1`}
              aria-expanded={materialsOpen}
            >
              <span>Materials</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${materialsOpen ? 'rotate-180' : ''}`} />
            </button>

            {materialsOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-ink-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-2 z-50">
                <button
                  onClick={() => go('/materials')}
                  className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-ink-800/70 hover:text-ink-900 dark:hover:text-white transition-colors"
                >
                  <span className="block font-medium">Materials &amp; Finishes</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Overview of steel, glass &amp; aluminium</span>
                </button>
                <button
                  onClick={() => go('/material-comparison')}
                  className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-ink-800/70 hover:text-ink-900 dark:hover:text-white transition-colors"
                >
                  <span className="block font-medium">Material Comparison</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">SS 304 vs SS 316 &amp; surface finishes</span>
                </button>
                <button
                  onClick={() => go('/glass-comparison')}
                  className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-ink-800/70 hover:text-ink-900 dark:hover:text-white transition-colors"
                >
                  <span className="block font-medium">Glass Types &amp; Comparison</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Clear, tinted, frosted, toughened &amp; laminated</span>
                </button>
              </div>
            )}
          </div>

          <button onClick={() => go('/studio')} className={navLinkClass(currentPath === '/studio')}>
            3D Studio
          </button>
          <button onClick={() => go('/projects')} className={navLinkClass(currentPath === '/projects')}>
            Projects
          </button>
          <button onClick={() => go('/contact')} className={navLinkClass(currentPath === '/contact')}>
            Contact
          </button>
        </nav>

        {/* Zone 3: Theme Switcher, Account & Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-ink-900 dark:text-gold-400 hover:bg-slate-100 dark:hover:bg-ink-800 transition-colors shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => go(isAdmin ? '/admin' : '/portal')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-ink-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-ink-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {isAdmin ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-gold-500" />
                <span>Dashboard</span>
              </>
            ) : (
              <>
                <User className="w-3.5 h-3.5" />
                <span>{user ? 'Portal' : 'Login'}</span>
              </>
            )}
          </button>

          <button
            onClick={() => go('/quote')}
            className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg bg-ink-900 text-white hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950 dark:hover:bg-gold-400 transition-colors whitespace-nowrap shrink-0"
          >
            Request a Quote
          </button>

          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-ink-900 dark:text-white"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-ink-950 max-h-[75vh] overflow-y-auto px-4 py-4 space-y-1">
          {[
            ['/', 'Home'],
            ['/about', 'About Us'],
            ['/services', 'Services'],
            ['/projects', 'Projects & Portfolio'],
            ['/materials', 'Materials & Finishes'],
            ['/material-comparison', 'Material Comparison'],
            ['/glass-comparison', 'Glass Types & Comparison'],
            ['/studio', '3D Visualisation Studio'],
            ['/capabilities', 'Engineering Capabilities'],
            ['/commercial-industrial', 'Commercial & Industrial'],
            ['/knowledge', 'Knowledge Centre'],
            ['/contact', 'Contact Us'],
          ].map(([path, label]) => (
            <button
              key={path}
              onClick={() => go(path)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentPath === path
                  ? 'bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-gold-400'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-ink-900'
              }`}
            >
              {label}
            </button>
          ))}
          <div className="pt-3 mt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2">
            <button
              onClick={() => go('/portal')}
              className="px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-ink-900 dark:text-white"
            >
              {user ? 'Customer Portal' : 'Login / Portal'}
            </button>
            <button
              onClick={() => go('/quote')}
              className="px-3 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-sm font-semibold"
            >
              Request Quote
            </button>
          </div>
          {isAdmin && (
            <button
              onClick={() => go('/admin')}
              className="mt-2 w-full px-3 py-2.5 rounded-lg bg-gold-100 dark:bg-ink-800 text-ink-900 dark:text-gold-300 text-sm font-semibold"
            >
              Dashboard
            </button>
          )}
        </div>
      )}
    </header>
  );
}
