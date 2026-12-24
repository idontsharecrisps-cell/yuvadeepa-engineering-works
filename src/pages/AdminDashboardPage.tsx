import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Bell,
  Briefcase,
  DraftingCompass,
  FileSpreadsheet,
  FolderKanban,
  Image,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Settings,
  ShieldCheck,
  Users,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { db, makeSafeId } from '../lib/firebase.ts';
import { useAuth } from '../context/AuthContext.tsx';
import {
  BUSINESS_INFO,
  ENQUIRY_STATUSES,
  PORTFOLIO_CATEGORIES,
  PROJECT_STATUSES,
  type PortfolioCategory,
} from '../config/business.ts';
import { CadWorkspaceSection } from '../components/admin/CadWorkspaceSection.tsx';
import { QuotationManagerSection, type QuotationPrefill } from '../components/admin/QuotationManagerSection.tsx';
import type {
  AuditLogRecord,
  CadJobRecord,
  EnquiryRecord,
  NotificationRecord,
  PortfolioItemRecord,
  ProjectRecord,
  QuotationRecord,
  UserProfile,
} from '../types/models.ts';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'customers'
  | 'projects'
  | 'portfolio'
  | 'quotations'
  | 'cad'
  | 'approvals'
  | 'assistant'
  | 'settings'
  | 'notifications'
  | 'security';

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Customer Enquiries', icon: MessageSquare },
  { id: 'customers', label: 'Customer Info', icon: Users },
  { id: 'projects', label: 'Project Management', icon: FolderKanban },
  { id: 'portfolio', label: 'Portfolio & Media', icon: Image },
  { id: 'quotations', label: 'Quotations & PDF', icon: FileSpreadsheet },
  { id: 'cad', label: 'CAD Workspace', icon: DraftingCompass },
  { id: 'approvals', label: 'Drawing Approvals', icon: CheckCircle2 },
  { id: 'assistant', label: 'AI Assistant', icon: Briefcase },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Business Settings', icon: Settings },
  { id: 'security', label: 'Security & Audit', icon: Lock },
];

export function AdminDashboardPage() {
  const { user, isAdmin, authReady, signInWithGoogle, logout, getIdToken } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItemRecord[]>([]);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [cadJobs, setCadJobs] = useState<CadJobRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const [cadEnquiryId, setCadEnquiryId] = useState<string | null>(null);
  const [quotePrefill, setQuotePrefill] = useState<QuotationPrefill | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Portfolio add form
  const [newPortTitle, setNewPortTitle] = useState('');
  const [newPortCategory, setNewPortCategory] = useState<PortfolioCategory>('Stainless Steel');
  const [newPortType, setNewPortType] = useState<'image' | 'video'>('image');
  const [newPortUrl, setNewPortUrl] = useState('');
  const [newPortCaption, setNewPortCaption] = useState('');
  const [newPortLocation, setNewPortLocation] = useState('');

  // Project add form
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjCustomer, setNewProjCustomer] = useState('');
  const [newProjCategory, setNewProjCategory] = useState('Stainless Steel Handrails');

  // Proprietor AI prompt
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  // Settings
  const [defaultGst, setDefaultGst] = useState(18);
  const [quotePrefix, setQuotePrefix] = useState('YEW-Q-');
  const [defaultTerms, setDefaultTerms] = useState('Subject to on-site measurement verification.');

  const logAudit = async (action: string, targetType: string, targetId?: string) => {
    if (!user) return;
    try {
      const id = makeSafeId('aud');
      await setDoc(doc(db, 'auditLogs', id), {
        actorUid: user.uid,
        actorEmail: user.email || '',
        action: action.slice(0, 120),
        targetType,
        targetId: targetId || '',
        createdAt: serverTimestamp(),
      });
    } catch {
      // non-blocking
    }
  };

  const refreshAll = async () => {
    if (!isAdmin) return;
    const safeFetch = async <T,>(colName: string, setter: (rows: T[]) => void) => {
      try {
        const snap = await getDocs(query(collection(db, colName), limit(50)));
        setter(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) } as T)));
      } catch (err) {
        console.error(`Admin fetch failed for ${colName}:`, err);
      }
    };
    await Promise.all([
      safeFetch<EnquiryRecord>('enquiries', setEnquiries),
      safeFetch<UserProfile>('users', setCustomers),
      safeFetch<ProjectRecord>('projects', setProjects),
      safeFetch<PortfolioItemRecord>('portfolioItems', setPortfolio),
      safeFetch<QuotationRecord>('quotations', setQuotations),
      safeFetch<CadJobRecord>('cadJobs', setCadJobs),
      safeFetch<NotificationRecord>('notifications', setNotifications),
      safeFetch<AuditLogRecord>('auditLogs', setAuditLogs),
    ]);
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      void refreshAll();
    }
  }, [authReady, isAdmin]);

  if (!authReady) {
    return <div className="p-16 text-center text-slate-500">Verifying authorization…</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-5">
        <ShieldCheck className="w-10 h-10 text-gold-500 mx-auto" />
        <h1 className="text-2xl font-bold text-ink-900 dark:text-white">
          Private Proprietor Dashboard
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {user
            ? `Signed in as ${user.email}. This administration workspace is restricted strictly to the authorized proprietor account.`
            : 'Sign in with the authorized proprietor Google account to manage enquiries, quotations, projects, and CAD drawings.'}
        </p>
        {!user ? (
          <button
            onClick={() => void signInWithGoogle()}
            className="px-6 py-3 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm"
          >
            Sign In as Proprietor
          </button>
        ) : (
          <button
            onClick={() => void logout()}
            className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 text-sm font-medium text-ink-900 dark:text-white"
          >
            Switch Account
          </button>
        )}
      </div>
    );
  }

  const updateEnquiryStatus = async (enq: EnquiryRecord, status: string) => {
    await updateDoc(doc(db, 'enquiries', enq.id), { status, updatedAt: serverTimestamp() });
    await logAudit(`Updated enquiry ${enq.referenceNo} to ${status}`, 'enquiry', enq.id);
    setStatusMsg(`Updated ${enq.referenceNo} to ${status}.`);
    await refreshAll();
  };

  const addPortfolioItem = async () => {
    if (!newPortTitle.trim() || !newPortUrl.trim()) {
      setStatusMsg('Enter title and media URL.');
      return;
    }
    const id = makeSafeId('pf');
    await setDoc(doc(db, 'portfolioItems', id), {
      title: newPortTitle.trim(),
      category: newPortCategory,
      mediaType: newPortType,
      mediaUrl: newPortUrl.trim(),
      caption: newPortCaption.trim(),
      locationLabel: newPortLocation.trim() || BUSINESS_INFO.name.toUpperCase(),
      approved: false,
      isCompanyProject: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAudit(`Added portfolio item ${newPortTitle.trim()}`, 'portfolio', id);
    setNewPortTitle('');
    setNewPortUrl('');
    setNewPortCaption('');
    setStatusMsg('Added project media (pending approval before public display).');
    await refreshAll();
  };

  const togglePortfolioApproval = async (item: PortfolioItemRecord) => {
    await updateDoc(doc(db, 'portfolioItems', item.id), {
      approved: !item.approved,
      updatedAt: serverTimestamp(),
    });
    await logAudit(`${!item.approved ? 'Approved' : 'Unpublished'} portfolio item`, 'portfolio', item.id);
    await refreshAll();
  };

  const createProject = async () => {
    if (!newProjTitle.trim() || !newProjCustomer.trim()) return;
    const id = makeSafeId('prj');
    await setDoc(doc(db, 'projects', id), {
      projectCode: `PRJ-${String(Date.now()).slice(-4)}`,
      title: newProjTitle.trim(),
      customerName: newProjCustomer.trim(),
      category: newProjCategory,
      status: 'Enquiry Received',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    setNewProjTitle('');
    setNewProjCustomer('');
    await refreshAll();
  };

  const runProprietorAi = async () => {
    if (!aiPrompt.trim()) return;
    setAiBusy(true);
    try {
      const tok = await getIdToken();
      const res = await fetch('/api/ai/yuva-assist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
        },
        body: JSON.stringify({ message: aiPrompt, language: 'en', mode: 'proprietor' }),
      });
      const data = await res.json();
      setAiOutput(data.reply || data.error || 'No response.');
    } finally {
      setAiBusy(false);
    }
  };

  const saveSettings = async () => {
    await setDoc(doc(db, 'settings', 'business'), {
      defaultGstPercent: defaultGst,
      quotationPrefix: quotePrefix,
      defaultTerms,
      updatedAt: serverTimestamp(),
    });
    await logAudit('Updated business settings', 'settings', 'business');
    setStatusMsg('Business settings saved.');
  };

  const metricCards = [
    { label: 'New Enquiries', value: enquiries.filter((e) => e.status === 'New').length },
    { label: 'Pending Enquiries', value: enquiries.filter((e) => e.status !== 'Closed').length },
    { label: 'Site Visits', value: enquiries.filter((e) => e.siteVisitRequested).length },
    { label: 'Quotations', value: quotations.length },
    { label: 'Active Projects', value: projects.filter((p) => p.status !== 'Completed').length },
    { label: 'Completed Projects', value: projects.filter((p) => p.status === 'Completed').length },
    { label: 'CAD Jobs', value: cadJobs.length },
    { label: 'Drawings Awaiting Review', value: cadJobs.filter((c) => c.status !== 'Approved' && c.status !== 'Rejected').length },
  ];

  return (
    <div className="min-h-[82vh] max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 space-y-1">
        <div className="px-3 pb-4 mb-2 border-b border-slate-200 dark:border-ink-800">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            Proprietor Console
          </p>
          <p className="text-xs font-bold uppercase tracking-tight text-ink-900 dark:text-white leading-snug mt-1">
            {BUSINESS_INFO.name.toUpperCase()}
          </p>
          <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
        </div>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === item.id
                ? 'bg-ink-900 text-white dark:bg-gold-500 dark:text-ink-950'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-ink-900'
            }`}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </button>
        ))}
        <button
          onClick={() => void logout()}
          className="w-full flex items-center gap-2.5 px-3 py-2 mt-4 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 space-y-6">
        {statusMsg && (
          <div className="px-4 py-2.5 rounded-lg bg-ink-50 dark:bg-ink-900 border border-gold-400/50 text-sm text-ink-900 dark:text-gold-300 flex justify-between">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg(null)} className="text-xs underline">Dismiss</button>
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
                Operational Overview
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Live counts pulled directly from your Firestore database.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {metricCards.map((m) => (
                <div key={m.label} className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{m.label}</p>
                  <p className="text-3xl font-bold font-mono num-tabular text-ink-900 dark:text-gold-400 mt-1">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Customer Enquiries</h2>
            {enquiries.length === 0 ? (
              <p className="text-sm text-slate-500">No enquiries submitted yet.</p>
            ) : (
              enquiries.map((enq) => (
                <div key={enq.id} className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-gold-600 dark:text-gold-400">{enq.referenceNo} · {enq.service}</p>
                      <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white">{enq.customerName}</h3>
                      <p className="text-xs text-slate-500 num-tabular">{enq.phone} · {enq.email} · {enq.location}</p>
                    </div>
                    <select
                      value={enq.status}
                      onChange={(e) => void updateEnquiryStatus(enq, e.target.value)}
                      className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs"
                    >
                      {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{enq.description}</p>
                  {enq.approximateDimensions && (
                    <p className="text-xs text-slate-500">Approx. dimensions: {enq.approximateDimensions}</p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-ink-800">
                    <button
                      onClick={() => {
                        setCadEnquiryId(enq.id);
                        setTab('cad');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-xs font-semibold"
                    >
                      <DraftingCompass className="w-3.5 h-3.5" />
                      <span>Generate CAD Drawing</span>
                    </button>
                    <button
                      onClick={() => {
                        setQuotePrefill({
                          enquiryId: enq.id,
                          customerUid: enq.customerUid || null,
                          customerName: enq.customerName,
                          customerEmail: enq.email,
                          customerPhone: enq.phone,
                          customerLocation: enq.location,
                          service: enq.service,
                          materialSummary: enq.preferredMaterial,
                          dimensionsSummary: enq.approximateDimensions,
                        });
                        setTab('quotations');
                      }}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-ink-700 text-xs font-medium text-ink-900 dark:text-white"
                    >
                      Prepare Quotation
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'customers' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Customer Information</h2>
            <div className="overflow-x-auto border border-slate-200 dark:border-ink-800 rounded-xl bg-white dark:bg-ink-900/60 p-4">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-ink-800 text-slate-500">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.uid} className="border-b border-slate-100 dark:border-ink-800/60">
                      <td className="py-2.5 pr-4 font-medium">{c.displayName}</td>
                      <td className="py-2.5 pr-4">{c.email}</td>
                      <td className="py-2.5 capitalize">{c.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'projects' && (
          <div className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Project Management</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60">
              <input value={newProjTitle} onChange={(e) => setNewProjTitle(e.target.value)} placeholder="Project Title" className="px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs" />
              <input value={newProjCustomer} onChange={(e) => setNewProjCustomer(e.target.value)} placeholder="Customer Name" className="px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs" />
              <input value={newProjCategory} onChange={(e) => setNewProjCategory(e.target.value)} placeholder="Category" className="px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs" />
              <button onClick={() => void createProject()} className="px-4 py-2 rounded bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-xs font-semibold">
                Add Project
              </button>
            </div>
            <div className="space-y-3">
              {projects.map((p) => (
                <div key={p.id} className="p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-gold-600 dark:text-gold-400">{p.projectCode}</p>
                    <p className="font-display font-semibold text-ink-900 dark:text-white">{p.title}</p>
                    <p className="text-xs text-slate-500">{p.customerName} · {p.category}</p>
                  </div>
                  <select
                    value={p.status}
                    onChange={async (e) => {
                      await updateDoc(doc(db, 'projects', p.id), { status: e.target.value, updatedAt: serverTimestamp() });
                      await refreshAll();
                    }}
                    className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs"
                  >
                    {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'portfolio' && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
              Portfolio &amp; Media Approval
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60">
              <input value={newPortTitle} onChange={(e) => setNewPortTitle(e.target.value)} placeholder="Project Media Title" className="px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs" />
              <select value={newPortCategory} onChange={(e) => setNewPortCategory(e.target.value as PortfolioCategory)} className="px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs">
                {PORTFOLIO_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={newPortType} onChange={(e) => setNewPortType(e.target.value as 'image' | 'video')} className="px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs">
                <option value="image">Photograph</option>
                <option value="video">Video</option>
              </select>
              <input value={newPortUrl} onChange={(e) => setNewPortUrl(e.target.value)} placeholder="Media URL (https://...)" className="px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs" />
              <input value={newPortLocation} onChange={(e) => setNewPortLocation(e.target.value)} placeholder="Location Label" className="px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs" />
              <input value={newPortCaption} onChange={(e) => setNewPortCaption(e.target.value)} placeholder="Caption" className="px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs" />
              <button onClick={() => void addPortfolioItem()} className="sm:col-span-2 lg:col-span-3 px-4 py-2 rounded bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-xs font-semibold">
                Add Company Project Media (Unpublished Until Approved)
              </button>
            </div>
            <div className="space-y-2.5">
              {portfolio.map((item) => (
                <div key={item.id} className="p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-ink-900 dark:text-white">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.category} · {item.mediaType} · {item.approved ? 'Public' : 'Pending Approval'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => void togglePortfolioApproval(item)}
                      className={`px-3 py-1.5 rounded text-xs font-semibold ${
                        item.approved ? 'bg-slate-200 dark:bg-ink-800 text-ink-900 dark:text-white' : 'bg-gold-500 text-ink-950'
                      }`}
                    >
                      {item.approved ? 'Unpublish' : 'Approve Public'}
                    </button>
                    <button
                      onClick={async () => {
                        await deleteDoc(doc(db, 'portfolioItems', item.id));
                        await refreshAll();
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'quotations' && (
          <QuotationManagerSection
            prefill={quotePrefill}
            onClearPrefill={() => setQuotePrefill(null)}
            onLogAudit={logAudit}
          />
        )}

        {tab === 'cad' && (
          <CadWorkspaceSection
            enquiries={enquiries}
            selectedEnquiryId={cadEnquiryId}
            onSelectEnquiry={setCadEnquiryId}
            onTransferToQuotation={(p) => {
              setQuotePrefill(p);
              setTab('quotations');
            }}
            onLogAudit={logAudit}
          />
        )}

        {tab === 'approvals' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
              Drawing Review &amp; Approval Queue
            </h2>
            {cadJobs.length === 0 ? (
              <p className="text-sm text-slate-500">No CAD drawings waiting for review.</p>
            ) : (
              cadJobs.map((j) => (
                <div key={j.id} className="p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-gold-600 dark:text-gold-400">{j.id.slice(0, 14)} · Rev {j.revision}</p>
                    <p className="text-sm font-semibold text-ink-900 dark:text-white capitalize">
                      {j.railingType.replace('_', ' ')} — {j.confirmedLengthMm || '—'} mm ({j.status})
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setCadEnquiryId(j.enquiryId);
                        setTab('cad');
                      }}
                      className="px-3 py-1.5 rounded border border-slate-300 dark:border-ink-700 text-xs font-medium"
                    >
                      Open in CAD
                    </button>
                    <button
                      onClick={async () => {
                        await updateDoc(doc(db, 'cadJobs', j.id), { status: 'Approved', updatedAt: serverTimestamp() });
                        await logAudit(`Approved CAD drawing ${j.id}`, 'cadJob', j.id);
                        await refreshAll();
                      }}
                      className="px-3 py-1.5 rounded bg-gold-500 text-ink-950 text-xs font-semibold"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'assistant' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
              Yuva Assist — Proprietor Mode
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Use AI to organize enquiry notes, draft quotation descriptions, or review BOQ checklists. Final decisions stay with the proprietor.
            </p>
            <textarea
              rows={4}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Paste customer enquiry details or BOQ notes to organize…"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm"
            />
            <button
              onClick={() => void runProprietorAi()}
              disabled={aiBusy}
              className="px-5 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-sm font-semibold"
            >
              {aiBusy ? 'Organizing…' : 'Ask Yuva Assist'}
            </button>
            {aiOutput && (
              <div className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 whitespace-pre-wrap text-sm leading-relaxed">
                {aiOutput}
              </div>
            )}
          </div>
        )}

        {tab === 'notifications' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Notifications</h2>
            {notifications.length === 0 ? (
              <p className="text-sm text-slate-500">No notifications yet.</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className="p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 flex justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-ink-900 dark:text-white">{n.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
                  </div>
                  {!n.read && (
                    <button
                      onClick={async () => {
                        await updateDoc(doc(db, 'notifications', n.id), { read: true });
                        await refreshAll();
                      }}
                      className="text-xs text-gold-600 dark:text-gold-400 font-semibold shrink-0"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="space-y-5 max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Business Settings</h2>
            <div className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-ink-50 dark:bg-ink-900/60 text-xs space-y-1.5 font-mono">
              <p><strong>Business:</strong> {BUSINESS_INFO.name}</p>
              <p><strong>Proprietor:</strong> {BUSINESS_INFO.proprietor}</p>
              <p><strong>Address:</strong> {BUSINESS_INFO.address}</p>
              <p><strong>GSTIN:</strong> {BUSINESS_INFO.gstin}</p>
              <p><strong>Phones:</strong> {BUSINESS_INFO.phones.join(' / ')}</p>
              <p><strong>Email:</strong> {BUSINESS_INFO.email}</p>
            </div>
            <div className="space-y-3 p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 text-xs">
              <label className="block space-y-1">
                <span>Default GST %</span>
                <input type="number" value={defaultGst} onChange={(e) => setDefaultGst(Number(e.target.value) || 0)} className="w-32 px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-mono" />
              </label>
              <label className="block space-y-1">
                <span>Quotation Prefix</span>
                <input value={quotePrefix} onChange={(e) => setQuotePrefix(e.target.value)} className="w-48 px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-mono" />
              </label>
              <label className="block space-y-1">
                <span>Default Quotation Terms</span>
                <textarea rows={3} value={defaultTerms} onChange={(e) => setDefaultTerms(e.target.value)} className="w-full px-3 py-2 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900" />
              </label>
              <button onClick={() => void saveSettings()} className="px-4 py-2 rounded bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold">
                Save Defaults
              </button>
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
              Security &amp; Audit Logs
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Internal CAD drawings, admin notes, and unshared quotations are protected by Firestore Security Rules and server-side Firebase ID token verification.
            </p>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-ink-800 text-slate-500">
                    <th className="py-2 pr-4">Actor</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2">Target</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((l) => (
                    <tr key={l.id} className="border-b border-slate-100 dark:border-ink-800/60">
                      <td className="py-2 pr-4">{l.actorEmail || l.actorUid}</td>
                      <td className="py-2 pr-4">{l.action}</td>
                      <td className="py-2 font-mono">{l.targetType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
