import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquareQuote,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import {
  createLinggarJatiSpreadsheet,
  getCachedGoogleToken,
  googleSheetsSignIn,
  googleSheetsSignOut,
  initGoogleSheetsAuth,
  syncLeadsToGoogleSheet,
} from '../services/googleSheetsService';
import type {
  ArticleCategory,
  CmsData,
  EntityKey,
  GalleryCategory,
  InspectionPillar,
  LeadSubmission,
  ScheduleStatus,
  TrainingCategory,
} from '../types/k3';
import { DEFAULT_SPREADSHEET_PIC } from '../utils/k3Logic';

type AdminTab =
  | 'overview'
  | 'leads'
  | 'schedules'
  | 'trainings'
  | 'inspections'
  | 'articles'
  | 'gallery'
  | 'legalities'
  | 'testimonials'
  | 'contacts';

export function AdminPage() {
  const { refreshCms } = useCms();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [adminData, setAdminData] = useState<CmsData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusMessage, setStatusMessage] = useState('');

  // Google Sheets OAuth & Sync states (access token is kept in memory only via googleSheetsService)
  const [googleUserEmail, setGoogleUserEmail] = useState<string | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(() => getCachedGoogleToken());
  const [spreadsheetIdInput, setSpreadsheetIdInput] = useState('');
  const [webhookUrlInput, setWebhookUrlInput] = useState('');
  const [showWebhookGuide, setShowWebhookGuide] = useState(false);
  const [sheetBusy, setSheetBusy] = useState(false);
  const [sheetError, setSheetError] = useState('');
  const [pendingSheetConfirm, setPendingSheetConfirm] = useState<{
    mode: 'create' | 'sync';
    resyncAll?: boolean;
    title: string;
    description: string;
  } | null>(null);

  // Form states for quick creation
  const [newSchedule, setNewSchedule] = useState({
    programSlug: 'ahli-k3-umum',
    programName: 'Ahli K3 Umum (AK3U)',
    category: 'Pelatihan Reguler' as TrainingCategory,
    dateLabel: '',
    location: 'Lamongan, Jawa Timur',
    method: 'Offline / Tatap Muka' as const,
    status: 'Dibuka' as ScheduleStatus,
    quotaNote: 'Konfirmasi kuota via admin',
  });

  const [newArticle, setNewArticle] = useState({
    title: '',
    category: 'Informasi K3' as ArticleCategory,
    author: 'Tim Redaksi PT. Linggar Jati Indonesia',
    excerpt: '',
    contentText: '',
    seoTitle: '',
    metaDescription: '',
  });

  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Dokumentasi Pelatihan' as GalleryCategory,
    entity: 'indonesia' as EntityKey,
    caption: '',
    image: '/assets/gallery/training-1.jpg',
    dateLabel: 'Dokumentasi Terbaru',
  });

  const [newLegality, setNewLegality] = useState({
    entity: 'indonesia' as EntityKey,
    title: '',
    issuer: '',
    documentNumber: '',
    issueDate: '',
    validityNote: '',
    previewImage: '/assets/legal/indo-skp-kemnaker.jpg',
    isSensitive: false,
  });

  const [newTraining, setNewTraining] = useState({
    name: '',
    field: 'Bidang Keselamatan dan Kesehatan Kerja',
    category: 'Pelatihan Reguler' as TrainingCategory,
    shortDescription: '',
    durationNote: 'Mengikuti ketentuan dan jadwal administrator.',
    feeNote: 'Hubungi tim pelatihan PT. Linggar Jati Indonesia.',
  });

  const [newInspection, setNewInspection] = useState({
    name: '',
    pillar: 'Certification' as InspectionPillar,
    technicalScope: '',
    skpReference: '',
    shortDescription: '',
  });

  const [newTestimonial, setNewTestimonial] = useState({
    name: '',
    role: '',
    company: '',
    entity: 'indonesia' as EntityKey,
    quote: '',
  });

  const [newPartner, setNewPartner] = useState({
    name: '',
    sector: '',
    note: '',
  });

  const loadAdminData = useCallback(async () => {
    const res = await fetch('/api/admin/data');
    if (res.ok) {
      const json = (await res.json()) as CmsData;
      setAdminData(json);
      if (json.googleSheets?.spreadsheetId !== undefined) {
        setSpreadsheetIdInput(json.googleSheets.spreadsheetId);
      }
      if (json.googleSheets?.webhookUrl !== undefined) {
        setWebhookUrlInput(json.googleSheets.webhookUrl);
      }
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/session')
      .then((r) => r.json())
      .then((j: { authenticated: boolean }) => {
        setAuthenticated(j.authenticated);
        if (j.authenticated) {
          void loadAdminData();
        }
      })
      .catch(() => setAuthenticated(false));
  }, [loadAdminData]);

  useEffect(() => {
    const unsubscribe = initGoogleSheetsAuth(
      (user, token) => {
        setGoogleUserEmail(user.email || user.displayName || 'Akun Google Terhubung');
        setGoogleToken(token);
      },
      () => {
        setGoogleUserEmail(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setLoginError(err.error || 'Login gagal.');
      return;
    }
    setPassword('');
    setAuthenticated(true);
    await loadAdminData();
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setAdminData(null);
  };

  const syncAfterMutation = async (msg: string) => {
    await loadAdminData();
    await refreshCms();
    notify(msg);
  };

  const handleGoogleSignIn = async () => {
    setSheetError('');
    setSheetBusy(true);
    try {
      const { user, accessToken } = await googleSheetsSignIn();
      setGoogleUserEmail(user.email || user.displayName || 'Akun Google Terhubung');
      setGoogleToken(accessToken);
      notify('Berhasil terhubung dengan akun Google Sheets.');
    } catch (err) {
      setSheetError(err instanceof Error ? err.message : 'Gagal masuk dengan Google.');
    } finally {
      setSheetBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await googleSheetsSignOut();
    setGoogleUserEmail(null);
    setGoogleToken(null);
    notify('Sesi Google Sheets ditutup.');
  };

  const handleSaveSpreadsheetId = async () => {
    setSheetError('');
    const trimmed = spreadsheetIdInput.trim();
    const trimmedWebhook = webhookUrlInput.trim();
    const res = await fetch('/api/admin/google-sheets', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        spreadsheetId: trimmed,
        webhookUrl: trimmedWebhook,
        spreadsheetTitle: adminData?.googleSheets?.spreadsheetTitle,
        sheetName: adminData?.googleSheets?.sheetName,
      }),
    });
    if (!res.ok) {
      setSheetError('Gagal menyimpan pengaturan Google Spreadsheet.');
      return;
    }
    await syncAfterMutation('Pengaturan Google Spreadsheet & Webhook berhasil disimpan.');
  };

  const handleExecuteConfirmedSheetAction = async () => {
    if (!pendingSheetConfirm || !adminData) return;
    const action = pendingSheetConfirm;
    const token = googleToken || getCachedGoogleToken();
    if (!token) {
      setPendingSheetConfirm(null);
      setSheetError('Token akses Google tidak aktif. Silakan klik "Sign in with Google" terlebih dahulu.');
      return;
    }

    setSheetError('');
    setSheetBusy(true);
    try {
      const nowIso = new Date().toISOString();

      if (action.mode === 'create') {
        const meta = await createLinggarJatiSpreadsheet(token);
        const existingLeads = adminData.leads;
        let syncedCount = 0;

        if (existingLeads.length > 0) {
          const syncRes = await syncLeadsToGoogleSheet(token, meta.spreadsheetId, existingLeads);
          syncedCount = syncRes.appendedCount;
          await fetch('/api/admin/leads/mark-synced', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              leadIds: existingLeads.map((l) => l.id),
              syncedAt: nowIso,
            }),
          });
        }

        await fetch('/api/admin/google-sheets', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            spreadsheetId: meta.spreadsheetId,
            spreadsheetTitle: meta.spreadsheetTitle,
            sheetName: meta.sheetName,
            lastSyncedAt: syncedCount > 0 ? nowIso : undefined,
          }),
        });

        setSpreadsheetIdInput(meta.spreadsheetId);
        setPendingSheetConfirm(null);
        await syncAfterMutation(
          syncedCount > 0
            ? `Spreadsheet "${meta.spreadsheetTitle}" berhasil dibuat dan ${syncedCount} data (Nama PIC: ${DEFAULT_SPREADSHEET_PIC}) berhasil direkap.`
            : `Spreadsheet "${meta.spreadsheetTitle}" berhasil dibuat dengan kolom Nama PIC: ${DEFAULT_SPREADSHEET_PIC}.`
        );
      } else {
        const targetId = spreadsheetIdInput.trim() || adminData.googleSheets?.spreadsheetId || '';
        if (!targetId) {
          throw new Error('Masukkan Spreadsheet ID atau buat Spreadsheet baru terlebih dahulu.');
        }

        const leadsToSync = action.resyncAll
          ? adminData.leads
          : adminData.leads.filter((l) => !l.syncedToGoogleSheets);

        const result = await syncLeadsToGoogleSheet(token, targetId, leadsToSync);

        await fetch('/api/admin/google-sheets', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            spreadsheetId: result.metadata.spreadsheetId,
            spreadsheetTitle: result.metadata.spreadsheetTitle,
            sheetName: result.metadata.sheetName,
            lastSyncedAt: nowIso,
          }),
        });

        if (leadsToSync.length > 0) {
          await fetch('/api/admin/leads/mark-synced', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              leadIds: leadsToSync.map((l) => l.id),
              syncedAt: nowIso,
            }),
          });
        }

        setPendingSheetConfirm(null);
        await syncAfterMutation(
          `${result.appendedCount} baris data (dengan kolom Nama PIC: ${DEFAULT_SPREADSHEET_PIC}) berhasil disinkronkan ke "${result.metadata.spreadsheetTitle}".`
        );
      }
    } catch (err) {
      setPendingSheetConfirm(null);
      setSheetError(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menulis ke Google Sheets.'
      );
    } finally {
      setSheetBusy(false);
    }
  };

  if (authenticated === null) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-sm text-slate-600">
        Memeriksa sesi administrator...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-[70vh] bg-[#F4F6F8] flex items-center justify-center px-4 py-14">
        <SeoHead
          title="Login Administrator CMS | Linggar Jati Indonesia"
          description="Panel login administrator untuk pengelolaan konten website PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi."
        />
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-7 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#142B45] text-white flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#142B45]">
                Administrator CMS
              </h1>
              <p className="text-xs text-slate-500">
                PT. Linggar Jati Indonesia &amp; PT. Linggar Jati Inspeksi
              </p>
            </div>
          </div>

          {loginError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700" role="alert">
              {loginError}
            </div>
          )}

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#142B45] mb-1.5">
              Kata Sandi Administrator
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi admin"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-[#142B45] hover:bg-[#0F2136] text-white text-sm font-semibold cursor-pointer"
          >
            Masuk ke Dashboard
          </button>
        </form>
      </div>
    );
  }

  if (!adminData) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-14 text-sm text-slate-600">
        Memuat data CMS...
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Ringkasan Data', icon: LayoutDashboard },
    { id: 'leads', label: `Leads & Penawaran (${adminData.leads.length})`, icon: Inbox },
    { id: 'schedules', label: `Jadwal (${adminData.schedules.length})`, icon: Calendar },
    { id: 'trainings', label: `Pelatihan (${adminData.trainings.length})`, icon: GraduationCap },
    { id: 'inspections', label: `Inspeksi (${adminData.inspections.length})`, icon: ShieldCheck },
    { id: 'articles', label: `Artikel (${adminData.articles.length})`, icon: BookOpen },
    { id: 'gallery', label: `Galeri (${adminData.gallery.length})`, icon: ImageIcon },
    { id: 'legalities', label: `Legalitas (${adminData.legalities.length})`, icon: FileCheck2 },
    { id: 'testimonials', label: 'Testimoni & Mitra', icon: MessageSquareQuote },
    { id: 'contacts', label: 'Pengaturan Kontak', icon: Phone },
  ];

  return (
    <div className="bg-[#F4F6F8] min-h-screen">
      <SeoHead
        title="Dashboard Administrator CMS | Linggar Jati Indonesia"
        description="Manajemen jadwal, layanan pelatihan, layanan inspeksi, legalitas, artikel, galeri, dan leads."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 bg-white rounded-xl border border-slate-200 p-4 space-y-4 h-fit">
          <div className="pb-3 border-b border-slate-200 flex items-center justify-between">
            <div>
              <p className="font-display text-sm font-bold text-[#142B45]">Admin CMS</p>
              <p className="text-xs text-slate-500">Linggar Jati Group</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar dari Admin CMS"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#B52632] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <nav className="space-y-1" aria-label="Menu Admin CMS">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#142B45] text-white'
                    : 'text-[#303B46] hover:bg-[#F4F6F8]'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 space-y-6">
          {statusMessage && (
            <div
              className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 font-medium"
              role="status"
            >
              {statusMessage}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#142B45]">
                  Ringkasan Konten &amp; Calon Pelanggan
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Data real-time tersimpan pada penyimpanan server aplikasi.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Total Leads Masuk', val: adminData.leads.length },
                  { label: 'Program Pelatihan', val: adminData.trainings.length },
                  { label: 'Layanan Inspeksi', val: adminData.inspections.length },
                  { label: 'Jadwal Aktif', val: adminData.schedules.length },
                  { label: 'Artikel Publik', val: adminData.articles.length },
                  { label: 'Item Galeri', val: adminData.gallery.length },
                  { label: 'Dokumen Legalitas', val: adminData.legalities.length },
                  { label: 'Testimoni Terverifikasi', val: adminData.testimonials.length },
                ].map((stat) => (
                  <div key={stat.label} className="p-4 rounded-xl border border-slate-200 bg-white">
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="font-mono text-2xl font-bold text-[#142B45] tabular-nums mt-1">
                      {stat.val}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LEADS */}
          {activeTab === 'leads' && (() => {
            const unsyncedCount = adminData.leads.filter((l) => !l.syncedToGoogleSheets).length;
            const activeSpreadsheetId =
              spreadsheetIdInput.trim() || adminData.googleSheets?.spreadsheetId || '';

            return (
              <div className="space-y-6">
                {/* Spreadsheet Auto-Recap & Google Sheets Sync Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                        <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="font-display text-lg font-bold text-[#142B45]">
                          Rekap Spreadsheet &amp; Integrasi Google Sheets
                        </h2>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Setiap data formulir konsultasi/pendaftaran otomatis direkap ke Spreadsheet dengan tambahan kolom{' '}
                          <span className="font-semibold text-[#142B45]">
                            Nama PIC: {DEFAULT_SPREADSHEET_PIC}
                          </span>{' '}
                          (hanya tampil di Spreadsheet &amp; Admin, tidak tampil di web publik).
                        </p>
                      </div>
                    </div>

                    <a
                      href="/api/admin/leads/export.csv"
                      download="rekap-konsultasi-linggar-jati.csv"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#142B45] hover:bg-[#0F2136] text-white text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
                    >
                      <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Unduh Spreadsheet (.csv)</span>
                    </a>
                  </div>

                  {sheetError && (
                    <div
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
                      role="alert"
                    >
                      {sheetError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Google Sign-In Status */}
                    <div className="lg:col-span-5 p-4 rounded-lg bg-[#F4F6F8] border border-slate-200 space-y-3">
                      <p className="text-xs font-semibold text-[#142B45] uppercase tracking-wider">
                        Koneksi Akun Google Sheets
                      </p>
                      {googleToken && googleUserEmail ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">Terhubung: {googleUserEmail}</span>
                          </div>
                          <button
                            type="button"
                            onClick={handleGoogleSignOut}
                            className="px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-[#303B46] cursor-pointer"
                          >
                            Keluar Google
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <p className="text-xs text-slate-600">
                            Masuk menggunakan akun Google untuk membuat atau menyinkronkan data langsung ke Google Sheets.
                          </p>
                          <GoogleSignInButton onClick={handleGoogleSignIn} disabled={sheetBusy} />
                        </div>
                      )}
                    </div>

                    {/* Target Spreadsheet ID + Sync Actions */}
                    <div className="lg:col-span-7 p-4 rounded-lg bg-[#F4F6F8] border border-slate-200 space-y-3">
                      <label
                        htmlFor="admin-sheet-id"
                        className="block text-xs font-semibold text-[#142B45] uppercase tracking-wider"
                      >
                        Google Spreadsheet ID Target
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          id="admin-sheet-id"
                          type="text"
                          value={spreadsheetIdInput}
                          onChange={(e) => setSpreadsheetIdInput(e.target.value)}
                          placeholder="Tempel Spreadsheet ID atau klik Buat Spreadsheet Baru"
                          className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono text-[#142B45] focus:outline-none focus:border-[#142B45]"
                        />
                        <button
                          type="button"
                          onClick={handleSaveSpreadsheetId}
                          disabled={sheetBusy}
                          className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-[#142B45] cursor-pointer whitespace-nowrap"
                        >
                          Simpan ID
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          disabled={sheetBusy || !googleToken}
                          onClick={() =>
                            setPendingSheetConfirm({
                              mode: 'create',
                              title: 'Buat Google Spreadsheet Baru?',
                              description: `Sistem akan membuat file Google Spreadsheet baru ("Rekap Konsultasi & Pendaftaran — PT. Linggar Jati Indonesia") dengan tab "Rekap Konsultasi", menyertakan kolom Nama PIC (${DEFAULT_SPREADSHEET_PIC})${adminData.leads.length > 0 ? `, dan langsung merekap ${adminData.leads.length} data leads yang ada.` : '.'}`,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#142B45] hover:bg-[#0F2136] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Buat Spreadsheet Baru</span>
                        </button>

                        {unsyncedCount > 0 ? (
                          <button
                            type="button"
                            disabled={sheetBusy || !googleToken || !activeSpreadsheetId}
                            onClick={() =>
                              setPendingSheetConfirm({
                                mode: 'sync',
                                resyncAll: false,
                                title: 'Sinkronkan Data ke Google Sheets?',
                                description: `Sebanyak ${unsyncedCount} data baru akan ditambahkan ke Google Spreadsheet (${activeSpreadsheetId}) lengkap dengan kolom Nama PIC: ${DEFAULT_SPREADSHEET_PIC}.`,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#B52632] hover:bg-[#991F29] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Sinkronkan Data ({unsyncedCount} Baru)</span>
                          </button>
                        ) : (
                          adminData.leads.length > 0 && (
                            <button
                              type="button"
                              disabled={sheetBusy || !googleToken || !activeSpreadsheetId}
                              onClick={() =>
                                setPendingSheetConfirm({
                                  mode: 'sync',
                                  resyncAll: true,
                                  title: 'Sinkronkan Ulang Semua Data?',
                                  description: `Semua ${adminData.leads.length} data akan ditambahkan ke tab aktif pada Google Spreadsheet (${activeSpreadsheetId}) dengan kolom Nama PIC: ${DEFAULT_SPREADSHEET_PIC}.`,
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#142B45] text-[#142B45] hover:bg-white disabled:opacity-50 text-xs font-semibold cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Sinkronkan Ulang ({adminData.leads.length})</span>
                            </button>
                          )
                        )}

                        {activeSpreadsheetId && (
                          <a
                            href={`https://docs.google.com/spreadsheets/d/${encodeURIComponent(activeSpreadsheetId)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-[#142B45]"
                          >
                            <span>Buka Google Sheets</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        )}
                      </div>

                      {adminData.googleSheets?.spreadsheetTitle && (
                        <p className="text-[11px] text-slate-600">
                          Spreadsheet aktif: <span className="font-semibold text-[#142B45]">{adminData.googleSheets.spreadsheetTitle}</span>
                          {adminData.googleSheets.sheetName ? ` (Tab: ${adminData.googleSheets.sheetName})` : ''}
                          {adminData.googleSheets.lastSyncedAt
                            ? ` · Terakhir sinkron: ${new Date(adminData.googleSheets.lastSyncedAt).toLocaleString('id-ID')}`
                            : ''}
                        </p>
                      )}

                      {activeSpreadsheetId && unsyncedCount > 0 && (
                        <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
                          Terdapat {unsyncedCount} data formulir baru yang menunggu sinkronisasi ke Google Spreadsheet sebelumnya ({activeSpreadsheetId}).
                        </p>
                      )}

                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="admin-sheet-webhook"
                            className="block text-[11px] font-semibold text-[#142B45] uppercase tracking-wider"
                          >
                            Webhook Auto-Push Apps Script (Opsional — Rekap 24 Jam Otomatis)
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowWebhookGuide((prev) => !prev)}
                            className="text-[11px] font-semibold text-[#B52632] hover:underline cursor-pointer"
                          >
                            {showWebhookGuide ? 'Tutup Panduan' : 'Lihat Skrip'}
                          </button>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            id="admin-sheet-webhook"
                            type="url"
                            value={webhookUrlInput}
                            onChange={(e) => setWebhookUrlInput(e.target.value)}
                            placeholder="https://script.google.com/macros/s/.../exec"
                            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono text-[#142B45] focus:outline-none focus:border-[#142B45]"
                          />
                          <button
                            type="button"
                            onClick={handleSaveSpreadsheetId}
                            disabled={sheetBusy}
                            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-[#142B45] cursor-pointer whitespace-nowrap"
                          >
                            Simpan Pengaturan
                          </button>
                        </div>
                        {showWebhookGuide && (
                          <div className="p-3 rounded-lg bg-white border border-slate-200 text-[11px] text-[#303B46] space-y-1.5">
                            <p className="font-semibold text-[#142B45]">
                              Agar setiap pengajuan publik otomatis langsung masuk ke Google Spreadsheet Anda tanpa perlu login ulang di Admin:
                            </p>
                            <p>
                              Buka Google Spreadsheet Anda → <strong>Ekstensi → Apps Script</strong> → tempel kode di bawah, lalu <strong>Deploy → Web app (Execute as: Me, Access: Anyone)</strong> dan tempel URL-nya di kolom di atas:
                            </p>
                            <pre className="p-2 rounded bg-slate-900 text-slate-100 overflow-x-auto text-[10px] font-mono leading-relaxed">
{`function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = data.spreadsheetId ? SpreadsheetApp.openById(data.spreadsheetId) : SpreadsheetApp.getActiveSpreadsheet();
  var sheet = data.sheetName ? (ss.getSheetByName(data.sheetName) || ss.getSheets()[0]) : ss.getSheets()[0];
  if (sheet.getLastRow() === 0 && data.headers) sheet.appendRow(data.headers);
  if (data.row) sheet.appendRow(data.row);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}`}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Leads Table */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                  <h1 className="font-display text-xl font-bold text-[#142B45]">
                    Manajemen Pendaftaran &amp; Permintaan Penawaran
                  </h1>
                  {adminData.leads.length === 0 ? (
                    <p className="text-sm text-slate-500 py-6">
                      Belum ada formulir pendaftaran atau permintaan penawaran yang masuk.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-2.5 pr-2 whitespace-nowrap">Tanggal</th>
                            <th className="py-2.5 pr-2 whitespace-nowrap">Tipe</th>
                            <th className="py-2.5 pr-2">Nama / Perusahaan</th>
                            <th className="py-2.5 pr-2">Kontak</th>
                            <th className="py-2.5 pr-2">Kebutuhan &amp; Peserta</th>
                            <th className="py-2.5 pr-2 whitespace-nowrap">Nama PIC</th>
                            <th className="py-2.5 pr-2 whitespace-nowrap">Sync Sheet</th>
                            <th className="py-2.5 pr-2 whitespace-nowrap">Status</th>
                            <th className="py-2.5 whitespace-nowrap text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {adminData.leads.map((lead) => (
                            <tr key={lead.id} className="border-b border-slate-100 align-top">
                              <td className="py-3 pr-2 font-mono whitespace-nowrap">
                                {new Date(lead.createdAt).toLocaleDateString('id-ID')}
                              </td>
                              <td className="py-3 pr-2 font-semibold uppercase whitespace-nowrap">
                                {lead.type}
                              </td>
                              <td className="py-3 pr-2 max-w-[155px]">
                                <p className="font-semibold text-[#142B45] break-words">{lead.fullName}</p>
                                <p className="text-slate-500 break-words">
                                  {lead.organization} {lead.jobTitle ? `(${lead.jobTitle})` : ''}
                                </p>
                              </td>
                              <td className="py-3 pr-2 font-mono max-w-[150px]">
                                <p className="break-all">{lead.whatsapp}</p>
                                <p className="text-slate-500 font-sans break-all">{lead.email}</p>
                              </td>
                              <td className="py-3 pr-2 max-w-[185px]">
                                <p className="font-semibold break-words">{lead.serviceInterest}</p>
                                {lead.participantCount && (
                                  <p className="text-[#142B45] font-medium">
                                    Jumlah Peserta: {lead.participantCount} orang
                                  </p>
                                )}
                                {lead.location && (
                                  <p className="text-slate-500 break-words">Lokasi: {lead.location}</p>
                                )}
                                {lead.message && (
                                  <p className="text-slate-600 mt-0.5 break-words">{lead.message}</p>
                                )}
                              </td>
                              <td className="py-3 pr-2 whitespace-nowrap font-semibold text-[#142B45]">
                                {lead.picName || DEFAULT_SPREADSHEET_PIC}
                              </td>
                              <td className="py-3 pr-2 whitespace-nowrap">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded font-semibold ${
                                    lead.syncedToGoogleSheets
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                                  }`}
                                >
                                  {lead.syncedToGoogleSheets ? 'Tersinkron' : 'Belum Sync'}
                                </span>
                              </td>
                              <td className="py-3 pr-2">
                                <select
                                  aria-label={`Status lead ${lead.fullName}`}
                                  value={lead.status}
                                  onChange={async (e) => {
                                    await fetch(`/api/admin/leads/${lead.id}`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({
                                        status: e.target.value as LeadSubmission['status'],
                                      }),
                                    });
                                    await syncAfterMutation('Status lead diperbarui.');
                                  }}
                                  className="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
                                >
                                  <option value="Baru">Baru</option>
                                  <option value="Diproses">Diproses</option>
                                  <option value="Selesai">Selesai</option>
                                </select>
                              </td>
                              <td className="py-3">
                                <button
                                  type="button"
                                  aria-label={`Hapus lead ${lead.fullName}`}
                                  onClick={async () => {
                                    await fetch(`/api/admin/leads/${lead.id}`, { method: 'DELETE' });
                                    await syncAfterMutation('Data lead dihapus.');
                                  }}
                                  className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Confirmation Modal before mutating Google Sheets */}
                {pendingSheetConfirm && (
                  <div
                    className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="sheet-confirm-title"
                  >
                    <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                          <h3
                            id="sheet-confirm-title"
                            className="font-display text-base font-bold text-[#142B45]"
                          >
                            {pendingSheetConfirm.title}
                          </h3>
                          <p className="text-xs text-[#303B46] leading-relaxed mt-1.5">
                            {pendingSheetConfirm.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          disabled={sheetBusy}
                          onClick={() => setPendingSheetConfirm(null)}
                          className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#303B46] cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={sheetBusy}
                          onClick={handleExecuteConfirmedSheetAction}
                          className="px-4 py-2 rounded-lg bg-[#142B45] hover:bg-[#0F2136] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                        >
                          {sheetBusy ? 'Memproses...' : 'Konfirmasi & Lanjutkan'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* SCHEDULES */}
          {activeTab === 'schedules' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const selectedProg = adminData.trainings.find(
                    (t) => t.slug === newSchedule.programSlug
                  );
                  await fetch('/api/admin/schedules', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      ...newSchedule,
                      programName: selectedProg?.name || newSchedule.programName,
                    }),
                  });
                  setNewSchedule((prev) => ({ ...prev, dateLabel: '' }));
                  await syncAfterMutation('Jadwal pelatihan baru ditambahkan.');
                }}
                className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Tambah Jadwal Pelatihan Baru
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Program Pelatihan</label>
                    <select
                      value={newSchedule.programSlug}
                      onChange={(e) => {
                        const found = adminData.trainings.find((t) => t.slug === e.target.value);
                        setNewSchedule({
                          ...newSchedule,
                          programSlug: e.target.value,
                          programName: found?.name || e.target.value,
                        });
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {adminData.trainings.map((t) => (
                        <option key={t.id} value={t.slug}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="sch-date" className="block text-xs font-semibold mb-1">
                      Tanggal Pelaksanaan *
                    </label>
                    <input
                      id="sch-date"
                      type="text"
                      required
                      value={newSchedule.dateLabel}
                      onChange={(e) => setNewSchedule({ ...newSchedule, dateLabel: e.target.value })}
                      placeholder="Contoh: 14 - 26 Desember 2026"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Lokasi</label>
                    <input
                      type="text"
                      value={newSchedule.location}
                      onChange={(e) => setNewSchedule({ ...newSchedule, location: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Metode</label>
                    <select
                      value={newSchedule.method}
                      onChange={(e) =>
                        setNewSchedule({
                          ...newSchedule,
                          method: e.target.value as typeof newSchedule.method,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="Offline / Tatap Muka">Offline / Tatap Muka</option>
                      <option value="Online / Daring">Online / Daring</option>
                      <option value="Blended (Online & Praktik)">Blended (Online &amp; Praktik)</option>
                      <option value="Inhouse / Sesuai Permintaan">Inhouse / Sesuai Permintaan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Status Pendaftaran</label>
                    <select
                      value={newSchedule.status}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, status: e.target.value as ScheduleStatus })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="Dibuka">Dibuka</option>
                      <option value="Segera Dibuka">Segera Dibuka</option>
                      <option value="Terjadwal (Hubungi Admin)">Terjadwal (Hubungi Admin)</option>
                      <option value="Ditutup">Ditutup</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Kuota</label>
                    <input
                      type="text"
                      value={newSchedule.quotaNote}
                      onChange={(e) => setNewSchedule({ ...newSchedule, quotaNote: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B52632] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Simpan Jadwal</span>
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Daftar Jadwal Pelatihan
                </h2>
                <div className="space-y-2">
                  {adminData.schedules.map((sch) => (
                    <div
                      key={sch.id}
                      className="p-3.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="text-sm">
                        <p className="font-bold text-[#142B45]">{sch.programName}</p>
                        <p className="text-xs text-slate-600">
                          {sch.dateLabel} · {sch.location} · {sch.method} · Status: {sch.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Hapus jadwal ${sch.programName} ${sch.dateLabel}`}
                        onClick={async () => {
                          await fetch(`/api/admin/schedules/${sch.id}`, { method: 'DELETE' });
                          await syncAfterMutation('Jadwal pelatihan dihapus.');
                        }}
                        className="text-red-600 hover:text-red-800 p-2 cursor-pointer self-start"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TRAININGS */}
          {activeTab === 'trainings' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch('/api/admin/trainings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newTraining),
                  });
                  setNewTraining({
                    name: '',
                    field: 'Bidang Keselamatan dan Kesehatan Kerja',
                    category: 'Pelatihan Reguler',
                    shortDescription: '',
                    durationNote: 'Mengikuti ketentuan dan jadwal administrator.',
                    feeNote: 'Hubungi tim pelatihan PT. Linggar Jati Indonesia.',
                  });
                  await syncAfterMutation('Program pelatihan baru ditambahkan.');
                }}
                className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Tambah Layanan Pelatihan K3
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={newTraining.name}
                    onChange={(e) => setNewTraining({ ...newTraining, name: e.target.value })}
                    placeholder="Nama Program Pelatihan"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newTraining.field}
                    onChange={(e) => setNewTraining({ ...newTraining, field: e.target.value })}
                    placeholder="Bidang Pembinaan"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newTraining.durationNote}
                    onChange={(e) => setNewTraining({ ...newTraining, durationNote: e.target.value })}
                    placeholder="Durasi (dapat diisi admin)"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newTraining.feeNote}
                    onChange={(e) => setNewTraining({ ...newTraining, feeNote: e.target.value })}
                    placeholder="Informasi Biaya"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newTraining.shortDescription}
                  onChange={(e) => setNewTraining({ ...newTraining, shortDescription: e.target.value })}
                  placeholder="Deskripsi singkat program..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B45] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Program</span>
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Daftar Program Pelatihan
                </h2>
                {adminData.trainings.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-lg border border-slate-200 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#142B45]">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.field} · {t.category}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus program ${t.name}`}
                      onClick={async () => {
                        await fetch(`/api/admin/trainings/${t.id}`, { method: 'DELETE' });
                        await syncAfterMutation('Program pelatihan dihapus.');
                      }}
                      className="text-red-600 p-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INSPECTIONS */}
          {activeTab === 'inspections' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch('/api/admin/inspections', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newInspection),
                  });
                  setNewInspection({
                    name: '',
                    pillar: 'Certification',
                    technicalScope: '',
                    skpReference: '',
                    shortDescription: '',
                  });
                  await syncAfterMutation('Layanan inspeksi baru ditambahkan.');
                }}
                className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Tambah Layanan Inspeksi &amp; Pengujian
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={newInspection.name}
                    onChange={(e) => setNewInspection({ ...newInspection, name: e.target.value })}
                    placeholder="Nama Layanan Inspeksi"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <select
                    value={newInspection.pillar}
                    onChange={(e) =>
                      setNewInspection({
                        ...newInspection,
                        pillar: e.target.value as InspectionPillar,
                      })
                    }
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Certification">Certification</option>
                    <option value="Non-Destructive Testing (NDT)">Non-Destructive Testing (NDT)</option>
                    <option value="Weighing">Weighing</option>
                  </select>
                  <input
                    type="text"
                    value={newInspection.technicalScope}
                    onChange={(e) => setNewInspection({ ...newInspection, technicalScope: e.target.value })}
                    placeholder="Lingkup Teknis"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newInspection.skpReference}
                    onChange={(e) => setNewInspection({ ...newInspection, skpReference: e.target.value })}
                    placeholder="Nomor SKP (jika ada)"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newInspection.shortDescription}
                  onChange={(e) => setNewInspection({ ...newInspection, shortDescription: e.target.value })}
                  placeholder="Deskripsi layanan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B45] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Layanan Inspeksi</span>
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Daftar Layanan Inspeksi
                </h2>
                {adminData.inspections.map((insp) => (
                  <div
                    key={insp.id}
                    className="p-3.5 rounded-lg border border-slate-200 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#142B45]">{insp.name}</p>
                      <p className="text-xs text-slate-500">
                        {insp.pillar} · {insp.technicalScope}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus layanan ${insp.name}`}
                      onClick={async () => {
                        await fetch(`/api/admin/inspections/${insp.id}`, { method: 'DELETE' });
                        await syncAfterMutation('Layanan inspeksi dihapus.');
                      }}
                      className="text-red-600 p-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ARTICLES */}
          {activeTab === 'articles' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch('/api/admin/articles', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      ...newArticle,
                      content: newArticle.contentText.split('\n').filter(Boolean),
                    }),
                  });
                  setNewArticle({
                    title: '',
                    category: 'Informasi K3',
                    author: 'Tim Redaksi PT. Linggar Jati Indonesia',
                    excerpt: '',
                    contentText: '',
                    seoTitle: '',
                    metaDescription: '',
                  });
                  await syncAfterMutation('Artikel baru berhasil diterbitkan.');
                }}
                className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Buat Artikel SEO K3 Baru
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={newArticle.title}
                    onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                    placeholder="Judul Artikel *"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <select
                    value={newArticle.category}
                    onChange={(e) =>
                      setNewArticle({ ...newArticle, category: e.target.value as ArticleCategory })
                    }
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Informasi K3">Informasi K3</option>
                    <option value="Regulasi K3">Regulasi K3</option>
                    <option value="Pelatihan dan Sertifikasi">Pelatihan dan Sertifikasi</option>
                    <option value="Inspeksi dan Pengujian">Inspeksi dan Pengujian</option>
                    <option value="Keselamatan Industri">Keselamatan Industri</option>
                    <option value="Tips Karier HSE">Tips Karier HSE</option>
                    <option value="Informasi Ketenagakerjaan">Informasi Ketenagakerjaan</option>
                  </select>
                  <input
                    type="text"
                    value={newArticle.seoTitle}
                    onChange={(e) => setNewArticle({ ...newArticle, seoTitle: e.target.value })}
                    placeholder="SEO Title (Opsional)"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newArticle.metaDescription}
                    onChange={(e) => setNewArticle({ ...newArticle, metaDescription: e.target.value })}
                    placeholder="Meta Description SEO"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={newArticle.excerpt}
                  onChange={(e) => setNewArticle({ ...newArticle, excerpt: e.target.value })}
                  placeholder="Ringkasan Artikel *"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <textarea
                  rows={4}
                  value={newArticle.contentText}
                  onChange={(e) => setNewArticle({ ...newArticle, contentText: e.target.value })}
                  placeholder="Isi artikel (pisahkan paragraf dengan Enter)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B52632] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Terbitkan Artikel</span>
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#142B45]">Daftar Artikel</h2>
                {adminData.articles.map((art) => (
                  <div
                    key={art.id}
                    className="p-3.5 rounded-lg border border-slate-200 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#142B45]">{art.title}</p>
                      <p className="text-xs text-slate-500">
                        {art.category} · {art.publishedDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus artikel ${art.title}`}
                      onClick={async () => {
                        await fetch(`/api/admin/articles/${art.id}`, { method: 'DELETE' });
                        await syncAfterMutation('Artikel dihapus.');
                      }}
                      className="text-red-600 p-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch('/api/admin/gallery', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newGallery),
                  });
                  setNewGallery((prev) => ({ ...prev, title: '', caption: '' }));
                  await syncAfterMutation('Foto galeri ditambahkan.');
                }}
                className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Tambah Dokumentasi Galeri
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={newGallery.title}
                    onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                    placeholder="Judul Foto / Kegiatan *"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <select
                    value={newGallery.category}
                    onChange={(e) =>
                      setNewGallery({ ...newGallery, category: e.target.value as GalleryCategory })
                    }
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Dokumentasi Pelatihan">Dokumentasi Pelatihan</option>
                    <option value="Dokumentasi Sertifikasi">Dokumentasi Sertifikasi</option>
                    <option value="Dokumentasi Inspeksi">Dokumentasi Inspeksi</option>
                    <option value="Dokumentasi Pengujian">Dokumentasi Pengujian</option>
                    <option value="Kegiatan Perusahaan">Kegiatan Perusahaan</option>
                    <option value="Kerja Sama dan Kunjungan Industri">
                      Kerja Sama dan Kunjungan Industri
                    </option>
                  </select>
                  <select
                    value={newGallery.entity}
                    onChange={(e) =>
                      setNewGallery({ ...newGallery, entity: e.target.value as EntityKey })
                    }
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="indonesia">PT. Linggar Jati Indonesia</option>
                    <option value="inspeksi">PT. Linggar Jati Inspeksi</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={newGallery.image}
                    onChange={(e) => setNewGallery({ ...newGallery, image: e.target.value })}
                    placeholder="Path Gambar (contoh: /assets/gallery/training-1.jpg)"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={newGallery.caption}
                  onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })}
                  placeholder="Keterangan singkat..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B45] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Foto</span>
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#142B45]">Daftar Galeri</h2>
                {adminData.gallery.map((g) => (
                  <div
                    key={g.id}
                    className="p-3.5 rounded-lg border border-slate-200 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#142B45]">{g.title}</p>
                      <p className="text-xs text-slate-500">{g.category}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus foto ${g.title}`}
                      onClick={async () => {
                        await fetch(`/api/admin/gallery/${g.id}`, { method: 'DELETE' });
                        await syncAfterMutation('Item galeri dihapus.');
                      }}
                      className="text-red-600 p-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LEGALITIES */}
          {activeTab === 'legalities' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch('/api/admin/legalities', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newLegality),
                  });
                  setNewLegality({
                    entity: 'indonesia',
                    title: '',
                    issuer: '',
                    documentNumber: '',
                    issueDate: '',
                    validityNote: '',
                    previewImage: '/assets/legal/indo-skp-kemnaker.jpg',
                    isSensitive: false,
                  });
                  await syncAfterMutation('Dokumen legalitas ditambahkan.');
                }}
                className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Tambah / Kelola Dokumen Legalitas
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select
                    value={newLegality.entity}
                    onChange={(e) =>
                      setNewLegality({ ...newLegality, entity: e.target.value as EntityKey })
                    }
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="indonesia">PT. Linggar Jati Indonesia</option>
                    <option value="inspeksi">PT. Linggar Jati Inspeksi</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={newLegality.title}
                    onChange={(e) => setNewLegality({ ...newLegality, title: e.target.value })}
                    placeholder="Nama Dokumen Legalitas *"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newLegality.issuer}
                    onChange={(e) => setNewLegality({ ...newLegality, issuer: e.target.value })}
                    placeholder="Instansi Penerbit *"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newLegality.documentNumber}
                    onChange={(e) => setNewLegality({ ...newLegality, documentNumber: e.target.value })}
                    placeholder="Nomor Dokumen"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[#303B46]">
                  <input
                    type="checkbox"
                    checked={newLegality.isSensitive}
                    onChange={(e) => setNewLegality({ ...newLegality, isSensitive: e.target.checked })}
                  />
                  <span>Tandai sebagai dokumen internal sensitif (sembunyikan dari halaman publik)</span>
                </label>
                <div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B45] text-white text-sm font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Simpan Dokumen</span>
                  </button>
                </div>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Kontrol Visibilitas Legalitas Perusahaan
                </h2>
                {adminData.legalities.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs text-slate-500">
                        {doc.entity === 'indonesia'
                          ? 'PT. Linggar Jati Indonesia'
                          : 'PT. Linggar Jati Inspeksi'}{' '}
                        · {doc.isSensitive ? 'Dokumen Internal Sensitif' : 'Dokumen Publik'}
                      </p>
                      <p className="text-sm font-bold text-[#142B45]">{doc.title}</p>
                      <p className="text-xs font-mono text-slate-600">{doc.documentNumber}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/legalities/${doc.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ approvedForPublic: !doc.approvedForPublic }),
                          });
                          await syncAfterMutation('Visibilitas dokumen legalitas diperbarui.');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          doc.approvedForPublic
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {doc.approvedForPublic ? 'Tampil Publik' : 'Disembunyikan (Internal)'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus legalitas ${doc.title}`}
                        onClick={async () => {
                          await fetch(`/api/admin/legalities/${doc.id}`, { method: 'DELETE' });
                          await syncAfterMutation('Dokumen legalitas dihapus.');
                        }}
                        className="text-red-600 p-2 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TESTIMONIALS & PARTNERS */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch('/api/admin/testimonials', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newTestimonial),
                  });
                  setNewTestimonial({ name: '', role: '', company: '', entity: 'indonesia', quote: '' });
                  await syncAfterMutation('Testimoni terverifikasi ditambahkan.');
                }}
                className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Tambah Testimoni Klien Terverifikasi
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    value={newTestimonial.name}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, name: e.target.value })}
                    placeholder="Nama Klien *"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newTestimonial.role}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, role: e.target.value })}
                    placeholder="Jabatan (contoh: HSE Manager)"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newTestimonial.company}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, company: e.target.value })}
                    placeholder="Nama Perusahaan *"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={newTestimonial.quote}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
                  placeholder="Kutipan testimoni resmi dari klien..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B45] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Simpan Testimoni</span>
                </button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch('/api/admin/partners', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newPartner),
                  });
                  setNewPartner({ name: '', sector: '', note: '' });
                  await syncAfterMutation('Mitra / Klien ditambahkan.');
                }}
                className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Tambah Daftar Mitra / Klien Resmi
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={newPartner.name}
                    onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
                    placeholder="Nama Perusahaan / Universitas Mitra *"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newPartner.sector}
                    onChange={(e) => setNewPartner({ ...newPartner, sector: e.target.value })}
                    placeholder="Sektor Industri (Manufaktur, Konstruksi, dll.)"
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B52632] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Simpan Mitra</span>
                </button>
              </form>
            </div>
          )}

          {/* CONTACTS */}
          {activeTab === 'contacts' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await fetch('/api/admin/contacts', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(adminData.contacts),
                });
                await syncAfterMutation('Pengaturan kontak resmi diperbarui.');
              }}
              className="bg-white rounded-xl border border-slate-200 p-6 space-y-6"
            >
              <h1 className="font-display text-xl font-bold text-[#142B45]">
                Manajemen Data Kontak Resmi
              </h1>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Alamat Kantor Pusat</label>
                  <input
                    type="text"
                    value={adminData.contacts.officeAddress}
                    onChange={(e) =>
                      setAdminData({
                        ...adminData,
                        contacts: { ...adminData.contacts, officeAddress: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 rounded-lg border border-slate-200 space-y-3">
                    <h2 className="font-display text-sm font-bold text-[#142B45]">
                      Kontak PT. Linggar Jati Indonesia (Pelatihan)
                    </h2>
                    <input
                      type="email"
                      value={adminData.contacts.trainingEntity.email}
                      onChange={(e) =>
                        setAdminData({
                          ...adminData,
                          contacts: {
                            ...adminData.contacts,
                            trainingEntity: {
                              ...adminData.contacts.trainingEntity,
                              email: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      value={adminData.contacts.trainingEntity.whatsappDisplay}
                      onChange={(e) =>
                        setAdminData({
                          ...adminData,
                          contacts: {
                            ...adminData.contacts,
                            trainingEntity: {
                              ...adminData.contacts.trainingEntity,
                              whatsappDisplay: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>

                  <div className="p-4 rounded-lg border border-slate-200 space-y-3">
                    <h2 className="font-display text-sm font-bold text-[#142B45]">
                      Kontak PT. Linggar Jati Inspeksi (Inspeksi)
                    </h2>
                    <input
                      type="email"
                      value={adminData.contacts.inspectionEntity.email}
                      onChange={(e) =>
                        setAdminData({
                          ...adminData,
                          contacts: {
                            ...adminData.contacts,
                            inspectionEntity: {
                              ...adminData.contacts.inspectionEntity,
                              email: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      value={adminData.contacts.inspectionEntity.whatsappDisplay}
                      onChange={(e) =>
                        setAdminData({
                          ...adminData,
                          contacts: {
                            ...adminData.contacts,
                            inspectionEntity: {
                              ...adminData.contacts.inspectionEntity,
                              whatsappDisplay: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#142B45] text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Pengaturan Kontak
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
