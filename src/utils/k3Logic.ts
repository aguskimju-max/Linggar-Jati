import type {
  ArticleItem,
  EntityKey,
  InspectionService,
  LeadSubmission,
  LegalityDocument,
  ScheduleStatus,
  TrainingCategory,
  TrainingProgram,
  TrainingSchedule,
} from '../types/k3';

export const DEFAULT_SPREADSHEET_PIC = 'Agus Cahyono';

export const SPREADSHEET_HEADERS = [
  'Tanggal',
  'Tipe',
  'Nama Lengkap',
  'Perusahaan / Instansi',
  'No. WhatsApp',
  'Email',
  'Program / Layanan',
  'Jumlah Peserta',
  'Lokasi',
  'Catatan',
  'Status',
  'Nama PIC',
] as const;

export const WHATSAPP_TRAINING_DIGITS = '6281227239307';
export const WHATSAPP_INSPECTION_DIGITS = '6282132210695';

export const DEFAULT_TRAINING_WA_MESSAGE =
  'Hallo PT. Linggar Jati Indonesia, saya ingin mendapatkan informasi mengenai program pelatihan dan sertifikasi K3.';

export const DEFAULT_INSPECTION_WA_MESSAGE =
  'Hallo PT. Linggar Jati Inspeksi, saya ingin berkonsultasi mengenai layanan inspeksi dan pengujian K3.';

export function buildWhatsAppUrl(
  target: 'training' | 'inspection',
  customMessage?: string,
  digitsOverride?: string
): string {
  const digits =
    digitsOverride?.replace(/[^\d]/g, '') ||
    (target === 'training' ? WHATSAPP_TRAINING_DIGITS : WHATSAPP_INSPECTION_DIGITS);
  const message =
    customMessage?.trim() ||
    (target === 'training' ? DEFAULT_TRAINING_WA_MESSAGE : DEFAULT_INSPECTION_WA_MESSAGE);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildConsultationFormPath(
  options: {
    tab?: 'training' | 'offer';
    program?: string;
    service?: string;
    intent?: 'wa' | 'form';
  } = {}
): string {
  const params = new URLSearchParams();
  if (options.tab) params.set('tab', options.tab);
  if (options.program) params.set('program', options.program);
  if (options.service) params.set('service', options.service);
  if (options.intent) params.set('intent', options.intent);
  const query = params.toString();
  return `/konsultasi${query ? `?${query}` : ''}#form-konsultasi`;
}

export function normalizeIndonesianPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidWhatsApp(phone: string): boolean {
  const normalized = normalizeIndonesianPhone(phone);
  return normalized.length >= 10 && normalized.length <= 15 && normalized.startsWith('62');
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface TrainingLeadInput {
  fullName: string;
  whatsapp: string;
  email: string;
  organization: string;
  serviceInterest: string;
  participantCount?: number;
  message?: string;
}

export function validateTrainingLead(
  input: TrainingLeadInput,
  options: { optionalOrganization?: boolean } = {}
): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Nama lengkap wajib diisi minimal 2 karakter.';
  }
  if (!isValidWhatsApp(input.whatsapp || '')) {
    errors.whatsapp = 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 0812xxxx atau +62812xxxx).';
  }
  if (!isValidEmail(input.email || '')) {
    errors.email = 'Format alamat email tidak valid.';
  }
  if (!options.optionalOrganization && (!input.organization || input.organization.trim().length < 2)) {
    errors.organization = 'Asal perusahaan atau universitas wajib diisi.';
  }
  if (!input.serviceInterest || input.serviceInterest.trim().length < 2) {
    errors.serviceInterest = 'Pilih program pelatihan K3 yang diminati.';
  }
  if (
    input.participantCount !== undefined &&
    (!Number.isFinite(input.participantCount) || input.participantCount < 1)
  ) {
    errors.participantCount = 'Jumlah peserta minimal 1 orang.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface ConsultationOfferInput {
  fullName: string;
  organization?: string;
  whatsapp: string;
  email: string;
  serviceInterest: string;
  location?: string;
  message?: string;
}

export function validateConsultationOfferLead(input: ConsultationOfferInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Nama lengkap wajib diisi minimal 2 karakter.';
  }
  if (!isValidWhatsApp(input.whatsapp || '')) {
    errors.whatsapp = 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 0812xxxx atau +62812xxxx).';
  }
  if (!isValidEmail(input.email || '')) {
    errors.email = 'Format alamat email tidak valid.';
  }
  if (!input.serviceInterest || input.serviceInterest.trim().length < 2) {
    errors.serviceInterest = 'Pilih layanan atau kebutuhan konsultasi.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface InspectionLeadInput {
  organization: string;
  fullName: string;
  jobTitle: string;
  whatsapp: string;
  email: string;
  serviceInterest: string;
  location: string;
  message: string;
}

export function validateInspectionLead(input: InspectionLeadInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.organization || input.organization.trim().length < 2) {
    errors.organization = 'Nama perusahaan wajib diisi.';
  }
  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Nama PIC wajib diisi.';
  }
  if (!input.jobTitle || input.jobTitle.trim().length < 2) {
    errors.jobTitle = 'Jabatan PIC wajib diisi.';
  }
  if (!isValidWhatsApp(input.whatsapp || '')) {
    errors.whatsapp = 'Masukkan nomor WhatsApp yang valid (contoh: 0821xxxx atau +62821xxxx).';
  }
  if (!isValidEmail(input.email || '')) {
    errors.email = 'Format alamat email tidak valid.';
  }
  if (!input.serviceInterest || input.serviceInterest.trim().length < 2) {
    errors.serviceInterest = 'Pilih jenis inspeksi atau pengujian yang dibutuhkan.';
  }
  if (!input.location || input.location.trim().length < 3) {
    errors.location = 'Lokasi pekerjaan / proyek wajib diisi.';
  }
  if (!input.message || input.message.trim().length < 8) {
    errors.message = 'Deskripsi kebutuhan inspeksi minimal 8 karakter.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatLeadWhatsAppMessage(
  type: 'training' | 'inspection',
  payload: Record<string, string>
): string {
  if (type === 'training') {
    return [
      'Hallo PT. Linggar Jati Indonesia, saya ingin mendaftar/konsultasi pelatihan K3:',
      `- Nama: ${payload.fullName || '-'}`,
      `- Asal Perusahaan/Universitas: ${payload.organization || '-'}`,
      `- Program Diminati: ${payload.serviceInterest || '-'}`,
      `- Email: ${payload.email || '-'}`,
      `- Catatan: ${payload.message || '-'}`,
    ].join('\n');
  }

  return [
    'Hallo PT. Linggar Jati Inspeksi, saya ingin mengajukan permintaan inspeksi & pengujian K3:',
    `- Perusahaan: ${payload.organization || '-'}`,
    `- Nama PIC: ${payload.fullName || '-'} (${payload.jobTitle || '-'})`,
    `- Jenis Inspeksi: ${payload.serviceInterest || '-'}`,
    `- Lokasi Pekerjaan: ${payload.location || '-'}`,
    `- Email: ${payload.email || '-'}`,
    `- Deskripsi Kebutuhan: ${payload.message || '-'}`,
  ].join('\n');
}

export function filterSchedules(
  schedules: TrainingSchedule[],
  options: { query?: string; programSlug?: string; category?: string }
): TrainingSchedule[] {
  const q = (options.query || '').trim().toLowerCase();
  const slug = (options.programSlug || '').trim();
  const cat = (options.category || '').trim();

  return schedules.filter((item) => {
    const matchesQuery =
      !q ||
      item.programName.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.dateLabel.toLowerCase().includes(q) ||
      item.method.toLowerCase().includes(q);
    const matchesProgram = !slug || slug === 'all' || item.programSlug === slug;
    const matchesCategory = !cat || cat === 'all' || item.category === cat;
    return matchesQuery && matchesProgram && matchesCategory;
  });
}

export function filterPublicLegalities(
  legalities: LegalityDocument[],
  entity: EntityKey,
  includeSensitive = false
): LegalityDocument[] {
  return legalities.filter((doc) => {
    if (doc.entity !== entity) return false;
    if (includeSensitive) return true;
    return !doc.isSensitive || doc.approvedForPublic;
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function leadToSpreadsheetRow(lead: LeadSubmission): string[] {
  const typeLabel =
    lead.type === 'training'
      ? 'Daftar Pelatihan'
      : lead.type === 'inspection'
        ? 'Minta Penawaran / Riksa Uji'
        : 'Konsultasi / Kontak';

  const formattedDate = new Date(lead.createdAt).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return [
    formattedDate,
    typeLabel,
    lead.fullName,
    lead.organization || '-',
    lead.whatsapp,
    lead.email,
    lead.serviceInterest,
    lead.participantCount ? String(lead.participantCount) : '-',
    lead.location || '-',
    lead.message || '-',
    lead.status,
    lead.picName?.trim() || DEFAULT_SPREADSHEET_PIC,
  ];
}

export function buildGoogleSheetsWebhookPayload(
  lead: LeadSubmission,
  config?: { spreadsheetId?: string; sheetName?: string }
) {
  const row = leadToSpreadsheetRow(lead);
  return {
    spreadsheetId: config?.spreadsheetId?.trim() || '',
    sheetName: config?.sheetName?.trim() || '',
    headers: [...SPREADSHEET_HEADERS],
    row,
    picName: row[row.length - 1] || DEFAULT_SPREADSHEET_PIC,
  };
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function leadsToCsv(leads: LeadSubmission[]): string {
  const headerLine = SPREADSHEET_HEADERS.map(escapeCsvCell).join(',');
  const rowLines = leads.map((lead) => leadToSpreadsheetRow(lead).map(escapeCsvCell).join(','));
  return `\uFEFF${[headerLine, ...rowLines].join('\r\n')}`;
}

export function generateSitemapXml(
  baseUrl: string,
  trainings: TrainingProgram[],
  inspections: InspectionService[],
  articles: ArticleItem[]
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const staticPaths = [
    '/',
    '/tentang-kami',
    '/pelatihan',
    '/inspeksi',
    '/jadwal',
    '/galeri',
    '/legalitas',
    '/artikel',
    '/konsultasi',
    '/kontak',
  ];

  const dynamicPaths = [
    ...trainings.map((t) => `/pelatihan/${t.slug}`),
    ...inspections.map((i) => `/inspeksi/${i.slug}`),
    ...articles.filter((a) => a.published).map((a) => `/artikel/${a.slug}`),
  ];

  const allPaths = Array.from(new Set([...staticPaths, ...dynamicPaths]));
  const urls = allPaths
    .map(
      (path) => `  <url>\n    <loc>${cleanBase}${path}</loc>\n    <changefreq>${path === '/' ? 'weekly' : 'monthly'}</changefreq>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

export function mergeCoreTrainingCatalog(
  cmsTrainings: TrainingProgram[],
  coreTrainings: TrainingProgram[]
): TrainingProgram[] {
  const seenSlugs = new Set<string>();
  const merged: TrainingProgram[] = [];

  for (const item of cmsTrainings) {
    if (!seenSlugs.has(item.slug)) {
      seenSlugs.add(item.slug);
      merged.push(item);
    }
  }

  for (const fallback of coreTrainings) {
    if (!seenSlugs.has(fallback.slug)) {
      seenSlugs.add(fallback.slug);
      merged.push(fallback);
    }
  }

  return merged;
}

export function findTrainingBySlug(
  cmsTrainings: TrainingProgram[],
  coreTrainings: TrainingProgram[],
  slug: string
): TrainingProgram | undefined {
  return (
    cmsTrainings.find((item) => item.slug === slug) ||
    coreTrainings.find((item) => item.slug === slug)
  );
}

export function getNextCarouselIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (((current + 1) % total) + total) % total;
}

export function getPrevCarouselIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (((current - 1) % total) + total) % total;
}

export function getWrappedCarouselIndices(
  startIndex: number,
  visibleCount: number,
  total: number
): number[] {
  if (total <= 0 || visibleCount <= 0) return [];
  const count = Math.min(visibleCount, total);
  const safeStart = ((startIndex % total) + total) % total;
  const indices: number[] = [];
  for (let offset = 0; offset < count; offset += 1) {
    indices.push((safeStart + offset) % total);
  }
  return indices;
}

export function buildAdminAuthHeaders(
  token?: string | null,
  extraHeaders?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = { ...(extraHeaders || {}) };
  const cleanToken = token?.trim();
  if (cleanToken) {
    headers.Authorization = `Bearer ${cleanToken}`;
  }
  return headers;
}

export interface ScheduleWithTrainingInput {
  programSlug?: string;
  programName?: string;
  customProgramName?: string;
  customProgramField?: string;
  customShortDescription?: string;
  category?: TrainingCategory;
  dateLabel?: string;
  location?: string;
  method?: TrainingSchedule['method'];
  status?: ScheduleStatus;
  quotaNote?: string;
}

export interface ScheduleWithTrainingResult {
  error?: string;
  schedule?: TrainingSchedule;
  newTraining?: TrainingProgram;
}

export function resolveScheduleWithTraining(
  input: ScheduleWithTrainingInput,
  existingTrainings: TrainingProgram[],
  nowMs = Date.now()
): ScheduleWithTrainingResult {
  const dateLabel = (input.dateLabel || '').trim();
  if (!dateLabel) {
    return { error: 'Tanggal pelaksanaan wajib diisi.' };
  }

  const rawSlug = (input.programSlug || '').trim();
  const isCustomMode = rawSlug === '__custom__' || Boolean(input.customProgramName?.trim());
  const requestedName = isCustomMode
    ? (input.customProgramName || input.programName || '').trim()
    : (input.programName || '').trim();

  let matchedTraining =
    !isCustomMode && rawSlug
      ? existingTrainings.find((t) => t.slug === rawSlug)
      : undefined;

  if (!matchedTraining && requestedName) {
    const candidateSlug = slugify(requestedName);
    matchedTraining = existingTrainings.find(
      (t) =>
        (candidateSlug && t.slug === candidateSlug) ||
        t.name.trim().toLowerCase() === requestedName.toLowerCase()
    );
  }

  if (!matchedTraining && !requestedName) {
    return { error: 'Nama program pelatihan baru wajib diisi.' };
  }

  const category: TrainingCategory = input.category || matchedTraining?.category || 'Pelatihan Reguler';
  const method: TrainingSchedule['method'] = input.method || 'Offline / Tatap Muka';

  let newTraining: TrainingProgram | undefined;
  let resolvedTraining = matchedTraining;

  if (!resolvedTraining) {
    const generatedSlug = slugify(requestedName) || `pelatihan-${nowMs}`;
    const shortDesc =
      input.customShortDescription?.trim() ||
      `Program pembinaan dan sertifikasi ${requestedName} resmi PT. Linggar Jati Indonesia.`;
    const field =
      input.customProgramField?.trim() || 'Bidang Keselamatan dan Kesehatan Kerja';

    newTraining = {
      id: `trn-${nowMs}`,
      slug: generatedSlug,
      name: requestedName,
      field,
      category,
      shortDescription: shortDesc,
      description: `${shortDesc} Materi dirancang sesuai standar regulasi Keselamatan dan Kesehatan Kerja (K3) yang berlaku dan kebutuhan operasional industri.`,
      objectives: [
        `Membekali peserta kompetensi teknis dan pemahaman regulasi K3 pada bidang ${requestedName}.`,
        `Mempersiapkan peserta menerapkan prosedur keselamatan kerja dan evaluasi kepatuhan di tempat kerja.`,
      ],
      targetParticipants: [
        `Tenaga kerja, teknisi, pengawas, atau praktisi K3 yang membutuhkan sertifikasi dan pembinaan ${requestedName}.`,
      ],
      requirements: [
        'Melengkapi dokumen administrasi pendaftaran dan ketentuan kualifikasi peserta melalui tim PT. Linggar Jati Indonesia.',
      ],
      curriculum: [
        'Regulasi dan Standar Keselamatan dan Kesehatan Kerja (K3) Terkait',
        `Kompetensi Inti dan Prosedur Operasional Aman ${requestedName}`,
        'Identifikasi Potensi Bahaya, Evaluasi, dan Praktik Lapangan',
      ],
      deliveryMethod: `${method} sesuai jadwal yang ditetapkan administrator.`,
      certificationInfo:
        'Mengikuti ketentuan pembinaan dan sertifikasi K3 yang berlaku.',
      durationNote: 'Mengikuti jadwal pelaksanaan yang ditetapkan administrator.',
      feeNote: 'Hubungi tim pelatihan PT. Linggar Jati Indonesia untuk rincian investasi.',
      image: '/src/assets/images/training_k3_session_1794735179922.jpg',
      featured: false,
    };
    resolvedTraining = newTraining;
  }

  const schedule: TrainingSchedule = {
    id: `sch-${nowMs}`,
    programSlug: resolvedTraining.slug,
    programName: resolvedTraining.name,
    category,
    dateLabel,
    location: input.location?.trim() || 'Lamongan / Daring',
    method,
    status: input.status || 'Dibuka',
    quotaNote: input.quotaNote?.trim() || 'Konfirmasi ke admin',
  };

  return { schedule, newTraining };
}

