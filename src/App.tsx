import { useEffect, useState, Component, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { YuvaAssistWidget } from './components/YuvaAssistWidget.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { ServiceDetailPage } from './pages/ServiceDetailPage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { MaterialsPage } from './pages/MaterialsPage.tsx';
import { MaterialComparisonPage } from './pages/MaterialComparisonPage.tsx';
import { GlassComparisonPage } from './pages/GlassComparisonPage.tsx';
import { CapabilitiesPage } from './pages/CapabilitiesPage.tsx';
import { CommercialSolutionsPage } from './pages/CommercialSolutionsPage.tsx';
import { KnowledgeCentrePage } from './pages/KnowledgeCentrePage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { QuoteRequestPage } from './pages/QuoteRequestPage.tsx';
import { Studio3DPage } from './pages/Studio3DPage.tsx';
import { CustomerPortalPage } from './pages/CustomerPortalPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 text-center bg-white dark:bg-[#071120] text-ink-900 dark:text-white">
          <div className="max-w-md space-y-4">
            <h1 className="font-display text-2xl font-bold">Something went wrong</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Please reload the page or return to the homepage.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-sm font-semibold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function getHashPath(): string {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  return raw.split('?')[0] || '/';
}

function RouterShell() {
  const [path, setPath] = useState<string>(getHashPath);

  useEffect(() => {
    const onHashChange = () => {
      setPath(getHashPath());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: string) => {
    window.location.hash = next.startsWith('/') ? next : `/${next}`;
  };

  const renderPage = () => {
    if (path === '/' || path === '') return <HomePage onNavigate={navigate} />;
    if (path === '/about') return <AboutPage onNavigate={navigate} />;
    if (path === '/services') return <ServicesPage onNavigate={navigate} />;
    if (path.startsWith('/services/')) {
      return <ServiceDetailPage slug={path.replace('/services/', '')} onNavigate={navigate} />;
    }
    if (path === '/projects') return <ProjectsPage onNavigate={navigate} />;
    if (path === '/materials') return <MaterialsPage onNavigate={navigate} />;
    if (path === '/material-comparison') return <MaterialComparisonPage onNavigate={navigate} />;
    if (path === '/glass-comparison') return <GlassComparisonPage onNavigate={navigate} />;
    if (path === '/capabilities') return <CapabilitiesPage onNavigate={navigate} />;
    if (path === '/commercial-industrial') return <CommercialSolutionsPage onNavigate={navigate} />;
    if (path === '/knowledge') return <KnowledgeCentrePage onNavigate={navigate} />;
    if (path === '/contact') return <ContactPage onNavigate={navigate} />;
    if (path === '/quote') return <QuoteRequestPage onNavigate={navigate} />;
    if (path === '/studio') return <Studio3DPage onNavigate={navigate} />;
    if (path === '/portal') return <CustomerPortalPage onNavigate={navigate} />;
    if (path === '/admin') return <AdminDashboardPage />;
    if (path === '/privacy') return <LegalPage type="privacy" />;
    if (path === '/terms') return <LegalPage type="terms" />;
    return <HomePage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#071120] text-slate-900 dark:text-slate-100 transition-colors">
      <Header currentPath={path} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer onNavigate={navigate} />
      <YuvaAssistWidget onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <AuthProvider>
            <RouterShell />
          </AuthProvider>
        </ThemeProvider>
      </MotionConfig>
    </AppErrorBoundary>
  );
}
