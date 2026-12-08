import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Droplets,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  Save,
  Shirt,
  Truck,
  User,
} from 'lucide-react';
import { formatRupiah } from '../data/services';
import { VISUAL_ASSETS } from '../data/visualAssets';
import { Order, UserProfile } from '../types/laundry';
import { ActiveSection } from './Navbar';

interface ProfileAddressViewProps {
  profile: UserProfile;
  orders?: Order[];
  onSaveProfile: (updated: UserProfile) => void;
  onOpenLogin?: () => void;
  onLogout?: () => void;
  onNavigate?: (section: ActiveSection) => void;
}

const FRAGRANCE_OPTIONS: {
  id: UserProfile['fragrancePreference'];
  label: string;
  desc: string;
}[] = [
  { id: 'soft', label: 'Soft Floral', desc: 'Aroma lembut tidak menyengat' },
  { id: 'normal', label: 'Standar Segar', desc: 'Harum segar tahan lama' },
  { id: 'non_perfume', label: 'Non-Parfum', desc: 'Tanpa pewangi, ramah kulit sensitif' },
];

export const ProfileAddressView: React.FC<ProfileAddressViewProps> = ({
  profile,
  orders = [],
  onSaveProfile,
  onOpenLogin,
  onLogout,
  onNavigate,
}) => {
  const [form, setForm] = useState<UserProfile>(profile);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({ ...form, isSignedIn: true });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2200);
  };

  const initials = (profile.name || 'P')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const activeOrderCount = orders.filter((o) => o.status !== 'selesai').length;
  const totalSpent = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  const currentFragranceLabel =
    FRAGRANCE_OPTIONS.find((f) => f.id === form.fragrancePreference)?.label || 'Standar Segar';

  return (
    <section id="profil" className="min-h-[calc(100vh-12rem)] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-rose-700 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </button>
        )}

        {/* Profile Cover & Identity Card */}
        <div className="rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md overflow-hidden card-elevated">
          <div className="relative h-32 sm:h-40 w-full bg-gradient-to-r from-sky-600 via-sky-500 to-rose-500 overflow-hidden">
            <img
              src={VISUAL_ASSETS.laundryBackdrop}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-35 mix-blend-overlay"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent"
            />
          </div>

          <div className="px-6 sm:px-8 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12 relative z-10 pb-6 border-b border-zinc-200/80">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-600 to-sky-600 text-white font-display font-extrabold text-2xl flex items-center justify-center border-4 border-white shadow-md shrink-0">
                  {initials || 'L'}
                </div>
                <div className="min-w-0 pt-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    <span className="font-semibold text-rose-700">
                      {profile.isSignedIn ? 'Akun Pengguna Aktif' : 'Mode Tamu'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{profile.phone || 'Belum ada nomor'}</span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight truncate mt-0.5">
                    {profile.name || 'Pengguna LaundryExpress'}
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-600 flex items-center gap-1.5 mt-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span className="truncate">
                      {profile.kostName ? `${profile.kostName}, ${profile.roomNumber}` : 'Alamat belum dilengkapi'}
                    </span>
                  </p>
                </div>
              </div>

              {(onOpenLogin || onLogout) && (
                <div className="shrink-0">
                  {profile.isSignedIn && onLogout ? (
                    <button
                      type="button"
                      onClick={onLogout}
                      className="min-h-[42px] px-4 py-2 rounded-xl border border-zinc-200 bg-white hover:border-rose-300 hover:bg-rose-50/50 text-zinc-700 hover:text-rose-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar Akun</span>
                    </button>
                  ) : onOpenLogin ? (
                    <button
                      type="button"
                      onClick={onOpenLogin}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Masuk / Daftar</span>
                    </button>
                  ) : null}
                </div>
              )}
            </div>

            {/* 3-Column Account Snapshot */}
            <div className="pt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Riwayat &amp; Pesanan Aktif</p>
                  <p className="font-mono text-sm font-bold text-zinc-900 tabular-nums mt-0.5">
                    {orders.length} pesanan · {activeOrderCount} aktif
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Pewangi &amp; Transaksi</p>
                  <p className="text-sm font-bold text-zinc-900 mt-0.5">
                    {currentFragranceLabel}{' '}
                    <span className="font-mono font-medium text-zinc-500 tabular-nums">
                      · {formatRupiah(totalSpent)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-zinc-500">Lokasi Penjemputan Aktif</p>
                  <p className="text-sm font-bold text-zinc-900 truncate mt-0.5">
                    {profile.address || 'Lengkapi alamat di bawah'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Profile Editor + Quick Shortcuts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md p-6 sm:p-8 space-y-6 card-elevated"
          >
            <div className="pb-4 border-b border-zinc-200/80 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-rose-700">Pengaturan Akun &amp; Lokasi</p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-900 mt-0.5">
                  Detail Data Diri, Alamat &amp; Preferensi Cuci
                </h2>
              </div>
              <User className="w-5 h-5 text-sky-600 shrink-0" />
            </div>

            {/* Section 1: Identitas */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                1. Identitas &amp; Kontak WhatsApp
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="prof-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Contoh: Ririn"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-phone" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Nomor HP / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="prof-phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="0812-xxxx-xxxx"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Alamat */}
            <div className="pt-5 border-t border-zinc-200/80 space-y-4">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                2. Alamat Penjemputan Kurir
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-kost" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Nama Hunian / Asrama / Gedung
                  </label>
                  <input
                    id="prof-kost"
                    type="text"
                    required
                    value={form.kostName}
                    onChange={(e) => setForm({ ...form, kostName: e.target.value })}
                    placeholder="Contoh: Griya Putri Melati Indah"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>

                <div>
                  <label htmlFor="prof-room" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Nomor Unit / Kamar / Lantai
                  </label>
                  <input
                    id="prof-room"
                    type="text"
                    required
                    value={form.roomNumber}
                    onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                    placeholder="Contoh: Unit 204 (Lantai 2)"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prof-address" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Alamat Lengkap Jalan &amp; Area
                </label>
                <input
                  id="prof-address"
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Jl. Sigura-gura Barat No. 18, Sumbersari"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div>
                <label htmlFor="prof-note" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Patokan &amp; Catatan untuk Driver GrabExpress / GoSend
                </label>
                <input
                  id="prof-note"
                  type="text"
                  value={form.courierNote}
                  onChange={(e) => setForm({ ...form, courierNote: e.target.value })}
                  placeholder="Mis. Gerbang warna putih, hubungi WA saat tiba"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>
            </div>

            {/* Section 3: Preferensi Pencucian & Pilihan Pewangi Visual */}
            <div className="pt-5 border-t border-zinc-200/80 space-y-4">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                3. Preferensi Pencucian &amp; Aroma Pewangi
              </p>

              <div>
                <label htmlFor="prof-pref" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Catatan Khusus Pencucian
                </label>
                <input
                  id="prof-pref"
                  type="text"
                  value={form.washPreference}
                  onChange={(e) => setForm({ ...form, washPreference: e.target.value })}
                  placeholder="Pisahkan pakaian putih & berwarna"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-zinc-700 mb-2">
                  Pilih Aroma Pewangi Favorit
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {FRAGRANCE_OPTIONS.map((opt) => {
                    const selected = form.fragrancePreference === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setForm({ ...form, fragrancePreference: opt.id })}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-rose-600 bg-rose-50/50 ring-1 ring-rose-600'
                            : 'border-zinc-200 bg-sky-50/40 hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-zinc-900">{opt.label}</span>
                          {selected && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-zinc-500 mt-1 leading-snug">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Otomatis terpakai saat memesan layanan</span>
              </div>

              <button
                type="submit"
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                {savedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Profil Tersimpan</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Profil &amp; Alamat</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Right Column: Quick App Shortcuts */}
          <div className="lg:col-span-4 space-y-6">
            {onNavigate && (
              <div className="rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md p-6 card-elevated">
                <h3 className="font-display text-base font-bold text-zinc-900 mb-3">
                  Akses Cepat Akun Anda
                </h3>
                <div className="divide-y divide-zinc-100">
                  <button
                    type="button"
                    onClick={() => onNavigate('layanan')}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                        <Shirt className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 group-hover:text-rose-700 transition-colors">
                          Pesan Layanan Laundry
                        </p>
                        <p className="text-xs text-zinc-500">Kiloan, satuan, dan Express kilat</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-rose-600 transition-colors" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('tracking')}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 group-hover:text-rose-700 transition-colors">
                          Lacak Status &amp; QRIS ({orders.length})
                        </p>
                        <p className="text-xs text-zinc-500">Pantau kurir GrabExpress / GoSend live</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-rose-600 transition-colors" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('estimasi')}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                        <Calculator className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 group-hover:text-rose-700 transition-colors">
                          Hitung Estimasi Biaya
                        </p>
                        <p className="text-xs text-zinc-500">Cek tarif &amp; rincian pembagian biaya</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-rose-600 transition-colors" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
