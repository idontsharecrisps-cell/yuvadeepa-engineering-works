import { useState, useEffect, type FormEvent } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Loader2, Upload, X } from 'lucide-react';
import { db, makeSafeId, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { SERVICES } from '../config/business.ts';
import { SectionHeader } from '../components/MotionPrimitives.tsx';
import { PageBreadcrumbs } from '../components/PageBreadcrumbs.tsx';

export function QuoteRequestPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { user, getIdToken } = useAuth();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [service, setService] = useState(SERVICES[0].title);
  const [preferredMaterial, setPreferredMaterial] = useState('');
  const [approximateDimensions, setApproximateDimensions] = useState('');
  const [description, setDescription] = useState('');
  const [expectedRequirements, setExpectedRequirements] = useState('');
  const [siteVisitRequested, setSiteVisitRequested] = useState(false);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);

  useEffect(() => {
    const hashQuery = window.location.hash.split('?')[1] || '';
    const params = new URLSearchParams(hashQuery);
    const svcParam = params.get('service');
    if (svcParam) {
      const match = SERVICES.find((s) => s.title.toLowerCase() === svcParam.toLowerCase());
      if (match) setService(match.title);
    }
    if (params.get('visit') === '1') setSiteVisitRequested(true);
    const matParam = params.get('material');
    if (matParam) {
      setPreferredMaterial(matParam);
    }
  }, []);

  useEffect(() => {
    if (user) {
      if (!customerName && user.displayName) setCustomerName(user.displayName);
      if (!email && user.email) setEmail(user.email);
    }
  }, [user]);

  const handleFileAdd = (list: FileList | null) => {
    if (!list) return;
    const valid: File[] = [];
    for (const f of Array.from(list)) {
      if (f.size > 10 * 1024 * 1024) {
        setError(`"${f.name}" exceeds the 10 MB limit.`);
        continue;
      }
      valid.push(f);
    }
    setFiles((prev) => [...prev, ...valid].slice(0, 8));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2 || phone.trim().length < 6 || !email.includes('@')) {
      setError('Please enter your name, a valid phone number, and email address.');
      return;
    }
    if (location.trim().length < 2 || description.trim().length < 5) {
      setError('Please provide the project location and a brief description.');
      return;
    }

    setSubmitting(true);
    const enquiryId = makeSafeId('enq');
    const referenceNo = `YEW-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;

    try {
      const uploadedRecords: Array<{
        fileId: string;
        originalName: string;
        mimeType: string;
        sizeBytes: number;
      }> = [];

      // Upload attached site photos / drawings / BOQs securely to private server storage
      if (files.length > 0) {
        const tok = await getIdToken();
        for (const f of files) {
          const fd = new FormData();
          fd.append('file', f);
          fd.append('enquiryId', enquiryId);
          fd.append('category', f.type.startsWith('image/') ? 'site_photo' : 'drawing');
          const res = await fetch('/api/uploads', {
            method: 'POST',
            headers: tok ? { Authorization: `Bearer ${tok}` } : undefined,
            body: fd,
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || `Failed uploading ${f.name}`);
          uploadedRecords.push(data);
        }
      }

      // Persist enquiry in Firestore
      try {
        await setDoc(doc(db, 'enquiries', enquiryId), {
          referenceNo,
          customerUid: user?.uid || null,
          customerName: customerName.trim().slice(0, 120),
          phone: phone.trim().slice(0, 30),
          email: email.trim().slice(0, 254),
          location: location.trim().slice(0, 240),
          service: service.slice(0, 100),
          preferredMaterial: preferredMaterial.trim().slice(0, 100),
          approximateDimensions: approximateDimensions.trim().slice(0, 300),
          description: description.trim().slice(0, 3000),
          expectedRequirements: expectedRequirements.trim().slice(0, 1000),
          siteVisitRequested,
          additionalNotes: additionalNotes.trim().slice(0, 1500),
          status: 'New',
          fileCount: uploadedRecords.length,
          adminNotes: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.CREATE, `enquiries/${enquiryId}`);
      }

      // Save file metadata subcollection records
      for (const rec of uploadedRecords) {
        await setDoc(doc(db, 'enquiries', enquiryId, 'files', rec.fileId), {
          fileId: rec.fileId,
          enquiryId,
          customerUid: user?.uid || null,
          originalName: rec.originalName.slice(0, 200),
          mimeType: rec.mimeType.slice(0, 100),
          sizeBytes: rec.sizeBytes,
          category: rec.mimeType.startsWith('image/') ? 'site_photo' : 'drawing',
          createdAt: serverTimestamp(),
        });
      }

      // Create admin notification
      const notifId = makeSafeId('ntf');
      await setDoc(doc(db, 'notifications', notifId), {
        recipientType: 'admin',
        title: `New Enquiry: ${referenceNo}`,
        message: `${customerName.trim()} requested ${service} at ${location.trim()}${siteVisitRequested ? ' (Site visit requested)' : ''}.`.slice(0, 480),
        relatedType: 'enquiry',
        relatedId: enquiryId,
        read: false,
        createdAt: serverTimestamp(),
      });

      setSuccessRef(referenceNo);
      setFiles([]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successRef) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <CheckCircle2 className="w-12 h-12 text-gold-500 mx-auto" />
        <h1 className="text-3xl font-bold text-ink-900 dark:text-white">Enquiry Submitted</h1>
        <p className="text-slate-600 dark:text-slate-300">
          Reference Number: <span className="font-mono font-semibold text-ink-900 dark:text-gold-400">{successRef}</span>
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Your project details and attached files have been received securely. The proprietor will review them and follow up regarding site visit scheduling or quotation preparation.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <button
            onClick={() => onNavigate('/portal')}
            className="px-5 py-2.5 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm"
          >
            Go to Customer Portal
          </button>
          <button
            onClick={() => {
              setSuccessRef(null);
              setDescription('');
              setAdditionalNotes('');
            }}
            className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 text-ink-900 dark:text-white font-medium text-sm"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-500';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <PageBreadcrumbs items={[{ label: 'Request a Quotation' }]} onNavigate={onNavigate} />
      <SectionHeader
        kicker="Project Enquiry"
        title="Request a Quotation or Site Visit"
        description="Share your project requirements, site photographs, drawings, or BOQ documents. Quotations are prepared manually after proprietor review."
      />

      {!user && (
        <div className="mb-8 p-4 rounded-xl bg-ink-50 dark:bg-ink-900 border border-slate-200 dark:border-ink-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
          <p className="text-slate-700 dark:text-slate-300">
            Sign in to the Customer Portal first if you want to track this enquiry, updates, and approved quotations online.
          </p>
          <button
            onClick={() => onNavigate('/portal')}
            className="text-gold-600 dark:text-gold-400 font-semibold hover:underline whitespace-nowrap shrink-0"
          >
            Customer Login →
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-ink-900/60 border border-slate-200 dark:border-ink-800 rounded-2xl p-6 sm:p-8">
        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Customer Name *</span>
            <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className={inputClass} placeholder="Full name" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Contact Number *</span>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} placeholder="Phone number" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Email Address *</span>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="you@example.com" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Project Location *</span>
            <input required value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} placeholder="Area, City" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Required Service *</span>
            <select value={service} onChange={(e) => setService(e.target.value)} className={inputClass}>
              {SERVICES.map((s) => (
                <option key={s.id} value={s.title}>{s.title}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Preferred Material</span>
            <select value={preferredMaterial} onChange={(e) => setPreferredMaterial(e.target.value)} className={inputClass}>
              <option value="">To be discussed</option>
              <option value="SS 304">SS 304</option>
              <option value="SS 316">SS 316</option>
              <option value="Toughened Glass">Toughened Glass</option>
              <option value="Laminated Glass">Laminated Glass</option>
              <option value="Aluminium">Aluminium</option>
              <option value="Structural Mild Steel">Structural Mild Steel</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Approximate Dimensions (if available)</span>
          <input
            value={approximateDimensions}
            onChange={(e) => setApproximateDimensions(e.target.value)}
            className={inputClass}
            placeholder="e.g., 18 running feet staircase, 12 ft balcony edge"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Project Description *</span>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
            placeholder="Describe the staircase, balcony, handrail, or fabrication work required..."
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Expected Requirements / Finish Notes</span>
          <input
            value={expectedRequirements}
            onChange={(e) => setExpectedRequirements(e.target.value)}
            className={inputClass}
            placeholder="e.g., Brushed finish, clear glass, wall-mounted rail"
          />
        </label>

        <label className="flex items-center gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-ink-900 border border-slate-200 dark:border-ink-800 cursor-pointer">
          <input
            type="checkbox"
            checked={siteVisitRequested}
            onChange={(e) => setSiteVisitRequested(e.target.checked)}
            className="w-4 h-4 accent-gold-500"
          />
          <span className="text-sm font-medium text-ink-900 dark:text-slate-100">
            Request an on-site visit for measurement and discussion
          </span>
        </label>

        {/* Secure File Upload */}
        <div className="space-y-2.5">
          <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">
            Upload Site Photographs, Drawings, PDFs, or BOQ (Max 10 MB each)
          </span>
          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 dark:border-ink-700 rounded-xl p-6 cursor-pointer hover:border-gold-500 transition-colors bg-slate-50/70 dark:bg-ink-950/50">
            <Upload className="w-6 h-6 text-gold-600 dark:text-gold-400" />
            <span className="text-sm text-slate-600 dark:text-slate-300">
              Click to select JPG, PNG, WebP, PDF, DOC, XLSX, or CSV files
            </span>
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.pdf,.csv,.txt,.doc,.docx,.xlsx"
              className="hidden"
              onChange={(e) => handleFileAdd(e.target.files)}
            />
          </label>
          {files.length > 0 && (
            <ul className="space-y-1.5">
              {files.map((f, idx) => (
                <li
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-ink-900 border border-slate-200 dark:border-ink-800 text-xs"
                >
                  <span className="truncate text-slate-700 dark:text-slate-200">
                    {f.name} ({(f.size / 1024).toFixed(0)} KB)
                  </span>
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1 text-slate-500 hover:text-red-500"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-ink-900 dark:text-slate-200">Additional Notes</span>
          <textarea
            rows={2}
            value={additionalNotes}
            onChange={(e) => setAdditionalNotes(e.target.value)}
            className={inputClass}
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-ink-900 dark:bg-gold-500 text-white dark:text-ink-950 font-semibold text-sm hover:bg-ink-800 dark:hover:bg-gold-400 disabled:opacity-50 transition-colors"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{submitting ? 'Submitting Enquiry…' : 'Submit Project Enquiry'}</span>
        </button>
      </form>
    </div>
  );
}
