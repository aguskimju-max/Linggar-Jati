import { ArrowLeft, ArrowRight, MessageCircle } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { buildConsultationFormPath } from '../utils/k3Logic';

export function ArticleDetailPage({ slug }: { slug: string }) {
  const { data } = useCms();
  const article = data.articles.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#142B45]">
          Artikel Tidak Ditemukan
        </h1>
        <AppLink
          href="/artikel"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#142B45] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Daftar Artikel</span>
        </AppLink>
      </div>
    );
  }

  const related = data.articles.filter((a) => a.id !== article.id).slice(0, 2);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.metaDescription,
    author: {
      '@type': 'Organization',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'PT. Linggar Jati Indonesia & PT. Linggar Jati Inspeksi',
    },
  };

  return (
    <article>
      <SeoHead
        title={article.seoTitle || article.title}
        description={article.metaDescription || article.excerpt}
        jsonLd={articleJsonLd}
      />

      <header className="industrial-hero-bg text-white py-12 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <AppLink
            href="/artikel"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Semua Artikel K3</span>
          </AppLink>
          <p className="text-xs text-slate-300">
            {article.category} · {article.publishedDate} · {article.author}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-balance leading-tight">
            {article.title}
          </h1>
        </div>
      </header>

      <div className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200">
            <SafeImage
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-5 text-base text-[#303B46] leading-relaxed">
            {article.content.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="p-6 rounded-xl bg-[#F4F6F8] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#142B45]">
                Butuh Konsultasi Program Pelatihan atau Inspeksi K3?
              </h2>
              <p className="text-sm text-[#303B46] mt-0.5">
                Diskusikan kebutuhan sertifikasi SDM atau riksa uji fasilitas Anda bersama tim kami.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <AppLink
                href={buildConsultationFormPath({ tab: 'training', intent: 'wa' })}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#B52632] text-white text-xs font-semibold whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WA Pelatihan</span>
              </AppLink>
              <AppLink
                href={buildConsultationFormPath({ tab: 'offer', intent: 'wa' })}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#142B45] text-white text-xs font-semibold whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WA Riksa Uji</span>
              </AppLink>
            </div>
          </div>

          {related.length > 0 && (
            <section className="pt-8 border-t border-slate-200 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#142B45]">Artikel Terkait</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {related.map((rel) => (
                  <AppLink
                    key={rel.id}
                    href={`/artikel/${rel.slug}`}
                    className="group p-5 rounded-xl border border-slate-200 hover:border-[#142B45] transition-colors space-y-2"
                  >
                    <p className="text-xs text-slate-500">
                      {rel.category} · {rel.publishedDate}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#142B45] group-hover:text-[#B52632]">
                      {rel.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B52632]">
                      <span>Baca</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </AppLink>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
