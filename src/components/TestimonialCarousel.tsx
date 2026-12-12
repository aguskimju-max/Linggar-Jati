import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { TestimonialItem } from '../types/k3';
import {
  getNextCarouselIndex,
  getPrevCarouselIndex,
  getWrappedCarouselIndices,
} from '../utils/k3Logic';

interface TestimonialCarouselProps {
  testimonials: TestimonialItem[];
}

export function TestimonialCarousel({ testimonials }: TestimonialCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = testimonials.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => getNextCarouselIndex(prev, total));
    }, 6500);
    return () => window.clearInterval(timer);
  }, [total, isPaused]);

  const handlePrev = () => {
    setActiveIndex((prev) => getPrevCarouselIndex(prev, total));
  };

  const handleNext = () => {
    setActiveIndex((prev) => getNextCarouselIndex(prev, total));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  const visibleIndices = getWrappedCarouselIndices(safeIndex, 3, total);

  return (
    <section
      className="py-10 sm:py-14 lg:py-16 bg-[var(--surface-grey)] border-b border-slate-200"
      aria-labelledby="testimonial-carousel-heading"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[var(--red)]">
              02. Testimoni &amp; Kepercayaan Klien
            </p>
            <h2
              id="testimonial-carousel-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[var(--navy)] text-balance"
            >
              Umpan Balik Alumni Pelatihan &amp; Mitra K3
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink)]">
              Pengalaman peserta program pembinaan PT. Linggar Jati Indonesia setelah mengikuti materi kelas dan praktik lapangan.
            </p>
          </div>

          {total > 1 && (
            <div className="flex items-center gap-3 self-start sm:self-end shrink-0">
              <span
                className="text-xs font-mono tabular-nums text-[var(--ink)] mr-1"
                aria-live="polite"
                data-testid="testimonial-counter"
              >
                {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Testimoni Sebelumnya"
                data-testid="testimonial-prev"
                className="w-11 h-11 rounded-lg border border-slate-300 bg-white text-[var(--navy)] hover:bg-[var(--navy)] hover:text-white hover:border-[var(--navy)] transition-colors duration-200 inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--navy)]"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Testimoni Berikutnya"
                data-testid="testimonial-next"
                className="w-11 h-11 rounded-lg border border-slate-300 bg-[var(--navy)] text-white hover:bg-[var(--red)] hover:border-[var(--red)] transition-colors duration-200 inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--red)]"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {total === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm text-[var(--ink)]">
              Belum ada testimoni peserta yang ditampilkan. Administrator dapat menambahkan umpan balik alumni melalui panel CMS.
            </p>
          </div>
        ) : (
          <>
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
              role="region"
              aria-roledescription="carousel"
              aria-label="Daftar Testimoni Peserta Pelatihan K3"
              data-testid="testimonial-track"
            >
              {visibleIndices.map((itemIndex, slot) => {
                const item = testimonials[itemIndex];
                const responsiveVisibility =
                  slot === 0
                    ? 'flex'
                    : slot === 1
                      ? 'hidden md:flex'
                      : 'hidden lg:flex';

                return (
                  <blockquote
                    key={`${item.id}-${slot}`}
                    data-testid={slot === 0 ? 'testimonial-active-card' : `testimonial-card-${slot}`}
                    className={`${responsiveVisibility} flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-opacity duration-200`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <Quote className="w-5 h-5 text-[var(--red)] shrink-0" aria-hidden="true" />
                        <span className="text-xs font-medium text-[var(--ink)]/75 truncate">
                          {item.entity === 'indonesia'
                            ? 'PT. Linggar Jati Indonesia'
                            : 'PT. Linggar Jati Inspeksi'}
                        </span>
                      </div>
                      <p className="text-sm sm:text-[15px] text-[var(--ink)] leading-relaxed">
                        “{item.quote}”
                      </p>
                    </div>

                    <footer className="mt-6 pt-4 border-t border-slate-200/80 space-y-1">
                      <p className="font-display text-sm font-bold text-[var(--navy)]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[var(--ink)]/80">
                        {item.role}
                        {item.company ? ` · ${item.company}` : ''}
                      </p>
                    </footer>
                  </blockquote>
                );
              })}
            </div>

            {total > 1 && (
              <div
                className="flex items-center justify-center gap-1 pt-1"
                role="tablist"
                aria-label="Pilih slide testimoni peserta"
              >
                {testimonials.map((item, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Tampilkan testimoni ke-${idx + 1}: ${item.name}`}
                      onClick={() => setActiveIndex(idx)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--navy)] rounded-lg"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-200 ${
                          isActive
                            ? 'w-6 bg-[var(--red)]'
                            : 'w-2 bg-[var(--navy)]/25 hover:bg-[var(--navy)]/50'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
