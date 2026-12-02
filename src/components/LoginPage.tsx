import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shirt,
} from 'lucide-react';
import { PERSONA_PRESETS } from '../data/services';
import { UserProfile } from '../types/laundry';

interface LoginPageProps {
  initialMode?: 'login' | 'signup';
  canReturnToApp?: boolean;
  onSuccessAuth: (profile: UserProfile, rememberMe: boolean) => void;
  onBrowseAsGuest: () => void;
}

type AuthTab = 'login' | 'signup';
type LoginSubView = 'form' | 'forgot';

export const LoginPage: React.FC<LoginPageProps> = ({
  initialMode = 'login',
  canReturnToApp = false,
  onSuccessAuth,
  onBrowseAsGuest,
}) => {
  const [activeTab, setActiveTab] = useState<AuthTab>(initialMode);
  const [subView, setSubView] = useState<LoginSubView>('form');

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Forgot password state
  const [resetTarget, setResetTarget] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  // Signup form state
  const [regName, setRegName] = useState('');
  const [regContact, setRegContact] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regKost, setRegKost] = useState('');
  const [regRoom, setRegRoom] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [signupError, setSignupError] = useState<string | null>(null);

  // Image fallback state
  const [imageFailed, setImageFailed] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setLoginError('Masukkan email kampus atau nomor WhatsApp Anda.');
      return;
    }

    if (password.length < 6) {
      setLoginError('Kata sandi minimal 6 karakter.');
      return;
    }

    const isEmail = cleanIdentifier.includes('@');
    const isPhone = /^[0-9+\-\s]{8,16}$/.test(cleanIdentifier);

    if (!isEmail && !isPhone) {
      setLoginError('Format email atau nomor WhatsApp belum sesuai.');
      return;
    }

    // Match existing preset if phone/name matches, otherwise build authenticated student profile
    const normalizedDigits = cleanIdentifier.replace(/\D/g, '');
    const matchedPreset = PERSONA_PRESETS.find((p) => {
      const presetDigits = p.profile.phone.replace(/\D/g, '');
      return (
        (normalizedDigits && presetDigits === normalizedDigits) ||
        p.profile.name.toLowerCase() === cleanIdentifier.toLowerCase()
      );
    });

    if (matchedPreset) {
      onSuccessAuth({ ...matchedPreset.profile, isSignedIn: true }, rememberMe);
      return;
    }

    const derivedName = isEmail
      ? cleanIdentifier
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : 'Mahasiswa';

    onSuccessAuth(
      {
        isSignedIn: true,
        name: derivedName,
        email: isEmail ? cleanIdentifier : undefined,
        phone: isPhone ? cleanIdentifier : '0812-3456-7890',
        campusArea: 'Area Kampus & Sekitarnya',
        kostName: 'Griya Mahasiswa',
        roomNumber: 'Unit 101',
        address: 'Jl. Area Sekitar Kampus',
        courierNote: 'Hubungi via WhatsApp saat tiba di lokasi penjemputan.',
        washPreference: 'Pisahkan pakaian putih & berwarna',
        fragrancePreference: 'soft',
      },
      rememberMe
    );
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);

    if (!regName.trim() || !regContact.trim() || !regKost.trim() || !regRoom.trim() || !regAddress.trim()) {
      setSignupError('Lengkapi seluruh data diri dan alamat lengkap untuk penjemputan.');
      return;
    }

    if (regPassword.length < 6) {
      setSignupError('Kata sandi akun minimal 6 karakter.');
      return;
    }

    const isEmail = regContact.includes('@');

    onSuccessAuth(
      {
        isSignedIn: true,
        name: regName.trim(),
        email: isEmail ? regContact.trim() : undefined,
        phone: isEmail ? '0812-0000-0000' : regContact.trim(),
        campusArea: 'Sekitar Kampus',
        kostName: regKost.trim(),
        roomNumber: regRoom.trim(),
        address: regAddress.trim(),
        courierNote: 'Hubungi via WhatsApp saat kurir tiba di lokasi penjemputan.',
        washPreference: 'Pisahkan pakaian putih dan berwarna',
        fragrancePreference: 'soft',
      },
      true
    );
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!resetTarget.trim()) {
      setResetError('Masukkan email atau nomor WhatsApp terdaftar.');
      return;
    }
    setResetSent(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100/85 via-sky-50 to-blue-100/60 text-zinc-900 flex flex-col">
      <header className="bg-white/85 backdrop-blur-md border-b border-sky-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={onBrowseAsGuest}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded-md"
          >
            LaundryExpress
          </button>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onBrowseAsGuest}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-800 text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
            >
              {canReturnToApp ? (
                <>
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Beranda</span>
                </>
              ) : (
                <>
                  <span>Lihat Layanan</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center py-8 sm:py-12">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Editorial & Brand Visual Column */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-zinc-500 mb-3">
                  <span className="text-rose-700 font-semibold">Portal Pelanggan Mahasiswa</span>
                  <span aria-hidden="true">·</span>
                  <span>Pickup &amp; Express Delivery</span>
                </div>

                <h1
                  className="font-display font-extrabold text-zinc-900 tracking-tight leading-[1.12] mb-4"
                  style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)', textWrap: 'balance' }}
                >
                  Masuk untuk atur penjemputan &amp; pantau cucian Anda.
                </h1>

                <p className="text-base text-zinc-600 leading-relaxed max-w-xl">
                  Simpan alamat penjemputan satu kali saja, pilih slot jemput hingga pukul 22:00 WIB,
                  dan terima notifikasi progres cucian langsung ke WhatsApp.
                </p>
              </div>

              <div className="rounded-2xl overflow-hidden border border-sky-200/80 bg-white aspect-[4/3] max-h-[380px] w-full relative shadow-xs">
                {!imageFailed ? (
                  <img
                    src="/src/assets/images/login_laundry_hero_1796174453429.jpg"
                    alt="Pakaian bersih terlipat rapi dan keranjang cucian di ruangan yang terang"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-sky-100 via-sky-50 to-blue-100/70 flex flex-col items-center justify-center p-8 text-center">
                    <Shirt className="w-10 h-10 text-sky-600 mb-3" />
                    <p className="font-display font-bold text-lg text-zinc-900">
                      LaundryExpress Antar-Jemput Mahasiswa
                    </p>
                    <p className="text-sm text-zinc-600 mt-1 max-w-sm">
                      Pakaian bersih, kering tuntas, dan terlipat rapi langsung ke pintu rumah atau kamar Anda.
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-5 border-t border-sky-200/80 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <p className="font-display text-sm font-bold text-zinc-900">
                    01. Alamat Tersimpan
                  </p>
                  <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                    Detail lokasi &amp; patokan gerbang otomatis terisi saat checkout.
                  </p>
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-zinc-900">
                    02. Express 6–8 Jam
                  </p>
                  <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                    Prioritas seragam &amp; kemeja mendesak selesai sebelum kelas pagi.
                  </p>
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-zinc-900">
                    03. 6 Tahap Live
                  </p>
                  <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                    Pantau status dijemput, dicuci, disetrika, hingga diantar ke kamar.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Authentication Form Column */}
            <div className="lg:col-span-5 flex items-center">
              <div className="w-full rounded-2xl bg-white/95 border border-sky-200/80 p-6 sm:p-8 shadow-xs">
                {subView === 'forgot' ? (
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubView('form');
                        setResetSent(false);
                        setResetError(null);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900 mb-5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Kembali ke halaman Masuk</span>
                    </button>

                    <h2 className="font-display text-xl font-bold text-zinc-900">
                      Atur Ulang Kata Sandi
                    </h2>
                    <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                      Masukkan email atau nomor WhatsApp terdaftar. Kami akan mengirimkan kode
                      verifikasi untuk membuat kata sandi baru.
                    </p>

                    {resetSent ? (
                      <div className="mt-6 p-4 rounded-xl border border-emerald-200 bg-emerald-50/70 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-emerald-900">
                            Instruksi pemulihan terkirim
                          </p>
                          <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                            Periksa kotak masuk atau pesan WhatsApp pada{' '}
                            <span className="font-mono font-semibold">{resetTarget}</span> untuk
                            melanjutkan pengaturan ulang kata sandi.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleResetSubmit} className="mt-6 space-y-4">
                        <div>
                          <label
                            htmlFor="reset-target"
                            className="block text-xs font-semibold text-zinc-700 mb-1.5"
                          >
                            Email atau Nomor WhatsApp
                          </label>
                          <input
                            id="reset-target"
                            type="text"
                            value={resetTarget}
                            onChange={(e) => setResetTarget(e.target.value)}
                            placeholder="nama@kampus.ac.id atau 0812-xxxx-xxxx"
                            className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                          />
                        </div>

                        {resetError && (
                          <div
                            role="alert"
                            className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center gap-2"
                          >
                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>{resetError}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          Kirim Kode Pemulihan
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="mb-5">
                      <h2 className="font-display text-xl font-bold text-zinc-900">
                        {activeTab === 'login' ? 'Selamat Datang Kembali' : 'Daftar Akun Mahasiswa'}
                      </h2>
                      <p className="text-xs text-zinc-500 mt-1">
                        {activeTab === 'login'
                          ? 'Masuk menggunakan akun Anda atau pilih profil mahasiswa di bawah.'
                          : 'Buat akun baru dan simpan alamat lokasi untuk penjemputan cepat.'}
                      </p>
                    </div>

                    <div className="flex gap-1 p-1 bg-zinc-100 rounded-xl mb-6" role="tablist">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'login'}
                        onClick={() => {
                          setActiveTab('login');
                          setLoginError(null);
                        }}
                        className={`flex-1 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          activeTab === 'login'
                            ? 'bg-white text-zinc-900 shadow-xs'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        Masuk
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'signup'}
                        onClick={() => {
                          setActiveTab('signup');
                          setSignupError(null);
                        }}
                        className={`flex-1 min-h-[40px] px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          activeTab === 'signup'
                            ? 'bg-white text-zinc-900 shadow-xs'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        Daftar Akun
                      </button>
                    </div>

                    {activeTab === 'login' ? (
                      <>
                        <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                          <div>
                            <label
                              htmlFor="login-identifier"
                              className="block text-xs font-semibold text-zinc-700 mb-1.5"
                            >
                              Email atau Nomor WhatsApp
                            </label>
                            <div className="relative">
                              <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                id="login-identifier"
                                type="text"
                                autoComplete="username"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                placeholder="nama@student.ac.id atau 0812-3456-7891"
                                className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="login-password"
                              className="block text-xs font-semibold text-zinc-700 mb-1.5"
                            >
                              Kata Sandi
                            </label>
                            <div className="relative">
                              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Minimal 6 karakter"
                                className="w-full min-h-[44px] pl-10 pr-11 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                              />
                              <button
                                type="button"
                                aria-label={
                                  showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'
                                }
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-500 hover:text-zinc-800 absolute right-1 top-1/2 -translate-y-1/2 rounded-lg cursor-pointer"
                              >
                                {showPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3 text-xs">
                            <label className="inline-flex items-center gap-2 text-zinc-600 cursor-pointer select-none min-h-[36px]">
                              <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="w-4 h-4 rounded border-zinc-300 text-rose-600 focus:ring-rose-600"
                              />
                              <span>Ingat saya</span>
                            </label>

                            <button
                              type="button"
                              onClick={() => setSubView('forgot')}
                              className="font-semibold text-rose-700 hover:text-rose-800 cursor-pointer min-h-[36px]"
                            >
                              Lupa kata sandi?
                            </button>
                          </div>

                          {loginError && (
                            <div
                              role="alert"
                              className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center gap-2"
                            >
                              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              <span>{loginError}</span>
                            </div>
                          )}

                          <button
                            type="submit"
                            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.99] text-white text-sm font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-rose-600"
                          >
                            Masuk ke LaundryExpress
                          </button>
                        </form>

                        <div className="my-6 flex items-center gap-3">
                          <div className="h-px flex-1 bg-zinc-200" />
                          <span className="text-xs text-zinc-500 whitespace-nowrap">
                            atau masuk cepat dengan akun demo
                          </span>
                          <div className="h-px flex-1 bg-zinc-200" />
                        </div>

                        <div className="space-y-2.5">
                          {PERSONA_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => onSuccessAuth(preset.profile, rememberMe)}
                              className="w-full px-4 py-3 rounded-xl border border-zinc-200 hover:border-rose-400 hover:bg-rose-50/40 text-left transition-colors duration-150 flex items-center justify-between gap-3 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-zinc-900 truncate">
                                  {preset.profile.name}
                                </p>
                                <p className="text-xs text-zinc-500 mt-0.5 truncate">
                                  {preset.profile.kostName} · {preset.profile.roomNumber}
                                </p>
                              </div>
                              <span className="text-xs font-semibold text-rose-700 whitespace-nowrap shrink-0">
                                Masuk →
                              </span>
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <form onSubmit={handleSignupSubmit} noValidate className="space-y-3.5">
                        <div>
                          <label
                            htmlFor="reg-name"
                            className="block text-xs font-semibold text-zinc-700 mb-1"
                          >
                            Nama Lengkap Mahasiswa
                          </label>
                          <input
                            id="reg-name"
                            type="text"
                            required
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            placeholder="Contoh: Ririn Putri"
                            className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="reg-contact"
                              className="block text-xs font-semibold text-zinc-700 mb-1"
                            >
                              Email / WhatsApp
                            </label>
                            <input
                              id="reg-contact"
                              type="text"
                              required
                              value={regContact}
                              onChange={(e) => setRegContact(e.target.value)}
                              placeholder="0812-xxxx-xxxx"
                              className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="reg-password"
                              className="block text-xs font-semibold text-zinc-700 mb-1"
                            >
                              Kata Sandi
                            </label>
                            <div className="relative">
                              <input
                                id="reg-password"
                                type={showRegPassword ? 'text' : 'password'}
                                required
                                value={regPassword}
                                onChange={(e) => setRegPassword(e.target.value)}
                                placeholder="Min. 6 karakter"
                                className="w-full min-h-[42px] pl-3.5 pr-10 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                              />
                              <button
                                type="button"
                                aria-label={
                                  showRegPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'
                                }
                                onClick={() => setShowRegPassword((prev) => !prev)}
                                className="min-w-[38px] min-h-[38px] flex items-center justify-center text-zinc-500 hover:text-zinc-800 absolute right-1 top-1/2 -translate-y-1/2 rounded-lg cursor-pointer"
                              >
                                {showRegPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="reg-kost"
                              className="block text-xs font-semibold text-zinc-700 mb-1"
                            >
                              Nama Hunian / Asrama
                            </label>
                            <input
                              id="reg-kost"
                              type="text"
                              required
                              value={regKost}
                              onChange={(e) => setRegKost(e.target.value)}
                              placeholder="Griya Melati / Rumah"
                              className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="reg-room"
                              className="block text-xs font-semibold text-zinc-700 mb-1"
                            >
                              No. Unit / Kamar
                            </label>
                            <input
                              id="reg-room"
                              type="text"
                              required
                              value={regRoom}
                              onChange={(e) => setRegRoom(e.target.value)}
                              placeholder="Unit 204"
                              className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="reg-address"
                            className="block text-xs font-semibold text-zinc-700 mb-1"
                          >
                            Alamat Lengkap
                          </label>
                          <input
                            id="reg-address"
                            type="text"
                            required
                            value={regAddress}
                            onChange={(e) => setRegAddress(e.target.value)}
                            placeholder="Jl. Sigura-gura Barat No. 18"
                            className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                          />
                        </div>

                        {signupError && (
                          <div
                            role="alert"
                            className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center gap-2"
                          >
                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>{signupError}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          className="w-full min-h-[46px] mt-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          Daftar &amp; Simpan Alamat
                        </button>
                      </form>
                    )}

                    <div className="mt-6 pt-4 border-t border-zinc-200 flex items-center justify-between gap-4 text-xs">
                      <span className="text-zinc-500">Ingin cek tarif terlebih dahulu?</span>
                      <button
                        type="button"
                        onClick={onBrowseAsGuest}
                        className="font-semibold text-zinc-800 hover:text-rose-700 whitespace-nowrap cursor-pointer"
                      >
                        Lanjut tanpa masuk →
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
