import { ChevronDown, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AppLink, useRouter } from '../context/RouterContext';

export function Navbar() {
  const { pathname } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setInfoOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setInfoOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isActive = (prefix: string) =>
    prefix === '/' ? pathname === '/' : pathname === prefix || pathname.startsWith(`${prefix}/`);

  const infoActive =
    isActive('/legalitas') || isActive('/galeri') || isActive('/artikel');

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <AppLink
          href="/"
          className="flex items-center gap-2.5 text-[#142B45] font-display font-bold text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142B45]"
        >
          <img
            src="/assets/logos/logo-lji.png"
            alt="Logo PT. Linggar Jati Indonesia"
            className="h-8 w-auto object-contain shrink-0"
          />
          <span>Linggar Jati Indonesia</span>
        </AppLink>

        {/* Zone 2: Primary Navigation (5 concise items) */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#303B46]" aria-label="Navigasi Utama">
          <AppLink
            href="/tentang-kami"
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#B52632] ${
              isActive('/tentang-kami') ? 'text-[#B52632] font-semibold' : ''
            }`}
          >
            Tentang Kami
          </AppLink>
          <AppLink
            href="/pelatihan"
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#B52632] ${
              isActive('/pelatihan') ? 'text-[#B52632] font-semibold' : ''
            }`}
          >
            Pelatihan
          </AppLink>
          <AppLink
            href="/inspeksi"
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#B52632] ${
              isActive('/inspeksi') ? 'text-[#B52632] font-semibold' : ''
            }`}
          >
            Inspeksi
          </AppLink>
          <AppLink
            href="/jadwal"
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#B52632] ${
              isActive('/jadwal') ? 'text-[#B52632] font-semibold' : ''
            }`}
          >
            Jadwal
          </AppLink>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setInfoOpen((prev) => !prev)}
              aria-expanded={infoOpen}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#B52632] cursor-pointer ${
                infoActive ? 'text-[#B52632] font-semibold' : ''
              }`}
            >
              <span>Informasi</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${infoOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {infoOpen && (
              <div className="absolute left-0 top-full mt-2 w-52 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 z-50">
                <AppLink
                  href="/legalitas"
                  className="block px-4 py-2.5 text-sm text-[#303B46] hover:bg-[#F4F6F8] hover:text-[#142B45]"
                >
                  Legalitas Perusahaan
                </AppLink>
                <AppLink
                  href="/galeri"
                  className="block px-4 py-2.5 text-sm text-[#303B46] hover:bg-[#F4F6F8] hover:text-[#142B45]"
                >
                  Galeri &amp; Dokumentasi
                </AppLink>
                <AppLink
                  href="/artikel"
                  className="block px-4 py-2.5 text-sm text-[#303B46] hover:bg-[#F4F6F8] hover:text-[#142B45]"
                >
                  Artikel &amp; Insight K3
                </AppLink>
                <AppLink
                  href="/admin"
                  className="block px-4 py-2.5 text-sm text-slate-500 border-t border-slate-100 hover:bg-[#F4F6F8] hover:text-[#142B45]"
                >
                  Admin CMS
                </AppLink>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <AppLink
            href="/konsultasi"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#B52632] rounded-lg hover:bg-[#991E29] transition-colors whitespace-nowrap shrink-0"
          >
            Konsultasi
          </AppLink>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-[#142B45] hover:bg-[#F4F6F8]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1"
          aria-label="Navigasi Mobile"
        >
          {[
            { href: '/', label: 'Beranda' },
            { href: '/tentang-kami', label: 'Tentang Kami' },
            { href: '/pelatihan', label: 'Pelatihan & Sertifikasi K3' },
            { href: '/inspeksi', label: 'Inspeksi & Pengujian K3' },
            { href: '/jadwal', label: 'Jadwal Pelatihan' },
            { href: '/legalitas', label: 'Legalitas Perusahaan' },
            { href: '/galeri', label: 'Galeri & Dokumentasi' },
            { href: '/artikel', label: 'Artikel & Insight K3' },
            { href: '/konsultasi', label: 'Konsultasi & Pendaftaran' },
            { href: '/kontak', label: 'Kontak & Lokasi' },
            { href: '/admin', label: 'Admin CMS' },
          ].map((item) => (
            <AppLink
              key={item.href}
              href={item.href}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                isActive(item.href)
                  ? 'bg-[#142B45] text-white'
                  : 'text-[#303B46] hover:bg-[#F4F6F8]'
              }`}
            >
              {item.label}
            </AppLink>
          ))}
        </nav>
      )}
    </header>
  );
}
