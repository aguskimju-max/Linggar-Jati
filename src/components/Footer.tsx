import { Mail, MapPin, MessageCircle } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { buildConsultationFormPath } from '../utils/k3Logic';

export function Footer() {
  const { data } = useCms();
  const { contacts } = data;

  const trainingFormUrl = buildConsultationFormPath({ tab: 'training', intent: 'wa' });
  const inspectionFormUrl = buildConsultationFormPath({ tab: 'offer', intent: 'wa' });

  return (
    <footer className="industrial-hero-bg text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Dual Entity Identities */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-4">
              <div className="bg-white rounded-lg p-2 shrink-0">
                <img
                  src="/assets/logos/logo-lji.png"
                  alt="Logo PT. Linggar Jati Indonesia"
                  className="h-10 w-auto object-contain"
                />
              </div>
              <div className="bg-white rounded-lg p-2 shrink-0">
                <img
                  src="/assets/logos/logo-inspeksi.png"
                  alt="Logo PT. Linggar Jati Inspeksi"
                  className="h-10 w-auto object-contain"
                />
              </div>
            </div>

            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <div>
                <p className="font-semibold text-white">PT. Linggar Jati Indonesia</p>
                <p>
                  Perusahaan Jasa Keselamatan dan Kesehatan Kerja (PJK3) bidang pembinaan,
                  pelatihan, dan peningkatan kompetensi K3.
                </p>
              </div>
              <div>
                <p className="font-semibold text-white">PT. Linggar Jati Inspeksi</p>
                <p>
                  Perusahaan Jasa Keselamatan dan Kesehatan Kerja (PJK3 Riksa Uji) bidang inspeksi
                  teknik, pemeriksaan, pengujian, dan pengendalian K3.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <MapPin className="w-4 h-4 text-[#B52632] mt-1 shrink-0" aria-hidden="true" />
              <span>{contacts.officeAddress}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-sm font-semibold tracking-wide text-white mb-4">
              Navigasi Website
            </h2>
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 text-sm text-slate-300">
              <li><AppLink href="/" className="hover:text-white transition-colors">Beranda</AppLink></li>
              <li><AppLink href="/tentang-kami" className="hover:text-white transition-colors">Tentang Kami</AppLink></li>
              <li><AppLink href="/pelatihan" className="hover:text-white transition-colors">Pelatihan</AppLink></li>
              <li><AppLink href="/inspeksi" className="hover:text-white transition-colors">Riksa Uji</AppLink></li>
              <li><AppLink href="/jadwal" className="hover:text-white transition-colors">Jadwal Pelatihan</AppLink></li>
              <li><AppLink href="/galeri" className="hover:text-white transition-colors">Galeri</AppLink></li>
              <li><AppLink href="/legalitas" className="hover:text-white transition-colors">Legalitas</AppLink></li>
              <li><AppLink href="/artikel" className="hover:text-white transition-colors">Artikel</AppLink></li>
              <li><AppLink href="/konsultasi" className="hover:text-white transition-colors">Konsultasi &amp; Pendaftaran</AppLink></li>
              <li><AppLink href="/kontak" className="hover:text-white transition-colors">Kontak</AppLink></li>
            </ul>
          </div>

          {/* Entity Contacts & Direct WhatsApp */}
          <div className="lg:col-span-4 space-y-5">
            <h2 className="font-display text-sm font-semibold tracking-wide text-white">
              Kontak Resmi Layanan
            </h2>

            <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-2.5">
              <p className="text-sm font-semibold text-white">
                {contacts.trainingEntity.displayName}
              </p>
              <a
                href={`mailto:${contacts.trainingEntity.email}`}
                className="flex items-center gap-2 text-xs text-slate-300 hover:text-white"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{contacts.trainingEntity.email}</span>
              </a>
              <AppLink
                href={trainingFormUrl}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#B52632] hover:bg-[#991E29] text-xs font-semibold text-white transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>WA Pelatihan ({contacts.trainingEntity.whatsappDisplay})</span>
              </AppLink>
            </div>

            <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-2.5">
              <p className="text-sm font-semibold text-white">
                {contacts.inspectionEntity.displayName}
              </p>
              <a
                href={`mailto:${contacts.inspectionEntity.email}`}
                className="flex items-center gap-2 text-xs text-slate-300 hover:text-white"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{contacts.inspectionEntity.email}</span>
              </a>
              <AppLink
                href={inspectionFormUrl}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white text-[#142B45] hover:bg-slate-100 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>WA Riksa Uji ({contacts.inspectionEntity.whatsappDisplay})</span>
              </AppLink>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} PT. Linggar Jati Indonesia &amp; PT. Linggar Jati Inspeksi.
            Seluruh hak cipta dilindungi.
          </p>
          <div className="flex items-center gap-4">
            <AppLink href="/legalitas" className="hover:text-white">Legalitas</AppLink>
            <span aria-hidden="true">·</span>
            <AppLink href="/admin" className="hover:text-white">Administrator</AppLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
