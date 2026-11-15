import { ArrowLeft, CheckCircle2, ClipboardCheck, FileText, MessageCircle } from 'lucide-react';
import { InspectionRequestForm } from '../components/LeadForms';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { buildConsultationFormPath } from '../utils/k3Logic';

export function InspectionDetailPage({ slug }: { slug: string }) {
  const { data } = useCms();
  const service = data.inspections.find((i) => i.slug === slug);

  if (!service) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#142B45]">
          Layanan Inspeksi Tidak Ditemukan
        </h1>
        <p className="text-sm text-[#303B46]">
          Layanan inspeksi yang Anda cari tidak tersedia atau telah diperbarui oleh administrator.
        </p>
        <AppLink
          href="/inspeksi"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#142B45] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Layanan Inspeksi</span>
        </AppLink>
      </div>
    );
  }

  const waFormUrl = buildConsultationFormPath({
    tab: 'offer',
    service: service.name,
    intent: 'wa',
  });

  return (
    <div>
      <SeoHead
        title={`${service.name} | PT. Linggar Jati Inspeksi`}
        description={service.shortDescription}
      />

      <section className="bg-[#142B45] text-white py-12 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <AppLink
            href="/inspeksi"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Semua Layanan Inspeksi &amp; Pengujian</span>
          </AppLink>
          <p className="text-xs text-slate-300">
            PT. Linggar Jati Inspeksi · {service.pillar} · {service.technicalScope}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-balance">
            {service.name}
          </h1>
          <p className="text-base text-slate-200 max-w-3xl leading-relaxed">
            {service.description}
          </p>
          {service.skpReference && (
            <p className="text-xs font-mono text-slate-300">{service.skpReference}</p>
          )}
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href="#request-inspection"
              className="px-5 py-3 rounded-lg bg-[#B52632] hover:bg-[#991E29] text-white text-sm font-semibold whitespace-nowrap"
            >
              Request Inspection
            </a>
            <AppLink
              href={waFormUrl}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-[#142B45] hover:bg-slate-100 text-sm font-semibold whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Konsultasi WhatsApp Inspeksi</span>
            </AppLink>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-white aspect-[16/9]">
              <SafeImage src={service.image} alt={service.name} className="w-full h-full object-cover" />
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#142B45]">Tujuan Inspeksi</h2>
              <ul className="space-y-2.5 text-sm text-[#303B46]">
                {service.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <ClipboardCheck className="w-5 h-5 text-[#142B45]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-[#142B45]">Lingkup Pekerjaan</h2>
              </div>
              <ul className="space-y-2.5 text-sm text-[#303B46]">
                {service.scopeOfWork.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#142B45]">Tahapan Pelaksanaan</h2>
              <ol className="space-y-2.5 text-sm text-[#303B46] list-decimal list-inside">
                {service.executionStages.map((stage, idx) => (
                  <li key={idx} className="leading-relaxed">{stage}</li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#B52632]" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-[#142B45]">
                    Hasil &amp; Laporan Pekerjaan
                  </h2>
                </div>
                <ul className="space-y-2 text-sm text-[#303B46]">
                  {service.deliverables.map((d, idx) => (
                    <li key={idx}>• {d}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h2 className="font-display text-base font-bold text-[#142B45]">
                  Dokumentasi Peralatan &amp; Aktivitas
                </h2>
                <p className="text-sm text-[#303B46] leading-relaxed">
                  {service.equipmentDocumentation}
                </p>
              </div>
            </div>
          </div>

          <aside id="request-inspection" className="lg:col-span-5">
            <div className="bg-white rounded-xl border border-slate-200 p-6 sticky top-24 space-y-5">
              <InspectionRequestForm
                defaultService={service.name}
                heading={`Request Inspection — ${service.technicalScope}`}
              />
              <div className="pt-4 border-t border-slate-100">
                <AppLink
                  href={waFormUrl}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-[#16A34A] text-[#15803D] hover:bg-emerald-50 text-sm font-semibold"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Tim Inspeksi ({data.contacts.inspectionEntity.whatsappDisplay})</span>
                </AppLink>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
