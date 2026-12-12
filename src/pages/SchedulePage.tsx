import { Calendar, MapPin, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TrainingLeadForm } from '../components/LeadForms';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { filterSchedules } from '../utils/k3Logic';

export function SchedulePage() {
  const { data } = useCms();
  const [query, setQuery] = useState('');
  const [programFilter, setProgramFilter] = useState('all');
  const [selectedProgramName, setSelectedProgramName] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterSchedules(data.schedules, { query, programSlug: programFilter }),
    [data.schedules, query, programFilter]
  );

  return (
    <div>
      <SeoHead
        title="Jadwal Pelatihan K3 | PT. Linggar Jati Indonesia"
        description="Cek jadwal pelatihan dan sertifikasi K3 terbaru dari PT. Linggar Jati Indonesia (Ahli K3 Umum, Operator Forklift, Operator Alat Berat, POPAL, Petugas P3K, Petugas Kebakaran Kelas D, PAPA, Rigger)."
      />

      <section className="industrial-hero-bg text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-slate-300">
            PT. Linggar Jati Indonesia · Jadwal Kegiatan Pembinaan K3
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Jadwal Pelatihan K3</h1>
          <p className="text-base text-slate-200 max-w-3xl">
            Informasi jadwal pelaksanaan, metode pembelajaran, lokasi, dan status pendaftaran
            program pembinaan K3. Jadwal dikelola langsung oleh administrator.
          </p>
        </div>
      </section>

      <section className="py-12 industrial-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Search & Program Filter */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <label htmlFor="schedule-search" className="sr-only">
                Cari program pelatihan atau lokasi
              </label>
              <input
                id="schedule-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama pelatihan, lokasi, atau metode..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#142B45]"
              />
            </div>

            <div className="w-full md:w-72">
              <label htmlFor="schedule-program-filter" className="sr-only">
                Filter berdasarkan jenis pelatihan
              </label>
              <select
                id="schedule-program-filter"
                value={programFilter}
                onChange={(e) => setProgramFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#142B45]"
              >
                <option value="all">Semua Jenis Pelatihan</option>
                {data.trainings.map((t) => (
                  <option key={t.id} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Schedule Cards / Table */}
          {filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
              <Calendar className="w-8 h-8 text-[#B52632] mx-auto" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#142B45]">
                Jadwal Tidak Ditemukan
              </h2>
              <p className="text-sm text-[#303B46]">
                Tidak ada jadwal yang sesuai dengan kata kunci pencarian Anda. Coba ubah filter atau
                reset pencarian.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setProgramFilter('all');
                }}
                className="px-4 py-2 rounded-lg bg-[#142B45] text-white text-sm font-semibold cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="schedule-list">
              {filtered.map((sch) => (
                <article
                  key={sch.id}
                  className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-500">{sch.category}</span>
                      <span
                        className={`font-semibold ${
                          sch.status === 'Dibuka'
                            ? 'text-emerald-700'
                            : sch.status === 'Ditutup'
                            ? 'text-slate-500'
                            : 'text-[#B52632]'
                        }`}
                      >
                        Status: {sch.status}
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-[#142B45]">
                      {sch.programName}
                    </h2>

                    <dl className="space-y-2 text-sm text-[#303B46]">
                      <div className="flex items-start gap-2.5">
                        <Calendar className="w-4 h-4 text-[#B52632] mt-0.5 shrink-0" aria-hidden="true" />
                        <div>
                          <dt className="sr-only">Tanggal Pelaksanaan</dt>
                          <dd className="font-medium">{sch.dateLabel}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#142B45] mt-0.5 shrink-0" aria-hidden="true" />
                        <div>
                          <dt className="sr-only">Lokasi &amp; Metode</dt>
                          <dd>
                            {sch.location} · {sch.method}
                          </dd>
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 pt-1">
                        Kuota: {sch.quotaNote}
                      </div>
                    </dl>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedProgramName(sch.programName)}
                      disabled={sch.status === 'Ditutup'}
                      className="px-4 py-2.5 rounded-lg bg-[#B52632] hover:bg-[#991E29] disabled:bg-slate-300 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Daftar Sekarang
                    </button>
                    <AppLink
                      href={`/pelatihan/${sch.programSlug}`}
                      className="text-xs font-semibold text-[#142B45] hover:underline"
                    >
                      Lihat Silabus Program →
                    </AppLink>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Registration Modal */}
      {selectedProgramName && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={`Pendaftaran ${selectedProgramName}`}
        >
          <div className="bg-white rounded-xl max-w-xl w-full p-6 relative shadow-2xl my-8">
            <button
              type="button"
              onClick={() => setSelectedProgramName(null)}
              aria-label="Tutup formulir pendaftaran"
              className="absolute right-4 top-4 w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <TrainingLeadForm
              defaultProgram={selectedProgramName}
              heading={`Daftar Jadwal: ${selectedProgramName}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
