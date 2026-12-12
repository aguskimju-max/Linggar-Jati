import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import type { GalleryCategory } from '../types/k3';

const GALLERY_CATEGORIES: Array<'Semua' | GalleryCategory> = [
  'Semua',
  'Dokumentasi Pelatihan',
  'Dokumentasi Sertifikasi',
  'Dokumentasi Inspeksi',
  'Dokumentasi Pengujian',
  'Kegiatan Perusahaan',
  'Kerja Sama dan Kunjungan Industri',
];

export function GalleryPage() {
  const { data } = useCms();
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | GalleryCategory>('Semua');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered =
    selectedCategory === 'Semua'
      ? data.gallery
      : data.gallery.filter((item) => item.category === selectedCategory);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIdx === null) return;
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div>
      <SeoHead
        title="Galeri & Dokumentasi Kegiatan | PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi"
        description="Galeri foto dokumentasi pelatihan K3, sertifikasi, inspeksi teknis, pengujian NDT, dan kerja sama industri PT. Linggar Jati Indonesia dan PT. Linggar Jati Inspeksi."
      />

      <section className="industrial-hero-bg text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-slate-300">
            Dokumentasi Lapangan &amp; Kelas Pembinaan
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Galeri &amp; Dokumentasi Kegiatan
          </h1>
          <p className="text-base text-slate-200 max-w-3xl">
            Dokumentasi nyata kegiatan pembinaan K3 dari company profile perusahaan serta aktivitas
            inspeksi dan pengujian keselamatan kerja. Klik foto untuk memperbesar tampilan.
          </p>
        </div>
      </section>

      <section className="py-12 industrial-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter Kategori Galeri">
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIdx(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#142B45] text-white'
                    : 'bg-white border border-slate-200 text-[#303B46] hover:border-[#142B45]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-[#303B46]">
              Belum ada dokumentasi pada kategori ini. Administrator dapat menambahkan foto baru
              melalui Admin CMS.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group text-left bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-[#142B45] transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100 relative">
                    <SafeImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute right-3 bottom-3 w-8 h-8 rounded-lg bg-[#142B45]/85 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ZoomIn className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-xs text-slate-500">
                      {item.category} ·{' '}
                      {item.entity === 'indonesia'
                        ? 'PT. Linggar Jati Indonesia'
                        : 'PT. Linggar Jati Inspeksi'}
                    </p>
                    <h2 className="font-display text-base font-bold text-[#142B45]">
                      {item.title}
                    </h2>
                    <p className="text-xs text-[#303B46] line-clamp-2">{item.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeItem && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup lightbox"
            className="absolute right-4 top-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {filtered.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
              }
              aria-label="Foto sebelumnya"
              className="absolute left-3 sm:left-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <div className="max-w-4xl w-full space-y-4">
            <div className="rounded-xl overflow-hidden bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <div className="text-center text-white space-y-1">
              <p className="text-xs text-slate-300">
                {activeItem.category} · {activeItem.dateLabel}
              </p>
              <h3 className="font-display text-lg font-bold">{activeItem.title}</h3>
              <p className="text-sm text-slate-300 max-w-2xl mx-auto">{activeItem.caption}</p>
            </div>
          </div>

          {filtered.length > 1 && (
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
              aria-label="Foto berikutnya"
              className="absolute right-3 sm:right-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
