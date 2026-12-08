import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Play,
  Plus,
  QrCode,
  Search,
  Store,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { ORDER_STATUS_STEPS, formatRupiah } from '../data/services';
import { LaundryPartner, Order } from '../types/laundry';
import { ActiveSection } from './Navbar';
import { QrisPaymentCard } from './QrisPaymentCard';

interface PartnerPortalPageProps {
  partners: LaundryPartner[];
  orders: Order[];
  managedPartnerId?: string;
  onAdvanceOrderStatus: (orderId: string) => void;
  onTogglePartnerActive: (partnerId: string) => void;
  onRegisterPartner: (partner: LaundryPartner) => void;
  onNavigate?: (section: ActiveSection) => void;
}

type PortalTab = 'orders' | 'outlets';
type OrderFilterStatus = 'all' | 'pickup' | 'processing' | 'delivery' | 'done';

export const PartnerPortalPage: React.FC<PartnerPortalPageProps> = ({
  partners,
  orders,
  managedPartnerId,
  onAdvanceOrderStatus,
  onTogglePartnerActive,
  onRegisterPartner,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<PortalTab>('orders');
  const [selectedPartnerFilter, setSelectedPartnerFilter] = useState<string>(
    managedPartnerId || 'all'
  );
  const [statusFilter, setStatusFilter] = useState<OrderFilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // New laundry partner registration form
  const [bizName, setBizName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [openHours, setOpenHours] = useState('07:30 – 22:00 WIB');
  const [startingPrice, setStartingPrice] = useState('7000');
  const [specialty, setSpecialty] = useState('Cuci Kiloan, Satuan & Antar-Jemput');
  const [supportsExpress, setSupportsExpress] = useState(true);
  const [registerSuccess, setRegisterSuccess] = useState<string | null>(null);
  const [qrisPreviewPartner, setQrisPreviewPartner] = useState<LaundryPartner | null>(null);

  const metrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'selesai');
    const expressActive = activeOrders.filter((o) => o.deliverySpeed === 'express');
    const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
    return {
      totalPartners: partners.length,
      activePartners: partners.filter((p) => p.isActive).length,
      activeOrdersCount: activeOrders.length,
      expressActiveCount: expressActive.length,
      totalRevenue,
    };
  }, [partners, orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (selectedPartnerFilter !== 'all') {
        const orderPartner = order.partnerId || 'mitra-klinexpress';
        if (orderPartner !== selectedPartnerFilter) return false;
      }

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
        const matchPartner = (order.partnerName || '').toLowerCase().includes(q);
        if (!matchId && !matchCust && !matchPartner) return false;
      }

      return true;
    });
  }, [orders, selectedPartnerFilter, statusFilter, searchQuery]);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim() || !ownerName.trim() || !area.trim() || !address.trim()) {
      return;
    }

    const parsedPrice = Math.max(4000, Number(startingPrice) || 7000);
    const newPartner: LaundryPartner = {
      id: `mitra-${Date.now()}`,
      name: bizName.trim(),
      ownerName: ownerName.trim(),
      area: area.trim(),
      address: address.trim(),
      openHours: openHours.trim() || '08:00 – 21:00 WIB',
      supportsExpress,
      pickupEta: 'Jemput ±20 mnt',
      startingPrice: parsedPrice,
      completedOrders: 0,
      specialty: specialty.trim() || 'Layanan Cuci Kiloan & Satuan',
      isActive: true,
    };

    onRegisterPartner(newPartner);
    setRegisterSuccess(newPartner.name);
    setBizName('');
    setOwnerName('');
    setArea('');
    setAddress('');
    window.setTimeout(() => setRegisterSuccess(null), 4000);
  };

  return (
    <section
      id="mitra"
      className="min-h-[calc(100vh-12rem)] py-10 sm:py-14 bg-sky-50/80"
    >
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

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold text-rose-700 mb-1.5">
              05. Portal Mitra &amp; Pemilik Laundry
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
              Kelola Pesanan Masuk &amp; Gabung Sebagai Mitra Laundry
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 mt-2 max-w-2xl">
              LaundryExpress menghubungkan semua pemilik usaha laundry dengan pelanggan sekitar.
              Pemilik usaha dapat menerima order jemput-antar, memperbarui status cucian otomatis,
              dan mendaftarkan outlet baru di sini.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Menu Portal Mitra Laundry"
            className="flex items-center gap-1 p-1 bg-sky-100/90 rounded-xl w-fit shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              onClick={() => setActiveTab('orders')}
              className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Kelola Pesanan Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'outlets'}
              onClick={() => setActiveTab('outlets')}
              className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'outlets'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Outlet &amp; Daftar Mitra
            </button>
          </div>
        </div>

        {/* Operational summary row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl border border-sky-200/80 bg-white p-5">
            <p className="text-xs text-zinc-500">Mitra Laundry Aktif</p>
            <p className="font-mono text-2xl font-bold text-zinc-900 tabular-nums mt-1">
              {metrics.activePartners} / {metrics.totalPartners}
            </p>
            <p className="text-xs text-zinc-500 mt-1">Outlet siap menerima order</p>
          </div>

          <div className="rounded-2xl border border-sky-200/80 bg-white p-5">
            <p className="text-xs text-zinc-500">Pesanan Sedang Diproses</p>
            <p className="font-mono text-2xl font-bold text-zinc-900 tabular-nums mt-1">
              {metrics.activeOrdersCount}
            </p>
            <p className="text-xs text-zinc-500 mt-1">Antrean pickup hingga antar</p>
          </div>

          <div className="rounded-2xl border border-sky-200/80 bg-white p-5">
            <p className="text-xs text-zinc-500">Prioritas Express Kilat</p>
            <p className="font-mono text-2xl font-bold text-rose-700 tabular-nums mt-1">
              {metrics.expressActiveCount}
            </p>
            <p className="text-xs text-zinc-500 mt-1">Target selesai 6–8 jam</p>
          </div>

          <div className="rounded-2xl border border-sky-200/80 bg-white p-5">
            <p className="text-xs text-zinc-500">Total Nilai Transaksi</p>
            <p className="font-mono text-2xl font-bold text-zinc-900 tabular-nums mt-1">
              {formatRupiah(metrics.totalRevenue)}
            </p>
            <p className="text-xs text-zinc-500 mt-1">Akumulasi pesanan masuk</p>
          </div>
        </div>

        {activeTab === 'orders' ? (
          <div className="space-y-6">
            {/* Filter Controls */}
            <div className="rounded-2xl border border-sky-200/80 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari ID order, pelanggan, mitra..."
                    aria-label="Cari pesanan masuk"
                    className="w-full min-h-[40px] pl-10 pr-3 rounded-xl border border-zinc-300 bg-white text-xs sm:text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>

                <select
                  aria-label="Filter berdasarkan outlet laundry"
                  value={selectedPartnerFilter}
                  onChange={(e) => setSelectedPartnerFilter(e.target.value)}
                  className="min-h-[40px] px-3.5 rounded-xl border border-zinc-300 bg-white text-xs sm:text-sm font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                >
                  <option value="all">Semua Mitra Laundry</option>
                  {partners.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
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
                  Tidak Ada Pesanan yang Cocok
                </h2>
                <p className="text-sm text-zinc-600 mt-1 mb-5">
                  Belum ada pesanan masuk pada filter mitra atau status yang dipilih.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPartnerFilter('all');
                    setStatusFilter('all');
                    setSearchQuery('');
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-zinc-900 hover:bg-rose-600 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  Reset Filter Pesanan
                </button>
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
                      <div className="space-y-2.5 flex-1 min-w-0">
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

                        <div className="text-xs text-zinc-600">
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
                              ? 'Menunggu QRIS'
                              : `${order.paymentMethod} Lunas`}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-zinc-200 shrink-0">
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
                        </div>

                        {nextStep ? (
                          <button
                            type="button"
                            onClick={() => onAdvanceOrderStatus(order.id)}
                            className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Proses: {nextStep.label}</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Pesanan Selesai</span>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Existing Laundry Partners */}
            <div className="lg:col-span-7 space-y-4">
              {partners.map((partner) => (
                <article
                  key={partner.id}
                  className="rounded-2xl border border-sky-200/80 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span className="font-semibold text-zinc-800">{partner.area}</span>
                      <span aria-hidden="true">·</span>
                      <span>Pemilik: {partner.ownerName}</span>
                      {partner.supportsExpress && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-rose-700 font-semibold inline-flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            Dukung Express
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="font-display text-lg font-bold text-zinc-900">
                      {partner.name}
                    </h2>

                    <p className="text-xs text-zinc-600 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span>{partner.address}</span>
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        {partner.openHours}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-zinc-700 font-medium">
                        Mulai {formatRupiah(partner.startingPrice)}/kg
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {partner.completedOrders} order selesai
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex sm:flex-col items-center sm:items-end gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        partner.isActive ? 'text-emerald-700' : 'text-zinc-500'
                      }`}
                    >
                      {partner.isActive ? 'Aktif Menerima Order' : 'Tutup Sementara'}
                    </span>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setQrisPreviewPartner(partner)}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5 text-rose-600" />
                        <span>Barcode QRIS</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onTogglePartnerActive(partner.id)}
                        className={`min-h-[40px] px-4 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          partner.isActive
                            ? 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700'
                            : 'border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700'
                        }`}
                      >
                        {partner.isActive ? 'Tutup Sementara' : 'Aktifkan Outlet'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Register New Laundry Partner Form */}
            <form
              onSubmit={handleRegisterSubmit}
              className="lg:col-span-5 rounded-2xl border border-sky-200/80 bg-white p-6 sm:p-7 space-y-4"
            >
              <div className="pb-3 border-b border-zinc-200">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-rose-600" />
                  <h2 className="font-display text-lg font-bold text-zinc-900">
                    Daftarkan Usaha Laundry Baru
                  </h2>
                </div>
                <p className="text-xs text-zinc-600 mt-1">
                  Pemilik laundry mana pun dapat bergabung agar outlet tampil di katalog pelanggan.
                </p>
              </div>

              {registerSuccess && (
                <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>{registerSuccess}</strong> berhasil terdaftar sebagai mitra dan langsung
                    tersedia untuk dipilih pelanggan di Halaman Layanan.
                  </span>
                </div>
              )}

              <div>
                <label htmlFor="mitra-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nama Usaha Laundry
                </label>
                <input
                  id="mitra-name"
                  type="text"
                  required
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder="Contoh: Laundry Sejahtera"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="mitra-owner"
                    className="block text-xs font-semibold text-zinc-700 mb-1"
                  >
                    Nama Pemilik
                  </label>
                  <input
                    id="mitra-owner"
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Contoh: Pak Budi"
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mitra-area"
                    className="block text-xs font-semibold text-zinc-700 mb-1"
                  >
                    Area / Kecamatan
                  </label>
                  <input
                    id="mitra-area"
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Contoh: Lowokwaru"
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mitra-address"
                  className="block text-xs font-semibold text-zinc-700 mb-1"
                >
                  Alamat Lengkap Outlet
                </label>
                <input
                  id="mitra-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jl. Gajayana No. 45, Malang"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="mitra-hours"
                    className="block text-xs font-semibold text-zinc-700 mb-1"
                  >
                    Jam Operasional
                  </label>
                  <input
                    id="mitra-hours"
                    type="text"
                    value={openHours}
                    onChange={(e) => setOpenHours(e.target.value)}
                    placeholder="07:30 – 22:00 WIB"
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mitra-price"
                    className="block text-xs font-semibold text-zinc-700 mb-1"
                  >
                    Tarif Mulai (Rp/kg)
                  </label>
                  <input
                    id="mitra-price"
                    type="number"
                    min={4000}
                    step={500}
                    value={startingPrice}
                    onChange={(e) => setStartingPrice(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mitra-specialty"
                  className="block text-xs font-semibold text-zinc-700 mb-1"
                >
                  Keunggulan / Spesialisasi Outlet
                </label>
                <input
                  id="mitra-specialty"
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Cuci Kiloan, Satuan & Antar-Jemput"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-zinc-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={supportsExpress}
                  onChange={(e) => setSupportsExpress(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-rose-600"
                />
                <span>Outlet melayani pengerjaan Express Kilat (6–8 jam)</span>
              </label>

              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Daftarkan Mitra Laundry</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {qrisPreviewPartner && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Barcode QRIS ${qrisPreviewPartner.name}`}
          onClick={() => setQrisPreviewPartner(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white border border-zinc-200 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-zinc-200">
              <div>
                <p className="text-xs font-semibold text-rose-700">QRIS Kasir Outlet Mitra</p>
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  {qrisPreviewPartner.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup modal QRIS outlet"
                onClick={() => setQrisPreviewPartner(null)}
                className="min-w-[40px] min-h-[40px] rounded-lg hover:bg-zinc-100 flex items-center justify-center text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <QrisPaymentCard
              merchantName={qrisPreviewPartner.name}
              referenceId={qrisPreviewPartner.id.toUpperCase()}
            />

            <p className="text-xs text-zinc-500">
              Pemilik outlet dapat mengunduh barcode QRIS ini untuk ditempel di meja kasir atau
              ditunjukkan langsung saat kurir GrabExpress / GoSend mengantar cucian.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
