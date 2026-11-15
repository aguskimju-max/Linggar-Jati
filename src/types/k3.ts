export type EntityKey = 'indonesia' | 'inspeksi';

export type TrainingCategory =
  | 'Pelatihan Reguler'
  | 'Inhouse Training'
  | 'Program Kerja Sama Perusahaan'
  | 'Program Kerja Sama Universitas'
  | 'Pelatihan dan Pembinaan K3';

export interface TrainingProgram {
  id: string;
  slug: string;
  name: string;
  field: string;
  category: TrainingCategory;
  shortDescription: string;
  description: string;
  objectives: string[];
  targetParticipants: string[];
  requirements: string[];
  curriculum: string[];
  deliveryMethod: string;
  certificationInfo: string;
  durationNote: string;
  feeNote: string;
  image: string;
  featured?: boolean;
}

export type InspectionPillar = 'Certification' | 'Non-Destructive Testing (NDT)' | 'Weighing';

export interface InspectionService {
  id: string;
  slug: string;
  name: string;
  pillar: InspectionPillar;
  technicalScope: string;
  skpReference?: string;
  shortDescription: string;
  description: string;
  objectives: string[];
  scopeOfWork: string[];
  executionStages: string[];
  deliverables: string[];
  equipmentDocumentation: string;
  image: string;
  featured?: boolean;
}

export type ScheduleStatus = 'Dibuka' | 'Segera Dibuka' | 'Terjadwal (Hubungi Admin)' | 'Ditutup';

export interface TrainingSchedule {
  id: string;
  programSlug: string;
  programName: string;
  category: TrainingCategory;
  dateLabel: string;
  location: string;
  method: 'Offline / Tatap Muka' | 'Online / Daring' | 'Blended (Online & Praktik)' | 'Inhouse / Sesuai Permintaan';
  status: ScheduleStatus;
  quotaNote: string;
}

export type GalleryCategory =
  | 'Dokumentasi Pelatihan'
  | 'Dokumentasi Sertifikasi'
  | 'Dokumentasi Inspeksi'
  | 'Dokumentasi Pengujian'
  | 'Kegiatan Perusahaan'
  | 'Kerja Sama dan Kunjungan Industri';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  entity: EntityKey;
  caption: string;
  image: string;
  dateLabel: string;
}

export interface LegalityDocument {
  id: string;
  entity: EntityKey;
  title: string;
  issuer: string;
  documentNumber: string;
  issueDate: string;
  validityNote: string;
  previewImage: string;
  pdfUrl?: string;
  pdfPage?: number;
  isSensitive: boolean;
  approvedForPublic: boolean;
}

export type ArticleCategory =
  | 'Informasi K3'
  | 'Regulasi K3'
  | 'Pelatihan dan Sertifikasi'
  | 'Inspeksi dan Pengujian'
  | 'Keselamatan Industri'
  | 'Tips Karier HSE'
  | 'Informasi Ketenagakerjaan';

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  category: ArticleCategory;
  author: string;
  publishedDate: string;
  coverImage: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  content: string[];
  published: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  entity: EntityKey;
  quote: string;
  verified: boolean;
}

export interface PartnerItem {
  id: string;
  name: string;
  sector: string;
  note: string;
}

export interface LeadSubmission {
  id: string;
  type: 'training' | 'inspection' | 'contact';
  createdAt: string;
  status: 'Baru' | 'Diproses' | 'Selesai';
  fullName: string;
  whatsapp: string;
  email: string;
  organization: string;
  jobTitle?: string;
  serviceInterest: string;
  participantCount?: number;
  location?: string;
  message: string;
  picName?: string;
  syncedToGoogleSheets?: boolean;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  spreadsheetTitle?: string;
  sheetName?: string;
  webhookUrl?: string;
  lastSyncedAt?: string;
}

export interface ContactConfig {
  officeAddress: string;
  officeCity: string;
  mapsQuery: string;
  trainingEntity: {
    legalName: string;
    displayName: string;
    email: string;
    whatsappDisplay: string;
    whatsappDigits: string;
    defaultMessage: string;
  };
  inspectionEntity: {
    legalName: string;
    displayName: string;
    email: string;
    whatsappDisplay: string;
    whatsappDigits: string;
    defaultMessage: string;
  };
}

export interface CmsData {
  contacts: ContactConfig;
  googleSheets?: GoogleSheetsConfig;
  trainings: TrainingProgram[];
  inspections: InspectionService[];
  schedules: TrainingSchedule[];
  gallery: GalleryItem[];
  legalities: LegalityDocument[];
  articles: ArticleItem[];
  testimonials: TestimonialItem[];
  partners: PartnerItem[];
  leads: LeadSubmission[];
}
