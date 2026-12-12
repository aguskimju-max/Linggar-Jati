import { CheckCircle2, Clock, Instagram, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useCms } from '../context/CmsContext';
import {
  buildWhatsAppUrl,
  DEFAULT_SPREADSHEET_PIC,
  validateConsultationOfferLead,
  validateTrainingLead,
} from '../utils/k3Logic';
import { getCachedGoogleToken } from '../services/googleSheetsService';
import { triggerWhatsAppContactRedirect } from '../utils/whatsappRedirect';

interface ConsultationSplitSectionProps {
  initialTab?: 'training' | 'offer';
  defaultProgram?: string;
  defaultService?: string;
  fromWhatsAppButton?: boolean;
}

export function ConsultationSplitSection({
  initialTab = 'training',
  defaultProgram = '',
  defaultService = '',
  fromWhatsAppButton = false,
}: ConsultationSplitSectionProps) {
  const { data } = useCms();
  const { contacts, trainings, inspections } = data;
  const [activeTab, setActiveTab] = useState<'training' | 'offer'>(initialTab);
  const [waNotice, setWaNotice] = useState(fromWhatsAppButton);
  const formCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (fromWhatsAppButton) {
      setWaNotice(true);
    }
  }, [fromWhatsAppButton]);

  // Training registration form state (matches attached screenshot)
  const [trainingForm, setTrainingForm] = useState({
    fullName: '',
    organization: '',
    whatsapp: '',
    email: '',
    serviceInterest: defaultProgram || (trainings[0]?.name ?? 'Ahli K3 Umum (AK3U)'),
    participantCount: 1,
    message: '',
  });

  // Offer / Inspection / Consultation form state
  const [offerForm, setOfferForm] = useState({
    fullName: '',
    organization: '',
    whatsapp: '',
    email: '',
    serviceInterest:
      defaultService ||
      (inspections[0]?.name ?? 'Pemeriksaan & Pengujian Bidang Penanggulangan Kebakaran'),
    location: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    tab: 'training' | 'offer';
    whatsappUrl: string;
  } | null>(null);

  useEffect(() => {
    if (defaultProgram) {
      setTrainingForm((prev) => ({ ...prev, serviceInterest: defaultProgram }));
    }
  }, [defaultProgram]);

  useEffect(() => {
    if (defaultService) {
      setOfferForm((prev) => ({ ...prev, serviceInterest: defaultService }));
    }
  }, [defaultService]);

  const activeEntity = activeTab === 'training' ? contacts.trainingEntity : contacts.inspectionEntity;
  const directWaUrl = buildWhatsAppUrl(
    activeTab === 'training' ? 'training' : 'inspection',
    activeEntity.defaultMessage,
    activeEntity.whatsappDigits
  );

  const switchTab = (tab: 'training' | 'offer') => {
    setActiveTab(tab);
    setErrors({});
    setServerError('');
    setSuccessInfo(null);
  };

  const handleChatWhatsAppClick = () => {
    setWaNotice(true);
    setSuccessInfo(null);
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      const targetInputId = activeTab === 'training' ? 'ksl-trn-name' : 'ksl-off-name';
      document.getElementById(targetInputId)?.focus();
    }, 150);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    if (activeTab === 'training') {
      const check = validateTrainingLead(trainingForm, { optionalOrganization: true });
      if (!check.valid) {
        setErrors(check.errors);
        return;
      }
    } else {
      const check = validateConsultationOfferLead(offerForm);
      if (!check.valid) {
        setErrors(check.errors);
        return;
      }
    }

    setErrors({});
    setSubmitting(true);
    try {
      const payload =
        activeTab === 'training'
          ? {
              ...trainingForm,
              picName: DEFAULT_SPREADSHEET_PIC,
              type: 'training',
              targetEntity: 'indonesia',
            }
          : {
              ...offerForm,
              picName: DEFAULT_SPREADSHEET_PIC,
              type: offerForm.serviceInterest === 'Konsultasi Umum K3' ? 'contact' : 'inspection',
              targetEntity:
                offerForm.serviceInterest === 'Konsultasi Umum K3' ? 'indonesia' : 'inspeksi',
            };

      const accessToken = getCachedGoogleToken();
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        syncedToGoogleSheets?: boolean;
        whatsappUrl?: string;
        error?: string;
        errors?: Record<string, string>;
      };

      if (!res.ok) {
        if (json.errors) setErrors(json.errors);
        setServerError(json.error || 'Gagal mengirim formulir. Silakan periksa kembali isian Anda.');
      } else {
        const finalWaUrl = json.whatsappUrl || directWaUrl;
        setSuccessInfo({
          tab: activeTab,
          whatsappUrl: finalWaUrl,
        });
        setWaNotice(false);
        triggerWhatsAppContactRedirect(finalWaUrl);
        if (activeTab === 'training') {
          setTrainingForm({
            fullName: '',
            organization: '',
            whatsapp: '',
            email: '',
            serviceInterest: defaultProgram || (trainings[0]?.name ?? 'Ahli K3 Umum (AK3U)'),
            participantCount: 1,
            message: '',
          });
        } else {
          setOfferForm({
            fullName: '',
            organization: '',
            whatsapp: '',
            email: '',
            serviceInterest:
              defaultService ||
              (inspections[0]?.name ?? 'Pemeriksaan & Pengujian Bidang Penanggulangan Kebakaran'),
            location: '',
            message: '',
          });
        }
      }
    } catch {
      setServerError(
        'Terjadi kendala koneksi saat menyimpan data. Silakan coba lagi atau gunakan tombol Chat WhatsApp Admin.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="industrial-hero-bg text-white py-14 sm:py-16 lg:py-20 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Editorial Headline + Direct WhatsApp + Official Contacts */}
          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-7 h-0.5 bg-[#B52632]" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-widest uppercase text-[#E34B58]">
                  Hubungi Kami
                </span>
              </div>

              <h1
                className="font-display font-bold tracking-tight uppercase leading-[1.08]"
                style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
              >
                <span className="text-white">Siap </span>
                <span className="text-[#E34B58]">Diuji?</span>
                <br />
                <span className="text-white">Mari Bicara.</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
                Daftarkan personel Anda untuk pelatihan, atau minta penawaran riksa uji dan
                konsultasi. Admin kami akan menghubungi Anda.
              </p>
            </div>

            <div>
              <button
                type="button"
                onClick={handleChatWhatsAppClick}
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Chat WhatsApp Admin</span>
              </button>
              <p className="text-xs text-slate-400 mt-2">
                Lengkapi formulir di sebelah kanan terlebih dahulu untuk terhubung ke WhatsApp Admin.
              </p>
            </div>

            <div className="divide-y divide-white/10 border-t border-b border-white/10 text-sm">
              <div className="py-4 flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-[#E34B58] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                    Telepon / WA
                  </p>
                  <p className="font-mono text-white mt-0.5">
                    {contacts.trainingEntity.whatsappDisplay} (Pelatihan) ·{' '}
                    {contacts.inspectionEntity.whatsappDisplay} (Inspeksi)
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-[#E34B58] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                    Email
                  </p>
                  <p className="text-white mt-0.5 break-all">
                    {contacts.trainingEntity.email} / {contacts.inspectionEntity.email}
                  </p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#E34B58] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                    Alamat
                  </p>
                  <p className="text-slate-200 mt-0.5 leading-relaxed">{contacts.officeAddress}</p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <Clock className="w-4 h-4 text-[#E34B58] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                    Jam Operasional
                  </p>
                  <p className="text-slate-200 mt-0.5">Senin – Jumat, 08.00 – 17.00 WIB</p>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <Instagram className="w-4 h-4 text-[#E34B58] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                    Media Sosial
                  </p>
                  <p className="text-slate-200 mt-0.5">PT. Linggar Jati Indonesia &amp; Inspeksi</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Registration & Consultation Card (No Nama PIC shown on web UI) */}
          <div id="form-konsultasi" ref={formCardRef} className="lg:col-span-7">
            <div className="bg-[#0F2136] border border-white/10 rounded-xl p-6 sm:p-8 shadow-xl space-y-6">
              {waNotice && !successInfo && (
                <div
                  role="status"
                  className="p-3.5 rounded-lg bg-[#16A34A]/15 border border-[#16A34A]/40 text-xs sm:text-sm text-emerald-200 flex items-start gap-2.5"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-white">Lengkapi Formulir Terlebih Dahulu:</strong>{' '}
                    Isi data Anda di bawah ini, lalu klik tombol kirim untuk langsung diarahkan ke
                    WhatsApp Admin.
                  </span>
                </div>
              )}

              {/* Two Top Tabs */}
              <div
                className="grid grid-cols-2 p-1 rounded-lg bg-[#0A1726] border border-white/10"
                role="tablist"
                aria-label="Jenis Formulir Konsultasi"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'training'}
                  onClick={() => switchTab('training')}
                  className={`py-2.5 px-3 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'training'
                      ? 'bg-[#C9303D] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Daftar Pelatihan
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'offer'}
                  onClick={() => switchTab('offer')}
                  className={`py-2.5 px-3 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'offer'
                      ? 'bg-[#C9303D] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Minta Penawaran / Kontak
                </button>
              </div>

              {successInfo ? (
                <div className="p-6 rounded-lg bg-[#142B45] border border-emerald-500/40 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="font-display text-lg font-bold text-white">
                        {successInfo.tab === 'training'
                          ? 'Pendaftaran Pelatihan Berhasil Direkap'
                          : 'Permintaan Penawaran Berhasil Direkap'}
                      </h2>
                      <p className="text-sm text-slate-300 mt-1">
                        Data Anda telah otomatis tersimpan dan terekap ke Spreadsheet kami. Anda
                        sedang diarahkan ke WhatsApp Admin — atau klik tombol di bawah jika tab
                        WhatsApp belum terbuka.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={successInfo.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Lanjut ke WhatsApp Admin</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSuccessInfo(null)}
                      className="px-4 py-2.5 rounded-lg border border-white/20 hover:bg-white/10 text-sm font-medium text-white cursor-pointer"
                    >
                      Isi Formulir Lainnya
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <input type="hidden" name="picName" value={DEFAULT_SPREADSHEET_PIC} />
                  {serverError && (
                    <div
                      className="p-3 rounded-lg bg-red-950/60 border border-red-400/40 text-xs text-red-200"
                      role="alert"
                    >
                      {serverError}
                    </div>
                  )}

                  {activeTab === 'training' ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="ksl-trn-name"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Nama Lengkap *
                          </label>
                          <input
                            id="ksl-trn-name"
                            type="text"
                            value={trainingForm.fullName}
                            onChange={(e) =>
                              setTrainingForm({ ...trainingForm, fullName: e.target.value })
                            }
                            placeholder="Nama Anda"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                          />
                          {errors.fullName && (
                            <p className="text-xs text-red-300 mt-1">{errors.fullName}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-trn-org"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Perusahaan / Instansi
                          </label>
                          <input
                            id="ksl-trn-org"
                            type="text"
                            value={trainingForm.organization}
                            onChange={(e) =>
                              setTrainingForm({ ...trainingForm, organization: e.target.value })
                            }
                            placeholder="PT / Instansi / Universitas / Umum"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-trn-wa"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            No. WhatsApp *
                          </label>
                          <input
                            id="ksl-trn-wa"
                            type="tel"
                            value={trainingForm.whatsapp}
                            onChange={(e) =>
                              setTrainingForm({ ...trainingForm, whatsapp: e.target.value })
                            }
                            placeholder="08xxxxxxxxxx"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                          />
                          {errors.whatsapp && (
                            <p className="text-xs text-red-300 mt-1">{errors.whatsapp}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-trn-email"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Email *
                          </label>
                          <input
                            id="ksl-trn-email"
                            type="email"
                            value={trainingForm.email}
                            onChange={(e) =>
                              setTrainingForm({ ...trainingForm, email: e.target.value })
                            }
                            placeholder="nama@perusahaan.com"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                          />
                          {errors.email && (
                            <p className="text-xs text-red-300 mt-1">{errors.email}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-trn-program"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Program Pelatihan *
                          </label>
                          <select
                            id="ksl-trn-program"
                            value={trainingForm.serviceInterest}
                            onChange={(e) =>
                              setTrainingForm({ ...trainingForm, serviceInterest: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white focus:outline-none focus:border-[#E34B58]"
                          >
                            {trainings.map((t) => (
                              <option key={t.id} value={t.name} className="bg-[#0F2136] text-white">
                                {t.name}
                              </option>
                            ))}
                            <option
                              value="Inhouse Training / Kerja Sama Perusahaan & Universitas"
                              className="bg-[#0F2136] text-white"
                            >
                              Inhouse Training / Kerja Sama Perusahaan &amp; Universitas
                            </option>
                          </select>
                          {errors.serviceInterest && (
                            <p className="text-xs text-red-300 mt-1">{errors.serviceInterest}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-trn-count"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Jumlah Peserta
                          </label>
                          <input
                            id="ksl-trn-count"
                            type="number"
                            min={1}
                            value={trainingForm.participantCount}
                            onChange={(e) =>
                              setTrainingForm({
                                ...trainingForm,
                                participantCount: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white focus:outline-none focus:border-[#E34B58]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="ksl-trn-notes"
                          className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                        >
                          Catatan (Jadwal, Lokasi, dll.)
                        </label>
                        <textarea
                          id="ksl-trn-notes"
                          rows={4}
                          value={trainingForm.message}
                          onChange={(e) =>
                            setTrainingForm({ ...trainingForm, message: e.target.value })
                          }
                          placeholder="Opsional"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-lg bg-[#C9303D] hover:bg-[#B52632] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {submitting ? 'Mengirim ke Google Sheets...' : 'Kirim Pendaftaran'}
                        </span>
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="ksl-off-name"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Nama Lengkap *
                          </label>
                          <input
                            id="ksl-off-name"
                            type="text"
                            value={offerForm.fullName}
                            onChange={(e) =>
                              setOfferForm({ ...offerForm, fullName: e.target.value })
                            }
                            placeholder="Nama Anda"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                          />
                          {errors.fullName && (
                            <p className="text-xs text-red-300 mt-1">{errors.fullName}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-off-org"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Perusahaan / Instansi
                          </label>
                          <input
                            id="ksl-off-org"
                            type="text"
                            value={offerForm.organization}
                            onChange={(e) =>
                              setOfferForm({ ...offerForm, organization: e.target.value })
                            }
                            placeholder="PT / CV / Pabrik"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-off-wa"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            No. WhatsApp *
                          </label>
                          <input
                            id="ksl-off-wa"
                            type="tel"
                            value={offerForm.whatsapp}
                            onChange={(e) =>
                              setOfferForm({ ...offerForm, whatsapp: e.target.value })
                            }
                            placeholder="08xxxxxxxxxx"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                          />
                          {errors.whatsapp && (
                            <p className="text-xs text-red-300 mt-1">{errors.whatsapp}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-off-email"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Email *
                          </label>
                          <input
                            id="ksl-off-email"
                            type="email"
                            value={offerForm.email}
                            onChange={(e) => setOfferForm({ ...offerForm, email: e.target.value })}
                            placeholder="nama@perusahaan.com"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                          />
                          {errors.email && (
                            <p className="text-xs text-red-300 mt-1">{errors.email}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-off-service"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Layanan / Kebutuhan *
                          </label>
                          <select
                            id="ksl-off-service"
                            value={offerForm.serviceInterest}
                            onChange={(e) =>
                              setOfferForm({ ...offerForm, serviceInterest: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white focus:outline-none focus:border-[#E34B58]"
                          >
                            {inspections.map((item) => (
                              <option
                                key={item.id}
                                value={item.name}
                                className="bg-[#0F2136] text-white"
                              >
                                {item.name}
                              </option>
                            ))}
                            <option
                              value="Konsultasi Umum K3"
                              className="bg-[#0F2136] text-white"
                            >
                              Konsultasi Umum K3 (Pelatihan &amp; Riksa Uji)
                            </option>
                          </select>
                          {errors.serviceInterest && (
                            <p className="text-xs text-red-300 mt-1">{errors.serviceInterest}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="ksl-off-loc"
                            className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                          >
                            Lokasi / Site
                          </label>
                          <input
                            id="ksl-off-loc"
                            type="text"
                            value={offerForm.location}
                            onChange={(e) =>
                              setOfferForm({ ...offerForm, location: e.target.value })
                            }
                            placeholder="Kota / Kawasan Industri"
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="ksl-off-notes"
                          className="block text-[11px] font-semibold tracking-wider uppercase text-slate-300 mb-1.5"
                        >
                          Catatan (Objek Uji, Jumlah Unit, Jadwal, dll.)
                        </label>
                        <textarea
                          id="ksl-off-notes"
                          rows={4}
                          value={offerForm.message}
                          onChange={(e) => setOfferForm({ ...offerForm, message: e.target.value })}
                          placeholder="Opsional"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#182B42] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#E34B58]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-lg bg-[#C9303D] hover:bg-[#B52632] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {submitting
                            ? 'Mengirim ke Google Sheets...'
                            : 'Kirim Permintaan Penawaran'}
                        </span>
                      </button>
                    </>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
