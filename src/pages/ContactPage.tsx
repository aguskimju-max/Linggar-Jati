import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ConsultationSplitSection } from '../components/ConsultationSplitSection';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { buildConsultationFormPath } from '../utils/k3Logic';

export function ContactPage() {
  const { data } = useCms();
  const { contacts } = data;

  const trainingFormUrl = buildConsultationFormPath({ tab: 'training', intent: 'wa' });
  const inspectionFormUrl = buildConsultationFormPath({ tab: 'offer', intent: 'wa' });

  return (
    <div>
      <SeoHead
        title="Kontak & Alamat Kantor | PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi"
        description="Hubungi tim Pelatihan K3 PT. Linggar Jati Indonesia (+62 812-2723-9307) atau tim Inspeksi K3 PT. Linggar Jati Inspeksi (0821-3221-0695). Alamat: Ruko Kartini, Jl. Panglima Sudirman No. 67, Sukodadi, Lamongan."
      />

      <ConsultationSplitSection initialTab="training" />

      <section className="py-12 industrial-surface border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Two Separated Entity Contact Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Pelatihan K3 */}
            <div className="bg-white rounded-xl border border-slate-200 p-7 space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src="/assets/logos/logo-lji.png"
                  alt="Logo PT. Linggar Jati Indonesia"
                  className="h-12 w-auto object-contain"
                />
                <div>
                  <p className="text-xs font-semibold text-[#B52632]">Pelatihan K3</p>
                  <h2 className="font-display text-xl font-bold text-[#142B45]">
                    {contacts.trainingEntity.legalName}
                  </h2>
                </div>
              </div>

              <div className="space-y-3 text-sm text-[#303B46]">
                <a
                  href={`mailto:${contacts.trainingEntity.email}`}
                  className="flex items-center gap-3 hover:text-[#B52632]"
                >
                  <Mail className="w-4 h-4 text-[#B52632] shrink-0" aria-hidden="true" />
                  <span>{contacts.trainingEntity.email}</span>
                </a>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#B52632] shrink-0" aria-hidden="true" />
                  <span className="font-mono">{contacts.trainingEntity.whatsappDisplay}</span>
                </div>
              </div>

              <AppLink
                href={trainingFormUrl}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#B52632] hover:bg-[#991E29] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Hubungi Tim Pelatihan</span>
              </AppLink>
            </div>

            {/* Inspeksi K3 */}
            <div className="bg-white rounded-xl border border-slate-200 p-7 space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src="/assets/logos/logo-inspeksi.png"
                  alt="Logo PT. Linggar Jati Inspeksi"
                  className="h-12 w-auto object-contain"
                />
                <div>
                  <p className="text-xs font-semibold text-[#142B45]">Inspeksi K3</p>
                  <h2 className="font-display text-xl font-bold text-[#142B45]">
                    {contacts.inspectionEntity.legalName}
                  </h2>
                </div>
              </div>

              <div className="space-y-3 text-sm text-[#303B46]">
                <a
                  href={`mailto:${contacts.inspectionEntity.email}`}
                  className="flex items-center gap-3 hover:text-[#142B45]"
                >
                  <Mail className="w-4 h-4 text-[#142B45] shrink-0" aria-hidden="true" />
                  <span>{contacts.inspectionEntity.email}</span>
                </a>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#142B45] shrink-0" aria-hidden="true" />
                  <span className="font-mono">{contacts.inspectionEntity.whatsappDisplay}</span>
                </div>
              </div>

              <AppLink
                href={inspectionFormUrl}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#142B45] hover:bg-[#0F2136] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Hubungi Tim Riksa Uji</span>
              </AppLink>
            </div>
          </div>

          {/* Office Address & Map */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#142B45]">
                    Alamat Kantor Pusat
                  </h2>
                  <p className="text-sm text-[#303B46] mt-1 leading-relaxed">
                    {contacts.officeAddress}
                  </p>
                </div>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${contacts.mapsQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-semibold text-[#142B45] hover:underline"
              >
                Buka Lokasi di Google Maps ↗
              </a>
            </div>

            <div className="lg:col-span-7 rounded-lg overflow-hidden border border-slate-200 aspect-[16/9] bg-slate-100">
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
