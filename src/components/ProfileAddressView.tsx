import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, LogIn, LogOut, MapPin, Save, UserCheck } from 'lucide-react';
import { PERSONA_PRESETS } from '../data/services';
import { UserProfile } from '../types/laundry';
import { ActiveSection } from './Navbar';

interface ProfileAddressViewProps {
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
  onOpenLogin?: () => void;
  onLogout?: () => void;
  onNavigate?: (section: ActiveSection) => void;
}

export const ProfileAddressView: React.FC<ProfileAddressViewProps> = ({
  profile,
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
    window.setTimeout(() => setSavedFeedback(false), 2000);
  };

  const applyPreset = (presetProfile: UserProfile) => {
    setForm(presetProfile);
    onSaveProfile(presetProfile);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <section id="profil" className="min-h-[calc(100vh-12rem)] py-10 sm:py-14 bg-gradient-to-b from-white to-sky-50/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-rose-700 mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </button>
        )}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-rose-700 mb-1.5">
              04. Profil Mahasiswa & Alamat Penjemputan
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
              Simpan Lokasi & Preferensi Pencucian
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 mt-2 max-w-2xl">
              Atur detail alamat dan catatan kurir satu kali saja agar pemesanan pickup &
              delivery berikutnya langsung siap tanpa mengetik alamat berulang kali.
            </p>
          </div>

          {(onOpenLogin || onLogout) && (
            <div className="shrink-0">
              {profile.isSignedIn && onLogout ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-zinc-200 hover:border-rose-300 hover:bg-rose-50/50 text-zinc-700 hover:text-rose-700 text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar / Ganti Akun</span>
                </button>
              ) : onOpenLogin ? (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk ke Akun</span>
                </button>
              ) : null}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl border border-sky-200/80 bg-sky-50/50 p-6 sm:p-7 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Nama Lengkap Mahasiswa
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Ririn"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Nomor HP / WhatsApp (Untuk Notifikasi)
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="0812-xxxx-xxxx"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>
            </div>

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
                Alamat Lengkap Jalan & Area Kampus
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
                Patokan & Catatan Penjemputan Kurir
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-pref" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Preferensi Pencucian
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
                <label htmlFor="prof-fragrance" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Pilihan Pewangi
                </label>
                <select
                  id="prof-fragrance"
                  value={form.fragrancePreference}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      fragrancePreference: e.target.value as UserProfile['fragrancePreference'],
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                >
                  <option value="soft">Lembut (Soft Floral)</option>
                  <option value="normal">Standar Segar</option>
                  <option value="non_perfume">Tanpa Pewangi (Non-Parfum)</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Alamat tersimpan otomatis dipakai saat checkout</span>
              </div>

              <button
                type="submit"
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-rose-600 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                {savedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Profil Tersimpan</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Profil & Alamat</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
              <div className="flex items-center gap-2 mb-2">
                <UserCheck className="w-4 h-4 text-rose-600" />
                <h3 className="font-display text-base font-bold text-zinc-900">
                  Coba Profil Persona Mahasiswa
                </h3>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed mb-4">
                Pilih salah satu profil responden riset LaundryExpress di bawah untuk menguji alur
                penjemputan sesuai skenario kebutuhan nyata:
              </p>

              <div className="space-y-3">
                {PERSONA_PRESETS.map((preset) => {
                  const isActive =
                    profile.isSignedIn && profile.name === preset.profile.name;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.profile)}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'border-rose-600 bg-rose-50/50'
                          : 'border-zinc-200 bg-zinc-50/60 hover:border-zinc-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-bold text-zinc-900">
                          {preset.profile.name}
                        </span>
                        <span className="text-xs font-medium text-rose-700">
                          {isActive ? 'Sedang Aktif' : 'Gunakan Profil'}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 mb-1.5">{preset.tag}</p>
                      <p className="text-xs text-zinc-600 leading-relaxed">{preset.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
