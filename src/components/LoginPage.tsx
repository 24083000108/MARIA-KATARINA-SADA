import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Shirt,
  Store,
  Truck,
  User,
} from 'lucide-react';
import { OWNER_PRESETS, PERSONA_PRESETS } from '../data/services';
import { VISUAL_ASSETS } from '../data/visualAssets';
import { LaundryPartner, UserProfile, UserRole } from '../types/laundry';
import { LaundryCanvasBackground } from './LaundryCanvasBackground';

interface LoginPageProps {
  initialMode?: 'login' | 'signup';
  canReturnToApp?: boolean;
  onSuccessAuth: (profile: UserProfile, rememberMe: boolean) => void;
  onRegisterPartner?: (partner: LaundryPartner) => void;
  onBrowseAsGuest: () => void;
}

type AuthTab = 'login' | 'signup';
type LoginSubView = 'form' | 'forgot';

function getInitials(name: string): string {
  const clean = name.replace(/\(.*?\)/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const LoginPage: React.FC<LoginPageProps> = ({
  initialMode = 'login',
  canReturnToApp = false,
  onSuccessAuth,
  onRegisterPartner,
  onBrowseAsGuest,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');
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

  // Image fallback states
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [galleryFailed, setGalleryFailed] = useState<Record<string, boolean>>({});

  const markGalleryFailed = (key: string) => {
    setGalleryFailed((prev) => ({ ...prev, [key]: true }));
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setLoginError('Masukkan email atau nomor WhatsApp Anda.');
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

    const normalizedDigits = cleanIdentifier.replace(/\D/g, '');
    const matchedPreset = (selectedRole === 'owner' ? OWNER_PRESETS : PERSONA_PRESETS).find(
      (p) => {
        const presetDigits = p.profile.phone.replace(/\D/g, '');
        return (
          (normalizedDigits && presetDigits === normalizedDigits) ||
          p.profile.name.toLowerCase() === cleanIdentifier.toLowerCase()
        );
      }
    );

    if (matchedPreset) {
      onSuccessAuth({ ...matchedPreset.profile, isSignedIn: true }, rememberMe);
      return;
    }

    const derivedName = isEmail
      ? cleanIdentifier
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : selectedRole === 'owner'
        ? 'Pemilik Laundry'
        : 'Pengguna Laundry';

    if (selectedRole === 'owner') {
      onSuccessAuth(
        {
          isSignedIn: true,
          role: 'owner',
          managedPartnerId: 'mitra-klinexpress',
          name: derivedName,
          email: isEmail ? cleanIdentifier : undefined,
          phone: isPhone ? cleanIdentifier : '0812-9988-1122',
          campusArea: 'Sekitar Kampus',
          kostName: 'Outlet Mitra Laundry',
          roomNumber: 'Outlet Utama',
          address: 'Jl. Area Sekitar Kampus',
          courierNote: 'Siap melayani pickup & delivery.',
          washPreference: 'Reguler & Express Kilat',
          fragrancePreference: 'normal',
        },
        rememberMe
      );
      return;
    }

    onSuccessAuth(
      {
        isSignedIn: true,
        role: 'customer',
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

    if (
      !regName.trim() ||
      !regContact.trim() ||
      !regKost.trim() ||
      !regRoom.trim() ||
      !regAddress.trim()
    ) {
      setSignupError(
        selectedRole === 'owner'
          ? 'Lengkapi nama pemilik, nama usaha laundry, area, dan alamat outlet.'
          : 'Lengkapi seluruh data diri dan alamat lengkap untuk penjemputan.'
      );
      return;
    }

    if (regPassword.length < 6) {
      setSignupError('Kata sandi akun minimal 6 karakter.');
      return;
    }

    const isEmail = regContact.includes('@');

    if (selectedRole === 'owner') {
      const partnerId = `mitra-${Date.now()}`;
      if (onRegisterPartner) {
        onRegisterPartner({
          id: partnerId,
          name: regKost.trim(),
          ownerName: regName.trim(),
          area: regRoom.trim(),
          address: regAddress.trim(),
          openHours: '07:30 – 22:00 WIB',
          supportsExpress: true,
          pickupEta: 'Jemput ±20 mnt',
          startingPrice: 5500,
          completedOrders: 0,
          specialty: 'Layanan Cuci Kiloan, Satuan & Express',
          rating: 5.0,
          distanceKm: 0.7,
          isActive: true,
        });
      }

      onSuccessAuth(
        {
          isSignedIn: true,
          role: 'owner',
          managedPartnerId: partnerId,
          name: `${regName.trim()} (${regKost.trim()})`,
          email: isEmail ? regContact.trim() : undefined,
          phone: isEmail ? '0812-0000-0000' : regContact.trim(),
          campusArea: regRoom.trim(),
          kostName: regKost.trim(),
          roomNumber: 'Outlet Utama',
          address: regAddress.trim(),
          courierNote: 'Siap melayani pickup & delivery.',
          washPreference: 'Cuci Kiloan, Satuan & Express',
          fragrancePreference: 'normal',
        },
        true
      );
      return;
    }

    onSuccessAuth(
      {
        isSignedIn: true,
        role: 'customer',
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

  const heroPhoto =
    selectedRole === 'owner' ? VISUAL_ASSETS.heroStudio : VISUAL_ASSETS.loginHero;

  const showcaseMetrics =
    selectedRole === 'owner'
      ? [
          { value: '92%', label: 'Bersih untuk Mitra' },
          { value: 'GrabExpress & GoSend', label: 'Kurir Terintegrasi' },
          { value: 'PIN 4 Digit', label: 'Serah Terima Aman' },
        ]
      : [
          { value: '8 Mitra', label: 'Outlet Aktif Terdekat' },
          { value: 'Rp 4.500/kg', label: 'Tarif Mulai Hemat' },
          { value: '6–8 Jam', label: 'Opsi Express Kilat' },
        ];

  const miniGallery = [
    {
      key: 'kiloan',
      src: VISUAL_ASSETS.serviceKiloan,
      alt: 'Pakaian hasil cuci kiloan yang sudah dilipat rapi',
      step: '01 · Cuci & Lipat',
      caption: 'Mulai Rp 4.500/kg',
    },
    {
      key: 'express',
      src: VISUAL_ASSETS.serviceExpress,
      alt: 'Kemeja dan seragam selesai disetrika uap di gantungan',
      step: '02 · Express Kilat',
      caption: 'Selesai 6–8 Jam',
    },
    {
      key: 'courier',
      src: VISUAL_ASSETS.courierDelivery,
      alt: 'Kurir mengantar paket cucian bersih ke alamat pelanggan',
      step: '03 · Antar-Jemput',
      caption: 'GrabExpress & GoSend + COD',
    },
  ];

  const activePresets = selectedRole === 'owner' ? OWNER_PRESETS : PERSONA_PRESETS;

  return (
    <div className="relative min-h-screen text-zinc-900 flex flex-col">
      <LaundryCanvasBackground />

      <header className="bg-white/80 backdrop-blur-lg border-b border-sky-200/75 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onBrowseAsGuest}
            className="inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-extrabold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded-lg"
          >
            <span className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-xs">
              <Shirt className="w-4 h-4" />
            </span>
            <span>LaundryExpress</span>
          </button>

          <button
            type="button"
            onClick={onBrowseAsGuest}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-sky-200 bg-white hover:bg-sky-50/70 text-zinc-800 text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
          >
            {canReturnToApp ? (
              <>
                <ArrowLeft className="w-4 h-4 text-sky-700" />
                <span>Kembali ke Beranda</span>
              </>
            ) : (
              <>
                <span>Lihat Layanan</span>
                <ArrowRight className="w-4 h-4 text-rose-600" />
              </>
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center py-8 sm:py-10 lg:py-12">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Editorial & Visual Showcase Column */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-rose-700 mb-2.5">
                  Platform Mitra Laundry &amp; Pelanggan · Kurir GrabExpress &amp; GoSend · QRIS &amp; COD
                </p>

                <h1
                  className="font-display font-extrabold text-zinc-900 tracking-tight leading-[1.1] mb-3.5"
                  style={{ fontSize: 'clamp(2rem, 3.3vw, 2.95rem)', textWrap: 'balance' }}
                >
                  Selamat Datang di LaundryExpress
                </h1>

                <p className="text-sm sm:text-[15px] text-zinc-600 leading-relaxed max-w-2xl">
                  Pilih peran Anda sebelum masuk: gunakan akun{' '}
                  <strong className="font-semibold text-zinc-900">Pengguna Laundry</strong> untuk
                  memesan layanan jemput-antar dan melacak cucian, atau pilih{' '}
                  <strong className="font-semibold text-zinc-900">Pemilik Laundry</strong> untuk
                  mendaftarkan outlet dan mengelola pesanan masuk di Portal Mitra.
                </p>
              </div>

              {/* Primary Role-Reactive Visual Showcase Frame */}
              <div className="relative rounded-[26px] overflow-hidden border border-sky-200/80 bg-slate-900 aspect-[16/10] sm:aspect-[16/9.5] w-full shadow-[0_24px_54px_-20px_rgba(14,116,144,0.28)]">
                {!heroImageFailed ? (
                  <img
                    src={heroPhoto}
                    alt={
                      selectedRole === 'owner'
                        ? 'Interior outlet laundry mitra LaundryExpress siap melayani pesanan'
                        : 'Cucian bersih terlipat rapi dengan layanan antar jemput LaundryExpress'
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageFailed(true)}
                    className="w-full h-full object-cover transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-sky-800 via-slate-900 to-rose-950" />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-900/10"
                />

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 text-white">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-200 mb-1.5">
                    {selectedRole === 'owner' ? (
                      <>
                        <Store className="w-3.5 h-3.5" />
                        <span>Mode Portal Mitra Usaha Laundry</span>
                      </>
                    ) : (
                      <>
                        <Truck className="w-3.5 h-3.5" />
                        <span>Mode Pemesanan Pelanggan On-Demand</span>
                      </>
                    )}
                  </div>

                  <p className="font-display text-lg sm:text-xl font-bold tracking-tight leading-snug">
                    {selectedRole === 'owner'
                      ? 'Terima Pesanan, Panggil Driver & Pantau Omzet Outlet'
                      : 'Pakaian Bersih, Kering Tuntas & Terlipat Rapi Tanpa Antre'}
                  </p>

                  {selectedRole === 'owner' && (
                    <p className="text-xs sm:text-sm text-slate-200/90 mt-1 max-w-xl">
                      Terhubung langsung dengan kurir GrabExpress dan GoSend serta pembagian komisi transparan untuk setiap order.
                    </p>
                  )}

                  <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-3 gap-3">
                    {showcaseMetrics.map((metric) => (
                      <div key={metric.label} className="min-w-0">
                        <p className="font-display text-sm sm:text-base font-extrabold text-white tabular-nums truncate">
                          {metric.value}
                        </p>
                        <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Secondary 3-Tile Service Gallery */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {miniGallery.map((tile) => (
                  <div
                    key={tile.key}
                    className="group relative rounded-2xl overflow-hidden border border-sky-200/80 bg-slate-900 aspect-[16/10] sm:aspect-[4/3] card-elevated"
                  >
                    {!galleryFailed[tile.key] ? (
                      <img
                        src={tile.src}
                        alt={tile.alt}
                        referrerPolicy="no-referrer"
                        onError={() => markGalleryFailed(tile.key)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-sky-700 to-slate-900" />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                      <p className="font-display text-xs font-bold tracking-tight">{tile.step}</p>
                      <p className="text-[11px] text-sky-200 mt-0.5 tabular-nums">{tile.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive Authentication Column */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="flex-1 w-full rounded-[28px] bg-white/95 backdrop-blur-xl border border-sky-200/90 p-6 sm:p-8 shadow-[0_24px_60px_-22px_rgba(14,116,144,0.18)] flex flex-col justify-between">
                {subView === 'forgot' ? (
                  <div className="my-auto py-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSubView('form');
                        setResetSent(false);
                        setResetError(null);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900 mb-6 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Kembali ke halaman Masuk</span>
                    </button>

                    <h2 className="font-display text-2xl font-bold text-zinc-900 tracking-tight">
                      Atur Ulang Kata Sandi
                    </h2>
                    <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                      Masukkan email atau nomor WhatsApp terdaftar. Kami akan mengirimkan kode
                      verifikasi untuk membuat kata sandi baru.
                    </p>

                    {resetSent ? (
                      <div className="mt-6 p-4 rounded-2xl border border-emerald-200 bg-emerald-50/75 flex items-start gap-3">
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
                            className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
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
                    <div>
                      <div className="mb-5">
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
                          {activeTab === 'login'
                            ? selectedRole === 'owner'
                              ? 'Masuk Portal Mitra'
                              : 'Masuk ke Akun Anda'
                            : selectedRole === 'owner'
                              ? 'Daftarkan Usaha Laundry'
                              : 'Daftar Akun Pengguna'}
                        </h2>
                        <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                          {selectedRole === 'owner'
                            ? activeTab === 'login'
                              ? 'Kelola pesanan masuk, panggil kurir, dan pantau omzet outlet.'
                              : 'Gabung sebagai mitra agar usaha laundry Anda bisa dipesan pelanggan.'
                            : activeTab === 'login'
                              ? 'Masuk menggunakan email/WhatsApp atau coba akun demo instan.'
                              : 'Buat akun baru dan simpan alamat lengkap untuk jemput cepat.'}
                        </p>
                      </div>

                      {/* Interactive Visual Role Cards */}
                      <div className="mb-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                          Pilih Peran Akun
                        </p>
                        <div
                          className="grid grid-cols-2 gap-2.5"
                          role="group"
                          aria-label="Pilih peran akun"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRole('customer');
                              setLoginError(null);
                              setSignupError(null);
                            }}
                            className={`p-3 rounded-2xl border text-left transition-all duration-150 cursor-pointer flex items-start gap-2.5 ${
                              selectedRole === 'customer'
                                ? 'border-sky-600 bg-sky-50/75 text-zinc-900 shadow-xs'
                                : 'border-zinc-200 bg-white hover:border-sky-300 text-zinc-600'
                            }`}
                          >
                            <span
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                                selectedRole === 'customer'
                                  ? 'bg-sky-600 text-white'
                                  : 'bg-zinc-100 text-zinc-500'
                              }`}
                            >
                              <Shirt className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-zinc-900 leading-tight">
                                Pengguna Laundry
                              </p>
                              <p className="text-[11px] text-zinc-500 mt-0.5 leading-tight">
                                Pesan &amp; lacak
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRole('owner');
                              setLoginError(null);
                              setSignupError(null);
                            }}
                            className={`p-3 rounded-2xl border text-left transition-all duration-150 cursor-pointer flex items-start gap-2.5 ${
                              selectedRole === 'owner'
                                ? 'border-rose-600 bg-rose-50/65 text-zinc-900 shadow-xs'
                                : 'border-zinc-200 bg-white hover:border-rose-300 text-zinc-600'
                            }`}
                          >
                            <span
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                                selectedRole === 'owner'
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-zinc-100 text-zinc-500'
                              }`}
                            >
                              <Store className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-zinc-900 leading-tight">
                                Pemilik Laundry
                              </p>
                              <p className="text-[11px] text-zinc-500 mt-0.5 leading-tight">
                                Portal mitra
                              </p>
                            </div>
                          </button>
                        </div>
                      </div>

                      {/* Auth Tabs: Masuk / Daftar Baru */}
                      <div className="flex gap-1 p-1 bg-zinc-100 rounded-xl mb-5" role="tablist">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeTab === 'login'}
                          onClick={() => {
                            setActiveTab('login');
                            setLoginError(null);
                          }}
                          className={`flex-1 min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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
                          className={`flex-1 min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            activeTab === 'signup'
                              ? 'bg-white text-zinc-900 shadow-xs'
                              : 'text-zinc-600 hover:text-zinc-900'
                          }`}
                        >
                          Daftar Baru
                        </button>
                      </div>

                      {activeTab === 'login' ? (
                        <>
                          <form onSubmit={handleLoginSubmit} noValidate className="space-y-3.5">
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
                                  placeholder="nama@kampus.ac.id atau 0812-3456-7891"
                                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-shadow"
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
                                  className="w-full min-h-[44px] pl-10 pr-11 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-shadow"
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
                              <label className="inline-flex items-center gap-2 text-zinc-600 cursor-pointer select-none min-h-[32px]">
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
                                className="font-semibold text-rose-700 hover:text-rose-800 cursor-pointer min-h-[32px]"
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
                              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.99] text-white text-sm font-semibold shadow-sm shadow-rose-600/20 inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-rose-600"
                            >
                              <span>
                                {selectedRole === 'owner'
                                  ? 'Masuk ke Portal Mitra'
                                  : 'Masuk ke LaundryExpress'}
                              </span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </form>

                          <div className="my-5 flex items-center gap-3">
                            <div className="h-px flex-1 bg-zinc-200" />
                            <span className="text-[11px] font-medium text-zinc-500 whitespace-nowrap">
                              atau masuk cepat dengan akun demo
                            </span>
                            <div className="h-px flex-1 bg-zinc-200" />
                          </div>

                          <div className="space-y-2">
                            {activePresets.map((preset) => (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() =>
                                  onSuccessAuth({ ...preset.profile, isSignedIn: true }, rememberMe)
                                }
                                className="group w-full px-3.5 py-2.5 rounded-2xl border border-zinc-200/90 bg-zinc-50/50 hover:bg-rose-50/45 hover:border-rose-300 text-left transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className={`w-9 h-9 rounded-xl font-display text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                      selectedRole === 'owner'
                                        ? 'bg-rose-100 text-rose-800'
                                        : 'bg-sky-100 text-sky-800'
                                    }`}
                                  >
                                    {getInitials(preset.profile.name)}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-zinc-900 truncate">
                                      {preset.profile.name}
                                    </p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                                      {preset.profile.kostName} · {preset.profile.campusArea}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-xs font-semibold text-rose-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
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
                              {selectedRole === 'owner' ? 'Nama Pemilik Usaha' : 'Nama Lengkap'}
                            </label>
                            <div className="relative">
                              <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                id="reg-name"
                                type="text"
                                required
                                value={regName}
                                onChange={(e) => setRegName(e.target.value)}
                                placeholder={
                                  selectedRole === 'owner'
                                    ? 'Contoh: Pak Budi'
                                    : 'Contoh: Ririn Putri'
                                }
                                className="w-full min-h-[42px] pl-10 pr-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                              />
                            </div>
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
                                className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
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
                                  className="w-full min-h-[42px] pl-3.5 pr-10 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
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
                                {selectedRole === 'owner'
                                  ? 'Nama Usaha Laundry'
                                  : 'Nama Hunian / Asrama'}
                              </label>
                              <div className="relative">
                                <Building2 className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                  id="reg-kost"
                                  type="text"
                                  required
                                  value={regKost}
                                  onChange={(e) => setRegKost(e.target.value)}
                                  placeholder={
                                    selectedRole === 'owner'
                                      ? 'Laundry Sejahtera'
                                      : 'Griya Melati'
                                  }
                                  className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                                />
                              </div>
                            </div>
                            <div>
                              <label
                                htmlFor="reg-room"
                                className="block text-xs font-semibold text-zinc-700 mb-1"
                              >
                                {selectedRole === 'owner' ? 'Area / Kecamatan' : 'No. Unit / Kamar'}
                              </label>
                              <input
                                id="reg-room"
                                type="text"
                                required
                                value={regRoom}
                                onChange={(e) => setRegRoom(e.target.value)}
                                placeholder={selectedRole === 'owner' ? 'Lowokwaru' : 'Unit 204'}
                                className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="reg-address"
                              className="block text-xs font-semibold text-zinc-700 mb-1"
                            >
                              {selectedRole === 'owner'
                                ? 'Alamat Lengkap Outlet'
                                : 'Alamat Lengkap'}
                            </label>
                            <div className="relative">
                              <MapPin className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                id="reg-address"
                                type="text"
                                required
                                value={regAddress}
                                onChange={(e) => setRegAddress(e.target.value)}
                                placeholder="Jl. Sigura-gura Barat No. 18"
                                className="w-full min-h-[42px] pl-10 pr-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                              />
                            </div>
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
                            className="w-full min-h-[46px] mt-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm shadow-rose-600/20 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <span>
                              {selectedRole === 'owner'
                                ? 'Daftarkan Laundry & Masuk Portal'
                                : 'Daftar & Simpan Alamat'}
                            </span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </form>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-zinc-200/80 flex items-center justify-between gap-4 text-xs">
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
