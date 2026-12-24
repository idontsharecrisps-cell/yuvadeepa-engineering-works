import { BUSINESS_INFO } from '../config/business.ts';
import { SectionHeader } from '../components/MotionPrimitives.tsx';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
      <SectionHeader
        kicker="Legal"
        title={type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        description={`${BUSINESS_INFO.name} — ${BUSINESS_INFO.address}`}
      />

      {type === 'privacy' ? (
        <>
          <p>
            Information submitted through our enquiry forms (name, phone number, email, project location, and uploaded site files) is used strictly to review project requirements, schedule site visits, and prepare quotations.
          </p>
          <p>
            Uploaded photographs, drawings, and BOQ documents are stored privately and accessed only by authorized business personnel and the submitting customer account. Internal technical and CAD files remain strictly confidential to the proprietor.
          </p>
          <p>
            For privacy questions, contact <strong className="text-ink-900 dark:text-white">{BUSINESS_INFO.email}</strong>.
          </p>
        </>
      ) : (
        <>
          <p>
            All website imagery labelled as illustrative reference, as well as interactive 3D previews, are provided strictly for visual exploration and do not constitute final fabrication drawings or contractual guarantees.
          </p>
          <p>
            Final material grades, glass specifications, dimensions, payment stages, taxes, and pricing are confirmed individually by {BUSINESS_INFO.name} through a written, proprietor-approved quotation following site verification.
          </p>
          <p>
            Official GSTIN: <span className="font-mono text-ink-900 dark:text-gold-400">{BUSINESS_INFO.gstin}</span>.
          </p>
        </>
      )}
    </div>
  );
}
