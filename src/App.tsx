/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { CmsProvider } from './context/CmsContext';
import { AppLink, RouterProvider, useRouter } from './context/RouterContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { ConsultationPage } from './pages/ConsultationPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { InspectionCatalogPage } from './pages/InspectionCatalogPage';
import { InspectionDetailPage } from './pages/InspectionDetailPage';
import { LegalitiesPage } from './pages/LegalitiesPage';
import { SchedulePage } from './pages/SchedulePage';
import { TrainingCatalogPage } from './pages/TrainingCatalogPage';
import { TrainingDetailPage } from './pages/TrainingDetailPage';

function PageView() {
  const { pathname } = useRouter();
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  if (cleanPath === '/') return <HomePage />;
  if (cleanPath === '/tentang-kami') return <AboutPage />;
  if (cleanPath === '/pelatihan') return <TrainingCatalogPage />;
  if (cleanPath.startsWith('/pelatihan/')) {
    return <TrainingDetailPage slug={cleanPath.replace('/pelatihan/', '')} />;
  }
  if (cleanPath === '/inspeksi') return <InspectionCatalogPage />;
  if (cleanPath.startsWith('/inspeksi/')) {
    return <InspectionDetailPage slug={cleanPath.replace('/inspeksi/', '')} />;
  }
  if (cleanPath === '/jadwal') return <SchedulePage />;
  if (cleanPath === '/galeri') return <GalleryPage />;
  if (cleanPath === '/legalitas') return <LegalitiesPage />;
  if (cleanPath === '/artikel') return <ArticlesPage />;
  if (cleanPath.startsWith('/artikel/')) {
    return <ArticleDetailPage slug={cleanPath.replace('/artikel/', '')} />;
  }
  if (cleanPath === '/konsultasi') return <ConsultationPage />;
  if (cleanPath === '/kontak') return <ContactPage />;
  if (cleanPath === '/admin') return <AdminPage />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
      <h1 className="font-display text-3xl font-bold text-[#142B45]">Halaman Tidak Ditemukan</h1>
      <p className="text-sm text-[#303B46]">
        Maaf, halaman yang Anda tuju tidak tersedia. Silakan kembali ke beranda atau pilih menu
        navigasi utama.
      </p>
      <AppLink
        href="/"
        className="inline-flex px-5 py-2.5 rounded-lg bg-[#142B45] text-white text-sm font-semibold"
      >
        Kembali ke Beranda
      </AppLink>
    </div>
  );
}

export default function App() {
  return (
    <CmsProvider>
      <RouterProvider>
        <div className="min-h-screen flex flex-col bg-white text-[#303B46]">
          <Navbar />
          <main className="flex-1">
            <PageView />
          </main>
          <Footer />
          <WhatsAppWidget />
        </div>
      </RouterProvider>
    </CmsProvider>
  );
}
