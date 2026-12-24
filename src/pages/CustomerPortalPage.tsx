import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  limit,
  query,
  where,
  updateDoc,
  doc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Download, FileText, LogOut, Plus, ShieldCheck, Upload } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { useAuth } from '../context/AuthContext.tsx';
import type { EnquiryRecord, ProjectRecord, QuotationRecord } from '../types/models.ts';
import { SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';

export function CustomerPortalPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { user, isAdmin, authReady, authError, signInWithGoogle, logout, getIdToken } = useAuth();
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [messageInput, setMessageInput] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const loadCustomerData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const enqQ = query(collection(db, 'enquiries'), where('customerUid', '==', user.uid), limit(30));
      const enqSnap = await getDocs(enqQ);
      setEnquiries(enqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryRecord, 'id'>) })));

      const qtQ = query(
        collection(db, 'quotations'),
        where('customerUid', '==', user.uid),
        where('sharedWithCustomer', '==', true),
        limit(30)
      );
      const qtSnap = await getDocs(qtQ);
      setQuotations(qtSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuotationRecord, 'id'>) })));

      const prQ = query(collection(db, 'projects'), where('customerUid', '==', user.uid), limit(30));
      const prSnap = await getDocs(prQ);
      setProjects(prSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectRecord, 'id'>) })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'customer-portal');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && user) {
      void loadCustomerData();
    }
  }, [authReady, user?.uid]);

  const downloadQuotationPdf = async (q: QuotationRecord) => {
    try {
      const tok = await getIdToken();
      const res = await fetch('/api/quotations/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
        },
        body: JSON.stringify({
          quotationNumber: q.quotationNumber,
          revision: q.revision,
          dateStr: new Date().toLocaleDateString('en-IN'),
          customerName: q.customerName,
          customerPhone: q.customerPhone,
          customerEmail: q.customerEmail,
          customerLocation: q.customerLocation,
          service: q.service,
          materialSummary: q.materialSummary,
          dimensionsSummary: q.dimensionsSummary,
          gstPercent: q.gstPercent,
          subtotal: q.subtotal,
          taxAmount: q.taxAmount,
          grandTotal: q.grandTotal,
          status: q.status,
          sharedWithCustomer: q.sharedWithCustomer,
          customerUid: q.customerUid || null,
          lineItems: q.lineItems || [],
          advanceStageNote: q.advanceStageNote,
          progressStageNote: q.progressStageNote,
          finalStageNote: q.finalStageNote,
          terms: q.terms,
        }),
      });
      if (!res.ok) throw new Error('Unable to download PDF');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${q.quotationNumber}_rev${q.revision}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setNotice('Could not download quotation PDF right now.');
    }
  };

  const addFollowUpNote = async (enq: EnquiryRecord) => {
    const extra = (messageInput[enq.id] || '').trim();
    if (!extra) return;
    try {
      const combined = [enq.additionalNotes || '', `[Customer]: ${extra}`].filter(Boolean).join('\n').slice(0, 1480);
      await updateDoc(doc(db, 'enquiries', enq.id), {
        additionalNotes: combined,
        updatedAt: serverTimestamp(),
      });
      setMessageInput((p) => ({ ...p, [enq.id]: '' }));
      setNotice(`Added note to ${enq.referenceNo}.`);
      await loadCustomerData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enq.id}`);
    }
  };

  const uploadAdditionalFile = async (enq: EnquiryRecord, file: File) => {
    try {
      const tok = await getIdToken();
      const fd = new FormData();
      fd.append('file', file);
      fd.append('enquiryId', enq.id);
      fd.append('category', file.type.startsWith('image/') ? 'site_photo' : 'drawing');
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: tok ? { Authorization: `Bearer ${tok}` } : undefined,
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      await setDoc(doc(db, 'enquiries', enq.id, 'files', data.fileId), {
        fileId: data.fileId,
        enquiryId: enq.id,
        customerUid: user?.uid || null,
        originalName: data.originalName.slice(0, 200),
        mimeType: data.mimeType.slice(0, 100),
        sizeBytes: data.sizeBytes,
        category: data.category,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'enquiries', enq.id), {
        fileCount: (enq.fileCount || 0) + 1,
        updatedAt: serverTimestamp(),
      });
      setNotice(`Uploaded "${file.name}" to ${enq.referenceNo}.`);
      await loadCustomerData();
    } catch (err: unknown) {
      setNotice(err instanceof Error ? err.message : 'File upload failed.');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-slate-500 dark:text-slate-400">
        Checking account session…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 sm:py-16 space-y-6">
        <PageBreadcrumbs items={[{ label: 'Customer Portal' }]} onNavigate={onNavigate} />
        <div className="text-center space-y-6">
        <SectionHeader
          align="center"
          kicker="Customer Portal"
          title="Sign in to Manage Your Enquiries"
          description="View your submitted enquiries, upload additional site details, track project updates, and download approved quotations shared with you."
        />
        {authError && (
          <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-lg">
            {authError}
          </p>
        )}
        <button
          onClick={() => void signInWithGoogle()}
          className="w-full py-3 px-6 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 transition-colors"
        >
          Continue with Google
        </button>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Your enquiries and quotations remain private to your account. Internal engineering and CAD files are restricted to the proprietor.
        </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      <PageBreadcrumbs items={[{ label: 'Customer Portal' }]} onNavigate={onNavigate} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-ink-800 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            Customer Portal
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink-900 dark:text-white mt-1">
            {user.displayName || user.email}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <button
              onClick={() => onNavigate('/admin')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-ink-950 font-semibold text-xs"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Proprietor Dashboard</span>
            </button>
          )}
          <button
            onClick={() => onNavigate('/quote')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ink-900 dark:bg-white text-white dark:text-ink-950 font-semibold text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Enquiry</span>
          </button>
          <button
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-ink-700 text-slate-700 dark:text-slate-300 text-xs font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-3 rounded-lg bg-ink-50 dark:bg-ink-900 border border-gold-400/50 text-sm text-ink-900 dark:text-gold-300">
          {notice}
        </div>
      )}

      {loading && <p className="text-sm text-slate-500 dark:text-slate-400">Loading your records…</p>}

      {/* My Enquiries */}
      <section className="space-y-4">
        <h2 className="font-display font-semibold text-xl text-ink-900 dark:text-white">My Enquiries</h2>
        {enquiries.length === 0 ? (
          <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 text-sm text-slate-500 dark:text-slate-400">
            No enquiries linked to your account yet. Click “New Enquiry” to submit a project.
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-gold-600 dark:text-gold-400">{enq.referenceNo} · {enq.status}</p>
                    <h3 className="font-display font-semibold text-lg text-ink-900 dark:text-white">{enq.service}</h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {enq.location} · {enq.fileCount || 0} file(s)
                  </p>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{enq.description}</p>
                {enq.additionalNotes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 whitespace-pre-wrap bg-slate-50 dark:bg-ink-950/60 p-3 rounded-lg">
                    {enq.additionalNotes}
                  </p>
                )}
                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <input
                    value={messageInput[enq.id] || ''}
                    onChange={(e) => setMessageInput((p) => ({ ...p, [enq.id]: e.target.value }))}
                    placeholder="Add additional project notes or reply…"
                    className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-slate-900 dark:text-white"
                  />
                  <button
                    onClick={() => void addFollowUpNote(enq)}
                    className="px-3.5 py-2 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-xs font-semibold"
                  >
                    Send Update
                  </button>
                  <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-ink-700 text-xs font-medium text-ink-900 dark:text-white cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Add File</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadAdditionalFile(enq, f);
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Shared Approved Quotations */}
      <section className="space-y-4">
        <h2 className="font-display font-semibold text-xl text-ink-900 dark:text-white">Shared Quotations</h2>
        {quotations.length === 0 ? (
          <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 text-sm text-slate-500 dark:text-slate-400">
            No quotations have been shared with your account yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quotations.map((q) => (
              <div
                key={q.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-mono text-xs text-gold-600 dark:text-gold-400">
                    {q.quotationNumber} Rev {q.revision} · {q.status}
                  </p>
                  <h3 className="font-display font-semibold text-base text-ink-900 dark:text-white">{q.service}</h3>
                  <p className="text-sm font-mono num-tabular text-slate-700 dark:text-slate-300">
                    INR {q.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <button
                  onClick={() => void downloadQuotationPdf(q)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 text-xs font-semibold shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Project Progress */}
      <section className="space-y-4">
        <h2 className="font-display font-semibold text-xl text-ink-900 dark:text-white">Project Progress</h2>
        {projects.length === 0 ? (
          <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 text-sm text-slate-500 dark:text-slate-400">
            Active projects assigned to your account will appear here.
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((p) => (
              <div
                key={p.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gold-500" />
                    <span className="font-display font-semibold text-ink-900 dark:text-white">{p.title}</span>
                  </div>
                  <span className="text-xs font-mono text-gold-600 dark:text-gold-400">{p.status}</span>
                </div>
                {p.customerVisibleUpdate && (
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{p.customerVisibleUpdate}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
