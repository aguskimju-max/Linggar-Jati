import { MapPin } from 'lucide-react';
import { ConsultationSplitSection } from '../components/ConsultationSplitSection';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../context/RouterContext';

export function ConsultationPage() {
  const { search } = useRouter();
  const { data } = useCms();
  const { contacts } = data;
  const params = new URLSearchParams(search);
  const tabParam = params.get('tab');
  const initialTab = tabParam === 'inspection' || tabParam === 'offer' ? 'offer' : 'training';
  const defaultProgram = params.get('program') || '';
  const defaultService = params.get('service') || '';
  const fromWhatsAppButton = params.get('intent') === 'wa';

  return (
    <div>
      <SeoHead
        title="Konsultasi & Pendaftaran K3 | PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi"
        description="Formulir pendaftaran pelatihan K3 (Ahli K3 Umum, Operator Forklift, Operator Alat Berat, POPAL, Petugas P3K, Petugas Kebakaran Kelas D, PAPA, Rigger) dan permintaan penawaran inspeksi riksa uji K3 PT. Linggar Jati Indonesia & Inspeksi."
      />

      <ConsultationSplitSection
        initialTab={initialTab}
        defaultProgram={defaultProgram}
        defaultService={defaultService}
        fromWhatsAppButton={fromWhatsAppButton}
      />

      <section className="py-12 bg-[#F4F6F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#B52632] mt-1 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#142B45]">
                  Kantor Operasional Lamongan
                </h2>
                <p className="text-sm text-[#303B46] mt-1.5 leading-relaxed">
                  {contacts.officeAddress}
                </p>
              </div>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${contacts.mapsQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2.5 rounded-lg bg-[#142B45] hover:bg-[#0F2136] text-white text-xs font-semibold"
            >
              Buka Lokasi di Google Maps ↗
            </a>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[16/9] bg-slate-100">
              <iframe
                title="Peta Lokasi Kantor PT Linggar Jati Lamongan"
                src={`https://maps.google.com/maps?q=${contacts.mapsQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
