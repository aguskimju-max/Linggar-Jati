import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdminAuthHeaders,
  buildConsultationFormPath,
  buildGoogleSheetsWebhookPayload,
  buildWhatsAppUrl,
  DEFAULT_SPREADSHEET_PIC,
  filterPublicLegalities,
  filterSchedules,
  findTrainingBySlug,
  generateSitemapXml,
  getNextCarouselIndex,
  getPrevCarouselIndex,
  getWrappedCarouselIndices,
  leadsToCsv,
  leadToSpreadsheetRow,
  mergeCoreTrainingCatalog,
  normalizeIndonesianPhone,
  resolveScheduleWithTraining,
  slugify,
  SPREADSHEET_HEADERS,
  validateConsultationOfferLead,
  validateInspectionLead,
  validateTrainingLead,
} from './k3Logic';
import type { LeadSubmission, LegalityDocument, TrainingProgram, TrainingSchedule } from '../types/k3';

test('buildWhatsAppUrl generates separate entity numbers and exact default templates', () => {
  const trainingUrl = buildWhatsAppUrl('training');
  assert.ok(trainingUrl.startsWith('https://wa.me/6281227239307?text='));
  assert.ok(decodeURIComponent(trainingUrl).includes('PT. Linggar Jati Indonesia'));

  const inspectionUrl = buildWhatsAppUrl('inspection');
  assert.ok(inspectionUrl.startsWith('https://wa.me/6282132210695?text='));
  assert.ok(decodeURIComponent(inspectionUrl).includes('PT. Linggar Jati Inspeksi'));
});

test('normalizeIndonesianPhone converts leading 0 and 8 to 62 prefix', () => {
  assert.equal(normalizeIndonesianPhone('0812-2723-9307'), '6281227239307');
  assert.equal(normalizeIndonesianPhone('+62 821-3221-0695'), '6282132210695');
  assert.equal(normalizeIndonesianPhone('81234567890'), '6281234567890');
});

test('validateTrainingLead catches missing/invalid fields and accepts valid input', () => {
  const invalid = validateTrainingLead({
    fullName: 'A',
    whatsapp: '123',
    email: 'bademail',
    organization: '',
    serviceInterest: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.whatsapp);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.organization);
  assert.ok(invalid.errors.serviceInterest);

  const valid = validateTrainingLead({
    fullName: 'Budi Santoso',
    whatsapp: '081234567890',
    email: 'budi@industri.co.id',
    organization: 'PT Baja Nusantara',
    serviceInterest: 'Ahli K3 Umum',
    message: 'Ingin mendaftar 2 peserta',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateInspectionLead enforces PIC, jobTitle, location, and description', () => {
  const invalid = validateInspectionLead({
    organization: 'PT',
    fullName: '',
    jobTitle: '',
    whatsapp: '0812',
    email: 'invalid',
    serviceInterest: '',
    location: 'ab',
    message: 'pendek',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.jobTitle);
  assert.ok(invalid.errors.location);
  assert.ok(invalid.errors.message);

  const valid = validateInspectionLead({
    organization: 'PT Pelabuhan Timur',
    fullName: 'Rendra Pratama',
    jobTitle: 'HSE Supervisor',
    whatsapp: '+6282132210695',
    email: 'rendra@pelabuhantimur.co.id',
    serviceInterest: 'Bidang Pesawat Angkat dan Angkut',
    location: 'Gresik, Jawa Timur',
    message: 'Kebutuhan riksa uji berkala overhead crane kapasitas 10 ton.',
  });
  assert.equal(valid.valid, true);
});

test('filterSchedules filters by query, programSlug, and category', () => {
  const schedules: TrainingSchedule[] = [
    {
      id: 's1',
      programSlug: 'ahli-k3-umum',
      programName: 'Ahli K3 Umum (AK3U)',
      category: 'Pelatihan Reguler',
      dateLabel: 'Sesuai Penjadwalan Terdekat',
      location: 'Lamongan / Daring',
      method: 'Blended (Online & Praktik)',
      status: 'Dibuka',
      quotaNote: 'Konfirmasi kuota ke admin',
    },
    {
      id: 's2',
      programSlug: 'rigger',
      programName: 'Rigger (Juru Ikat)',
      category: 'Inhouse Training',
      dateLabel: 'Sesuai Permintaan Perusahaan',
      location: 'Lokasi Klien',
      method: 'Inhouse / Sesuai Permintaan',
      status: 'Terjadwal (Hubungi Admin)',
      quotaNote: 'Sesuai jumlah peserta perusahaan',
    },
  ];

  assert.equal(filterSchedules(schedules, { query: 'rigger' }).length, 1);
  assert.equal(filterSchedules(schedules, { programSlug: 'ahli-k3-umum' }).length, 1);
  assert.equal(filterSchedules(schedules, { category: 'Inhouse Training' }).length, 1);
  assert.equal(filterSchedules(schedules, { query: 'tidak-ada' }).length, 0);
});

test('filterPublicLegalities separates entities and hides unapproved sensitive docs', () => {
  const docs: LegalityDocument[] = [
    {
      id: 'd1',
      entity: 'indonesia',
      title: 'SKP PJK3 Kemnaker RI',
      issuer: 'Kemnaker RI',
      documentNumber: '5/000328',
      issueDate: '27 Maret 2026',
      validityNote: 'Berlaku 2 tahun',
      previewImage: '/a.jpg',
      isSensitive: false,
      approvedForPublic: true,
    },
    {
      id: 'd2',
      entity: 'indonesia',
      title: 'Surat Domisili (Memuat NIK)',
      issuer: 'Desa Sukodadi',
      documentNumber: '581/159',
      issueDate: '01 Sep 2023',
      validityNote: 'Internal',
      previewImage: '/b.jpg',
      isSensitive: true,
      approvedForPublic: false,
    },
    {
      id: 'd3',
      entity: 'inspeksi',
      title: 'SKP PJK3 Kebakaran',
      issuer: 'Kemnaker RI',
      documentNumber: '5/875',
      issueDate: '04 Agu 2025',
      validityNote: 'Berlaku 2 tahun',
      previewImage: '/c.png',
      isSensitive: false,
      approvedForPublic: true,
    },
  ];

  const publicIndo = filterPublicLegalities(docs, 'indonesia', false);
  assert.equal(publicIndo.length, 1);
  assert.equal(publicIndo[0].id, 'd1');

  const adminIndo = filterPublicLegalities(docs, 'indonesia', true);
  assert.equal(adminIndo.length, 2);

  const publicInspeksi = filterPublicLegalities(docs, 'inspeksi', false);
  assert.equal(publicInspeksi.length, 1);
  assert.equal(publicInspeksi[0].id, 'd3');
});

test('generateSitemapXml includes static routes and dynamic slugs', () => {
  const xml = generateSitemapXml(
    'https://linggarjatik3.id/',
    [{ slug: 'ahli-k3-umum' } as never],
    [{ slug: 'penanggulangan-kebakaran' } as never],
    [{ slug: 'pentingnya-riksa-uji-k3', published: true } as never]
  );
  assert.ok(xml.includes('<loc>https://linggarjatik3.id/pelatihan/ahli-k3-umum</loc>'));
  assert.ok(xml.includes('<loc>https://linggarjatik3.id/inspeksi/penanggulangan-kebakaran</loc>'));
  assert.ok(xml.includes('<loc>https://linggarjatik3.id/artikel/pentingnya-riksa-uji-k3</loc>'));
  assert.ok(xml.includes('<loc>https://linggarjatik3.id/konsultasi</loc>'));
  assert.equal(slugify('Ahli K3 Umum (AK3U)'), 'ahli-k3-umum-ak3u');
});

test('leadToSpreadsheetRow and leadsToCsv automatically include Nama PIC Agus Cahyono', () => {
  const lead: LeadSubmission = {
    id: 'lead-1',
    type: 'training',
    createdAt: '2026-11-15T09:00:00.000Z',
    status: 'Baru',
    fullName: 'Dewi Lestari',
    whatsapp: '081234567890',
    email: 'dewi@pabrik.co.id',
    organization: 'PT Sinar Baja',
    serviceInterest: 'Ahli K3 Umum (AK3U)',
    participantCount: 3,
    message: 'Angkatan Desember',
  };

  assert.equal(DEFAULT_SPREADSHEET_PIC, 'Agus Cahyono');
  assert.equal(SPREADSHEET_HEADERS[SPREADSHEET_HEADERS.length - 1], 'Nama PIC');

  const row = leadToSpreadsheetRow(lead);
  assert.equal(row.length, SPREADSHEET_HEADERS.length);
  assert.equal(row[2], 'Dewi Lestari');
  assert.equal(row[7], '3');
  assert.equal(row[11], 'Agus Cahyono');

  const csv = leadsToCsv([lead]);
  assert.ok(csv.includes('Nama PIC'));
  assert.ok(csv.includes('Dewi Lestari'));
  assert.ok(csv.includes('Agus Cahyono'));
});

test('validateTrainingLead optionalOrganization and validateConsultationOfferLead work cleanly', () => {
  const personalRegistration = validateTrainingLead(
    {
      fullName: 'Andi Wijaya',
      whatsapp: '081234567890',
      email: 'andi@gmail.com',
      organization: '',
      serviceInterest: 'Ahli K3 Umum (AK3U)',
      participantCount: 1,
    },
    { optionalOrganization: true }
  );
  assert.equal(personalRegistration.valid, true);

  const offer = validateConsultationOfferLead({
    fullName: 'Siti Aminah',
    whatsapp: '082132210695',
    email: 'siti@industri.co.id',
    serviceInterest: 'Pemeriksaan & Pengujian Bidang Penanggulangan Kebakaran',
  });
  assert.equal(offer.valid, true);
});

test('buildConsultationFormPath builds form-first consultation URLs for WhatsApp buttons', () => {
  const trnUrl = buildConsultationFormPath({
    tab: 'training',
    program: 'Ahli K3 Umum (AK3U)',
    intent: 'wa',
  });
  assert.equal(
    trnUrl,
    '/konsultasi?tab=training&program=Ahli+K3+Umum+%28AK3U%29&intent=wa#form-konsultasi'
  );

  const inspUrl = buildConsultationFormPath({ tab: 'offer', intent: 'wa' });
  assert.equal(inspUrl, '/konsultasi?tab=offer&intent=wa#form-konsultasi');
});

test('buildGoogleSheetsWebhookPayload includes hidden Nama PIC Agus Cahyono before WhatsApp redirect', () => {
  const lead: LeadSubmission = {
    id: 'lead-gs-1',
    type: 'training',
    createdAt: '2026-11-15T10:00:00.000Z',
    status: 'Baru',
    fullName: 'Rina Kurniawati',
    whatsapp: '081234567890',
    email: 'rina@industri.co.id',
    organization: 'PT Industri Maju',
    serviceInterest: 'Petugas P3K',
    participantCount: 2,
    message: 'Daftar kelas terdekat',
    picName: '',
  };
  const payload = buildGoogleSheetsWebhookPayload(lead, {
    spreadsheetId: 'sheet-abc',
    sheetName: 'Rekap Konsultasi',
  });
  assert.equal(payload.spreadsheetId, 'sheet-abc');
  assert.equal(payload.sheetName, 'Rekap Konsultasi');
  assert.equal(payload.picName, 'Agus Cahyono');
  assert.equal(payload.row[11], 'Agus Cahyono');
  assert.equal(payload.headers[11], 'Nama PIC');
});

test('mergeCoreTrainingCatalog and findTrainingBySlug include all core services without duplicates', () => {
  const cms: TrainingProgram[] = [
    { id: '1', slug: 'ahli-k3-umum', name: 'Ahli K3 Umum (CMS)' } as TrainingProgram,
  ];
  const core: TrainingProgram[] = [
    { id: 'c1', slug: 'ahli-k3-umum', name: 'Ahli K3 Umum (AK3U)' } as TrainingProgram,
    { id: 'c2', slug: 'operator-forklift', name: 'Operator Forklift' } as TrainingProgram,
    { id: 'c3', slug: 'operator-alat-berat', name: 'Operator Alat Berat' } as TrainingProgram,
    { id: 'c4', slug: 'popal', name: 'POPAL' } as TrainingProgram,
    { id: 'c5', slug: 'petugas-p3k', name: 'Petugas P3K' } as TrainingProgram,
    { id: 'c6', slug: 'petugas-kebakaran-kelas-d', name: 'Petugas Kebakaran Kelas D' } as TrainingProgram,
  ];

  const merged = mergeCoreTrainingCatalog(cms, core);
  assert.equal(merged.length, 6);
  assert.equal(merged[0].name, 'Ahli K3 Umum (CMS)');
  assert.equal(findTrainingBySlug(cms, core, 'popal')?.name, 'POPAL');
  assert.equal(findTrainingBySlug(cms, core, 'ahli-k3-umum')?.name, 'Ahli K3 Umum (CMS)');
});

test('testimonial carousel index helpers wrap cleanly forward and backward', () => {
  assert.equal(getNextCarouselIndex(0, 6), 1);
  assert.equal(getNextCarouselIndex(5, 6), 0);
  assert.equal(getPrevCarouselIndex(0, 6), 5);
  assert.equal(getPrevCarouselIndex(3, 6), 2);
  assert.deepEqual(getWrappedCarouselIndices(4, 3, 6), [4, 5, 0]);
  assert.deepEqual(getWrappedCarouselIndices(0, 3, 2), [0, 1]);
  assert.deepEqual(getWrappedCarouselIndices(0, 3, 0), []);
});

test('buildAdminAuthHeaders attaches Bearer token cleanly without clobbering headers', () => {
  assert.deepEqual(buildAdminAuthHeaders(null, { 'Content-Type': 'application/json' }), {
    'Content-Type': 'application/json',
  });
  assert.deepEqual(buildAdminAuthHeaders('abc.sig', { 'Content-Type': 'application/json' }), {
    'Content-Type': 'application/json',
    Authorization: 'Bearer abc.sig',
  });
});

test('resolveScheduleWithTraining creates new training automatically for custom program outside existing list', () => {
  const existing: TrainingProgram[] = [
    {
      id: 'trn-1',
      slug: 'ahli-k3-umum',
      name: 'Ahli K3 Umum (AK3U)',
      field: 'K3 Umum',
      category: 'Pelatihan Reguler',
      shortDescription: 'AK3U',
      description: 'AK3U',
      objectives: [],
      targetParticipants: [],
      requirements: [],
      curriculum: [],
      deliveryMethod: 'Offline',
      certificationInfo: 'Kemnaker',
      durationNote: '12 hari',
      feeNote: 'Hubungi admin',
      image: '/a.jpg',
    },
  ];

  const existingRes = resolveScheduleWithTraining(
    {
      programSlug: 'ahli-k3-umum',
      programName: 'Ahli K3 Umum (AK3U)',
      dateLabel: '10 - 20 Jan 2027',
    },
    existing,
    1000
  );
  assert.equal(existingRes.error, undefined);
  assert.equal(existingRes.newTraining, undefined);
  assert.equal(existingRes.schedule?.programSlug, 'ahli-k3-umum');

  const customRes = resolveScheduleWithTraining(
    {
      programSlug: '__custom__',
      customProgramName: 'Operator Boiler Kelas II',
      customProgramField: 'Bidang Pesawat Uap & Bejana Tekan',
      category: 'Pelatihan dan Pembinaan K3',
      dateLabel: '5 - 10 Feb 2027',
      location: 'Surabaya',
    },
    existing,
    2000
  );
  assert.equal(customRes.error, undefined);
  assert.ok(customRes.newTraining);
  assert.equal(customRes.newTraining?.slug, 'operator-boiler-kelas-ii');
  assert.equal(customRes.newTraining?.name, 'Operator Boiler Kelas II');
  assert.equal(customRes.newTraining?.category, 'Pelatihan dan Pembinaan K3');
  assert.equal(customRes.schedule?.programSlug, 'operator-boiler-kelas-ii');
  assert.equal(customRes.schedule?.programName, 'Operator Boiler Kelas II');

  const missingName = resolveScheduleWithTraining(
    {
      programSlug: '__custom__',
      customProgramName: '   ',
      dateLabel: '5 - 10 Feb 2027',
    },
    existing,
    3000
  );
  assert.ok(missingName.error);
});

