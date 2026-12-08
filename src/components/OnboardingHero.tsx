import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Shirt,
  Truck,
} from 'lucide-react';
import { VISUAL_ASSETS } from '../data/visualAssets';
import { ActiveSection } from './Navbar';

interface OnboardingHeroProps {
  onNavigate: (section: ActiveSection) => void;
}

export const OnboardingHero: React.FC<OnboardingHeroProps> = ({
  onNavigate,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section className="pt-6 pb-14 sm:pt-10 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-sky-200/80 bg-white/90 backdrop-blur-md p-6 sm:p-9 card-elevated">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-zinc-500 mb-4">
                <span className="text-rose-700 font-semibold">
                  Platform Penghubung Mitra Laundry &amp; Pelanggan
                </span>
                <span aria-hidden="true">·</span>
                <span>Kurir GrabExpress &amp; GoSend · Bayar QRIS</span>
              </div>

              <h1
                className="font-display font-extrabold text-zinc-900 tracking-tight leading-[1.12] mb-5"
                style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)', textWrap: 'balance' }}
              >
                Satu aplikasi untuk pelanggan &amp; semua pemilik usaha laundry.
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-2xl mb-8">
                Pesan laundry dari berbagai outlet terdekat dengan antar-jemput GrabExpress atau GoSend,
                hitung perkiraan biaya otomatis, dan bayar praktis lewat scan barcode QRIS.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => onNavigate('layanan')}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-rose-600"
                >
                  <span>Mulai Pesan Laundry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('estimasi')}
                  className="min-h-[48px] px-5 py-3 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900 font-semibold text-sm sm:text-base transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
                >
                  Hitung Estimasi Biaya
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-200/80 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p className="font-mono text-lg font-bold text-zinc-900 tabular-nums">6–8 Jam</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Layanan Express kilat untuk seragam &amp; baju mendesak
                </p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-zinc-900 tabular-nums">
                  08:00 – 22:00
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Slot pickup fleksibel hingga malam hari langsung ke lokasi Anda
                </p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-zinc-900 tabular-nums">
                  6 Tahap Live
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Notifikasi otomatis App &amp; WhatsApp tanpa tanya admin
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md overflow-hidden flex flex-col justify-between card-elevated">
              <div className="relative h-48 sm:h-52 w-full bg-sky-100 shrink-0 overflow-hidden">
                {!heroImgFailed ? (
                  <>
                    <img
                      src={VISUAL_ASSETS.heroStudio}
                      alt="Outlet laundry modern dengan mesin cuci depan dan handuk terlipat rapi"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent flex flex-col justify-end p-5 text-white">
                      <p className="text-xs font-medium text-sky-200">
                        Alur Penjemputan Otomatis
                      </p>
                      <h2 className="font-display text-lg font-bold tracking-tight">
                        Antar-Jemput Langsung ke Lokasi
                      </h2>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-sky-100 to-sky-50 p-6 flex items-end">
                    <div>
                      <p className="text-xs font-semibold text-rose-700">Alur Penjemputan</p>
                      <h2 className="font-display text-lg font-bold text-zinc-900">
                        Antar-Jemput Langsung ke Lokasi
                      </h2>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0 text-sky-700 font-mono text-xs font-bold">
                      01
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">
                        Simpan Alamat Sekali Saja
                      </p>
                      <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                        Isi nama tempat, nomor unit/kamar, dan patokan kurir tanpa input ulang.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 text-rose-600 font-mono text-xs font-bold">
                      02
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">
                        Pilih Kurir GrabExpress / GoSend &amp; Bayar QRIS
                      </p>
                      <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                        Tentukan penjemputan via GrabExpress atau GoSend, lalu scan barcode QRIS instan.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-emerald-700 font-mono text-xs font-bold">
                      03
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">
                        Pantau Status &amp; Terima di Lokasi
                      </p>
                      <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                        Pantau progres Dijemput, Dicuci, Disetrika, hingga Diantar kembali ke Anda.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-200/80 flex items-center justify-between gap-4">
                  <div className="text-xs text-zinc-600">
                    Kurir{' '}
                    <span className="font-mono font-semibold text-zinc-900">GrabExpress Rp 4.000</span> /{' '}
                    <span className="font-mono font-semibold text-zinc-900">GoSend Rp 5.000</span>{' '}
                    · Aplikasi <span className="font-mono font-semibold text-zinc-900">Rp 1.000</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('tracking')}
                    className="text-xs font-semibold text-rose-700 hover:text-rose-800 whitespace-nowrap cursor-pointer"
                  >
                    Lihat Tracking →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* App Quick Action Dock */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-xs font-semibold text-rose-700 mb-1">Menu Utama Aplikasi</p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
                Akses Cepat Fitur LaundryExpress
              </h2>
            </div>
            <p className="text-xs text-zinc-500">
              Pilih fitur untuk memesan layanan, menghitung biaya, dan melacak cucian Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <button
              type="button"
              onClick={() => onNavigate('layanan')}
              className="group p-5 rounded-2xl border border-sky-200/80 bg-white/95 backdrop-blur-sm hover:border-rose-300 hover:-translate-y-0.5 text-left transition-all duration-150 cursor-pointer flex flex-col justify-between gap-4 card-elevated"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3.5">
                  <Shirt className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-zinc-900 group-hover:text-rose-700 transition-colors">
                  Mitra &amp; Layanan
                </h3>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Pilih outlet laundry terdekat, cuci kiloan, satuan, dan paket hemat.
                </p>
              </div>
              <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1">
                <span>Buka Layanan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('estimasi')}
              className="group p-5 rounded-2xl border border-sky-200/80 bg-white/95 backdrop-blur-sm hover:border-rose-300 hover:-translate-y-0.5 text-left transition-all duration-150 cursor-pointer flex flex-col justify-between gap-4 card-elevated"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3.5">
                  <Calculator className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-zinc-900 group-hover:text-rose-700 transition-colors">
                  Estimasi Biaya
                </h3>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Hitung perkiraan berat, bandingkan reguler vs Express, dan ongkos kurir.
                </p>
              </div>
              <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1">
                <span>Buka Estimasi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('tracking')}
              className="group p-5 rounded-2xl border border-sky-200/80 bg-white/95 backdrop-blur-sm hover:border-rose-300 hover:-translate-y-0.5 text-left transition-all duration-150 cursor-pointer flex flex-col justify-between gap-4 card-elevated"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3.5">
                  <Truck className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-zinc-900 group-hover:text-rose-700 transition-colors">
                  Lacak Pesanan
                </h3>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Pantau 6 tahap pengerjaan live, notifikasi WhatsApp, dan barcode QRIS.
                </p>
              </div>
              <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1">
                <span>Buka Tracking</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>

        {/* Visual Showcase Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => onNavigate('layanan')}
            className="group rounded-2xl border border-sky-200/80 bg-white/95 overflow-hidden text-left hover:border-rose-300 transition-all cursor-pointer card-elevated"
          >
            <div className="aspect-[16/10] w-full bg-sky-100 overflow-hidden">
              <img
                src={VISUAL_ASSETS.serviceKiloan}
                alt="Tumpukan pakaian katun bersih terlipat rapi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-rose-700">Kiloan &amp; Paket Hemat</p>
              <h3 className="font-display text-base font-bold text-zinc-900 mt-1">
                Cuci Kiloan Hemat Mulai Rp 4.500/kg
              </h3>
              <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                Mesin pengering penuh, terpisah per pelanggan, dan langsung terlipat rapi siap masuk lemari.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('layanan')}
            className="group rounded-2xl border border-sky-200/80 bg-white/95 overflow-hidden text-left hover:border-rose-300 transition-all cursor-pointer card-elevated"
          >
            <div className="aspect-[16/10] w-full bg-sky-100 overflow-hidden">
              <img
                src={VISUAL_ASSETS.serviceExpress}
                alt="Kemeja putih dan jas formal tergantung rapi setelah disetrika uap"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-rose-700">Express Kilat 6–8 Jam</p>
              <h3 className="font-display text-base font-bold text-zinc-900 mt-1">
                Kemeja &amp; Jas Almamater Siap Sebelum Pagi
              </h3>
              <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                Prioritas pengerjaan mendesak lengkap dengan setrika uap dan pembayaran barcode QRIS instan.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('tracking')}
            className="group rounded-2xl border border-sky-200/80 bg-white/95 overflow-hidden text-left hover:border-rose-300 transition-all cursor-pointer card-elevated"
          >
            <div className="aspect-[16/10] w-full bg-sky-100 overflow-hidden">
              <img
                src={VISUAL_ASSETS.courierDelivery}
                alt="Kurir mengantarkan tas pakaian laundry bersih ke pintu hunian"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-emerald-700">Mitra GrabExpress &amp; GoSend</p>
              <h3 className="font-display text-base font-bold text-zinc-900 mt-1">
                Jemput &amp; Antar Terjadwal Langsung ke Pintu
              </h3>
              <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                Penjemputan dan pengantaran oleh mitra driver GrabExpress serta GoSend dengan rincian biaya transparan.
              </p>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};
