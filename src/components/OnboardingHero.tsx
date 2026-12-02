import React from 'react';
import { ArrowRight, MapPin, Zap, BellRing, Truck, Shirt, Calculator, User } from 'lucide-react';
import { UserProfile } from '../types/laundry';
import { ActiveSection } from './Navbar';

interface OnboardingHeroProps {
  profile: UserProfile;
  onNavigate: (section: ActiveSection) => void;
  onOpenAuthModal: (mode: 'login' | 'signup') => void;
}

export const OnboardingHero: React.FC<OnboardingHeroProps> = ({
  profile,
  onNavigate,
  onOpenAuthModal,
}) => {
  return (
    <section className="pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-sky-200/80 bg-gradient-to-b from-sky-100/70 via-sky-50/80 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-zinc-500 mb-4">
                <span className="text-rose-700 font-semibold">On-Demand Laundry & Express Delivery</span>
                <span aria-hidden="true">·</span>
                <span>Area Kampus & Sekitarnya</span>
              </div>

              <h1
                className="font-display font-extrabold text-zinc-900 tracking-tight leading-[1.12] mb-5"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.4rem)', textWrap: 'balance' }}
              >
                Pakaian bersih tepat waktu tanpa harus repot keluar rumah.
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-2xl mb-8">
                Solusi laundry praktis untuk mahasiswa dan aktivitas padat. Pesan penjemputan langsung
                ke lokasi Anda—termasuk slot malam hari saat toko laundry konvensional tutup—dengan
                estimasi biaya transparan dan pemantauan status real-time.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => onNavigate('layanan')}
                  className="min-h-[46px] px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-rose-600"
                >
                  <span>Mulai Pesan Laundry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('estimasi')}
                  className="min-h-[46px] px-5 py-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-semibold text-sm sm:text-base transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
                >
                  Hitung Estimasi Biaya
                </button>

                {!profile.isSignedIn ? (
                  <div className="flex items-center gap-3 pl-1">
                    <button
                      type="button"
                      onClick={() => onOpenAuthModal('signup')}
                      className="min-h-[44px] px-3 text-sm font-semibold text-rose-700 hover:text-rose-800 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      Daftar Akun
                    </button>
                    <span className="text-zinc-300" aria-hidden="true">/</span>
                    <button
                      type="button"
                      onClick={() => onOpenAuthModal('login')}
                      className="min-h-[44px] px-3 text-sm font-semibold text-zinc-700 hover:text-zinc-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      Masuk
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('profil')}
                      className="min-h-[44px] px-3 py-2 text-sm font-medium text-zinc-700 hover:text-rose-700 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      Akun aktif: {profile.name}
                    </button>
                    <span className="text-zinc-300" aria-hidden="true">/</span>
                    <button
                      type="button"
                      onClick={() => onOpenAuthModal('login')}
                      className="min-h-[44px] px-2 py-2 text-sm font-semibold text-rose-700 hover:text-rose-800 cursor-pointer whitespace-nowrap"
                    >
                      Ganti Akun
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p className="font-mono text-lg font-semibold text-zinc-900 tabular-nums">
                  6–8 Jam
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Layanan Express kilat untuk seragam & baju mendesak
                </p>
              </div>
              <div>
                <p className="font-mono text-lg font-semibold text-zinc-900 tabular-nums">
                  08:00 – 22:00
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Slot pickup fleksibel hingga malam hari langsung ke lokasi Anda
                </p>
              </div>
              <div>
                <p className="font-mono text-lg font-semibold text-zinc-900 tabular-nums">
                  6 Tahap Live
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Notifikasi otomatis App & WhatsApp tanpa tanya admin
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-2xl border border-sky-200/80 bg-white/90 p-6 sm:p-7 flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-sky-200/70">
                  <div>
                    <p className="text-xs font-semibold text-rose-700">
                      Ringkasan Alur Penjemputan
                    </p>
                    <h2 className="font-display text-lg font-bold text-zinc-900 mt-0.5">
                      Antar-Jemput Langsung ke Lokasi
                    </h2>
                  </div>
                  <Truck className="w-6 h-6 text-rose-600 shrink-0" />
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-white border border-rose-200 flex items-center justify-center shrink-0 text-rose-600 font-mono text-xs font-semibold">
                      01
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">
                        Simpan Alamat Sekali Saja
                      </p>
                      <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                        {profile.isSignedIn
                          ? `${profile.kostName}, ${profile.roomNumber} siap dipakai untuk pickup otomatis.`
                          : 'Isi nama tempat, nomor unit/kamar, dan patokan kurir tanpa input ulang.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-white border border-rose-200 flex items-center justify-center shrink-0 text-rose-600 font-mono text-xs font-semibold">
                      02
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">
                        Pilih Reguler atau Express Kilat
                      </p>
                      <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                        Butuh kemeja presentasi besok pagi? Aktifkan slot malam dan Express 6–8 jam.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-white border border-rose-200 flex items-center justify-center shrink-0 text-rose-600 font-mono text-xs font-semibold">
                      03
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">
                        Pantau Status & Terima di Lokasi
                      </p>
                      <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                        Pantau progres Dijemput, Dicuci, Disetrika, hingga Diantar kembali ke alamat Anda.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-rose-200/70 flex items-center justify-between gap-4">
                <div className="text-xs text-zinc-600">
                  Gratis antar-jemput mulai order <span className="font-mono font-semibold text-zinc-900">Rp 45.000</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('tracking')}
                  className="text-xs font-semibold text-rose-700 hover:text-rose-800 whitespace-nowrap cursor-pointer"
                >
                  Lihat Contoh Tracking →
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl border border-sky-200/80 bg-sky-50/50">
            <div className="flex items-center gap-2.5 text-zinc-900 font-display font-bold text-base mb-2">
              <Zap className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Laundry Express Malam Hari</span>
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Mengatasi kendala toko laundry konvensional yang tutup lebih awal saat pakaian formal
              dibutuhkan esok pagi.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-sky-200/80 bg-sky-50/50">
            <div className="flex items-center gap-2.5 text-zinc-900 font-display font-bold text-base mb-2">
              <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Pickup & Delivery Tanpa Kendaraan</span>
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Tidak perlu memboyong tumpukan cucian berat saat cuaca hujan atau kelelahan sepulang
              kuliah—kurir menjemput langsung ke lokasi Anda.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-sky-200/80 bg-sky-50/50">
            <div className="flex items-center gap-2.5 text-zinc-900 font-display font-bold text-base mb-2">
              <BellRing className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Tracking Status & Pengingat Rutin</span>
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Status pengerjaan diperbarui bertahap secara transparan dilengkapi pengingat jadwal
              cuci rutin agar tidak kehabisan baju bersih.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-10 border-t border-sky-200/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <p className="text-xs font-semibold text-rose-700 mb-1">Akses Cepat Fitur</p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
                Pilih Halaman Fitur LaundryExpress
              </h2>
            </div>
            <p className="text-xs text-zinc-500">
              Setiap fitur tersedia di halaman khusus agar lebih fokus dan nyaman digunakan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('layanan')}
              className="group p-5 rounded-2xl border border-sky-200/80 bg-white hover:border-rose-300 hover:shadow-xs text-left transition-all cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <Shirt className="w-5 h-5 text-rose-600 mb-3" />
                <h3 className="font-display text-base font-bold text-zinc-900 group-hover:text-rose-700 transition-colors">
                  Katalog Layanan
                </h3>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Cuci kiloan, satuan jas almamater, bedcover, dan paket hemat mahasiswa.
                </p>
              </div>
              <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1">
                <span>Buka Halaman Layanan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('estimasi')}
              className="group p-5 rounded-2xl border border-sky-200/80 bg-white hover:border-rose-300 hover:shadow-xs text-left transition-all cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <Calculator className="w-5 h-5 text-rose-600 mb-3" />
                <h3 className="font-display text-base font-bold text-zinc-900 group-hover:text-rose-700 transition-colors">
                  Estimasi Biaya
                </h3>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Hitung perkiraan berat, bandingkan reguler vs Express, dan cek ongkir.
                </p>
              </div>
              <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1">
                <span>Buka Halaman Estimasi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('tracking')}
              className="group p-5 rounded-2xl border border-sky-200/80 bg-white hover:border-rose-300 hover:shadow-xs text-left transition-all cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <Truck className="w-5 h-5 text-rose-600 mb-3" />
                <h3 className="font-display text-base font-bold text-zinc-900 group-hover:text-rose-700 transition-colors">
                  Lacak Pesanan
                </h3>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Pantau 6 tahap pengerjaan live, notifikasi WhatsApp, dan pengingat cuci.
                </p>
              </div>
              <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1">
                <span>Buka Halaman Tracking</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profil')}
              className="group p-5 rounded-2xl border border-sky-200/80 bg-white hover:border-rose-300 hover:shadow-xs text-left transition-all cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <User className="w-5 h-5 text-rose-600 mb-3" />
                <h3 className="font-display text-base font-bold text-zinc-900 group-hover:text-rose-700 transition-colors">
                  Profil &amp; Alamat
                </h3>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  Kelola alamat penjemputan, catatan kurir, dan preferensi pewangi.
                </p>
              </div>
              <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1">
                <span>Buka Halaman Profil</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
