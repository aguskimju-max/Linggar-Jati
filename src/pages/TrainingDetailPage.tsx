import { ArrowLeft, Calendar, CheckCircle2, MessageCircle } from 'lucide-react';
import { TrainingLeadForm } from '../components/LeadForms';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { SEED_CMS_DATA } from '../data/seedData';
import { buildConsultationFormPath, findTrainingBySlug } from '../utils/k3Logic';

export function TrainingDetailPage({ slug }: { slug: string }) {
  const { data } = useCms();
  const program = findTrainingBySlug(data.trainings, SEED_CMS_DATA.trainings, slug);

  if (!program) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#142B45]">
          Program Pelatihan Tidak Ditemukan
        </h1>
        <p className="text-sm text-[#303B46]">
          Program pelatihan K3 yang Anda cari tidak tersedia atau telah diperbarui oleh administrator.
        </p>
        <AppLink
          href="/pelatihan"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#142B45] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Katalog Pelatihan</span>
        </AppLink>
      </div>
    );
  }

  const matchingSchedules = data.schedules.filter((s) => s.programSlug === program.slug);
  const waFormUrl = buildConsultationFormPath({
    tab: 'training',
    program: program.name,
    intent: 'wa',
  });

  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: program.name,
    description: program.description,
    provider: {
      '@type': 'Organization',
      name: 'PT. Linggar Jati Indonesia',
      sameAs: typeof window !== 'undefined' ? window.location.origin : '',
    },
  };

  return (
    <div>
      <SeoHead
        title={`${program.name} | Pelatihan & Sertifikasi K3 — PT. Linggar Jati Indonesia`}
        description={program.shortDescription}
        jsonLd={courseJsonLd}
      />

      <section className="industrial-hero-bg text-white py-12 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <AppLink
            href="/pelatihan"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Semua Program Pelatihan K3</span>
          </AppLink>
          <p className="text-xs text-slate-300">
            PT. Linggar Jati Indonesia · {program.field} · {program.category}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-balance">
            {program.name}
          </h1>
          <p className="text-base text-slate-200 max-w-3xl leading-relaxed">
            {program.description}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href="#form-pendaftaran"
              className="px-5 py-3 rounded-lg bg-[#B52632] hover:bg-[#991E29] text-white text-sm font-semibold whitespace-nowrap"
            >
              Daftar Program Ini
            </a>
            <AppLink
              href={waFormUrl}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-[#142B45] hover:bg-slate-100 text-sm font-semibold whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Konsultasi WhatsApp</span>
            </AppLink>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Curriculum & Requirements */}
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-white aspect-[16/9]">
              <SafeImage src={program.image} alt={program.name} className="w-full h-full object-cover" />
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#142B45]">Tujuan Pelatihan</h2>
              <ul className="space-y-2.5 text-sm text-[#303B46]">
                {program.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#142B45]">Materi Pelatihan</h2>
              <ol className="space-y-2.5 text-sm text-[#303B46] list-decimal list-inside">
                {program.curriculum.map((mod, idx) => (
                  <li key={idx} className="leading-relaxed">{mod}</li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#142B45]">Sasaran Peserta</h2>
                <ul className="space-y-2 text-sm text-[#303B46]">
                  {program.targetParticipants.map((t, idx) => (
                    <li key={idx}>• {t}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#142B45]">Persyaratan Peserta</h2>
                <ul className="space-y-2 text-sm text-[#303B46]">
                  {program.requirements.map((r, idx) => (
                    <li key={idx}>• {r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#142B45]">
                Metode Pelaksanaan, Sertifikasi &amp; Informasi Administrasi
              </h2>
              <dl className="space-y-3 text-sm">
                <div className="pb-3 border-b border-slate-100">
                  <dt className="font-semibold text-[#142B45]">Metode Pelaksanaan</dt>
                  <dd className="text-[#303B46] mt-1">{program.deliveryMethod}</dd>
                </div>
                <div className="pb-3 border-b border-slate-100">
                  <dt className="font-semibold text-[#142B45]">Sertifikasi &amp; Kewenangan</dt>
                  <dd className="text-[#303B46] mt-1">{program.certificationInfo}</dd>
                </div>
                <div className="pb-3 border-b border-slate-100">
                  <dt className="font-semibold text-[#142B45]">Durasi Pelaksanaan</dt>
                  <dd className="text-[#303B46] mt-1">{program.durationNote}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#142B45]">Informasi Biaya / Investasi</dt>
                  <dd className="text-[#303B46] mt-1">{program.feeNote}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Sidebar: Schedule + Registration Form */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-[#B52632]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#142B45]">
                  Jadwal Pelatihan Program Ini
                </h2>
              </div>
              {matchingSchedules.length === 0 ? (
                <p className="text-sm text-[#303B46]">
                  Jadwal batch terbaru dapat dikonfirmasi melalui administrator PT. Linggar Jati
                  Indonesia.
                </p>
              ) : (
                <div className="space-y-3">
                  {matchingSchedules.map((sch) => (
                    <div key={sch.id} className="p-4 rounded-lg bg-[#F4F6F8] border border-slate-200 space-y-1">
                      <p className="text-xs font-semibold text-[#B52632]">{sch.status}</p>
                      <p className="text-sm font-bold text-[#142B45]">{sch.dateLabel}</p>
                      <p className="text-xs text-[#303B46]">
                        {sch.location} · {sch.method}
                      </p>
                      <p className="text-xs text-slate-500">{sch.quotaNote}</p>
                    </div>
                  ))}
                </div>
              )}
              <AppLink href="/jadwal" className="inline-block text-xs font-semibold text-[#142B45] hover:underline">
                Lihat seluruh jadwal pelatihan →
              </AppLink>
            </div>

            <div id="form-pendaftaran" className="bg-white rounded-xl border border-slate-200 p-6">
              <TrainingLeadForm
                defaultProgram={program.name}
                heading={`Daftar Program ${program.name}`}
              />
              <div className="mt-5 pt-5 border-t border-slate-100">
                <AppLink
                  href={waFormUrl}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-[#16A34A] text-[#15803D] hover:bg-emerald-50 text-sm font-semibold"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Konsultasi Langsung via WhatsApp ({data.contacts.trainingEntity.whatsappDisplay})</span>
                </AppLink>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
