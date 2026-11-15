import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  FileCheck2,
  Flame,
  GraduationCap,
  MessageCircle,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { TestimonialCarousel } from '../components/TestimonialCarousel';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { buildConsultationFormPath } from '../utils/k3Logic';

export function HomePage() {
  const { data } = useCms();
  const { contacts, trainings, inspections, gallery, articles, legalities, testimonials, partners } = data;

  const trainingFormUrl = buildConsultationFormPath({ tab: 'training', intent: 'wa' });
  const inspectionFormUrl = buildConsultationFormPath({ tab: 'offer', intent: 'wa' });

  const indoDocsCount = legalities.filter((d) => d.entity === 'indonesia').length;
  const inspDocsCount = legalities.filter((d) => d.entity === 'inspeksi').length;

  const homeJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi',
      url: typeof window !== 'undefined' ? window.location.origin : '',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Ruko Kartini, Jl. Panglima Sudirman No. 67, Sukodadi',
        addressLocality: 'Lamongan',
        addressRegion: 'Jawa Timur',
        addressCountry: 'ID',
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+62-812-2723-9307',
          contactType: 'Pelatihan & Sertifikasi K3',
          email: contacts.trainingEntity.email,
        },
        {
          '@type': 'ContactPoint',
          telephone: '+62-821-3221-0695',
          contactType: 'Inspeksi & Pengujian K3',
          email: contacts.inspectionEntity.email,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'Linggar Jati Indonesia — Pelatihan & Inspeksi K3 Lamongan',
      description:
        'Perusahaan Jasa Keselamatan dan Kesehatan Kerja (PJK3) pembinaan pelatihan K3 dan inspeksi teknik riksa uji K3 di Lamongan, Jawa Timur.',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Ruko Kartini, Jl. Panglima Sudirman No. 67, Sukodadi',
        addressLocality: 'Lamongan',
        addressRegion: 'Jawa Timur',
        postalCode: '62253',
        addressCountry: 'ID',
      },
      telephone: '+62-812-2723-9307',
    },
  ];

  return (
    <div>
      <SeoHead
        title="PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi | Pelatihan & Inspeksi K3"
        description="Solusi terpadu pelatihan, sertifikasi K3 (Ahli K3 Umum, Operator Forklift, Operator Alat Berat, POPAL, Petugas P3K, Petugas Kebakaran Kelas D, PAPA, Rigger) dan jasa inspeksi riksa uji teknis K3 di Lamongan & seluruh Indonesia."
        jsonLd={homeJsonLd}
      />

      {/* HERO SECTION */}
      <section className="bg-[#142B45] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5 sm:space-y-6">
              <p className="text-xs sm:text-sm font-medium tracking-wide text-slate-300">
                PJK3 Pembinaan K3 &amp; PJK3 Riksa Uji Teknis · Lamongan, Jawa Timur
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white text-balance leading-[1.15]"
                style={{ fontSize: 'clamp(1.75rem, 3.5vw, 3.25rem)' }}
              >
                Solusi Terpadu Pelatihan, Sertifikasi, dan Inspeksi Keselamatan dan Kesehatan Kerja.
              </h1>
              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                Menjadi mitra perusahaan dan tenaga kerja dalam meningkatkan kompetensi, memenuhi
                kebutuhan keselamatan kerja, serta menciptakan lingkungan kerja yang aman, sehat,
                dan produktif.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <AppLink
                  href={trainingFormUrl}
                  className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-lg bg-[#B52632] hover:bg-[#991E29] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Konsultasi Pelatihan K3</span>
                </AppLink>
                <AppLink
                  href={inspectionFormUrl}
                  className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-lg bg-white text-[#142B45] hover:bg-slate-100 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Konsultasi Inspeksi K3</span>
                </AppLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-white/15 bg-[#0F2136]">
                <SafeImage
                  src="/src/assets/images/hero_k3_industrial_1794735178789.jpg"
                  alt="Tim inspeksi dan keselamatan kerja PT Linggar Jati melaksanakan pemeriksaan fasilitas crane industri dengan APD lengkap"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* A & B. PROFIL SINGKAT & DUA ENTITAS LAYANAN */}
      <section className="py-16 bg-[#F4F6F8] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#B52632]">
              01. Profil Terintegrasi Dua Entitas Resmi
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] text-balance">
              Dua Bidang Layanan Terfokus untuk Kepatuhan dan Budaya K3 Perusahaan
            </h2>
            <p className="text-base text-[#303B46] leading-relaxed">
              Berbasis di Ruko Kartini, Sukodadi, Lamongan, Jawa Timur, kami menghadirkan layanan
              pembinaan SDM K3 serta inspeksi dan pengujian teknis peralatan kerja melalui dua
              badan hukum terpisah dengan perizinan PJK3 masing-masing.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Entity 1: PT. Linggar Jati Indonesia */}
            <div className="bg-white rounded-xl border border-slate-200 p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <img
                    src="/assets/logos/logo-lji.png"
                    alt="Logo PT. Linggar Jati Indonesia"
                    className="h-14 w-auto object-contain"
                  />
                  <span className="text-xs font-medium text-slate-500">
                    Berdiri 2017 · PJK3 Pembinaan K3
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#142B45]">
                    {contacts.trainingEntity.displayName}
                  </h3>
                  <p className="text-sm font-medium text-[#B52632] mt-0.5">
                    {contacts.trainingEntity.legalName}
                  </p>
                </div>
                <p className="text-sm text-[#303B46] leading-relaxed">
                  Perusahaan Jasa Keselamatan dan Kesehatan Kerja (PJK3) bidang Sistem Manajemen K3
                  dan Keahlian K3 Umum yang menyelenggarakan pembinaan, pelatihan reguler, inhouse
                  training, serta kerja sama perusahaan dan universitas.
                </p>
                <ul className="space-y-2 text-sm text-[#303B46]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>SK Penunjukan PJK3 Kemnaker RI No. 5/000328/AS.01.02.1124.6.15/III/2026</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Program Ahli K3 Umum, Operator Forklift, Operator Alat Berat, POPAL, Petugas P3K, Kebakaran Kelas D, PAPA &amp; Rigger</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
                <AppLink
                  href="/pelatihan"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#142B45] hover:bg-[#0F2136] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Jelajahi Pelatihan K3</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </AppLink>
                <AppLink
                  href={trainingFormUrl}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:border-[#B52632] text-[#142B45] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>WhatsApp Pelatihan</span>
                </AppLink>
              </div>
            </div>

            {/* Entity 2: PT. Linggar Jati Inspeksi */}
            <div className="bg-white rounded-xl border border-slate-200 p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <img
                    src="/assets/logos/logo-inspeksi.png"
                    alt="Logo PT. Linggar Jati Inspeksi"
                    className="h-14 w-auto object-contain"
                  />
                  <span className="text-xs font-medium text-slate-500">
                    Berdiri 2023 · PJK3 Riksa Uji
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#142B45]">
                    {contacts.inspectionEntity.displayName}
                  </h3>
                  <p className="text-sm font-medium text-[#B52632] mt-0.5">
                    {contacts.inspectionEntity.legalName}
                  </p>
                </div>
                <p className="text-sm text-[#303B46] leading-relaxed">
                  Perusahaan Jasa Keselamatan dan Kesehatan Kerja (PJK3 Riksa Uji) yang menyediakan
                  pemeriksaan, pengujian teknis peralatan keselamatan, Certification, Uji Tanpa
                  Rusak (NDT), dan Penimbangan (Weighing).
                </p>
                <ul className="space-y-2 text-sm text-[#303B46]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#142B45] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>SKP PJK3 Kemnaker RI Bidang Kebakaran, Listrik &amp; Penyalur Petir, dan PAPA</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#142B45] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Didukung Tenaga Ahli K3 bersertifikat untuk pemeriksaan teknis lapangan</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
                <AppLink
                  href="/inspeksi"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#B52632] hover:bg-[#991E29] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Jelajahi Inspeksi K3</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </AppLink>
                <AppLink
                  href={inspectionFormUrl}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:border-[#142B45] text-[#142B45] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>WhatsApp Inspeksi</span>
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. LAYANAN UNGGULAN MASING-MASING BIDANG */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#B52632]">
                02. Layanan Utama
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] text-balance">
                Program Pembinaan K3 &amp; Lingkup Inspeksi Teknis
              </h2>
            </div>
            <AppLink
              href="/jadwal"
              className="text-sm font-semibold text-[#B52632] hover:text-[#991E29] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Lihat Jadwal Pelatihan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Training Highlights */}
            <div className="space-y-5">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                <GraduationCap className="w-5 h-5 text-[#B52632]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#142B45]">
                  Pelatihan &amp; Sertifikasi (PT. Linggar Jati Indonesia)
                </h3>
              </div>
              <div className="space-y-3">
                {trainings.map((item) => (
                  <AppLink
                    key={item.id}
                    href={`/pelatihan/${item.slug}`}
                    className="group block p-4 rounded-xl border border-slate-200 hover:border-[#142B45] hover:bg-[#F4F6F8] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500">{item.field} · {item.category}</p>
                        <h4 className="font-display text-base font-bold text-[#142B45] group-hover:text-[#B52632] mt-1">
                          {item.name}
                        </h4>
                        <p className="text-sm text-[#303B46] mt-1 line-clamp-2">
                          {item.shortDescription}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#B52632] shrink-0 mt-1" aria-hidden="true" />
                    </div>
                  </AppLink>
                ))}
              </div>
            </div>

            {/* Inspection Highlights */}
            <div className="space-y-5">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                <ShieldCheck className="w-5 h-5 text-[#142B45]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#142B45]">
                  Inspeksi &amp; Pengujian (PT. Linggar Jati Inspeksi)
                </h3>
              </div>
              <div className="space-y-3">
                {inspections.map((item) => {
                  const Icon =
                    item.slug === 'penanggulangan-kebakaran'
                      ? Flame
                      : item.slug === 'listrik-dan-penyalur-petir'
                      ? Zap
                      : item.slug === 'non-destructive-testing-ndt'
                      ? Wrench
                      : ShieldCheck;
                  return (
                    <AppLink
                      key={item.id}
                      href={`/inspeksi/${item.slug}`}
                      className="group block p-4 rounded-xl border border-slate-200 hover:border-[#142B45] hover:bg-[#F4F6F8] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-[#F4F6F8] border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4 text-[#142B45]" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">
                              {item.pillar} · {item.technicalScope}
                            </p>
                            <h4 className="font-display text-base font-bold text-[#142B45] group-hover:text-[#B52632] mt-1">
                              {item.name}
                            </h4>
                            <p className="text-sm text-[#303B46] mt-1 line-clamp-2">
                              {item.shortDescription}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#B52632] shrink-0 mt-1" aria-hidden="true" />
                      </div>
                    </AppLink>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. MENGAPA MEMILIH LINGGAR JATI */}
      <section className="py-16 bg-[#F4F6F8] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold tracking-wide text-[#B52632]">
              03. Mengapa Memilih Kami
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] text-balance">
              Komitmen Kompetensi, Legalitas Resmi, dan Kemitraan Berkelanjutan
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: FileCheck2,
                title: 'Legalitas & SKP Kemnaker RI Resmi',
                desc: 'Setiap bidang pembinaan dan riksa uji dijalankan berdasarkan pengesahan badan hukum dan SK Penunjukan PJK3 Kementerian Ketenagakerjaan RI.',
              },
              {
                icon: Award,
                title: 'Didukung Tenaga Ahli K3 Kompeten',
                desc: 'Pelaksanaan pembinaan dan inspeksi teknik ditangani oleh Tenaga Ahli K3 Umum, Kebakaran, Listrik, dan PAPA yang memiliki SKP aktif.',
              },
              {
                icon: Building2,
                title: 'Fleksibilitas Reguler & Inhouse',
                desc: 'Menyediakan skema kelas reguler, Inhouse Training di lokasi perusahaan, serta program kerja sama industri dan universitas.',
              },
              {
                icon: ShieldCheck,
                title: 'Fokus Keselamatan & Kepuasan Klien',
                desc: 'Mengutamakan integritas, ketepatan prosedur teknis, dan komunikasi terbuka guna menciptakan lingkungan kerja aman dan produktif.',
              },
            ].map((card) => (
              <div key={card.title} className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <card.icon className="w-6 h-6 text-[#B52632]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#142B45]">{card.title}</h3>
                <p className="text-sm text-[#303B46] leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. DOKUMENTASI KEGIATAN PELATIHAN & INSPEKSI */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#B52632]">
                04. Dokumentasi Kegiatan
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45]">
                Aktivitas Pembinaan K3 &amp; Inspeksi Lapangan
              </h2>
            </div>
            <AppLink
              href="/galeri"
              className="text-sm font-semibold text-[#142B45] hover:text-[#B52632] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Buka Galeri Lengkap</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {gallery.slice(0, 4).map((item) => (
              <AppLink
                key={item.id}
                href="/galeri"
                className="group rounded-xl border border-slate-200 overflow-hidden bg-white hover:border-[#142B45] transition-colors"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <p className="text-xs text-slate-500">{item.category}</p>
                  <h3 className="font-display text-sm font-bold text-[#142B45] line-clamp-2">
                    {item.title}
                  </h3>
                </div>
              </AppLink>
            ))}
          </div>
        </div>
      </section>

      {/* F. RINGKASAN LEGALITAS & SERTIFIKASI TERPISAH */}
      <section className="py-16 bg-[#F4F6F8] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#B52632]">
                05. Legalitas &amp; Perizinan Resmi
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45]">
                Transparansi Legalitas Terpisah per Entitas
              </h2>
            </div>
            <AppLink
              href="/legalitas"
              className="text-sm font-semibold text-[#B52632] hover:text-[#991E29] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Lihat Dokumen Legalitas</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#142B45]">
                  Legalitas PT. Linggar Jati Indonesia
                </h3>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {indoDocsCount} Dokumen Publik
                </span>
              </div>
              <ul className="space-y-2 text-sm text-[#303B46]">
                <li>SK Kemenkumham RI: <span className="font-mono">AHU-0055960.AH.01.02 TAHUN 2022</span></li>
                <li>SKP PJK3 Kemnaker RI: <span className="font-mono">5/000328/AS.01.02.1124.6.15/III/2026</span></li>
                <li>Nomor Induk Berusaha (NIB): <span className="font-mono">0220202770425</span></li>
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#142B45]">
                  Legalitas PT. Linggar Jati Inspeksi
                </h3>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {inspDocsCount} Dokumen Publik
                </span>
              </div>
              <ul className="space-y-2 text-sm text-[#303B46]">
                <li>SK Kemenkumham RI: <span className="font-mono">AHU-0059245.AH.01.01.TAHUN 2023</span></li>
                <li>NIB: <span className="font-mono">1310230074817</span> (KBLI 71203 Jasa Inspeksi Periodik)</li>
                <li>SKP PJK3 Kemnaker RI: Bidang Kebakaran, Listrik &amp; Petir, dan PAPA</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* G. TESTIMONI PESERTA PELATIHAN (CAROUSEL) */}
      <TestimonialCarousel testimonials={testimonials} />

      {/* H. MITRA PERUSAHAAN (TAMPIL JIKA TERSEDIA DI CMS) */}
      {partners.length > 0 && (
        <section className="py-12 bg-[var(--surface-grey)] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[var(--navy)]">
              Mitra &amp; Klien Perusahaan
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {partners.map((p) => (
                <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-white">
                  <p className="font-display font-bold text-sm text-[var(--navy)]">{p.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{p.sector}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* I. ARTIKEL & INSIGHT K3 TERBARU */}
      <section className="py-16 bg-[var(--surface-grey)] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[var(--red)]">
                07. Insight &amp; Edukasi K3
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--navy)]">
                Artikel dan Informasi Terbaru
              </h2>
            </div>
            <AppLink
              href="/artikel"
              className="text-sm font-semibold text-[#142B45] hover:text-[#B52632] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Semua Artikel</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {articles.slice(0, 3).map((article) => (
              <AppLink
                key={article.id}
                href={`/artikel/${article.slug}`}
                className="group rounded-xl border border-slate-200 overflow-hidden bg-white hover:border-[#142B45] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <SafeImage
                    src={article.coverImage}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">
                      {article.category} · {article.publishedDate}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#142B45] group-hover:text-[#B52632] leading-snug">
                      {article.title}
                    </h3>
                    <p className="text-sm text-[#303B46] line-clamp-3">{article.excerpt}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B52632]">
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </AppLink>
            ))}
          </div>
        </div>
      </section>

      {/* J. CALL TO ACTION KONSULTASI */}
      <section className="py-16 bg-[#142B45] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-balance">
            Konsultasikan Kebutuhan Pelatihan Kompetensi atau Inspeksi K3 Perusahaan Anda
          </h2>
          <p className="text-base text-slate-200 max-w-2xl mx-auto">
            Hubungi tim PT. Linggar Jati Indonesia untuk program pembinaan SDM K3 maupun tim PT.
            Linggar Jati Inspeksi untuk pemeriksaan dan pengujian peralatan teknik Anda.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <AppLink
              href={trainingFormUrl}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#B52632] hover:bg-[#991E29] text-white text-sm font-semibold whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hubungi Tim Pelatihan K3</span>
            </AppLink>
            <AppLink
              href={inspectionFormUrl}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-[#142B45] hover:bg-slate-100 text-sm font-semibold whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hubungi Tim Inspeksi K3</span>
            </AppLink>
            <AppLink
              href="/konsultasi"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/30 hover:bg-white/10 text-white text-sm font-semibold whitespace-nowrap"
            >
              <span>Formulir Konsultasi</span>
            </AppLink>
          </div>
        </div>
      </section>
    </div>
  );
}
