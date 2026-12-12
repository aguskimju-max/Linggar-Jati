import { ArrowRight, Flame, MessageCircle, Scale, ShieldCheck, Wrench, Zap } from 'lucide-react';
import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import type { InspectionPillar } from '../types/k3';
import { buildConsultationFormPath } from '../utils/k3Logic';

const PILLARS: Array<'Semua' | InspectionPillar> = [
  'Semua',
  'Certification',
  'Non-Destructive Testing (NDT)',
  'Weighing',
];

export function InspectionCatalogPage() {
  const { data } = useCms();
  const [selectedPillar, setSelectedPillar] = useState<'Semua' | InspectionPillar>('Semua');

  const filtered =
    selectedPillar === 'Semua'
      ? data.inspections
      : data.inspections.filter((i) => i.pillar === selectedPillar);

  const formUrl = buildConsultationFormPath({ tab: 'offer', intent: 'wa' });

  return (
    <div>
      <SeoHead
        title="Inspection, Testing & Certification Services | PT. Linggar Jati Inspeksi"
        description="Layanan inspeksi teknik, riksa uji K3 (Kebakaran, Listrik, Penyalur Petir, Pesawat Angkat dan Angkut), Non-Destructive Testing (NDT), dan Weighing oleh PT. Linggar Jati Inspeksi."
      />

      <section className="industrial-hero-bg text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <div className="flex items-center gap-3">
              <div className="bg-white rounded-lg p-1.5">
                <img
                  src="/assets/logos/logo-inspeksi.png"
                  alt="Logo PT. Linggar Jati Inspeksi"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <span className="text-xs sm:text-sm font-medium text-slate-300">
                PT. Linggar Jati Inspeksi · PJK3 Riksa Uji Teknis
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-balance">
              Inspection, Testing &amp; Certification Services
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
              Menyediakan layanan inspeksi teknis dan pengujian K3 untuk mendukung keselamatan
              operasional, keandalan peralatan, serta pemenuhan kebutuhan pemeriksaan teknis
              perusahaan.
            </p>
          </div>

          <AppLink
            href={formUrl}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#B52632] hover:bg-[#991E29] text-white text-sm font-semibold whitespace-nowrap self-start lg:self-center"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Konsultasi Tim Riksa Uji</span>
          </AppLink>
        </div>
      </section>

      {/* Tiga Pilar Utama Company Profile */}
      <section className="py-12 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#B52632]">01. Pilar Layanan Utama</p>
            <h2 className="font-display text-2xl font-bold text-[#142B45]">
              Certification · Non-Destructive Testing (NDT) · Weighing
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 bg-[#F4F6F8] space-y-2">
              <ShieldCheck className="w-6 h-6 text-[#B52632]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#142B45]">A. Certification</h3>
              <p className="text-sm text-[#303B46] leading-relaxed">
                Layanan pemeriksaan dan pengujian teknis K3 sesuai lingkup kewenangan SKP PJK3
                perusahaan pada bidang Penanggulangan Kebakaran, Listrik &amp; Penyalur Petir, dan
                Pesawat Angkat dan Angkut.
              </p>
            </div>
            <div className="p-6 rounded-xl border border-slate-200 bg-[#F4F6F8] space-y-2">
              <Wrench className="w-6 h-6 text-[#142B45]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#142B45]">
                B. Non-Destructive Testing (NDT)
              </h3>
              <p className="text-sm text-[#303B46] leading-relaxed">
                Layanan uji tanpa merusak untuk mengevaluasi integritas material, ketebalan, atau
                komponen peralatan industri tanpa mengganggu kelayakan pakai objek uji.
              </p>
            </div>
            <div className="p-6 rounded-xl border border-slate-200 bg-[#F4F6F8] space-y-2">
              <Scale className="w-6 h-6 text-[#142B45]" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#142B45]">C. Weighing</h3>
              <p className="text-sm text-[#303B46] leading-relaxed">
                Layanan penimbangan dan verifikasi beban kerja sesuai lingkup kebutuhan teknis
                operasional serta keselamatan penanganan material perusahaan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Lingkup Kompetensi & Katalog Layanan */}
      <section className="py-12 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#142B45]">
                Katalog Layanan Inspeksi &amp; Pengujian Teknis
              </h2>
              <p className="text-sm text-[#303B46] mt-1">
                Mencakup Bidang Penanggulangan Kebakaran, Listrik, Instalasi &amp; Penyalur Petir,
                Pesawat Angkat &amp; Angkut, NDT, dan Weighing.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter Pilar Inspeksi">
              {PILLARS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedPillar(p)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedPillar === p
                      ? 'bg-[#142B45] text-white'
                      : 'bg-white border border-slate-200 text-[#303B46] hover:border-[#142B45]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => {
              const Icon =
                item.slug === 'penanggulangan-kebakaran'
                  ? Flame
                  : item.slug === 'listrik-dan-penyalur-petir'
                  ? Zap
                  : item.pillar === 'Weighing'
                  ? Scale
                  : item.pillar === 'Non-Destructive Testing (NDT)'
                  ? Wrench
                  : ShieldCheck;
              return (
                <article
                  key={item.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                      <SafeImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Icon className="w-3.5 h-3.5 text-[#B52632]" aria-hidden="true" />
                        <span>{item.pillar} · {item.technicalScope}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#142B45]">{item.name}</h3>
                      <p className="text-sm text-[#303B46] leading-relaxed">
                        {item.shortDescription}
                      </p>
                      {item.skpReference && (
                        <p className="text-xs font-mono text-slate-500 pt-1">
                          {item.skpReference}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                    <AppLink
                      href={`/inspeksi/${item.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B52632] hover:text-[#991E29]"
                    >
                      <span>Detail Layanan &amp; Request Inspection</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </AppLink>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
