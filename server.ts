import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { SEED_CMS_DATA } from './src/data/seedData';
import type {
  ArticleItem,
  CmsData,
  ContactConfig,
  GalleryItem,
  GoogleSheetsConfig,
  InspectionService,
  LeadSubmission,
  LegalityDocument,
  PartnerItem,
  TestimonialItem,
  TrainingProgram,
  TrainingSchedule,
} from './src/types/k3';
import {
  buildGoogleSheetsWebhookPayload,
  buildWhatsAppUrl,
  DEFAULT_SPREADSHEET_PIC,
  formatLeadWhatsAppMessage,
  generateSitemapXml,
  leadsToCsv,
  leadToSpreadsheetRow,
  resolveScheduleWithTraining,
  slugify,
  SPREADSHEET_HEADERS,
  validateConsultationOfferLead,
  validateInspectionLead,
  validateTrainingLead,
} from './src/utils/k3Logic';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'cms-store.json');
const CSV_PATH = path.join(DATA_DIR, 'rekap-konsultasi-spreadsheet.csv');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'LinggarJati2026!';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update(ADMIN_PASSWORD + '_lj_cms_v1').digest('hex');

function ensureStore(): CmsData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(SEED_CMS_DATA, null, 2), 'utf8');
    return structuredClone(SEED_CMS_DATA);
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CmsData>;
    return {
      contacts: parsed.contacts ?? structuredClone(SEED_CMS_DATA.contacts),
      googleSheets: parsed.googleSheets,
      trainings: parsed.trainings ?? structuredClone(SEED_CMS_DATA.trainings),
      inspections: parsed.inspections ?? structuredClone(SEED_CMS_DATA.inspections),
      schedules: parsed.schedules ?? structuredClone(SEED_CMS_DATA.schedules),
      gallery: parsed.gallery ?? structuredClone(SEED_CMS_DATA.gallery),
      legalities: parsed.legalities ?? structuredClone(SEED_CMS_DATA.legalities),
      articles: parsed.articles ?? structuredClone(SEED_CMS_DATA.articles),
      testimonials: parsed.testimonials ?? [],
      partners: parsed.partners ?? [],
      leads: (parsed.leads ?? []).map((lead) => ({
        ...lead,
        picName: lead.picName || DEFAULT_SPREADSHEET_PIC,
      })),
    };
  } catch {
    fs.writeFileSync(STORE_PATH, JSON.stringify(SEED_CMS_DATA, null, 2), 'utf8');
    return structuredClone(SEED_CMS_DATA);
  }
}

let store: CmsData = ensureStore();

function saveStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
  fs.writeFileSync(CSV_PATH, leadsToCsv(store.leads), 'utf8');
}

async function appendLeadRowWithBearerToken(
  accessToken: string,
  spreadsheetId: string,
  preferredSheetName: string,
  lead: LeadSubmission
): Promise<boolean> {
  try {
    let sheetName = preferredSheetName.trim();
    if (!sheetName) {
      const metaRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
          spreadsheetId
        )}?fields=sheets.properties.title`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: AbortSignal.timeout(6000),
        }
      );
      if (!metaRes.ok) return false;
      const metaJson = (await metaRes.json()) as {
        sheets?: Array<{ properties?: { title?: string } }>;
      };
      sheetName = metaJson.sheets?.[0]?.properties?.title || '';
      if (!sheetName) return false;
    }

    const headerRange = encodeURIComponent(`${sheetName}!A1:L1`);
    const headerCheck = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}/values/${headerRange}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (headerCheck.ok) {
      const headerJson = (await headerCheck.json()) as { values?: string[][] };
      if (!headerJson.values || headerJson.values.length === 0) {
        await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
            spreadsheetId
          )}/values/${headerRange}?valueInputOption=USER_ENTERED`,
          {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ values: [[...SPREADSHEET_HEADERS]] }),
            signal: AbortSignal.timeout(6000),
          }
        );
      }
    }

    const appendRange = encodeURIComponent(`${sheetName}!A:L`);
    const appendRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}/values/${appendRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [leadToSpreadsheetRow(lead)] }),
        signal: AbortSignal.timeout(7000),
      }
    );
    return appendRes.ok;
  } catch {
    return false;
  }
}

function createAdminToken(): string {
  const payload = JSON.stringify({ role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 24 });
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string | undefined): boolean {
  if (!token || !token.includes('.')) return false;
  const [encoded, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as { exp?: number };
    return Boolean(payload.exp && payload.exp > Date.now());
  } catch {
    return false;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce<Record<string, string>>((acc, pair) => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      acc[k] = decodeURIComponent(v);
    }
    return acc;
  }, {});
}

function extractToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies.lj_admin_token;
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Sesi administrator tidak valid atau telah berakhir.' });
    return;
  }
  next();
}

function getBaseUrl(req: Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '4mb' }));

  // SEO endpoints
  app.get('/sitemap.xml', (req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(generateSitemapXml(getBaseUrl(req), store.trainings, store.inspections, store.articles));
  });

  app.get('/robots.txt', (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${getBaseUrl(req)}/sitemap.xml\n`
    );
  });

  // Public CMS read endpoint
  app.get('/api/cms/public', (_req, res) => {
    res.json({
      contacts: store.contacts,
      trainings: store.trainings,
      inspections: store.inspections,
      schedules: store.schedules,
      gallery: store.gallery,
      legalities: store.legalities.filter((doc) => !doc.isSensitive || doc.approvedForPublic),
      articles: store.articles.filter((a) => a.published),
      testimonials: store.testimonials.filter((t) => t.verified),
      partners: store.partners,
    });
  });

  // Lead generation endpoint: stores lead + pushes to Google Sheets (hidden PIC Agus Cahyono) BEFORE returning WhatsApp link
  app.post('/api/leads', async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const type = body.type as LeadSubmission['type'];
    const str = (key: string) => (typeof body[key] === 'string' ? (body[key] as string) : '');
    const participantCount =
      typeof body.participantCount === 'number' && Number.isFinite(body.participantCount)
        ? Math.max(1, Math.floor(body.participantCount))
        : typeof body.participantCount === 'string' && Number(body.participantCount) > 0
          ? Math.max(1, Math.floor(Number(body.participantCount)))
          : undefined;

    if (type !== 'training' && type !== 'inspection' && type !== 'contact') {
      res.status(400).json({ error: 'Tipe formulir tidak valid.' });
      return;
    }

    if (type === 'training') {
      const check = validateTrainingLead(
        {
          fullName: str('fullName'),
          whatsapp: str('whatsapp'),
          email: str('email'),
          organization: str('organization'),
          serviceInterest: str('serviceInterest'),
          participantCount,
          message: str('message'),
        },
        { optionalOrganization: true }
      );
      if (!check.valid) {
        res.status(400).json({ error: 'Validasi gagal.', errors: check.errors });
        return;
      }
    } else if (type === 'inspection' && str('jobTitle').trim().length > 0) {
      const check = validateInspectionLead({
        organization: str('organization'),
        fullName: str('fullName'),
        jobTitle: str('jobTitle'),
        whatsapp: str('whatsapp'),
        email: str('email'),
        serviceInterest: str('serviceInterest'),
        location: str('location'),
        message: str('message'),
      });
      if (!check.valid) {
        res.status(400).json({ error: 'Validasi gagal.', errors: check.errors });
        return;
      }
    } else {
      const check = validateConsultationOfferLead({
        fullName: str('fullName'),
        organization: str('organization'),
        whatsapp: str('whatsapp'),
        email: str('email'),
        serviceInterest: str('serviceInterest') || 'Konsultasi Umum K3',
        location: str('location'),
        message: str('message'),
      });
      if (!check.valid) {
        res.status(400).json({ error: 'Validasi gagal.', errors: check.errors });
        return;
      }
    }

    const newLead: LeadSubmission = {
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      createdAt: new Date().toISOString(),
      status: 'Baru',
      fullName: str('fullName').trim(),
      whatsapp: str('whatsapp').trim(),
      email: str('email').trim(),
      organization: str('organization').trim() || '-',
      jobTitle: str('jobTitle').trim() || undefined,
      serviceInterest: (str('serviceInterest') || 'Konsultasi Umum K3').trim(),
      participantCount,
      location: str('location').trim() || undefined,
      message: str('message').trim(),
      picName: str('picName').trim() || DEFAULT_SPREADSHEET_PIC,
      syncedToGoogleSheets: false,
    };

    store.leads.unshift(newLead);
    saveStore();

    // Await Google Sheets sync BEFORE sending response & directing visitor to WhatsApp
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const activeSpreadsheetId =
      store.googleSheets?.spreadsheetId?.trim() || process.env.GOOGLE_SPREADSHEET_ID?.trim() || '';
    const activeSheetName = store.googleSheets?.sheetName?.trim() || '';
    const activeWebhookUrl =
      store.googleSheets?.webhookUrl?.trim() || process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() || '';

    if (bearerToken && activeSpreadsheetId) {
      const syncedViaOAuth = await appendLeadRowWithBearerToken(
        bearerToken,
        activeSpreadsheetId,
        activeSheetName,
        newLead
      );
      if (syncedViaOAuth) {
        newLead.syncedToGoogleSheets = true;
        if (store.googleSheets) {
          store.googleSheets.lastSyncedAt = new Date().toISOString();
        }
        saveStore();
      }
    } else if (activeWebhookUrl && /^https:\/\/script\.google\.com\//i.test(activeWebhookUrl)) {
      try {
        const hookRes = await fetch(activeWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            buildGoogleSheetsWebhookPayload(newLead, {
              spreadsheetId: activeSpreadsheetId,
              sheetName: activeSheetName,
            })
          ),
          signal: AbortSignal.timeout(8000),
        });
        if (hookRes.ok) {
          newLead.syncedToGoogleSheets = true;
          if (store.googleSheets) {
            store.googleSheets.lastSyncedAt = new Date().toISOString();
          }
          saveStore();
        }
      } catch {
        // Keep CSV/server record intact and allow admin retry if Apps Script endpoint times out
      }
    }

    const target = type === 'inspection' || str('targetEntity') === 'inspeksi' ? 'inspection' : 'training';
    const waText = formatLeadWhatsAppMessage(target, {
      fullName: newLead.fullName,
      organization: newLead.organization,
      jobTitle: newLead.jobTitle || '',
      serviceInterest:
        newLead.participantCount && target === 'training'
          ? `${newLead.serviceInterest} (${newLead.participantCount} peserta)`
          : newLead.serviceInterest,
      location: newLead.location || '',
      email: newLead.email,
      message: newLead.message,
    });
    const digits =
      target === 'inspection'
        ? store.contacts.inspectionEntity.whatsappDigits
        : store.contacts.trainingEntity.whatsappDigits;

    const { picName: _hiddenPic, ...publicLead } = newLead;
    res.status(201).json({
      ok: true,
      syncedToGoogleSheets: Boolean(newLead.syncedToGoogleSheets),
      lead: publicLead,
      whatsappUrl: buildWhatsAppUrl(target, waText, digits),
    });
  });

  // Admin authentication
  app.post('/api/admin/login', (req, res) => {
    const { password } = req.body as { password?: string };
    if (!password || password !== ADMIN_PASSWORD) {
      res.status(401).json({ error: 'Kata sandi administrator tidak sesuai.' });
      return;
    }
    const token = createAdminToken();
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    const cookieFlags = isHttps
      ? 'HttpOnly; Path=/; SameSite=None; Secure; Partitioned; Max-Age=86400'
      : 'HttpOnly; Path=/; SameSite=Lax; Max-Age=86400';
    res.setHeader('Set-Cookie', `lj_admin_token=${encodeURIComponent(token)}; ${cookieFlags}`);
    res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    const cookieFlags = isHttps
      ? 'HttpOnly; Path=/; SameSite=None; Secure; Partitioned; Max-Age=0'
      : 'HttpOnly; Path=/; SameSite=Lax; Max-Age=0';
    res.setHeader('Set-Cookie', `lj_admin_token=; ${cookieFlags}`);
    res.json({ ok: true });
  });

  app.get('/api/admin/session', (req, res) => {
    res.json({ authenticated: verifyAdminToken(extractToken(req)) });
  });

  // Protected Admin CRUD routes
  app.get('/api/admin/data', requireAdmin, (_req, res) => {
    res.json(store);
  });

  app.put('/api/admin/contacts', requireAdmin, (req, res) => {
    store.contacts = req.body as ContactConfig;
    saveStore();
    res.json({ ok: true, contacts: store.contacts });
  });

  // Trainings CRUD
  app.post('/api/admin/trainings', requireAdmin, (req, res) => {
    const body = req.body as Partial<TrainingProgram>;
    if (!body.name) {
      res.status(400).json({ error: 'Nama program wajib diisi.' });
      return;
    }
    const item: TrainingProgram = {
      id: `trn-${Date.now()}`,
      slug: body.slug ? slugify(body.slug) : slugify(body.name),
      name: body.name,
      field: body.field || 'Bidang Keselamatan dan Kesehatan Kerja',
      category: body.category || 'Pelatihan Reguler',
      shortDescription: body.shortDescription || '',
      description: body.description || '',
      objectives: body.objectives || [],
      targetParticipants: body.targetParticipants || [],
      requirements: body.requirements || [],
      curriculum: body.curriculum || [],
      deliveryMethod: body.deliveryMethod || 'Tatap muka / Blended sesuai jadwal.',
      certificationInfo: body.certificationInfo || 'Mengikuti ketentuan peraturan K3 yang berlaku.',
      durationNote: body.durationNote || 'Dikonfirmasi oleh administrator.',
      feeNote: body.feeNote || 'Hubungi tim pelatihan untuk rincian biaya.',
      image: body.image || '/src/assets/images/training_k3_session_1794735179922.jpg',
      featured: Boolean(body.featured),
    };
    store.trainings.push(item);
    saveStore();
    res.status(201).json(item);
  });

  app.put('/api/admin/trainings/:id', requireAdmin, (req, res) => {
    const idx = store.trainings.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Program tidak ditemukan.' });
      return;
    }
    store.trainings[idx] = { ...store.trainings[idx], ...(req.body as Partial<TrainingProgram>) };
    saveStore();
    res.json(store.trainings[idx]);
  });

  app.delete('/api/admin/trainings/:id', requireAdmin, (req, res) => {
    store.trainings = store.trainings.filter((t) => t.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  // Inspections CRUD
  app.post('/api/admin/inspections', requireAdmin, (req, res) => {
    const body = req.body as Partial<InspectionService>;
    if (!body.name) {
      res.status(400).json({ error: 'Nama layanan inspeksi wajib diisi.' });
      return;
    }
    const item: InspectionService = {
      id: `insp-${Date.now()}`,
      slug: body.slug ? slugify(body.slug) : slugify(body.name),
      name: body.name,
      pillar: body.pillar || 'Certification',
      technicalScope: body.technicalScope || 'Pemeriksaan & Pengujian K3',
      skpReference: body.skpReference || '',
      shortDescription: body.shortDescription || '',
      description: body.description || '',
      objectives: body.objectives || [],
      scopeOfWork: body.scopeOfWork || [],
      executionStages: body.executionStages || [],
      deliverables: body.deliverables || [],
      equipmentDocumentation: body.equipmentDocumentation || '',
      image: body.image || '/src/assets/images/inspection_ndt_crane_1794735180104.jpg',
      featured: Boolean(body.featured),
    };
    store.inspections.push(item);
    saveStore();
    res.status(201).json(item);
  });

  app.put('/api/admin/inspections/:id', requireAdmin, (req, res) => {
    const idx = store.inspections.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Layanan inspeksi tidak ditemukan.' });
      return;
    }
    store.inspections[idx] = { ...store.inspections[idx], ...(req.body as Partial<InspectionService>) };
    saveStore();
    res.json(store.inspections[idx]);
  });

  app.delete('/api/admin/inspections/:id', requireAdmin, (req, res) => {
    store.inspections = store.inspections.filter((t) => t.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  // Schedules CRUD (automatically registers new custom training program if outside existing list)
  app.post('/api/admin/schedules', requireAdmin, (req, res) => {
    const body = req.body as Partial<TrainingSchedule> & {
      customProgramName?: string;
      customProgramField?: string;
      customShortDescription?: string;
    };
    const result = resolveScheduleWithTraining(body, store.trainings);
    if (result.error || !result.schedule) {
      res.status(400).json({ error: result.error || 'Data jadwal pelatihan tidak lengkap.' });
      return;
    }
    if (result.newTraining) {
      store.trainings.push(result.newTraining);
    }
    store.schedules.unshift(result.schedule);
    saveStore();
    res.status(201).json({
      ...result.schedule,
      createdTraining: result.newTraining ?? null,
    });
  });

  app.put('/api/admin/schedules/:id', requireAdmin, (req, res) => {
    const idx = store.schedules.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Jadwal tidak ditemukan.' });
      return;
    }
    store.schedules[idx] = { ...store.schedules[idx], ...(req.body as Partial<TrainingSchedule>) };
    saveStore();
    res.json(store.schedules[idx]);
  });

  app.delete('/api/admin/schedules/:id', requireAdmin, (req, res) => {
    store.schedules = store.schedules.filter((s) => s.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  // Articles CRUD
  app.post('/api/admin/articles', requireAdmin, (req, res) => {
    const body = req.body as Partial<ArticleItem>;
    if (!body.title || !body.excerpt) {
      res.status(400).json({ error: 'Judul dan ringkasan artikel wajib diisi.' });
      return;
    }
    const item: ArticleItem = {
      id: `art-${Date.now()}`,
      slug: body.slug ? slugify(body.slug) : slugify(body.title),
      title: body.title,
      category: body.category || 'Informasi K3',
      author: body.author || 'Tim Redaksi Linggar Jati',
      publishedDate: body.publishedDate || new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }),
      coverImage: body.coverImage || '/src/assets/images/training_k3_session_1794735179922.jpg',
      seoTitle: body.seoTitle || body.title,
      metaDescription: body.metaDescription || body.excerpt,
      excerpt: body.excerpt,
      content: Array.isArray(body.content) && body.content.length ? body.content : [body.excerpt],
      published: body.published !== false,
    };
    store.articles.unshift(item);
    saveStore();
    res.status(201).json(item);
  });

  app.put('/api/admin/articles/:id', requireAdmin, (req, res) => {
    const idx = store.articles.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Artikel tidak ditemukan.' });
      return;
    }
    store.articles[idx] = { ...store.articles[idx], ...(req.body as Partial<ArticleItem>) };
    saveStore();
    res.json(store.articles[idx]);
  });

  app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
    store.articles = store.articles.filter((a) => a.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  // Gallery CRUD
  app.post('/api/admin/gallery', requireAdmin, (req, res) => {
    const body = req.body as Partial<GalleryItem>;
    if (!body.title || !body.image) {
      res.status(400).json({ error: 'Judul dan URL gambar wajib diisi.' });
      return;
    }
    const item: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: body.title,
      category: body.category || 'Kegiatan Perusahaan',
      entity: body.entity || 'indonesia',
      caption: body.caption || body.title,
      image: body.image,
      dateLabel: body.dateLabel || new Date().toLocaleDateString('id-ID'),
    };
    store.gallery.unshift(item);
    saveStore();
    res.status(201).json(item);
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
    store.gallery = store.gallery.filter((g) => g.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  // Legalities CRUD
  app.post('/api/admin/legalities', requireAdmin, (req, res) => {
    const body = req.body as Partial<LegalityDocument>;
    if (!body.title || !body.issuer) {
      res.status(400).json({ error: 'Nama dokumen dan instansi penerbit wajib diisi.' });
      return;
    }
    const item: LegalityDocument = {
      id: `leg-${Date.now()}`,
      entity: body.entity || 'indonesia',
      title: body.title,
      issuer: body.issuer,
      documentNumber: body.documentNumber || '-',
      issueDate: body.issueDate || '-',
      validityNote: body.validityNote || '-',
      previewImage: body.previewImage || '/assets/legal/indo-skp-kemnaker.jpg',
      pdfUrl: body.pdfUrl,
      pdfPage: body.pdfPage,
      isSensitive: Boolean(body.isSensitive),
      approvedForPublic: body.approvedForPublic !== false && !body.isSensitive,
    };
    store.legalities.push(item);
    saveStore();
    res.status(201).json(item);
  });

  app.put('/api/admin/legalities/:id', requireAdmin, (req, res) => {
    const idx = store.legalities.findIndex((l) => l.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Dokumen legalitas tidak ditemukan.' });
      return;
    }
    store.legalities[idx] = { ...store.legalities[idx], ...(req.body as Partial<LegalityDocument>) };
    saveStore();
    res.json(store.legalities[idx]);
  });

  app.delete('/api/admin/legalities/:id', requireAdmin, (req, res) => {
    store.legalities = store.legalities.filter((l) => l.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  // Testimonials & Partners CRUD
  app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
    const body = req.body as Partial<TestimonialItem>;
    if (!body.name || !body.company || !body.quote) {
      res.status(400).json({ error: 'Nama, perusahaan, dan kutipan testimoni wajib diisi.' });
      return;
    }
    const item: TestimonialItem = {
      id: `test-${Date.now()}`,
      name: body.name,
      role: body.role || 'Perwakilan Perusahaan',
      company: body.company,
      entity: body.entity || 'indonesia',
      quote: body.quote,
      verified: body.verified !== false,
    };
    store.testimonials.unshift(item);
    saveStore();
    res.status(201).json(item);
  });

  app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    store.testimonials = store.testimonials.filter((t) => t.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/partners', requireAdmin, (req, res) => {
    const body = req.body as Partial<PartnerItem>;
    if (!body.name) {
      res.status(400).json({ error: 'Nama mitra wajib diisi.' });
      return;
    }
    const item: PartnerItem = {
      id: `ptr-${Date.now()}`,
      name: body.name,
      sector: body.sector || 'Industri',
      note: body.note || '',
    };
    store.partners.push(item);
    saveStore();
    res.status(201).json(item);
  });

  app.delete('/api/admin/partners/:id', requireAdmin, (req, res) => {
    store.partners = store.partners.filter((p) => p.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  // Leads management & Spreadsheet export / Google Sheets sync state
  app.get('/api/admin/leads/export.csv', requireAdmin, (_req, res) => {
    const csv = leadsToCsv(store.leads);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="rekap-konsultasi-linggar-jati.csv"');
    res.send(csv);
  });

  app.put('/api/admin/google-sheets', requireAdmin, (req, res) => {
    const body = req.body as Partial<GoogleSheetsConfig>;
    store.googleSheets = {
      spreadsheetId: (body.spreadsheetId ?? store.googleSheets?.spreadsheetId ?? '').trim(),
      spreadsheetTitle: body.spreadsheetTitle?.trim() || store.googleSheets?.spreadsheetTitle,
      sheetName: body.sheetName?.trim() || store.googleSheets?.sheetName,
      webhookUrl:
        body.webhookUrl !== undefined ? body.webhookUrl.trim() : store.googleSheets?.webhookUrl,
      lastSyncedAt: body.lastSyncedAt || store.googleSheets?.lastSyncedAt,
    };
    saveStore();
    res.json({ ok: true, googleSheets: store.googleSheets });
  });

  app.post('/api/admin/leads/mark-synced', requireAdmin, (req, res) => {
    const { leadIds, syncedAt } = req.body as { leadIds?: string[]; syncedAt?: string };
    const idSet = new Set(Array.isArray(leadIds) ? leadIds : []);
    store.leads = store.leads.map((lead) =>
      idSet.size === 0 || idSet.has(lead.id) ? { ...lead, syncedToGoogleSheets: true } : lead
    );
    if (store.googleSheets) {
      store.googleSheets.lastSyncedAt = syncedAt || new Date().toISOString();
    }
    saveStore();
    res.json({ ok: true });
  });

  app.put('/api/admin/leads/:id', requireAdmin, (req, res) => {
    const idx = store.leads.findIndex((l) => l.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Lead tidak ditemukan.' });
      return;
    }
    store.leads[idx] = { ...store.leads[idx], ...(req.body as Partial<LeadSubmission>) };
    saveStore();
    res.json(store.leads[idx]);
  });

  app.delete('/api/admin/leads/:id', requireAdmin, (req, res) => {
    store.leads = store.leads.filter((l) => l.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  // Vite or static production middleware
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Linggar Jati Indonesia server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
