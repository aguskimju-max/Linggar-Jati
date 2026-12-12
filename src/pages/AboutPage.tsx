import { ArrowRight, Building2, CheckCircle2, FileCheck2, Users } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';

export function AboutPage() {
  const { data } = useCms();

  return (
    <div>
      <SeoHead
        title="Tentang Kami | PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi"
        description="Sejarah, visi, misi, nilai-nilai, filosofi bisnis, struktur organisasi, dan legalitas terpisah PT. Linggar Jati Indonesia (PJK3 Pembinaan) dan PT. Linggar Jati Inspeksi (PJK3 Riksa Uji)."
      />

      {/* Header */}
      <section className="industrial-hero-bg text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-medium text-slate-300">
            Company Profile · {data.contacts.officeAddress}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-balance">
            Tentang PT. Linggar Jati Indonesia &amp; PT. Linggar Jati Inspeksi
          </h1>
          <p className="text-base text-slate-200 max-w-3xl leading-relaxed">
            Mengenal sejarah pendirian, visi, misi, nilai perusahaan, filosofi bisnis, struktur
            organisasi, serta legalitas masing-masing entitas usaha di bidang Keselamatan dan
            Kesehatan Kerja (K3).
          </p>
        </div>
      </section>

      {/* Sejarah Perusahaan */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold text-[#B52632]">01. Sejarah &amp; Perkembangan</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45]">
              Perjalanan Membangun Budaya &amp; Pengendalian K3 di Indonesia
            </h2>
            <p className="text-sm sm:text-base text-[#303B46] leading-relaxed">
              PT. Linggar Jati Indonesia didirikan pada tahun 2017 berdasarkan Akta Pendirian
              Perusahaan Nomor 11 tanggal 25 Agustus 2017 dan memperoleh pengesahan Kemenkumham RI
              Nomor AHU-0038627.AH.01.01.TAHUN 2017, serta mulai mengantongi Surat Keputusan
              Penunjukan PJK3 Kementerian Ketenagakerjaan RI sejak tahun 2018.
            </p>
            <p className="text-sm sm:text-base text-[#303B46] leading-relaxed">
              Untuk menjawab kebutuhan industri terhadap pemeriksaan dan pengujian teknis peralatan
              kerja secara khusus dan independen, pada 11 Agustus 2023 didirikan entitas terpisah
              bernama PT. Linggar Jati Inspeksi (SK Kemenkumham RI No. AHU-0059245.AH.01.01.TAHUN
              2023) yang berfokus pada jasa inspeksi teknik, riksa uji K3, Certification, NDT, dan
              Weighing.
            </p>
          </div>
        </div>
      </section>

      {/* Profil & Visi Misi Entitas 1: PT Linggar Jati Indonesia */}
      <section className="py-14 bg-[#F4F6F8] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div className="flex items-center gap-4">
                <img
                  src="/assets/logos/logo-lji.png"
                  alt="Logo PT. Linggar Jati Indonesia"
                  className="h-14 w-auto object-contain"
                />
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#142B45]">
                    PT. Linggar Jati Indonesia
                  </h2>
                  <p className="text-sm text-[#B52632] font-medium">
                    Linggar Jati Training &amp; Certification · PJK3 Pembinaan &amp; Pelatihan K3
                  </p>
                </div>
              </div>
              <AppLink
                href="/pelatihan"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B45] text-white text-sm font-semibold whitespace-nowrap self-start"
              >
                <span>Lihat Layanan Pelatihan</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </AppLink>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#142B45]">Visi Perusahaan</h3>
                <p className="text-sm text-[#303B46] leading-relaxed">
                  “Terwujudnya Budaya Keselamatan dan Kesehatan Kerja (K3) Di Indonesia.”
                </p>
                <div className="pt-3">
                  <h4 className="font-display text-sm font-bold text-[#142B45]">Motto</h4>
                  <p className="text-sm text-[#303B46] italic mt-1">
                    “Dengan Keselamatan dan Kesehatan Kerja Kita Mewujudkan Lingkungan Kerja Yang
                    Nyaman, Sehat, Selamat dan Produktif.”
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#142B45]">Misi Perusahaan</h3>
                <ul className="space-y-2 text-sm text-[#303B46]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Meningkatkan Komitmen Pengusaha dan Tenaga Kerja Di Bidang Keselamatan dan Kesehatan Kerja.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Meningkatkan Peran dan Fungsi Semua Sektor Dalam Pelaksanaan Keselamatan dan Kesehatan Kerja.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Meningkatkan Kompetensi dan Daya Saing Perusahaan Melalui Keselamatan dan Kesehatan Kerja.</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-[#142B45]">
                  Struktur Organisasi PT. Linggar Jati Indonesia
                </h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                    <dt className="text-slate-500">Direktur</dt>
                    <dd className="font-semibold text-[#142B45] text-right">Agung Dwi Kusuma, SH</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                    <dt className="text-slate-500">Komisaris</dt>
                    <dd className="font-semibold text-[#142B45] text-right">Febri Sofan Hakim</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                    <dt className="text-slate-500">Tenaga Ahli K3 Umum</dt>
                    <dd className="font-semibold text-[#142B45] text-right">Agung Dwi Kusuma</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                    <dt className="text-slate-500">Tenaga Ahli K3 PAPA</dt>
                    <dd className="font-semibold text-[#142B45] text-right">Agus Arianto, ST</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5">
                    <dt className="text-slate-500">Administrasi</dt>
                    <dd className="font-semibold text-[#142B45] text-right">Adi Masja MD</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
              <span>
                Legalitas Utama: SK Kemenkumham AHU-0055960.AH.01.02 TAHUN 2022 · SKP PJK3 Kemnaker
                No. 5/000328/AS.01.02.1124.6.15/III/2026 · NIB 0220202770425
              </span>
              <AppLink href="/legalitas" className="font-semibold text-[#B52632] hover:underline">
                Lihat Detail Legalitas PT. Linggar Jati Indonesia →
              </AppLink>
            </div>
          </div>
        </div>
      </section>

      {/* Profil, Nilai, Filosofi & Struktur Entitas 2: PT Linggar Jati Inspeksi */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-[#F4F6F8] rounded-xl border border-slate-200 p-6 sm:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div className="flex items-center gap-4">
                <img
                  src="/assets/logos/logo-inspeksi.png"
                  alt="Logo PT. Linggar Jati Inspeksi"
                  className="h-14 w-auto object-contain"
                />
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#142B45]">
                    PT. Linggar Jati Inspeksi
                  </h2>
                  <p className="text-sm text-[#B52632] font-medium">
                    Linggar Jati Inspection Services · PJK3 Riksa Uji &amp; Pengujian Teknis
                  </p>
                </div>
              </div>
              <AppLink
                href="/inspeksi"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B52632] text-white text-sm font-semibold whitespace-nowrap self-start"
              >
                <span>Lihat Layanan Riksa Uji</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </AppLink>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#142B45]">Visi</h3>
                  <p className="text-sm text-[#303B46] mt-1 leading-relaxed">
                    “Menjadikan perusahaan K3 dalam menunjang kelancaran dan kecepatan dalam
                    memenuhi kebutuhan K3 dan terpercaya.”
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#142B45]">Misi</h3>
                  <p className="text-sm text-[#303B46] mt-1 leading-relaxed">
                    “Membangun perusahaan jasa yang berkelanjutan dan memberikan kepuasan kepada
                    Pelanggan.”
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#142B45]">Nilai-Nilai Perusahaan</h3>
                <ul className="space-y-2 text-sm text-[#303B46]">
                  <li>1. Bertindak atas dasar integritas, kepercayaan, dan rasa hormat.</li>
                  <li>2. Menghargai kreativitas, tekad untuk yang terbaik, dan komitmen untuk bertindak.</li>
                  <li>3. Meningkatkan produktivitas kerja.</li>
                  <li>4. Mengembangkan karyawan untuk menjadi yang terbaik.</li>
                  <li>5. Mengutamakan kerja tim serta komunikasi yang jujur dan terbuka.</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-[#142B45]">
                  Struktur Organisasi PT. Linggar Jati Inspeksi
                </h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-200">
                    <dt className="text-slate-500">Direktur Utama</dt>
                    <dd className="font-semibold text-[#142B45] text-right">Agung Dwi Kusuma, SH</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-200">
                    <dt className="text-slate-500">Komisaris</dt>
                    <dd className="font-semibold text-[#142B45] text-right">Dimas Bagus Satrio</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-200">
                    <dt className="text-slate-500">Administrasi</dt>
                    <dd className="font-semibold text-[#142B45] text-right">Adi Masjaka MD</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-200">
                    <dt className="text-slate-500">Marketing</dt>
                    <dd className="font-semibold text-[#142B45] text-right">Agus Rianto</dd>
                  </div>
                  <div className="pt-1">
                    <dt className="text-slate-500 mb-1">Tenaga Ahli K3 Resmi:</dt>
                    <dd className="text-xs text-[#303B46] space-y-1">
                      <p>• Deni Novian Fananda (Ahli K3 Bidang PAA)</p>
                      <p>• Adi Masjaka MD (Ahli K3 Bidang Kebakaran)</p>
                      <p>• Satria Bagus Catur Febriantoro (Ahli K3 Bidang Listrik)</p>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Filosofi Bisnis */}
            <div className="pt-6 border-t border-slate-200 space-y-4">
              <h3 className="font-display text-base font-bold text-[#142B45]">Filosofi Bisnis</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: 'Mandiri',
                    desc: 'Mengembangkan kemandirian dan kerja sama pada setiap tingkatan lokal maupun domestik dengan kemitraan terbuka.',
                  },
                  {
                    title: 'Kompetitif',
                    desc: 'Menempatkan diri untuk siap bersaing dalam kualitas layanan inspeksi secara efektif dan efisien.',
                  },
                  {
                    title: 'Fokus Kepada Konsumen',
                    desc: 'Membangun komitmen penuh untuk berfokus dalam melayani kebutuhan keselamatan pelanggan.',
                  },
                  {
                    title: 'Kompeten',
                    desc: 'Menempatkan kompetensi profesional pengelola dalam keterampilan, keahlian, dan layanan yang disajikan.',
                  },
                ].map((f) => (
                  <div key={f.title} className="bg-white rounded-lg border border-slate-200 p-4">
                    <p className="font-display font-bold text-sm text-[#142B45]">{f.title}</p>
                    <p className="text-xs text-[#303B46] mt-1.5 leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
              <span>
                Legalitas Utama: SK Kemenkumham AHU-0059245.AH.01.01.TAHUN 2023 · NIB 1310230074817 ·
                SKP PJK3 Kebakaran, Listrik &amp; Petir, dan PAPA
              </span>
              <AppLink href="/legalitas" className="font-semibold text-[#B52632] hover:underline">
                Lihat Detail Legalitas PT. Linggar Jati Inspeksi →
              </AppLink>
            </div>
          </div>
        </div>
      </section>

      {/* Dokumentasi Perusahaan */}
      <section className="py-14 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#B52632]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[#142B45]">
                Dokumentasi Kegiatan Perusahaan
              </h2>
            </div>
            <AppLink href="/galeri" className="text-sm font-semibold text-[#B52632] hover:underline">
              Lihat Semua Foto →
            </AppLink>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {data.gallery.slice(0, 3).map((item) => (
              <div key={item.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-500">{item.category}</p>
                  <p className="font-display text-sm font-bold text-[#142B45] mt-1">{item.title}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap gap-4">
            <AppLink
              href="/legalitas"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#142B45] text-white text-sm font-semibold"
            >
              <FileCheck2 className="w-4 h-4" aria-hidden="true" />
              <span>Arsip Legalitas Perusahaan</span>
            </AppLink>
            <AppLink
              href="/kontak"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-[#142B45] text-sm font-semibold"
            >
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>Kunjungi Kantor Kami di Lamongan</span>
            </AppLink>
          </div>
        </div>
      </section>
    </div>
  );
}
