import { Eye, FileText, Lock, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import type { EntityKey, LegalityDocument } from '../types/k3';
import { filterPublicLegalities } from '../utils/k3Logic';

export function LegalitiesPage() {
  const { data } = useCms();
  const [activeEntity, setActiveEntity] = useState<'all' | EntityKey>('all');
  const [viewerDoc, setViewerDoc] = useState<LegalityDocument | null>(null);
  const [viewerMode, setViewerMode] = useState<'image' | 'pdf'>('image');

  const indoDocs = filterPublicLegalities(data.legalities, 'indonesia', false);
  const inspDocs = filterPublicLegalities(data.legalities, 'inspeksi', false);

  const renderDocCard = (doc: LegalityDocument) => (
    <article
      key={doc.id}
      className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
    >
      <div>
        <div className="aspect-[4/3] bg-slate-100 border-b border-slate-200 overflow-hidden">
          <SafeImage
            src={doc.previewImage}
            alt={`Preview ${doc.title}`}
            className="w-full h-full object-cover object-top"
          />
        </div>
        <div className="p-5 space-y-2.5">
          <p className="text-xs text-slate-500">{doc.issuer}</p>
          <h3 className="font-display text-base font-bold text-[#142B45] leading-snug">
            {doc.title}
          </h3>
          <p className="text-xs font-mono text-[#B52632] break-all">{doc.documentNumber}</p>
          <p className="text-xs text-[#303B46] leading-relaxed">
            Terbit: {doc.issueDate} · {doc.validityNote}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setViewerDoc(doc);
            setViewerMode('image');
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#142B45] hover:bg-[#0F2136] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Lihat Dokumen</span>
        </button>

        {doc.pdfUrl && (
          <button
            type="button"
            onClick={() => {
              setViewerDoc(doc);
              setViewerMode('pdf');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:border-[#142B45] text-[#142B45] text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>PDF Viewer</span>
          </button>
        )}
      </div>
    </article>
  );

  return (
    <div>
      <SeoHead
        title="Legalitas Perusahaan | PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi"
        description="Dokumen legalitas, pengesahan Kemenkumham RI, NIB, dan SK Penunjukan PJK3 Kementerian Ketenagakerjaan RI untuk PT. Linggar Jati Indonesia dan PT. Linggar Jati Inspeksi."
      />

      <section className="industrial-hero-bg text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-medium text-slate-300">
            Kepatuhan Hukum &amp; Penunjukan PJK3 Kemnaker RI
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Legalitas &amp; Perizinan Perusahaan
          </h1>
          <p className="text-base text-slate-200 max-w-3xl leading-relaxed">
            Seluruh dokumen legalitas dipisahkan secara tegas antara PT. Linggar Jati Indonesia
            (PJK3 Pembinaan K3) dan PT. Linggar Jati Inspeksi (PJK3 Riksa Uji).
          </p>
        </div>
      </section>

      <section className="py-10 industrial-surface border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih Entitas Legalitas">
              {[
                { key: 'all', label: 'Semua Entitas' },
                { key: 'indonesia', label: 'PT. Linggar Jati Indonesia' },
                { key: 'inspeksi', label: 'PT. Linggar Jati Inspeksi' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveEntity(tab.key as 'all' | EntityKey)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeEntity === tab.key
                      ? 'bg-[#142B45] text-white'
                      : 'bg-white border border-slate-200 text-[#303B46] hover:border-[#142B45]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3.5 py-2">
              <Lock className="w-3.5 h-3.5 text-[#B52632] shrink-0" aria-hidden="true" />
              <span>
                Dokumen internal sensitif dibatasi aksesnya hingga disetujui{' '}
                <AppLink href="/admin" className="font-semibold text-[#142B45] underline">
                  Administrator
                </AppLink>
                .
              </span>
            </div>
          </div>

          {/* Bagian 1: PT Linggar Jati Indonesia */}
          {(activeEntity === 'all' || activeEntity === 'indonesia') && (
            <div className="space-y-5">
              <div className="flex items-center gap-4 pb-3 border-b border-slate-300">
                <img
                  src="/assets/logos/logo-lji.png"
                  alt="Logo PT. Linggar Jati Indonesia"
                  className="h-10 w-auto object-contain"
                />
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#142B45]">
                    Legalitas PT. Linggar Jati Indonesia
                  </h2>
                  <p className="text-xs text-slate-600">
                    Bidang Jasa Pembinaan &amp; Pelatihan Keselamatan dan Kesehatan Kerja (PJK3)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {indoDocs.map(renderDocCard)}
              </div>
            </div>
          )}

          {/* Bagian 2: PT Linggar Jati Inspeksi */}
          {(activeEntity === 'all' || activeEntity === 'inspeksi') && (
            <div className="space-y-5 pt-4">
              <div className="flex items-center gap-4 pb-3 border-b border-slate-300">
                <img
                  src="/assets/logos/logo-inspeksi.png"
                  alt="Logo PT. Linggar Jati Inspeksi"
                  className="h-10 w-auto object-contain"
                />
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#142B45]">
                    Legalitas PT. Linggar Jati Inspeksi
                  </h2>
                  <p className="text-xs text-slate-600">
                    Bidang Jasa Inspeksi Teknik, Pemeriksaan &amp; Pengujian K3 (PJK3 Riksa Uji)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {inspDocs.map(renderDocCard)}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Document & PDF Viewer Modal */}
      {viewerDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={viewerDoc.title}
        >
          <div className="bg-white rounded-xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">
                  {viewerDoc.entity === 'indonesia'
                    ? 'PT. Linggar Jati Indonesia'
                    : 'PT. Linggar Jati Inspeksi'}{' '}
                  · {viewerDoc.issuer}
                </p>
                <h3 className="font-display text-base font-bold text-[#142B45] truncate">
                  {viewerDoc.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {viewerDoc.pdfUrl && (
                  <div className="flex items-center bg-slate-100 rounded-lg p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setViewerMode('image')}
                      className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                        viewerMode === 'image' ? 'bg-white text-[#142B45] shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      Pratinjau Halaman
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewerMode('pdf')}
                      className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                        viewerMode === 'pdf' ? 'bg-white text-[#142B45] shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      Dokumen PDF
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setViewerDoc(null)}
                  aria-label="Tutup viewer dokumen"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex flex-col items-center">
              {viewerMode === 'pdf' && viewerDoc.pdfUrl ? (
                <iframe
                  title={viewerDoc.title}
                  src={`${viewerDoc.pdfUrl}#page=${viewerDoc.pdfPage || 1}`}
                  className="w-full h-[68vh] rounded-lg border border-slate-300 bg-white"
                />
              ) : (
                <img
                  src={viewerDoc.previewImage}
                  alt={viewerDoc.title}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[68vh] object-contain rounded-lg border border-slate-200 bg-white shadow-sm"
                />
              )}
            </div>

            <div className="px-5 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#B52632] shrink-0" aria-hidden="true" />
                <span className="font-mono">{viewerDoc.documentNumber}</span>
              </div>
              {viewerDoc.pdfUrl && (
                <a
                  href={viewerDoc.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#142B45] hover:underline"
                >
                  Buka PDF Company Profile Lengkap ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
