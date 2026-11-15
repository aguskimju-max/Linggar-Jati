import { GraduationCap, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../context/RouterContext';
import { buildConsultationFormPath } from '../utils/k3Logic';

export function WhatsAppWidget() {
  const { data } = useCms();
  const { navigate } = useRouter();
  const [open, setOpen] = useState(false);

  const goToForm = (tab: 'training' | 'offer') => {
    setOpen(false);
    navigate(buildConsultationFormPath({ tab, intent: 'wa' }));
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {open && (
        <div
          className="mb-3 w-80 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-xl p-4 space-y-3"
          role="dialog"
          aria-label="Pilih Bidang Konsultasi WhatsApp"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="font-display text-sm font-bold text-[#142B45]">
                Konsultasi WhatsApp Resmi
              </p>
              <p className="text-xs text-slate-500">
                Isi formulir singkat sebelum terhubung ke WhatsApp Admin
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup panel WhatsApp"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => goToForm('training')}
            className="w-full text-left flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:border-[#B52632] hover:bg-[#F4F6F8] transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-[#B52632] text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#142B45]">
                Pelatihan &amp; Sertifikasi K3
              </p>
              <p className="text-xs text-slate-600">
                PT. Linggar Jati Indonesia
              </p>
              <p className="text-xs font-mono text-[#B52632] mt-0.5">
                {data.contacts.trainingEntity.whatsappDisplay}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => goToForm('offer')}
            className="w-full text-left flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:border-[#142B45] hover:bg-[#F4F6F8] transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-[#142B45] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#142B45]">
                Inspeksi &amp; Pengujian K3
              </p>
              <p className="text-xs text-slate-600">
                PT. Linggar Jati Inspeksi
              </p>
              <p className="text-xs font-mono text-[#142B45] mt-0.5">
                {data.contacts.inspectionEntity.whatsappDisplay}
              </p>
            </div>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Konsultasi WhatsApp Pelatihan atau Inspeksi K3"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold shadow-lg transition-transform hover:scale-[1.02] cursor-pointer whitespace-nowrap"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>WhatsApp K3</span>
      </button>
    </div>
  );
}
