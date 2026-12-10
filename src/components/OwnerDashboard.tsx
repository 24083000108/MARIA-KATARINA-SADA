import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  LogOut,
  MapPin,
  Play,
  Plus,
  QrCode,
  Save,
  Search,
  Store,
  Truck,
  Zap,
} from 'lucide-react';
import {
  COURIER_PARTNERS,
  ORDER_STATUS_STEPS,
  PICKUP_SLOTS,
  formatRupiah,
  getOrderPaymentBreakdown,
} from '../data/services';
import { VISUAL_ASSETS } from '../data/visualAssets';
import { LaundryPartner, Order, UserProfile } from '../types/laundry';
import { ActiveSection } from './Navbar';
import { QrisPaymentCard } from './QrisPaymentCard';

interface OwnerDashboardProps {
  activeSection: ActiveSection;
  profile: UserProfile;
  partners: LaundryPartner[];
  orders: Order[];
  onNavigate: (section: ActiveSection) => void;
  onAdvanceOrderStatus: (orderId: string) => void;
  onConfirmPayment: (orderId: string) => void;
  onTogglePartnerActive: (partnerId: string) => void;
  onUpdatePartner: (partner: LaundryPartner) => void;
  onRegisterPartner: (partner: LaundryPartner) => void;
  onSaveProfile: (updated: UserProfile) => void;
  onLogout: () => void;
}

type OrderFilterStatus = 'all' | 'pickup' | 'processing' | 'delivery' | 'done';

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  activeSection,
  profile,
  partners,
  orders,
  onNavigate,
  onAdvanceOrderStatus,
  onConfirmPayment,
  onTogglePartnerActive,
  onUpdatePartner,
  onRegisterPartner,
  onSaveProfile,
  onLogout,
}) => {
  const managedPartner =
    partners.find((p) => p.id === profile.managedPartnerId) || partners[0];

  const [orderScope, setOrderScope] = useState<'mine' | 'all'>('mine');
  const [statusFilter, setStatusFilter] = useState<OrderFilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Edit active outlet form
  const [editOutlet, setEditOutlet] = useState<LaundryPartner | null>(managedPartner || null);
  const [outletSaved, setOutletSaved] = useState(false);

  // Add new branch form
  const [branchName, setBranchName] = useState('');
  const [branchArea, setBranchArea] = useState('');
  const [branchAddress, setBranchAddress] = useState('');
  const [branchHours, setBranchHours] = useState('07:30 – 22:00 WIB');
  const [branchPrice, setBranchPrice] = useState('5500');
  const [branchSpecialty, setBranchSpecialty] = useState('Cuci Kiloan, Satuan & Express');
  const [branchExpress, setBranchExpress] = useState(true);
  const [branchAddedName, setBranchAddedName] = useState<string | null>(null);

  // Dynamic QRIS tagihan builder for walk-in / WA orders
  const [customQrisAmount, setCustomQrisAmount] = useState<string>('25000');
  const [customQrisRef, setCustomQrisRef] = useState<string>('KASIR-OUTLET');

  // Owner profile editor
  const [ownerForm, setOwnerForm] = useState<UserProfile>(profile);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (managedPartner) {
      setEditOutlet(managedPartner);
    }
  }, [managedPartner]);

  useEffect(() => {
    setOwnerForm(profile);
  }, [profile]);

  const ownerScopedOrders = useMemo(() => {
    if (orderScope === 'all' || !managedPartner) return orders;
    return orders.filter((o) => (o.partnerId || 'mitra-klinexpress') === managedPartner.id);
  }, [orders, orderScope, managedPartner]);

  const metrics = useMemo(() => {
    const activeOrders = ownerScopedOrders.filter((o) => o.status !== 'selesai');
    const expressActive = activeOrders.filter((o) => o.deliverySpeed === 'express');
    let totalRevenue = 0;
    let totalNetPartner = 0;
    let totalCourierFee = 0;
    let totalPlatformIncome = 0;

    for (const o of ownerScopedOrders) {
      const b = getOrderPaymentBreakdown(o);
      totalRevenue += o.totalAmount;
      totalNetPartner += b.netPartnerAmount;
      totalCourierFee += b.courierFee;
      totalPlatformIncome += b.platformTotalIncome;
    }

    return {
      activeOrdersCount: activeOrders.length,
      expressActiveCount: expressActive.length,
      totalRevenue,
      totalNetPartner,
      totalCourierFee,
      totalPlatformIncome,
    };
  }, [ownerScopedOrders]);

  const filteredOrders = useMemo(() => {
    return ownerScopedOrders.filter((order) => {
      if (statusFilter === 'pickup' && order.status !== 'diterima' && order.status !== 'dijemput') {
        return false;
      }
      if (statusFilter === 'processing' && order.status !== 'dicuci' && order.status !== 'disetrika') {
        return false;
      }
      if (statusFilter === 'delivery' && order.status !== 'diantar') {
        return false;
      }
      if (statusFilter === 'done' && order.status !== 'selesai') {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchId = order.id.toLowerCase().includes(q);
        const matchCust = order.customerName.toLowerCase().includes(q);
        const matchCourier = (order.courierProviderName || '').toLowerCase().includes(q);
        if (!matchId && !matchCust && !matchCourier) return false;
      }

      return true;
    });
  }, [ownerScopedOrders, statusFilter, searchQuery]);

  const courierDispatchOrders = useMemo(() => {
    return ownerScopedOrders.filter(
      (o) => o.status === 'diterima' || o.status === 'dijemput' || o.status === 'diantar'
    );
  }, [ownerScopedOrders]);

  const grabCount = ownerScopedOrders.filter(
    (o) => (o.courierProvider || 'grab') === 'grab'
  ).length;
  const gojekCount = ownerScopedOrders.filter((o) => o.courierProvider === 'gojek').length;

  const handleSaveOutletEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editOutlet) return;
    onUpdatePartner(editOutlet);
    setOutletSaved(true);
    window.setTimeout(() => setOutletSaved(false), 2200);
  };

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim() || !branchArea.trim() || !branchAddress.trim()) return;

    const newId = `mitra-${Date.now()}`;
    const newPartner: LaundryPartner = {
      id: newId,
      name: branchName.trim(),
      ownerName: profile.name.split('(')[0].trim() || 'Pemilik Laundry',
      area: branchArea.trim(),
      address: branchAddress.trim(),
      openHours: branchHours.trim() || '08:00 – 21:00 WIB',
      supportsExpress: branchExpress,
      pickupEta: 'Jemput ±20 mnt',
      startingPrice: Math.max(4000, Number(branchPrice) || 5500),
      completedOrders: 0,
      specialty: branchSpecialty.trim() || 'Cuci Kiloan & Satuan',
      isActive: true,
    };

    onRegisterPartner(newPartner);
    onSaveProfile({ ...profile, managedPartnerId: newId, kostName: newPartner.name });
    setBranchAddedName(newPartner.name);
    setBranchName('');
    setBranchArea('');
    setBranchAddress('');
    window.setTimeout(() => setBranchAddedName(null), 3500);
  };

  const handleSaveOwnerProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({ ...ownerForm, role: 'owner', isSignedIn: true });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2000);
  };

  const parsedCustomAmount = Number(customQrisAmount) > 0 ? Number(customQrisAmount) : undefined;

  return (
    <section className="min-h-[calc(100vh-12rem)] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Owner Workspace Header */}
        <div className="rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 card-elevated">
          <div className="flex items-start gap-4 min-w-0">
            <img
              src={VISUAL_ASSETS.heroStudio}
              alt={managedPartner ? managedPartner.name : 'Outlet Laundry'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-sky-200/80 hidden sm:block shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 mb-1">
                <span className="font-semibold text-rose-700">Portal Mitra · Mode Pemilik Laundry</span>
                <span aria-hidden="true">·</span>
                <span>{profile.name}</span>
                {managedPartner && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{managedPartner.area}</span>
                  </>
                )}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight truncate">
                {managedPartner ? managedPartner.name : 'Dashboard Pemilik Laundry'}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-600 mt-1">
                Kelola pesanan masuk, pembaruan tahap pencucian, penjemputan GrabExpress / Gojek, dan
                barcode QRIS outlet Anda.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {managedPartner && (
              <>
                <div className="text-xs text-right hidden sm:block">
                  <p className="text-zinc-500">Status Operasional Outlet</p>
                  <p
                    className={`font-semibold ${
                      managedPartner.isActive ? 'text-emerald-700' : 'text-zinc-500'
                    }`}
                  >
                    {managedPartner.isActive ? 'Buka · Menerima Order' : 'Tutup Sementara'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePartnerActive(managedPartner.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    managedPartner.isActive
                      ? 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800'
                      : 'border-rose-200 bg-rose-600 hover:bg-rose-700 text-white'
                  }`}
                >
                  {managedPartner.isActive ? 'Tutup Outlet Sementara' : 'Buka Outlet Sekarang'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-zinc-200 bg-white hover:border-rose-300 hover:bg-rose-50/50 text-xs sm:text-sm font-semibold text-zinc-700 hover:text-rose-700 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar ke Login</span>
            </button>
          </div>
        </div>

        {/* View 1: Pesanan Masuk */}
        {activeSection === 'mitra' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-sky-200/80 bg-white/95 backdrop-blur-sm p-5 card-elevated">
                <p className="text-xs text-zinc-500">Pesanan Aktif</p>
                <p className="font-mono text-2xl font-bold text-zinc-900 tabular-nums mt-1">
                  {metrics.activeOrdersCount}
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  {metrics.expressActiveCount} Express Kilat aktif
                </p>
              </div>

              <div className="rounded-2xl border border-sky-200/80 bg-white/95 backdrop-blur-sm p-5 card-elevated">
                <p className="text-xs text-zinc-500">Hak Bersih Pemilik</p>
                <p className="font-mono text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                  {formatRupiah(metrics.totalNetPartner)}
                </p>
                <p className="text-xs text-zinc-500 mt-1">92% jasa laundry (komisi 8%)</p>
              </div>

              <div className="rounded-2xl border border-sky-200/80 bg-white/95 backdrop-blur-sm p-5 card-elevated">
                <p className="text-xs text-zinc-500">Hak Kurir GrabExpress &amp; Gojek</p>
                <p className="font-mono text-2xl font-bold text-zinc-900 tabular-nums mt-1">
                  {formatRupiah(metrics.totalCourierFee)}
                </p>
                <p className="text-xs text-zinc-500 mt-1">Ongkos jemput-antar driver</p>
              </div>

              <div className="rounded-2xl border border-sky-200/80 bg-white/95 backdrop-blur-sm p-5 card-elevated">
                <p className="text-xs text-zinc-500">Pemasukan Aplikasi</p>
                <p className="font-mono text-2xl font-bold text-rose-700 tabular-nums mt-1">
                  {formatRupiah(metrics.totalPlatformIncome)}
                </p>
                <p className="text-xs text-zinc-500 mt-1">Biaya aplikasi + komisi 8%</p>
              </div>
            </div>

            <div className="rounded-2xl border border-sky-200/80 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari ID order, pelanggan, kurir..."
                    aria-label="Cari pesanan masuk"
                    className="w-full min-h-[40px] pl-10 pr-3 rounded-xl border border-zinc-300 bg-white text-xs sm:text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-sky-100/70 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setOrderScope('mine')}
                    className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      orderScope === 'mine'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Outlet Ini
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderScope('all')}
                    className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      orderScope === 'all'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Semua Cabang
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-sky-100/70 rounded-xl w-fit">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'pickup', label: 'Jemput' },
                    { id: 'processing', label: 'Cuci & Setrika' },
                    { id: 'delivery', label: 'Diantar' },
                    { id: 'done', label: 'Selesai' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-sky-200/80 bg-white p-10 text-center">
                <Truck className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
                <h2 className="font-display text-lg font-bold text-zinc-900">
                  Belum Ada Pesanan Masuk yang Cocok
                </h2>
                <p className="text-sm text-zinc-600 mt-1 mb-5">
                  Pesanan pelanggan untuk outlet ini akan muncul secara otomatis di antrean.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setSearchQuery('');
                      setOrderScope('all');
                    }}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-zinc-900 hover:bg-rose-600 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Tampilkan Semua Pesanan
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const stepIdx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);
                  const currentStep = ORDER_STATUS_STEPS[stepIdx] || ORDER_STATUS_STEPS[0];
                  const nextStep =
                    stepIdx >= 0 && stepIdx < ORDER_STATUS_STEPS.length - 1
                      ? ORDER_STATUS_STEPS[stepIdx + 1]
                      : null;

                  return (
                    <article
                      key={order.id}
                      className="rounded-2xl border border-sky-200/80 bg-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                    >
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                          <span className="font-mono font-bold text-zinc-900">{order.id}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-zinc-800">
                            {order.partnerName || 'KlinExpress 24 Jam'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-700">
                            Kurir {order.courierProviderName || 'GrabExpress'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{order.createdAt}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              order.deliverySpeed === 'express'
                                ? 'text-rose-700 font-semibold'
                                : 'text-zinc-600'
                            }
                          >
                            {order.deliverySpeed === 'express' ? 'Express Kilat' : 'Reguler'}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                          <h2 className="font-display text-lg font-bold text-zinc-900">
                            {order.customerName} — {order.roomNumber}
                          </h2>
                          <span className="text-xs font-mono text-zinc-500">
                            WA: {order.customerPhone}
                          </span>
                        </div>

                        <p className="text-xs text-zinc-600">
                          {order.deliveryAddress} · Jadwal jemput:{' '}
                          <span className="font-medium text-zinc-800">
                            {order.pickupSchedule.date}, {order.pickupSchedule.slotLabel}
                          </span>
                        </p>

                        <p className="text-xs text-zinc-600">
                          Item:{' '}
                          {order.items
                            .map((item) => `${item.serviceName} (${item.quantity} ${item.unit})`)
                            .join(', ')}{' '}
                          ·{' '}
                          <span
                            className={
                              order.paymentStatus === 'pending'
                                ? 'text-rose-700 font-semibold'
                                : 'text-emerald-700 font-semibold'
                            }
                          >
                            {order.paymentStatus === 'pending'
                              ? order.paymentMethod.toLowerCase().includes('cod') ||
                                order.paymentMethod.toLowerCase().includes('bayar di tempat')
                                ? 'Bayar di Tempat (COD)'
                                : 'Menunggu Bayar QRIS'
                              : `${order.paymentMethod} Lunas`}
                          </span>
                        </p>

                        <p className="text-xs text-zinc-600">
                          Driver {order.courierProviderName || 'GrabExpress'}:{' '}
                          <strong className="text-zinc-900">
                            {order.driverName || 'Dimas Pratama'}
                          </strong>{' '}
                          <span className="font-mono text-zinc-500">
                            ({order.driverPlate || 'N 4128 ABG'})
                          </span>{' '}
                          · PIN Serah Terima:{' '}
                          <span className="font-mono font-bold text-rose-700">
                            #{order.handoverPin || '4821'}
                          </span>
                        </p>

                        {order.washPreference && (
                          <p className="text-xs text-zinc-500">
                            Catatan cuci: {order.washPreference}
                          </p>
                        )}

                        {(order.appliedVoucherCode || order.nftKgCovered) && (
                          <p className="text-xs font-semibold text-sky-800">
                            Loyalitas:{' '}
                            {order.nftKgCovered
                              ? `Pass NFT Bulanan (${order.nftKgCovered} kg · ${order.nftPassTokenId || 'Terverifikasi'})`
                              : ''}
                            {order.nftKgCovered && order.appliedVoucherCode ? ' + ' : ''}
                            {order.appliedVoucherCode
                              ? `Voucher ${order.appliedVoucherCode}`
                              : ''}
                          </p>
                        )}

                        {order.customerRating && (
                          <p className="text-xs text-amber-700 font-semibold">
                            Rating Pelanggan: ★ {order.customerRating}.0/5
                            {order.customerReview ? ` — "${order.customerReview}"` : ''}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-zinc-200 shrink-0">
                        <div className="lg:text-right">
                          <p className="text-xs text-zinc-500">
                            Status:{' '}
                            <span
                              className={`font-semibold ${
                                order.status === 'selesai' ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {currentStep.label}
                            </span>
                          </p>
                          <p className="font-mono text-lg font-bold text-zinc-900 tabular-nums mt-0.5">
                            {formatRupiah(order.totalAmount)}
                          </p>
                          {(() => {
                            const b = getOrderPaymentBreakdown(order);
                            return (
                              <p className="text-[11px] font-mono text-zinc-500 tabular-nums mt-0.5">
                                Pemilik {formatRupiah(b.netPartnerAmount)} · Kurir{' '}
                                {order.courierProviderName || 'GrabExpress'} {formatRupiah(b.courierFee)} ·
                                Aplikasi {formatRupiah(b.platformTotalIncome)}
                              </p>
                            );
                          })()}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {order.paymentStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={() => onConfirmPayment(order.id)}
                              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                {order.paymentMethod.toLowerCase().includes('cod') ||
                                order.paymentMethod.toLowerCase().includes('bayar di tempat')
                                  ? 'Konfirmasi COD Lunas'
                                  : 'Konfirmasi QRIS Lunas'}
                              </span>
                            </button>
                          )}

                          {nextStep ? (
                            <button
                              type="button"
                              onClick={() => onAdvanceOrderStatus(order.id)}
                              className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>
                                {order.status === 'diterima'
                                  ? 'Terima & Panggil Driver'
                                  : `Proses: ${nextStep.label}`}
                              </span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Pesanan Selesai</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* View 2: Outlet Saya & Tambah Cabang */}
        {activeSection === 'owner_outlets' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              {editOutlet && (
                <form
                  onSubmit={handleSaveOutletEdit}
                  className="rounded-2xl border border-sky-200/80 bg-white p-6 sm:p-7 space-y-4"
                >
                  <div className="flex items-center justify-between gap-4 pb-3 border-b border-zinc-200">
                    <div>
                      <p className="text-xs font-semibold text-rose-700">Pengaturan Outlet Aktif</p>
                      <h2 className="font-display text-lg font-bold text-zinc-900">
                        Ubah Data &amp; Tarif {editOutlet.name}
                      </h2>
                    </div>
                    <Store className="w-5 h-5 text-rose-600 shrink-0" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="edit-outlet-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                        Nama Outlet Laundry
                      </label>
                      <input
                        id="edit-outlet-name"
                        type="text"
                        required
                        value={editOutlet.name}
                        onChange={(e) => setEditOutlet({ ...editOutlet, name: e.target.value })}
                        className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-outlet-area" className="block text-xs font-semibold text-zinc-700 mb-1">
                        Area / Kecamatan
                      </label>
                      <input
                        id="edit-outlet-area"
                        type="text"
                        required
                        value={editOutlet.area}
                        onChange={(e) => setEditOutlet({ ...editOutlet, area: e.target.value })}
                        className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="edit-outlet-address" className="block text-xs font-semibold text-zinc-700 mb-1">
                      Alamat Lengkap Outlet
                    </label>
                    <input
                      id="edit-outlet-address"
                      type="text"
                      required
                      value={editOutlet.address}
                      onChange={(e) => setEditOutlet({ ...editOutlet, address: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="edit-outlet-hours" className="block text-xs font-semibold text-zinc-700 mb-1">
                        Jam Operasional
                      </label>
                      <input
                        id="edit-outlet-hours"
                        type="text"
                        value={editOutlet.openHours}
                        onChange={(e) => setEditOutlet({ ...editOutlet, openHours: e.target.value })}
                        className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-outlet-price" className="block text-xs font-semibold text-zinc-700 mb-1">
                        Tarif Mulai (Rp/kg)
                      </label>
                      <input
                        id="edit-outlet-price"
                        type="number"
                        min={4000}
                        step={500}
                        value={editOutlet.startingPrice}
                        onChange={(e) =>
                          setEditOutlet({
                            ...editOutlet,
                            startingPrice: Math.max(4000, Number(e.target.value) || 4000),
                          })
                        }
                        className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-outlet-eta" className="block text-xs font-semibold text-zinc-700 mb-1">
                        Estimasi Jemput
                      </label>
                      <input
                        id="edit-outlet-eta"
                        type="text"
                        value={editOutlet.pickupEta}
                        onChange={(e) => setEditOutlet({ ...editOutlet, pickupEta: e.target.value })}
                        className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="edit-outlet-specialty" className="block text-xs font-semibold text-zinc-700 mb-1">
                      Layanan Unggulan Outlet
                    </label>
                    <input
                      id="edit-outlet-specialty"
                      type="text"
                      value={editOutlet.specialty}
                      onChange={(e) => setEditOutlet({ ...editOutlet, specialty: e.target.value })}
                      className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editOutlet.supportsExpress}
                        onChange={(e) =>
                          setEditOutlet({ ...editOutlet, supportsExpress: e.target.checked })
                        }
                        className="w-4 h-4 accent-rose-600"
                      />
                      <span>Aktifkan layanan Express Kilat (6–8 jam)</span>
                    </label>

                    <button
                      type="submit"
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-zinc-900 hover:bg-rose-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      {outletSaved ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Perubahan Tersimpan</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>Simpan Perubahan Outlet</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-zinc-900">
                  Pilih Outlet yang Dikelola ({partners.length} Terdaftar)
                </h3>
                {partners.map((partner) => {
                  const isManaged = partner.id === managedPartner?.id;
                  return (
                    <article
                      key={partner.id}
                      className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isManaged
                          ? 'border-rose-600 bg-white ring-1 ring-rose-600'
                          : 'border-sky-200/80 bg-white'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                          <span className="font-semibold text-zinc-800">{partner.area}</span>
                          <span aria-hidden="true">·</span>
                          <span>{partner.openHours}</span>
                          {partner.supportsExpress && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-rose-700 font-semibold inline-flex items-center gap-1">
                                <Zap className="w-3 h-3" />
                                Express
                              </span>
                            </>
                          )}
                        </div>
                        <p className="font-display text-base font-bold text-zinc-900">
                          {partner.name}
                        </p>
                        <p className="text-xs text-zinc-600 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>{partner.address}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {!isManaged ? (
                          <button
                            type="button"
                            onClick={() =>
                              onSaveProfile({
                                ...profile,
                                managedPartnerId: partner.id,
                                kostName: partner.name,
                              })
                            }
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-rose-600 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Kelola Outlet Ini
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-rose-700 px-2">
                            Sedang Dikelola
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleAddBranch}
              className="lg:col-span-5 rounded-2xl border border-sky-200/80 bg-white p-6 sm:p-7 space-y-4"
            >
              <div className="pb-3 border-b border-zinc-200">
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-rose-600" />
                  <h2 className="font-display text-lg font-bold text-zinc-900">
                    Tambah Cabang / Outlet Baru
                  </h2>
                </div>
                <p className="text-xs text-zinc-600 mt-1">
                  Tambahkan cabang laundry baru agar langsung tampil ke seluruh pelanggan.
                </p>
              </div>

              {branchAddedName && (
                <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    Cabang <strong>{branchAddedName}</strong> berhasil ditambahkan dan langsung
                    aktif dikelola.
                  </span>
                </div>
              )}

              <div>
                <label htmlFor="branch-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nama Cabang Laundry
                </label>
                <input
                  id="branch-name"
                  type="text"
                  required
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="Contoh: KlinExpress Cabang Gajayana"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div>
                <label htmlFor="branch-area" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Area / Kecamatan
                </label>
                <input
                  id="branch-area"
                  type="text"
                  required
                  value={branchArea}
                  onChange={(e) => setBranchArea(e.target.value)}
                  placeholder="Contoh: Lowokwaru"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div>
                <label htmlFor="branch-address" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Alamat Lengkap Cabang
                </label>
                <input
                  id="branch-address"
                  type="text"
                  required
                  value={branchAddress}
                  onChange={(e) => setBranchAddress(e.target.value)}
                  placeholder="Jl. Gajayana No. 88, Malang"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="branch-hours" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Jam Buka
                  </label>
                  <input
                    id="branch-hours"
                    type="text"
                    value={branchHours}
                    onChange={(e) => setBranchHours(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>
                <div>
                  <label htmlFor="branch-price" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Tarif Mulai (Rp/kg)
                  </label>
                  <input
                    id="branch-price"
                    type="number"
                    min={4000}
                    step={500}
                    value={branchPrice}
                    onChange={(e) => setBranchPrice(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="branch-specialty" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Spesialisasi Layanan
                </label>
                <input
                  id="branch-specialty"
                  type="text"
                  value={branchSpecialty}
                  onChange={(e) => setBranchSpecialty(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={branchExpress}
                  onChange={(e) => setBranchExpress(e.target.checked)}
                  className="w-4 h-4 accent-rose-600"
                />
                <span>Mendukung pengerjaan Express Kilat (6–8 jam)</span>
              </label>

              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan &amp; Aktifkan Cabang Baru</span>
              </button>
            </form>
          </div>
        )}

        {/* View 3: QRIS Kasir & Koordinasi Kurir Grab / Gojek */}
        {activeSection === 'owner_qris' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div className="rounded-2xl border border-sky-200/80 bg-white p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-zinc-200">
                  <QrCode className="w-5 h-5 text-rose-600" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-zinc-900">
                      Generator Barcode QRIS Outlet
                    </h2>
                    <p className="text-xs text-zinc-600">
                      Buat barcode QRIS nominal tertentu untuk pelanggan langsung atau pesan WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="owner-qris-amount" className="block text-xs font-semibold text-zinc-700 mb-1">
                      Nominal Tagihan (Rp)
                    </label>
                    <input
                      id="owner-qris-amount"
                      type="number"
                      min={0}
                      step={1000}
                      value={customQrisAmount}
                      onChange={(e) => setCustomQrisAmount(e.target.value)}
                      placeholder="Kosongkan untuk QRIS statis"
                      className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="owner-qris-ref" className="block text-xs font-semibold text-zinc-700 mb-1">
                      Referensi / Nama Pelanggan
                    </label>
                    <input
                      id="owner-qris-ref"
                      type="text"
                      value={customQrisRef}
                      onChange={(e) => setCustomQrisRef(e.target.value)}
                      placeholder="KASIR-OUTLET"
                      className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                </div>
              </div>

              <QrisPaymentCard
                merchantName={managedPartner?.name || 'LaundryExpress Mitra'}
                amount={parsedCustomAmount}
                referenceId={customQrisRef || undefined}
              />
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="rounded-2xl border border-sky-200/80 bg-white p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-zinc-200">
                  <Truck className="w-5 h-5 text-rose-600" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-zinc-900">
                      Integrasi Kurir GrabExpress &amp; Gojek
                    </h2>
                    <p className="text-xs text-zinc-600">
                      Penjemputan dan pengantaran cucian ditangani mitra kurir GrabExpress dan GoSend.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {COURIER_PARTNERS.map((courier) => {
                    const count = courier.id === 'grab' ? grabCount : gojekCount;
                    return (
                      <div
                        key={courier.id}
                        className="p-4 rounded-xl border border-sky-200/80 bg-sky-50/50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-zinc-900">
                            {courier.name}
                          </span>
                          <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                            {count} order · {formatRupiah(courier.fee)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 mt-1">{courier.desc}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <p className="text-xs font-semibold text-zinc-700 mb-2">
                    Slot Penjemputan Aktif Outlet
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {PICKUP_SLOTS.map((slot) => (
                      <div
                        key={slot.id}
                        className="p-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70"
                      >
                        <p className="font-mono font-semibold text-zinc-900 tabular-nums">
                          {slot.label}
                        </p>
                        <p className="text-zinc-500 mt-0.5">{slot.sub}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-sky-200/80 bg-white p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200">
                  <h3 className="font-display text-base font-bold text-zinc-900">
                    Antrean Serah-Terima Driver ({courierDispatchOrders.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('mitra')}
                    className="text-xs font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
                  >
                    Lihat Semua Order →
                  </button>
                </div>

                {courierDispatchOrders.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4 text-center">
                    Tidak ada order yang sedang menunggu jemput atau pengantaran driver saat ini.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {courierDispatchOrders.map((order) => {
                      const stepIdx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);
                      const nextStep =
                        stepIdx >= 0 && stepIdx < ORDER_STATUS_STEPS.length - 1
                          ? ORDER_STATUS_STEPS[stepIdx + 1]
                          : null;

                      return (
                        <div
                          key={order.id}
                          className="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-mono font-bold text-zinc-900">
                              {order.id} · {order.courierProviderName || 'GrabExpress'}
                            </p>
                            <p className="text-xs text-zinc-700 mt-0.5 truncate">
                              {order.customerName} ({order.roomNumber}) ·{' '}
                              {order.pickupSchedule.slotLabel}
                            </p>
                          </div>
                          {nextStep && (
                            <button
                              type="button"
                              onClick={() => onAdvanceOrderStatus(order.id)}
                              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {nextStep.label}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* View 4: Akun Pemilik */}
        {activeSection === 'profil' && (
          <div className="space-y-8">
            <div className="rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md overflow-hidden card-elevated">
              <div className="relative h-28 sm:h-36 w-full bg-gradient-to-r from-sky-700 via-sky-600 to-rose-600 overflow-hidden">
                <img
                  src={VISUAL_ASSETS.heroStudio}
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
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 relative z-10 pb-5 border-b border-zinc-200/80">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-600 to-slate-900 text-white font-display font-extrabold text-2xl flex items-center justify-center border-4 border-white shadow-md shrink-0">
                      {(profile.name || 'P')[0]?.toUpperCase() || 'P'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                        <span className="font-semibold text-rose-700">Profil Pemilik Usaha Laundry</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{profile.phone}</span>
                      </div>
                      <h2 className="font-display text-2xl font-bold text-zinc-900 truncate mt-0.5">
                        {profile.name}
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-600 mt-0.5 truncate">
                        Mengelola: <strong className="text-zinc-900">{managedPartner?.name || 'Outlet Laundry'}</strong>{' '}
                        {managedPartner ? `(${managedPartner.area})` : ''}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onLogout}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-zinc-200 bg-white hover:border-rose-300 hover:bg-rose-50/50 text-xs sm:text-sm font-semibold text-zinc-700 hover:text-rose-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar Akun</span>
                  </button>
                </div>

                <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <p className="text-zinc-500">Total Pesanan Outlet</p>
                    <p className="font-mono text-sm font-bold text-zinc-900 tabular-nums mt-0.5">
                      {ownerScopedOrders.length} transaksi ({metrics.activeOrdersCount} aktif)
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Hak Bersih Pemilik</p>
                    <p className="font-mono text-sm font-bold text-emerald-700 tabular-nums mt-0.5">
                      {formatRupiah(metrics.totalNetPartner)}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Cabang Terdaftar</p>
                    <p className="font-mono text-sm font-bold text-zinc-900 tabular-nums mt-0.5">
                      {partners.length} outlet aktif
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSaveOwnerProfile}
              className="rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md p-6 sm:p-8 space-y-5 card-elevated"
            >
                <div className="pb-3 border-b border-zinc-200">
                  <p className="text-xs font-semibold text-rose-700">Profil Pengelola Usaha</p>
                  <h3 className="font-display text-lg font-bold text-zinc-900">
                    Informasi Akun &amp; Outlet Utama
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="owner-prof-name" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      Nama Pemilik / Admin Outlet
                    </label>
                    <input
                      id="owner-prof-name"
                      type="text"
                      required
                      value={ownerForm.name}
                      onChange={(e) => setOwnerForm({ ...ownerForm, name: e.target.value })}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="owner-prof-phone" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      Nomor WhatsApp Outlet
                    </label>
                    <input
                      id="owner-prof-phone"
                      type="tel"
                      required
                      value={ownerForm.phone}
                      onChange={(e) => setOwnerForm({ ...ownerForm, phone: e.target.value })}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="owner-prof-outlet" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Outlet Utama Dikelola
                  </label>
                  <select
                    id="owner-prof-outlet"
                    value={ownerForm.managedPartnerId || managedPartner?.id || ''}
                    onChange={(e) => {
                      const selected = partners.find((p) => p.id === e.target.value);
                      setOwnerForm({
                        ...ownerForm,
                        managedPartnerId: e.target.value,
                        kostName: selected ? selected.name : ownerForm.kostName,
                        address: selected ? selected.address : ownerForm.address,
                      });
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  >
                    {partners.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.area})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="owner-prof-note" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Catatan Operasional Penjemputan Driver
                  </label>
                  <input
                    id="owner-prof-note"
                    type="text"
                    value={ownerForm.courierNote}
                    onChange={(e) => setOwnerForm({ ...ownerForm, courierNote: e.target.value })}
                    placeholder="Contoh: Driver GrabExpress/Gojek bisa masuk ke area parkir depan outlet."
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[46px] px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
                  >
                    {profileSaved ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Akun Pemilik Tersimpan</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Simpan Profil Pemilik</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
          </div>
        )}
      </div>
    </section>
  );
};
