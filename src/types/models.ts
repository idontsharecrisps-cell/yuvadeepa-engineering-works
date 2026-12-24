import type { Timestamp } from 'firebase/firestore';
import type { PortfolioCategory } from '../config/business.ts';

export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  role: UserRole;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type EnquiryStatus =
  | 'New'
  | 'Under Review'
  | 'Info Requested'
  | 'Site Visit Pending'
  | 'Quotation Prepared'
  | 'Closed';

export interface EnquiryRecord {
  id: string;
  referenceNo: string;
  customerUid?: string | null;
  customerName: string;
  phone: string;
  email: string;
  location: string;
  service: string;
  preferredMaterial?: string;
  approximateDimensions?: string;
  description: string;
  expectedRequirements?: string;
  siteVisitRequested: boolean;
  additionalNotes?: string;
  status: EnquiryStatus;
  fileCount?: number;
  adminNotes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UploadedFileRecord {
  id: string;
  fileId: string;
  enquiryId: string;
  customerUid?: string | null;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  category: 'site_photo' | 'reference' | 'drawing' | 'boq' | 'other';
  createdAt?: Timestamp;
}

export type ProjectStatus =
  | 'Enquiry Received'
  | 'Site Visit Pending'
  | 'Under Review'
  | 'Quotation Prepared'
  | 'Awaiting Customer Confirmation'
  | 'In Progress'
  | 'Installation'
  | 'Completed'
  | 'On Hold';

export interface ProjectRecord {
  id: string;
  projectCode: string;
  title: string;
  enquiryId?: string;
  customerUid?: string | null;
  customerName: string;
  category: string;
  location?: string;
  description?: string;
  status: ProjectStatus;
  customerVisibleUpdate?: string;
  internalNotes?: string;
  installationDate?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PortfolioItemRecord {
  id: string;
  title: string;
  category: PortfolioCategory;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  caption?: string;
  locationLabel?: string;
  approved: boolean;
  isCompanyProject: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface QuotationLineItem {
  id: string;
  description: string;
  category:
    | 'Material'
    | 'Labour'
    | 'Fabrication'
    | 'Installation'
    | 'Transportation'
    | 'Hardware & Fittings'
    | 'Wastage'
    | 'Other';
  unit: string;
  quantity: number;
  rate: number;
  amount: number;
}

export type QuotationStatus =
  | 'Draft'
  | 'Under Review'
  | 'Approved'
  | 'Shared with Customer'
  | 'Superseded';

export interface QuotationRecord {
  id: string;
  quotationNumber: string;
  revision: number;
  enquiryId?: string;
  projectId?: string;
  customerUid?: string | null;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerLocation?: string;
  service: string;
  materialSummary?: string;
  dimensionsSummary?: string;
  lineItems: QuotationLineItem[];
  gstPercent: number;
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  status: QuotationStatus;
  sharedWithCustomer: boolean;
  terms?: string;
  advanceStageNote?: string;
  progressStageNote?: string;
  finalStageNote?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type CadRailingType =
  | 'straight'
  | 'staircase'
  | 'balcony'
  | 'glass_spigot'
  | 'industrial_safety';

export type CadStatus =
  | 'Preliminary'
  | 'Generated'
  | 'Under Review'
  | 'Requires Correction'
  | 'Approved'
  | 'Rejected';

export interface CadDimensionItem {
  label: string;
  value: string;
  source: 'detected' | 'customer' | 'confirmed' | 'unknown';
  note?: string;
}

export interface CadJobRecord {
  id: string;
  enquiryId: string;
  sourceFileId?: string;
  sourceImageName?: string;
  railingType: CadRailingType;
  status: CadStatus;
  revision: number;
  aiAnalysisSummary?: string;
  detectedFeatures?: string[];
  dimensions?: CadDimensionItem[];
  confirmedLengthMm?: number;
  confirmedHeightMm?: number;
  confirmedPostCount?: number;
  stairAngleDeg?: number;
  glassThicknessMm?: number;
  materialGrade?: string;
  finish?: string;
  proprietorNotes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface BusinessSettingsRecord {
  id?: string;
  defaultGstPercent: number;
  quotationPrefix: string;
  defaultTerms: string;
  updatedAt?: Timestamp;
}

export interface NotificationRecord {
  id: string;
  recipientType: 'admin' | 'customer';
  recipientUid?: string;
  title: string;
  message: string;
  relatedType?: string;
  relatedId?: string;
  read: boolean;
  createdAt?: Timestamp;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail?: string;
  action: string;
  targetType: string;
  targetId?: string;
  createdAt?: Timestamp;
}
