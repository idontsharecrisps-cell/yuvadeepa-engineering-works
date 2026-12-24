import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Download, Plus, Trash2, Copy, Share2 } from 'lucide-react';
import { db, makeSafeId } from '../../lib/firebase.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { SERVICES } from '../../config/business.ts';
import type { QuotationLineItem, QuotationRecord, QuotationStatus } from '../../types/models.ts';

const ITEM_CATEGORIES: QuotationLineItem['category'][] = [
  'Material',
  'Labour',
  'Fabrication',
  'Installation',
  'Transportation',
  'Hardware & Fittings',
  'Wastage',
  'Other',
];

export interface QuotationPrefill {
  enquiryId?: string;
  customerUid?: string | null;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerLocation?: string;
  service: string;
  lengthFt?: number;
  materialSummary?: string;
  dimensionsSummary?: string;
}

export function QuotationManagerSection({
  prefill,
  onClearPrefill,
  onLogAudit,
}: {
  prefill: QuotationPrefill | null;
  onClearPrefill: () => void;
  onLogAudit: (action: string, targetType: string, targetId?: string) => Promise<void>;
}) {
  const { getIdToken } = useAuth();
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [quotationNumber, setQuotationNumber] = useState(`YEW-Q-${String(Date.now()).slice(-4)}`);
  const [revision, setRevision] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerUid, setCustomerUid] = useState<string | null>(null);
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerLocation, setCustomerLocation] = useState('');
  const [service, setService] = useState(SERVICES[0].title);
  const [materialSummary, setMaterialSummary] = useState('');
  const [dimensionsSummary, setDimensionsSummary] = useState('');
  const [gstPercent, setGstPercent] = useState(18);
  const [status, setStatus] = useState<QuotationStatus>('Draft');
  const [sharedWithCustomer, setSharedWithCustomer] = useState(false);
  const [advanceStageNote, setAdvanceStageNote] = useState('');
  const [progressStageNote, setProgressStageNote] = useState('');
  const [finalStageNote, setFinalStageNote] = useState('');
  const [terms, setTerms] = useState(
    'Subject to final on-site measurement verification and mutual written confirmation. Tax presentation to be confirmed prior to invoicing.'
  );
  const [items, setItems] = useState<QuotationLineItem[]>([
    {
      id: makeSafeId('li'),
      description: 'Fabrication & Supply (enter rate manually)',
      category: 'Material',
      unit: 'rft',
      quantity: 1,
      rate: 0,
      amount: 0,
    },
  ]);
  const [notice, setNotice] = useState<string | null>(null);

  const loadQuotations = async () => {
    const snap = await getDocs(query(collection(db, 'quotations'), limit(50)));
    setQuotations(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuotationRecord, 'id'>) })));
  };

  useEffect(() => {
    void loadQuotations();
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setEditingId(null);
    setQuotationNumber(`YEW-Q-${String(Date.now()).slice(-4)}`);
    setRevision(1);
    setCustomerName(prefill.customerName || '');
    setCustomerUid(prefill.customerUid || null);
    setCustomerEmail(prefill.customerEmail || '');
    setCustomerPhone(prefill.customerPhone || '');
    setCustomerLocation(prefill.customerLocation || '');
    setService(prefill.service || SERVICES[0].title);
    setMaterialSummary(prefill.materialSummary || '');
    setDimensionsSummary(prefill.dimensionsSummary || '');
    setStatus('Draft');
    setSharedWithCustomer(false);
    if (prefill.lengthFt && prefill.lengthFt > 0) {
      setItems([
        {
          id: makeSafeId('li'),
          description: `${prefill.service} — ${prefill.materialSummary || 'Material & Fabrication'} (set rate)`,
          category: 'Material',
          unit: 'rft',
          quantity: prefill.lengthFt,
          rate: 0,
          amount: 0,
        },
      ]);
    }
    onClearPrefill();
  }, [prefill]);

  const subtotal = items.reduce((sum, i) => sum + i.quantity * i.rate, 0);
  const taxAmount = (subtotal * gstPercent) / 100;
  const grandTotal = subtotal + taxAmount;

  const updateItem = (idx: number, patch: Partial<QuotationLineItem>) => {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        next.amount = Number((next.quantity * next.rate).toFixed(2));
        return next;
      })
    );
  };

  const saveQuotation = async (nextStatus?: QuotationStatus, share?: boolean, asNewRevision = false) => {
    if (!customerName.trim()) {
      setNotice('Please enter the customer name.');
      return;
    }
    const id = asNewRevision || !editingId ? makeSafeId('qt') : editingId;
    const rev = asNewRevision ? revision + 1 : revision;
    const finalStatus = nextStatus || status;
    const finalShared = share !== undefined ? share : sharedWithCustomer;

    const payload = {
      quotationNumber: quotationNumber.trim(),
      revision: rev,
      customerUid: customerUid || null,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      customerLocation: customerLocation.trim(),
      service,
      materialSummary: materialSummary.trim(),
      dimensionsSummary: dimensionsSummary.trim(),
      lineItems: items.map((i) => ({ ...i, amount: Number((i.quantity * i.rate).toFixed(2)) })),
      gstPercent,
      subtotal: Number(subtotal.toFixed(2)),
      taxAmount: Number(taxAmount.toFixed(2)),
      grandTotal: Number(grandTotal.toFixed(2)),
      status: finalStatus,
      sharedWithCustomer: finalShared,
      terms: terms.trim(),
      advanceStageNote: advanceStageNote.trim(),
      progressStageNote: progressStageNote.trim(),
      finalStageNote: finalStageNote.trim(),
      updatedAt: serverTimestamp(),
    };

    if (!asNewRevision && editingId) {
      await updateDoc(doc(db, 'quotations', id), payload);
    } else {
      await setDoc(doc(db, 'quotations', id), { ...payload, createdAt: serverTimestamp() });
      setEditingId(id);
      setRevision(rev);
    }
    setStatus(finalStatus);
    setSharedWithCustomer(finalShared);
    await onLogAudit(`Saved quotation ${quotationNumber} Rev ${rev} (${finalStatus})`, 'quotation', id);
    await loadQuotations();
    setNotice(`Saved ${quotationNumber} Rev ${rev}${finalShared ? ' — visible in customer portal.' : '.'}`);
  };

  const downloadPdf = async (q?: QuotationRecord) => {
    const src = q || {
      quotationNumber,
      revision,
      customerName: customerName || 'Draft Customer',
      customerPhone,
      customerEmail,
      customerLocation,
      service,
      materialSummary,
      dimensionsSummary,
      gstPercent,
      subtotal,
      taxAmount,
      grandTotal,
      status,
      sharedWithCustomer,
      customerUid,
      lineItems: items,
      advanceStageNote,
      progressStageNote,
      finalStageNote,
      terms,
    };

    const tok = await getIdToken();
    const res = await fetch('/api/quotations/generate-pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
      },
      body: JSON.stringify({
        ...src,
        dateStr: new Date().toLocaleDateString('en-IN'),
      }),
    });
    if (!res.ok) {
      setNotice('Could not generate PDF.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${src.quotationNumber}_rev${src.revision}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputCls =
    'w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs text-ink-900 dark:text-white';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
          Manual Quotation Management
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Enter rates manually; the system computes arithmetic and generates company-branded PDF quotations.
        </p>
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-ink-50 dark:bg-ink-900 border border-gold-400/50 text-sm text-ink-900 dark:text-gold-300">
          {notice}
        </div>
      )}

      <div className="p-6 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="space-y-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Quotation Number</span>
            <input value={quotationNumber} onChange={(e) => setQuotationNumber(e.target.value)} className={`${inputCls} font-mono`} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Customer Name *</span>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className={inputCls} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Phone</span>
            <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className={inputCls} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Email</span>
            <input value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className={inputCls} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Service</span>
            <select value={service} onChange={(e) => setService(e.target.value)} className={inputCls}>
              {SERVICES.map((s) => <option key={s.id} value={s.title}>{s.title}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Material / Grade / Finish</span>
            <input value={materialSummary} onChange={(e) => setMaterialSummary(e.target.value)} className={inputCls} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Verified Dimensions Summary</span>
            <input value={dimensionsSummary} onChange={(e) => setDimensionsSummary(e.target.value)} className={inputCls} />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">GST % (Configurable)</span>
            <input type="number" min={0} max={40} value={gstPercent} onChange={(e) => setGstPercent(Number(e.target.value) || 0)} className={`${inputCls} font-mono`} />
          </label>
        </div>

        {/* Line Items */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm text-ink-900 dark:text-white">Itemised Costs</h3>
            <button
              onClick={() =>
                setItems((prev) => [
                  ...prev,
                  { id: makeSafeId('li'), description: '', category: 'Fabrication', unit: 'unit', quantity: 1, rate: 0, amount: 0 },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-slate-300 dark:border-ink-700 text-xs font-medium text-ink-900 dark:text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          </div>
          <div className="space-y-2 overflow-x-auto">
            {items.map((item, idx) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 min-w-[700px] items-center">
                <input
                  value={item.description}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  placeholder="Description"
                  className="col-span-4 px-2.5 py-1.5 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs"
                />
                <select
                  value={item.category}
                  onChange={(e) => updateItem(idx, { category: e.target.value as QuotationLineItem['category'] })}
                  className="col-span-2 px-2 py-1.5 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs"
                >
                  {ITEM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input
                  value={item.unit}
                  onChange={(e) => updateItem(idx, { unit: e.target.value })}
                  placeholder="rft"
                  className="col-span-1 px-2 py-1.5 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs font-mono"
                />
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) || 0 })}
                  className="col-span-1 px-2 py-1.5 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs font-mono"
                />
                <input
                  type="number"
                  value={item.rate}
                  onChange={(e) => updateItem(idx, { rate: Number(e.target.value) || 0 })}
                  placeholder="Rate"
                  className="col-span-2 px-2 py-1.5 rounded border border-slate-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs font-mono"
                />
                <span className="col-span-1 text-right font-mono text-xs num-tabular font-semibold text-ink-900 dark:text-white">
                  {(item.quantity * item.rate).toFixed(0)}
                </span>
                <button
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="col-span-1 flex justify-center text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Totals & Payment Stages */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-200 dark:border-ink-800">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Advance Stage Note</span>
              <input value={advanceStageNote} onChange={(e) => setAdvanceStageNote(e.target.value)} placeholder="Configured per project" className={inputCls} />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Progress Stage Note</span>
              <input value={progressStageNote} onChange={(e) => setProgressStageNote(e.target.value)} placeholder="Configured per project" className={inputCls} />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Final Stage Note</span>
              <input value={finalStageNote} onChange={(e) => setFinalStageNote(e.target.value)} placeholder="Configured per project" className={inputCls} />
            </label>
            <label className="sm:col-span-3 space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Terms &amp; Conditions</span>
              <textarea rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} className={inputCls} />
            </label>
          </div>
          <div className="lg:col-span-5 bg-ink-50 dark:bg-ink-950 p-4 rounded-xl space-y-2 text-sm num-tabular font-mono">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal</span>
              <span>INR {subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>GST ({gstPercent}%)</span>
              <span>INR {taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-ink-900 dark:text-gold-400 pt-2 border-t border-slate-300 dark:border-ink-800">
              <span>Total</span>
              <span>INR {grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            onClick={() => void saveQuotation('Draft', false, false)}
            className="px-4 py-2 rounded-lg bg-ink-900 dark:bg-white text-white dark:text-ink-950 text-xs font-semibold"
          >
            Save Draft
          </button>
          <button
            onClick={() => void saveQuotation(status, false, true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-ink-700 text-xs font-medium text-ink-900 dark:text-white"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Create New Revision (Rev {revision + 1})</span>
          </button>
          <button
            onClick={() => void saveQuotation('Shared with Customer', true, false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-ink-950 text-xs font-semibold"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Approve &amp; Share with Customer</span>
          </button>
          <button
            onClick={() => void downloadPdf()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gold-500 text-gold-600 dark:text-gold-400 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Saved Quotations Table */}
      <div className="p-5 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900/60 overflow-x-auto">
        <h3 className="font-display font-semibold text-base text-ink-900 dark:text-white mb-3">
          Quotation History
        </h3>
        {quotations.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">No quotations saved yet.</p>
        ) : (
          <table className="w-full text-xs text-left num-tabular">
            <thead>
              <tr className="border-b border-slate-200 dark:border-ink-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4">Number</th>
                <th className="py-2 pr-4">Customer</th>
                <th className="py-2 pr-4">Service</th>
                <th className="py-2 pr-4 text-right">Total (INR)</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotations.map((q) => (
                <tr key={q.id} className="border-b border-slate-100 dark:border-ink-800/60">
                  <td className="py-2.5 pr-4 font-mono">{q.quotationNumber} R{q.revision}</td>
                  <td className="py-2.5 pr-4">{q.customerName}</td>
                  <td className="py-2.5 pr-4">{q.service}</td>
                  <td className="py-2.5 pr-4 text-right font-mono">{q.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td className="py-2.5 pr-4">{q.status}</td>
                  <td className="py-2.5 space-x-3">
                    <button onClick={() => void downloadPdf(q)} className="text-gold-600 dark:text-gold-400 font-semibold hover:underline">
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
