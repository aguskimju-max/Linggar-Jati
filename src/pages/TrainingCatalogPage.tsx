import { ArrowRight, GraduationCap, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { SEED_CMS_DATA } from '../data/seedData';
import type { TrainingCategory } from '../types/k3';
import { buildConsultationFormPath, mergeCoreTrainingCatalog } from '../utils/k3Logic';

export const CORE_TRAINING_SERVICES: ReadonlyArray<{
  slug: string;
  label: string;
  scope: string;
}> = [
  {
    slug: 'ahli-k3-umum',
    label: 'Ahli K3 Umum',
    scope: 'Pembinaan K3 Umum & SMK3',
  },
  {
    slug: 'operator-forklift',
    label: 'Operator Forklift',
    scope: 'Pesawat Angkat & Angkut',
  },
  {
    slug: 'operator-alat-berat',
    label: 'Operator Alat Berat',
    scope: 'Pesawat Angkat & Angkut',
  },
  {
    slug: 'popal',
    label: 'POPAL',
    scope: 'Penanggung Jawab Operasional Pengolahan Air Limbah',
  },
  {
    slug: 'petugas-p3k',
    label: 'Petugas P3K',
    scope: 'Pertolongan Pertama di Tempat Kerja',
  },
  {
    slug: 'petugas-kebakaran-kelas-d',
    label: 'Petugas Kebakaran Kelas D',
    scope: 'Penanggulangan Kebakaran',
  },
];

const CATEGORIES: Array<'Semua' | TrainingCategory> = [
  'Semua',
  'Pelatihan Reguler',
  'Inhouse Training',
  'Program Kerja Sama Perusahaan',
  'Program Kerja Sama Universitas',
  'Pelatihan dan Pembinaan K3',
];

export function TrainingCatalogPage() {
  const { data } = useCms();
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | TrainingCategory>('Semua');

  const allTrainings = mergeCoreTrainingCatalog(data.trainings, SEED_CMS_DATA.trainings);

  const filtered =
    selectedCategory === 'Semua'
      ? allTrainings
      : allTrainings.filter((t) => t.category === selectedCategory);

  const formUrl = buildConsultationFormPath({ tab: 'training', intent: 'wa' });

  return (
    <div>
      <SeoHead
        title="Training & Certification K3 | PT. Linggar Jati Indonesia"
        description="Program pelatihan dan sertifikasi K3 resmi PT. Linggar Jati Indonesia: Ahli K3 Umum, Operator Forklift, Operator Alat Berat, POPAL, Petugas P3K, Petugas Kebakaran Kelas D, PAPA, dan Rigger."
      />

      <section className="industrial-hero-bg text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <div className="flex items-center gap-3">
              <div className="bg-white rounded-lg p-1.5">
                <img
                  src="/assets/logos/logo-lji.png"
                  alt="Logo PT. Linggar Jati Indonesia"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <span className="text-xs sm:text-sm font-medium text-slate-300">
                PT. Linggar Jati Indonesia · PJK3 Pembinaan K3
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-balance">
              Training &amp; Certification
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
              Meningkatkan kompetensi tenaga kerja dan profesional melalui program pembinaan dan
              pelatihan Keselamatan dan Kesehatan Kerja.
            </p>
          </div>

          <AppLink
            href={formUrl}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[var(--red)] hover:bg-[#991E29] text-white text-sm font-semibold whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Konsultasi Tim Pelatihan</span>
          </AppLink>
        </div>
      </section>

      {/* Daftar Layanan Pelatihan K3 Utama */}
      <section className="py-10 bg-white border-b border-slate-200" aria-labelledby="core-services-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wide text-[var(--red)]">
                Layanan Pelatihan &amp; Sertifikasi Utama
              </p>
              <h2 id="core-services-heading" className="font-display text-xl sm:text-2xl font-bold text-[var(--navy)]">
                Jenis Pelatihan yang Diselenggarakan
              </h2>
            </div>
            <p className="text-xs text-[var(--ink)]/75">
              Pilih program untuk membuka detail kurikulum, persyaratan, dan pendaftaran.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CORE_TRAINING_SERVICES.map((service, index) => (
              <AppLink
                key={service.slug}
                href={`/pelatihan/${service.slug}`}
                className="group p-4 rounded-xl border border-slate-200 bg-[var(--surface-grey)] hover:bg-white hover:border-[var(--navy)] transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-mono tabular-nums text-[var(--red)]">
                    0{index + 1}. {service.scope}
                  </p>
                  <p className="font-display text-base font-bold text-[var(--navy)] group-hover:text-[var(--red)] truncate">
                    {service.label}
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[var(--navy)] group-hover:text-[var(--red)] shrink-0"
                  aria-hidden="true"
                />
              </AppLink>
            ))}
          </div>
        </div>
      </section>

      {/* Kategori Pelatihan & Filter */}
      <section className="py-12 bg-[var(--surface-grey)] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="space-y-2">
            <h2 className="font-display text-xl font-bold text-[var(--navy)]">
              Kategori Program Pembinaan
            </h2>
            <p className="text-sm text-[var(--ink)]">
              Pilih kategori layanan atau lihat seluruh katalog program pelatihan resmi di bawah ini.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter Kategori Pelatihan">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[var(--navy)] text-white'
                    : 'bg-white border border-slate-200 text-[var(--ink)] hover:border-[var(--navy)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
              <GraduationCap className="w-8 h-8 text-[var(--red)] mx-auto" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[var(--navy)]">
                Program Kategori “{selectedCategory}” Tersedia Sesuai Permintaan
              </h3>
              <p className="text-sm text-[var(--ink)] max-w-xl mx-auto">
                Seluruh program pembinaan K3 (Ahli K3 Umum, Operator Forklift, Operator Alat Berat,
                POPAL, Petugas P3K, Petugas Kebakaran Kelas D, PAPA, dan Rigger) dapat
                diselenggarakan dalam skema {selectedCategory}. Hubungi tim kami atau tampilkan semua program.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('Semua')}
                  className="px-4 py-2 rounded-lg bg-[var(--navy)] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  Tampilkan Semua Program
                </button>
                <AppLink
                  href={buildConsultationFormPath({
                    tab: 'training',
                    program:
                      selectedCategory === 'Inhouse Training'
                        ? 'Inhouse Training / Kerja Sama Perusahaan & Universitas'
                        : undefined,
                    intent: 'wa',
                  })}
                  className="px-4 py-2 rounded-lg bg-[var(--red)] text-white text-sm font-semibold whitespace-nowrap"
                >
                  Konsultasi {selectedCategory}
                </AppLink>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((program) => (
                <article
                  key={program.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <AppLink href={`/pelatihan/${program.slug}`} className="block aspect-[4/3] overflow-hidden bg-slate-100">
                      <SafeImage
                        src={program.image}
                        alt={program.name}
                        className="w-full h-full object-cover"
                      />
                    </AppLink>
                    <div className="p-6 space-y-3">
                      <p className="text-xs text-slate-500">
                        {program.field} · {program.category}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[var(--navy)]">
                        <AppLink
                          href={`/pelatihan/${program.slug}`}
                          className="hover:text-[var(--red)] transition-colors"
                        >
                          {program.name}
                        </AppLink>
                      </h3>
                      <p className="text-sm text-[var(--ink)] leading-relaxed">
                        {program.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <AppLink
                      href={`/pelatihan/${program.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--red)] hover:text-[#991E29] whitespace-nowrap"
                    >
                      <span>Detail &amp; Pendaftaran</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </AppLink>
                    <AppLink
                      href="/jadwal"
                      className="text-xs font-medium text-slate-500 hover:text-[var(--navy)] whitespace-nowrap"
                    >
                      Cek Jadwal
                    </AppLink>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Skema Kerja Sama */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#142B45]">
            Skema Penyelenggaraan Pelatihan
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Pelatihan Reguler',
                desc: 'Kelas terbuka untuk tenaga kerja profesional, mahasiswa, dan pencari kerja bidang K3 sesuai jadwal angkatan.',
              },
              {
                title: 'Inhouse Training',
                desc: 'Pelatihan khusus bagi karyawan perusahaan yang disesuaikan dengan kebutuhan operasional dan lokasi kerja klien.',
              },
              {
                title: 'Kerja Sama Perusahaan',
                desc: 'Program pembinaan SDM K3 berkelanjutan untuk divisi HSE, HRD, dan procurement industri maupun konstruksi.',
              },
              {
                title: 'Kerja Sama Universitas',
                desc: 'Pembekalan kompetensi dan sertifikasi K3 bagi mahasiswa tingkat akhir maupun lulusan baru sebelum memasuki dunia industri.',
              },
            ].map((skema) => (
              <div key={skema.title} className="p-5 rounded-xl border border-slate-200 bg-[#F4F6F8] space-y-2">
                <h3 className="font-display text-base font-bold text-[#142B45]">{skema.title}</h3>
                <p className="text-sm text-[#303B46] leading-relaxed">{skema.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
