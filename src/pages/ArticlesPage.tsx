import { ArrowRight, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import type { ArticleCategory } from '../types/k3';

const ARTICLE_CATEGORIES: Array<'Semua' | ArticleCategory> = [
  'Semua',
  'Informasi K3',
  'Regulasi K3',
  'Pelatihan dan Sertifikasi',
  'Inspeksi dan Pengujian',
  'Keselamatan Industri',
  'Tips Karier HSE',
  'Informasi Ketenagakerjaan',
];

export function ArticlesPage() {
  const { data } = useCms();
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ArticleCategory>('Semua');

  const filtered =
    selectedCategory === 'Semua'
      ? data.articles
      : data.articles.filter((a) => a.category === selectedCategory);

  return (
    <div>
      <SeoHead
        title="Artikel & Insight K3 | PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi"
        description="Kumpulan artikel edukasi K3, regulasi ketenagakerjaan, panduan sertifikasi Ahli K3 Umum, riksa uji pesawat angkat angkut, NDT, dan keselamatan industri."
      />

      <section className="industrial-hero-bg text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-slate-300">
            Edukasi K3, Regulasi &amp; Keselamatan Industri
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Artikel &amp; Insight K3
          </h1>
          <p className="text-base text-slate-200 max-w-3xl">
            Informasi terkini seputar pelatihan dan sertifikasi K3, inspeksi dan pengujian teknis,
            regulasi ketenagakerjaan, serta pengembangan karier HSE di Indonesia.
          </p>
        </div>
      </section>

      <section className="py-12 industrial-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori Artikel K3">
            {ARTICLE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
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
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
              <BookOpen className="w-8 h-8 text-[#B52632] mx-auto" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#142B45]">
                Belum Ada Artikel pada Kategori “{selectedCategory}”
              </h2>
              <p className="text-sm text-[#303B46]">
                Administrator dapat mempublikasikan artikel baru pada kategori ini melalui Admin CMS.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('Semua')}
                className="px-4 py-2 rounded-lg bg-[#142B45] text-white text-sm font-semibold cursor-pointer"
              >
                Lihat Semua Artikel
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((article) => (
                <AppLink
                  key={article.id}
                  href={`/artikel/${article.slug}`}
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-[#142B45] transition-colors flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <SafeImage
                      src={article.coverImage}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs text-slate-500">
                        {article.category} · {article.publishedDate}
                      </p>
                      <h2 className="font-display text-lg font-bold text-[#142B45] group-hover:text-[#B52632] leading-snug">
                        {article.title}
                      </h2>
                      <p className="text-sm text-[#303B46] line-clamp-3">{article.excerpt}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B52632]">
                      <span>Baca Artikel</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </AppLink>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
