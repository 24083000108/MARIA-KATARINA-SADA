import React, { useState } from 'react';
import { X } from 'lucide-react';
import { PERSONA_PRESETS } from '../data/services';
import { UserProfile } from '../types/laundry';

interface AuthModalProps {
  mode: 'login' | 'signup' | null;
  onClose: () => void;
  onCompleteAuth: (profile: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  mode,
  onClose,
  onCompleteAuth,
}) => {
  const [activeMode, setActiveMode] = useState<'login' | 'signup'>(mode || 'signup');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [kostName, setKostName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [address, setAddress] = useState('');

  if (!mode) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteAuth({
      isSignedIn: true,
      name: name.trim() || 'Mahasiswa',
      phone: phone.trim() || '0812-0000-0000',
      campusArea: 'Sekitar Kampus',
      kostName: kostName.trim() || 'Griya Mahasiswa',
      roomNumber: roomNumber.trim() || 'Unit 01',
      address: address.trim() || 'Jl. Area Kampus',
      courierNote: 'Hubungi via WhatsApp saat tiba di lokasi penjemputan.',
      washPreference: 'Pisahkan pakaian putih dan berwarna',
      fragrancePreference: 'soft',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Masuk atau Daftar LaundryExpress"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white border border-zinc-200 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-900">
              {activeMode === 'signup'
                ? 'Daftar Akun Mahasiswa & Umum'
                : 'Masuk ke LaundryExpress'}
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Simpan alamat penjemputan sekali saja untuk pemesanan cepat.
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup modal"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-lg hover:bg-zinc-100 flex items-center justify-center text-zinc-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-1 p-1 bg-zinc-100 rounded-xl my-4">
          <button
            type="button"
            onClick={() => setActiveMode('signup')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              activeMode === 'signup' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600'
            }`}
          >
            Daftar Baru
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('login')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              activeMode === 'login' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600'
            }`}
          >
            Masuk Cepat
          </button>
        </div>

        {activeMode === 'login' ? (
          <div className="space-y-3">
            <p className="text-xs text-zinc-600">
              Pilih akun mahasiswa tersimpan untuk langsung memesan & melacak cucian:
            </p>
            {PERSONA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onCompleteAuth(preset.profile);
                  onClose();
                }}
                className="w-full p-3.5 rounded-xl border border-zinc-200 hover:border-rose-400 hover:bg-rose-50/40 text-left transition-colors cursor-pointer"
              >
                <p className="text-sm font-bold text-zinc-900">{preset.profile.name}</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {preset.profile.kostName} · {preset.profile.roomNumber}
                </p>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                Nama Lengkap
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama mahasiswa"
                className="w-full min-h-[42px] px-3 rounded-xl border border-zinc-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="auth-phone" className="block text-xs font-semibold text-zinc-700 mb-1">
                Nomor WhatsApp
              </label>
              <input
                id="auth-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="w-full min-h-[42px] px-3 rounded-xl border border-zinc-300 text-sm font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="auth-kost" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nama Hunian / Asrama
                </label>
                <input
                  id="auth-kost"
                  type="text"
                  required
                  value={kostName}
                  onChange={(e) => setKostName(e.target.value)}
                  placeholder="Griya Melati / Rumah"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="auth-room" className="block text-xs font-semibold text-zinc-700 mb-1">
                  No. Unit / Kamar
                </label>
                <input
                  id="auth-room"
                  type="text"
                  required
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="Unit 204"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-zinc-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="auth-addr" className="block text-xs font-semibold text-zinc-700 mb-1">
                Alamat Lengkap
              </label>
              <input
                id="auth-addr"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jl. Sigura-gura Barat No. 18"
                className="w-full min-h-[42px] px-3 rounded-xl border border-zinc-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] mt-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
            >
              Simpan Profil & Mulai Pesan
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
