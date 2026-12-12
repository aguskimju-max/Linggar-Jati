import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Factory,
  Flame,
  GraduationCap,
  HardHat,
  MessageCircle,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { TestimonialCarousel } from '../components/TestimonialCarousel';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { buildConsultationFormPath } from '../utils/k3Logic';

const EXCELLENCE_PILLARS = [
  {
    code: '01 · Pembinaan SDM',
    title: 'Pelatihan K3',
    description:
      'Kelas reguler, Inhouse Training perusahaan, serta program kemitraan kampus bersama instruktur K3 berpengalaman.',
    image: '/assets/images/training_k3_session_1794735179922.jpg',
    alt: 'Sesi pelatihan dan pembinaan Keselamatan dan Kesehatan Kerja (K3) bersama instruktur dan peserta',
    href: '/pelatihan',
    ctaLabel: 'Jelajahi Pelatihan K3',
  },
  {
    code: '02 · Kewenangan Resmi',
    title: 'Sertifikasi',
    description:
      'Asesmen dan penerbitan sertifikat kompetensi serta lisensi kewenangan Ahli K3 dan Operator sesuai Kemnaker RI.',
    image: '/assets/images/certification_k3_assessment_1797074898149.jpg',
    alt: 'Asesor K3 menguji kompetensi dan kelengkapan sertifikasi peserta pelatihan keselamatan kerja',
    href: '/jadwal',
    ctaLabel: 'Lihat Jadwal Sertifikasi',
  },
  {
    code: '03 · PJK3 Riksa Uji',
    title: 'Inspeksi',
    description:
      'Pemeriksaan dan pengujian teknis peralatan (Riksa Uji), NDT, proteksi kebakaran, kelistrikan, serta pesawat angkat.',
    image: '/assets/images/inspection_ndt_crane_1794735180104.jpg',
    alt: 'Inspeksi teknis dan pengujian NDT pada struktur crane industri dengan peralatan terkalibrasi',
    href: '/inspeksi',
    ctaLabel: 'Jelajahi Riksa Uji',
  },
] as const;

const CLIENT_SECTORS = [
  {
    icon: Factory,
    name: 'Industri Manufaktur & Baja',
    detail: 'Pembinaan AK3U, P2K3 & Riksa Uji Crane',
  },
  {
    icon: Truck,
    name: 'Logistik & Pergudangan',
    detail: 'Sertifikasi Operator Forklift & Rigger',
  },
  {
    icon: HardHat,
    name: 'Konstruksi & Infrastruktur',
    detail: 'Operator Alat Berat & Pengujian NDT',
  },
  {
    icon: GraduationCap,
    name: 'Universitas & Vokasi',
    detail: 'Program Pembekalan Kompetensi K3',
  },
  {
    icon: Zap,
    name: 'Energi, Listrik & Utilitas',
    detail: 'Inspeksi Listrik, Petir & POPAL',
  },
  {
    icon: Flame,
    name: 'Pangan & Pengolahan Kimia',
    detail: 'Petugas Kebakaran Kelas D & P3K',
  },
] as const;

export function HomePage() {
  const { data } = useCms();
  const { contacts, trainings, inspections, gallery, articles, legalities, testimonials, partners } = data;

  const trainingFormUrl = buildConsultationFormPath({ tab: 'training', intent: 'wa' });
  const inspectionFormUrl = buildConsultationFormPath({ tab: 'offer', intent: 'wa' });

  const indoDocsCount = legalities.filter((d) => d.entity === 'indonesia').length;
  const inspDocsCount = legalities.filter((d) => d.entity === 'inspeksi').length;

  const stats = [
    {
      value: '2.500+',
      label: 'Peserta Tersertifikasi',
      note: 'Pembinaan reguler & inhouse Kemnaker RI',
    },
    {
      value: '120+',
      label: 'Perusahaan & Kampus Mitra',
      note: 'Industri manufaktur, logistik & pendidikan',
    },
    {
      value: '340+',
      label: 'Program & Riksa Uji Selesai',
      note: 'Angkatan pelatihan & inspeksi berkala',
    },
    {
      value: `${trainings.length + inspections.length}`,
      label: 'Bidang Layanan Resmi',
      note: `${trainings.length} Program Pelatihan · ${inspections.length} Bidang Riksa Uji`,
    },
  ];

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
          contactType: 'Riksa Uji & Pengujian K3',
          email: contacts.inspectionEntity.email,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'Linggar Jati Indonesia — Pelatihan & Riksa Uji K3 Lamongan',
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
        title="PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi | Pelatihan & Riksa Uji K3"
        description="Solusi terpadu pelatihan, sertifikasi K3 (Ahli K3 Umum, Operator Forklift, Operator Alat Berat, POPAL, Petugas P3K, Petugas Kebakaran Kelas D, PAPA, Rigger) dan jasa inspeksi riksa uji teknis K3 di Lamongan & seluruh Indonesia."
        jsonLd={homeJsonLd}
      />

      {/* HERO SECTION: Visual aktivitas K3 di atas latar lingkungan industri */}
      <section className="industrial-hero-bg text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-5">
              <p className="text-xs sm:text-sm font-medium tracking-wide text-slate-300">
                PJK3 Resmi Kemnaker RI · Lamongan &amp; Seluruh Indonesia
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white text-balance leading-[1.12]"
                style={{ fontSize: 'clamp(1.9rem, 3.8vw, 3.25rem)' }}
              >
                Pelatihan &amp; Riksa Uji K3 Terpercaya
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-xl">
                Mitra resmi pembinaan kompetensi SDM keselamatan kerja serta pemeriksaan dan pengujian
                teknis peralatan industri yang aman dan patuh regulasi.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
                <AppLink
                  href="/konsultasi"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#C82330] hover:bg-[#A61B26] text-white text-sm sm:text-base font-bold border border-white/25 shadow-lg shadow-black/25 transition-colors whitespace-nowrap shrink-0 min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Konsultasi Sekarang</span>
                </AppLink>
                <AppLink
                  href="/jadwal"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg border border-white/35 bg-[#0F2136]/75 hover:bg-[#0F2136]/95 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[48px]"
                >
                  <span>Lihat Jadwal Pelatihan</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </AppLink>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[360px] rounded-xl overflow-hidden border border-white/25 shadow-2xl shadow-black/40 bg-[#0F2136]">
                <SafeImage
                  src="/assets/images/hero_k3_industrial_1794735178789.jpg"
                  alt="Aktivitas inspeksi crane industri dan pembinaan keselamatan kerja dengan perlengkapan APD lengkap"
                  className="w-full h-full object-cover"
                  eager
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A1829]/90 via-[#0A1829]/45 to-transparent p-4 sm:p-5">
                  <p className="text-xs sm:text-sm font-medium text-white">
                    Aktivitas Riksa Uji &amp; Pembinaan Lapangan Berstandar Kemnaker RI
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATISTIK SINGKAT */}
      <section className="bg-white border-b border-slate-200" aria-label="Ringkasan pencapaian Linggar Jati">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-0 lg:divide-x lg:divide-slate-200">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl lg:rounded-none border border-slate-200 lg:border-0 p-4 sm:p-5 lg:py-2 lg:px-6 space-y-1 bg-[#F4F6F8]/50 lg:bg-transparent"
              >
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#142B45] tabular-nums">
                  {stat.value}
                </p>
                <p className="font-display text-sm font-bold text-[#142B45]">{stat.label}</p>
                <p className="text-xs text-[#303B46]/85 leading-snug">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 01. TIGA KARTU KEUNGGULAN: PELATIHAN K3, SERTIFIKASI, DAN INSPEKSI */}
      <section className="py-10 sm:py-14 lg:py-16 industrial-surface border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7 sm:space-y-9">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-wide text-[#B52632]">
              01. Tiga Pilar Keunggulan
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] text-balance">
              Layanan Terintegrasi Pelatihan, Sertifikasi, dan Inspeksi K3
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {EXCELLENCE_PILLARS.map((pillar) => (
              <AppLink
                key={pillar.title}
                href={pillar.href}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-[#142B45] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <SafeImage
                    src={pillar.image}
                    alt={pillar.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-500">{pillar.code}</p>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#142B45] group-hover:text-[#B52632] transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#303B46] leading-relaxed">{pillar.description}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B52632] pt-1">
                    <span>{pillar.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </span>
                </div>
              </AppLink>
            ))}
          </div>
        </div>
      </section>

      {/* KEPERCAYAAN KLIEN & LOGO ENTITAS / MITRA (SEBELUM BAGIAN LAYANAN) */}
      <section className="py-8 sm:py-10 bg-white border-b border-slate-200" aria-labelledby="client-trust-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2
                id="client-trust-heading"
                className="font-display text-lg sm:text-xl font-bold text-[#142B45]"
              >
                {partners.length > 0
                  ? 'Mitra Perusahaan & Klien Terverifikasi'
                  : 'Dipercaya Klien Lintas Sektor Industri & Universitas'}
              </h2>
              <p className="text-xs sm:text-sm text-[#303B46]/80 mt-0.5">
                Mendukung kepatuhan norma keselamatan kerja perusahaan nasional maupun pembekalan mahasiswa vokasi dan teknik.
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <img
                src="/assets/logos/logo-lji.png"
                alt="PT. Linggar Jati Indonesia"
                className="h-9 sm:h-10 w-auto object-contain"
              />
              <img
                src="/assets/logos/logo-inspeksi.png"
                alt="PT. Linggar Jati Inspeksi"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </div>
          </div>

          {partners.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {partners.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl border border-slate-200 bg-[#F4F6F8]/60 flex items-start gap-3"
                >
                  <Building2 className="w-5 h-5 text-[#142B45] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-[#142B45] truncate">{p.name}</p>
                    <p className="text-xs text-[#303B46]/80 mt-0.5">{p.sector}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {CLIENT_SECTORS.map((sector) => (
                <div
                  key={sector.name}
                  className="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-[#F4F6F8]/60 space-y-1.5"
                >
                  <sector.icon className="w-5 h-5 text-[#142B45]" aria-hidden="true" />
                  <p className="font-display text-xs sm:text-sm font-bold text-[#142B45] leading-snug">
                    {sector.name}
                  </p>
                  <p className="text-xs text-[#303B46]/80 leading-snug">{sector.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 02. TESTIMONI ALUMNI & KLIEN (SEBELUM BAGIAN LAYANAN) */}
      <TestimonialCarousel testimonials={testimonials} />

      {/* 03. LAYANAN UTAMA */}
      <section className="py-10 sm:py-14 lg:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#B52632]">
                03. Layanan Utama
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] text-balance">
                Program Pembinaan K3 &amp; Lingkup Riksa Uji Teknis
              </h2>
            </div>
            <AppLink
              href="/jadwal"
              className="text-sm font-semibold text-[#B52632] hover:text-[#991E29] inline-flex items-center gap-1.5 whitespace-nowrap self-start md:self-auto"
            >
              <span>Lihat Jadwal Pelatihan</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
            {/* Training Highlights */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="w-5 h-5 text-[#B52632] shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#142B45]">
                    Pelatihan &amp; Sertifikasi (PT. Linggar Jati Indonesia)
                  </h3>
                </div>
              </div>
              <div className="space-y-3">
                {trainings.slice(0, 6).map((item) => (
                  <AppLink
                    key={item.id}
                    href={`/pelatihan/${item.slug}`}
                    className="group block p-4 rounded-xl border border-slate-200 hover:border-[#142B45] hover:bg-[#F4F6F8] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500">
                          {item.field} · {item.category}
                        </p>
                        <h4 className="font-display text-base font-bold text-[#142B45] group-hover:text-[#B52632] mt-1">
                          {item.name}
                        </h4>
                        <p className="text-sm text-[#303B46] mt-1 line-clamp-2">
                          {item.shortDescription}
                        </p>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-slate-400 group-hover:text-[#B52632] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                    </div>
                  </AppLink>
                ))}
              </div>
              <div className="pt-1">
                <AppLink
                  href="/pelatihan"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B45] hover:text-[#B52632]"
                >
                  <span>Semua Program Pelatihan ({trainings.length})</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </AppLink>
              </div>
            </div>

            {/* Inspection Highlights */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#142B45] shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#142B45]">
                    Riksa Uji &amp; Pengujian (PT. Linggar Jati Inspeksi)
                  </h3>
                </div>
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
                        <ArrowRight
                          className="w-4 h-4 text-slate-400 group-hover:text-[#B52632] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      </div>
                    </AppLink>
                  );
                })}
              </div>
              <div className="pt-1">
                <AppLink
                  href="/inspeksi"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B45] hover:text-[#B52632]"
                >
                  <span>Semua Layanan Riksa Uji ({inspections.length})</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04. PROFIL & LEGALITAS DUA ENTITAS RESMI */}
      <section className="py-10 sm:py-14 lg:py-16 industrial-surface border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7 sm:space-y-9">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#B52632]">
                04. Legalitas &amp; Entitas Resmi
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] text-balance">
                Dua Badan Hukum PJK3 Terpisah dengan SKP Kemnaker RI
              </h2>
            </div>
            <AppLink
              href="/legalitas"
              className="text-sm font-semibold text-[#B52632] hover:text-[#991E29] inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
            >
              <span>Lihat Dokumen Legalitas</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Entity 1: PT. Linggar Jati Indonesia */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <img
                    src="/assets/logos/logo-lji.png"
                    alt="Logo PT. Linggar Jati Indonesia"
                    className="h-12 sm:h-14 w-auto object-contain"
                  />
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    Berdiri 2017 · {indoDocsCount} Dokumen
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#142B45]">
                    {contacts.trainingEntity.displayName}
                  </h3>
                  <p className="text-sm font-medium text-[#B52632] mt-0.5">
                    {contacts.trainingEntity.legalName}
                  </p>
                </div>
                <ul className="space-y-2 text-sm text-[#303B46]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      SK Kemenkumham RI: <span className="font-mono">AHU-0055960.AH.01.02 TAHUN 2022</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      SKP PJK3 Pembinaan: <span className="font-mono">5/000328/AS.01.02.1124.6.15/III/2026</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      NIB: <span className="font-mono">0220202770425</span> · Program AK3U, Operator, P3K &amp; Kebakaran
                    </span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
                <AppLink
                  href="/pelatihan"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#142B45] hover:bg-[#0F2136] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Program Pelatihan</span>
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
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <img
                    src="/assets/logos/logo-inspeksi.png"
                    alt="Logo PT. Linggar Jati Inspeksi"
                    className="h-12 sm:h-14 w-auto object-contain"
                  />
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    Berdiri 2023 · {inspDocsCount} Dokumen
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#142B45]">
                    {contacts.inspectionEntity.displayName}
                  </h3>
                  <p className="text-sm font-medium text-[#B52632] mt-0.5">
                    {contacts.inspectionEntity.legalName}
                  </p>
                </div>
                <ul className="space-y-2 text-sm text-[#303B46]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#142B45] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      SK Kemenkumham RI: <span className="font-mono">AHU-0059245.AH.01.01.TAHUN 2023</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#142B45] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      NIB: <span className="font-mono">1310230074817</span> (KBLI 71203 Jasa Inspeksi Periodik)
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#142B45] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      SKP PJK3 Kemnaker RI: Bidang Kebakaran, Listrik &amp; Petir, serta PAPA
                    </span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
                <AppLink
                  href="/inspeksi"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#B52632] hover:bg-[#991E29] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Layanan Riksa Uji</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </AppLink>
                <AppLink
                  href={inspectionFormUrl}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:border-[#142B45] text-[#142B45] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>WhatsApp Riksa Uji</span>
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05. DOKUMENTASI KEGIATAN PELATIHAN & INSPEKSI */}
      <section className="py-10 sm:py-14 lg:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#B52632]">
                05. Dokumentasi Kegiatan
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45]">
                Aktivitas Pembinaan K3 &amp; Inspeksi Lapangan
              </h2>
            </div>
            <AppLink
              href="/galeri"
              className="text-sm font-semibold text-[#142B45] hover:text-[#B52632] inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
            >
              <span>Buka Galeri Lengkap</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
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

      {/* 06. ARTIKEL & INSIGHT K3 TERBARU */}
      <section className="py-10 sm:py-14 lg:py-16 industrial-surface border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#B52632]">
                06. Insight &amp; Edukasi K3
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45]">
                Artikel dan Informasi Terbaru
              </h2>
            </div>
            <AppLink
              href="/artikel"
              className="text-sm font-semibold text-[#142B45] hover:text-[#B52632] inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
            >
              <span>Semua Artikel</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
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
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </span>
                </div>
              </AppLink>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION KONSULTASI */}
      <section className="py-12 sm:py-16 industrial-hero-bg text-white border-t border-white/15">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-balance">
            Siap Menjadwalkan Pelatihan atau Riksa Uji K3 di Perusahaan Anda?
          </h2>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Konsultasikan kuota pelatihan reguler, inhouse training, atau jadwal riksa uji peralatan
            industri bersama tim kami di Lamongan dan seluruh Indonesia.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <AppLink
              href="/konsultasi"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#C82330] hover:bg-[#A61B26] text-white text-sm sm:text-base font-bold border border-white/25 shadow-lg shadow-black/25 whitespace-nowrap min-h-[48px]"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Konsultasi Sekarang</span>
            </AppLink>
            <AppLink
              href={trainingFormUrl}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-white text-[#142B45] hover:bg-slate-100 text-sm font-semibold whitespace-nowrap min-h-[48px]"
            >
              <span>WhatsApp Pelatihan K3</span>
            </AppLink>
            <AppLink
              href={inspectionFormUrl}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg border border-white/30 hover:bg-white/10 text-white text-sm font-semibold whitespace-nowrap min-h-[48px]"
            >
              <span>WhatsApp Riksa Uji</span>
            </AppLink>
          </div>
        </div>
      </section>
    </div>
  );
}
