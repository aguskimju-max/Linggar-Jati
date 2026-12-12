import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import React, { useState } from 'react';
import { useCms } from '../context/CmsContext';
import {
  DEFAULT_SPREADSHEET_PIC,
  validateInspectionLead,
  validateTrainingLead,
} from '../utils/k3Logic';
import { getCachedGoogleToken } from '../services/googleSheetsService';
import { triggerWhatsAppContactRedirect } from '../utils/whatsappRedirect';

interface TrainingLeadFormProps {
  defaultProgram?: string;
  heading?: string;
}

export function TrainingLeadForm({
  defaultProgram = '',
  heading = 'Formulir Pendaftaran & Konsultasi Pelatihan K3',
}: TrainingLeadFormProps) {
  const { data } = useCms();
  const [form, setForm] = useState({
    fullName: '',
    whatsapp: '',
    email: '',
    organization: '',
    serviceInterest: defaultProgram || (data.trainings[0]?.name ?? 'Ahli K3 Umum (AK3U)'),
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successData, setSuccessData] = useState<{ whatsappUrl: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const check = validateTrainingLead(form);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const accessToken = getCachedGoogleToken();
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          ...form,
          picName: DEFAULT_SPREADSHEET_PIC,
          type: 'training',
          targetEntity: 'indonesia',
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        whatsappUrl?: string;
        error?: string;
        errors?: Record<string, string>;
      };
      if (!res.ok) {
        if (json.errors) setErrors(json.errors);
        setServerError(json.error || 'Gagal mengirim pendaftaran.');
      } else {
        const waUrl = json.whatsappUrl || '';
        setSuccessData({ whatsappUrl: waUrl });
        triggerWhatsAppContactRedirect(waUrl);
        setForm({
          fullName: '',
          whatsapp: '',
          email: '',
          organization: '',
          serviceInterest: defaultProgram || (data.trainings[0]?.name ?? 'Ahli K3 Umum (AK3U)'),
          message: '',
        });
      }
    } catch {
      setServerError('Terjadi kendala koneksi saat mengirim formulir. Silakan coba lagi atau gunakan WhatsApp langsung.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="p-6 rounded-xl border border-emerald-200 bg-emerald-50 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-display text-base font-bold text-[#142B45]">
              Pendaftaran Pelatihan Berhasil Dikirim
            </h3>
            <p className="text-sm text-[#303B46] mt-1">
              Data Anda telah tersimpan pada sistem PT. Linggar Jati Indonesia. Tim kami akan segera
              menghubungi Anda, atau Anda dapat langsung melanjutkan konfirmasi melalui WhatsApp.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {successData.whatsappUrl && (
            <a
              href={successData.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Kirim Pesan Otomatis ke WhatsApp</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => setSuccessData(null)}
            className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#303B46] hover:bg-slate-50 cursor-pointer"
          >
            Daftar Peserta Lainnya
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <input type="hidden" name="picName" value={DEFAULT_SPREADSHEET_PIC} />
      <h3 className="font-display text-lg font-bold text-[#142B45]">{heading}</h3>
      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700" role="alert">
          {serverError}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="trn-fullName" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Nama Lengkap *
          </label>
          <input
            id="trn-fullName"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Contoh: Ahmad Fauzi"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.fullName && <p className="text-xs text-[#B52632] mt-1">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="trn-whatsapp" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Nomor WhatsApp *
          </label>
          <input
            id="trn-whatsapp"
            type="tel"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            placeholder="Contoh: 081234567890"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.whatsapp && <p className="text-xs text-[#B52632] mt-1">{errors.whatsapp}</p>}
        </div>

        <div>
          <label htmlFor="trn-email" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Email *
          </label>
          <input
            id="trn-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="nama@perusahaan.co.id"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.email && <p className="text-xs text-[#B52632] mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="trn-org" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Asal Perusahaan atau Universitas *
          </label>
          <input
            id="trn-org"
            type="text"
            value={form.organization}
            onChange={(e) => setForm({ ...form, organization: e.target.value })}
            placeholder="PT / Instansi / Universitas / Umum"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.organization && <p className="text-xs text-[#B52632] mt-1">{errors.organization}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="trn-program" className="block text-xs font-semibold text-[#142B45] mb-1.5">
          Program Pelatihan yang Diminati *
        </label>
        <select
          id="trn-program"
          value={form.serviceInterest}
          onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#142B45]"
        >
          {data.trainings.map((t) => (
            <option key={t.id} value={t.name}>
              {t.name}
            </option>
          ))}
          <option value="Inhouse Training / Kerja Sama Perusahaan & Universitas">
            Inhouse Training / Kerja Sama Perusahaan &amp; Universitas
          </option>
        </select>
        {errors.serviceInterest && <p className="text-xs text-[#B52632] mt-1">{errors.serviceInterest}</p>}
      </div>

      <div>
        <label htmlFor="trn-message" className="block text-xs font-semibold text-[#142B45] mb-1.5">
          Pesan / Kebutuhan Tambahan
        </label>
        <textarea
          id="trn-message"
          rows={3}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Sampaikan rencana jumlah peserta, jadwal yang diinginkan, atau pertanyaan Anda..."
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#B52632] hover:bg-[#991E29] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{submitting ? 'Mengirim ke Google Sheets...' : 'Kirim Pendaftaran Pelatihan'}</span>
      </button>
    </form>
  );
}

interface InspectionRequestFormProps {
  defaultService?: string;
  heading?: string;
}

export function InspectionRequestForm({
  defaultService = '',
  heading = 'Formulir Permintaan Penawaran & Inspeksi K3',
}: InspectionRequestFormProps) {
  const { data } = useCms();
  const [form, setForm] = useState({
    organization: '',
    fullName: '',
    jobTitle: '',
    whatsapp: '',
    email: '',
    serviceInterest: defaultService || (data.inspections[0]?.name ?? 'Pemeriksaan & Pengujian Bidang Penanggulangan Kebakaran'),
    location: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successData, setSuccessData] = useState<{ whatsappUrl: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const check = validateInspectionLead(form);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const accessToken = getCachedGoogleToken();
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          ...form,
          picName: DEFAULT_SPREADSHEET_PIC,
          type: 'inspection',
          targetEntity: 'inspeksi',
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        whatsappUrl?: string;
        error?: string;
        errors?: Record<string, string>;
      };
      if (!res.ok) {
        if (json.errors) setErrors(json.errors);
        setServerError(json.error || 'Gagal mengirim permintaan inspeksi.');
      } else {
        const waUrl = json.whatsappUrl || '';
        setSuccessData({ whatsappUrl: waUrl });
        triggerWhatsAppContactRedirect(waUrl);
        setForm({
          organization: '',
          fullName: '',
          jobTitle: '',
          whatsapp: '',
          email: '',
          serviceInterest: defaultService || (data.inspections[0]?.name ?? ''),
          location: '',
          message: '',
        });
      }
    } catch {
      setServerError('Terjadi kendala koneksi saat mengirim permintaan. Silakan hubungi WhatsApp PT. Linggar Jati Inspeksi.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="p-6 rounded-xl border border-emerald-200 bg-emerald-50 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-display text-base font-bold text-[#142B45]">
              Permintaan Inspeksi Berhasil Dicatat
            </h3>
            <p className="text-sm text-[#303B46] mt-1">
              Permintaan penawaran jasa inspeksi telah tersimpan untuk PT. Linggar Jati Inspeksi.
              Anda juga dapat langsung meneruskan rincian proyek ke WhatsApp tim teknis kami.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {successData.whatsappUrl && (
            <a
              href={successData.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Kirim Rincian ke WhatsApp Riksa Uji</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => setSuccessData(null)}
            className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#303B46] hover:bg-slate-50 cursor-pointer"
          >
            Buat Permintaan Baru
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <input type="hidden" name="picName" value={DEFAULT_SPREADSHEET_PIC} />
      <h3 className="font-display text-lg font-bold text-[#142B45]">{heading}</h3>
      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700" role="alert">
          {serverError}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="insp-org" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Nama Perusahaan *
          </label>
          <input
            id="insp-org"
            type="text"
            value={form.organization}
            onChange={(e) => setForm({ ...form, organization: e.target.value })}
            placeholder="PT / CV / Pabrik"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.organization && <p className="text-xs text-[#B52632] mt-1">{errors.organization}</p>}
        </div>

        <div>
          <label htmlFor="insp-pic" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Nama PIC *
          </label>
          <input
            id="insp-pic"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Nama Penanggung Jawab"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.fullName && <p className="text-xs text-[#B52632] mt-1">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="insp-job" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Jabatan *
          </label>
          <input
            id="insp-job"
            type="text"
            value={form.jobTitle}
            onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
            placeholder="HSE Manager / Procurement / Engineering"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.jobTitle && <p className="text-xs text-[#B52632] mt-1">{errors.jobTitle}</p>}
        </div>

        <div>
          <label htmlFor="insp-wa" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Nomor WhatsApp *
          </label>
          <input
            id="insp-wa"
            type="tel"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            placeholder="Contoh: 082132210695"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.whatsapp && <p className="text-xs text-[#B52632] mt-1">{errors.whatsapp}</p>}
        </div>

        <div>
          <label htmlFor="insp-email" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Email *
          </label>
          <input
            id="insp-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="hse@perusahaan.co.id"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.email && <p className="text-xs text-[#B52632] mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="insp-loc" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Lokasi Pekerjaan / Site *
          </label>
          <input
            id="insp-loc"
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Kota / Kawasan Industri"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
          />
          {errors.location && <p className="text-xs text-[#B52632] mt-1">{errors.location}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="insp-service" className="block text-xs font-semibold text-[#142B45] mb-1.5">
          Jenis Inspeksi / Pengujian yang Dibutuhkan *
        </label>
        <select
          id="insp-service"
          value={form.serviceInterest}
          onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#142B45]"
        >
          {data.inspections.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        {errors.serviceInterest && <p className="text-xs text-[#B52632] mt-1">{errors.serviceInterest}</p>}
      </div>

      <div>
        <label htmlFor="insp-desc" className="block text-xs font-semibold text-[#142B45] mb-1.5">
          Deskripsi Kebutuhan &amp; Jumlah Unit / Objek Uji *
        </label>
        <textarea
          id="insp-desc"
          rows={3}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Jelaskan jenis peralatan/instalasi, jumlah unit, dan target waktu inspeksi..."
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
        />
        {errors.message && <p className="text-xs text-[#B52632] mt-1">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#142B45] hover:bg-[#0F2136] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{submitting ? 'Mengirim ke Google Sheets...' : 'Kirim Permintaan Penawaran'}</span>
      </button>
    </form>
  );
}
