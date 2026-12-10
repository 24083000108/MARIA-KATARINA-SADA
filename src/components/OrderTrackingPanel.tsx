import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Clock,
  KeyRound,
  MessageSquare,
  PackageCheck,
  Play,
  Plus,
  QrCode,
  Send,
  Star,
  Truck,
} from 'lucide-react';
import { ORDER_STATUS_STEPS, formatRupiah, getOrderPaymentBreakdown } from '../data/services';
import { VISUAL_ASSETS } from '../data/visualAssets';
import { Order, WashReminder } from '../types/laundry';
import { ActiveSection } from './Navbar';
import { QrisPaymentCard } from './QrisPaymentCard';

interface OrderTrackingPanelProps {
  orders: Order[];
  selectedOrderId: string;
  onSelectOrder: (orderId: string) => void;
  onAdvanceOrderStatus: (orderId: string) => void;
  onConfirmPayment: (orderId: string) => void;
  onConfirmReceived: (orderId: string) => void;
  onRateOrder?: (orderId: string, rating: number, review: string) => void;
  reminder: WashReminder;
  onUpdateReminder: (next: WashReminder) => void;
  onGoToServices: () => void;
  onNavigate?: (section: ActiveSection) => void;
}

export const OrderTrackingPanel: React.FC<OrderTrackingPanelProps> = ({
  orders,
  selectedOrderId,
  onSelectOrder,
  onAdvanceOrderStatus,
  onConfirmPayment,
  onConfirmReceived,
  onRateOrder,
  reminder,
  onUpdateReminder,
  onGoToServices,
  onNavigate,
}) => {
  const [showQrisPanel, setShowQrisPanel] = useState<boolean>(false);
  const [showDriverChat, setShowDriverChat] = useState<boolean>(false);
  const [driverMessage, setDriverMessage] = useState<string>('');
  const [driverChatLog, setDriverChatLog] = useState<
    { id: string; sender: 'Pelanggan' | 'Driver'; text: string }[]
  >([]);
  const [pendingRating, setPendingRating] = useState<number>(5);
  const [pendingReview, setPendingReview] = useState<string>('');

  useEffect(() => {
    setShowQrisPanel(false);
    setShowDriverChat(false);
    setDriverChatLog([]);
    setDriverMessage('');
    setPendingRating(5);
    setPendingReview('');
  }, [selectedOrderId]);

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];

  const currentStepIndex = activeOrder
    ? ORDER_STATUS_STEPS.findIndex((s) => s.key === activeOrder.status)
    : 0;

  const isPaymentPending = activeOrder?.paymentStatus === 'pending';
  const isCodPayment =
    activeOrder?.paymentMethod?.toLowerCase().includes('cod') ||
    activeOrder?.paymentMethod?.toLowerCase().includes('bayar di tempat') ||
    false;
  const breakdown = activeOrder ? getOrderPaymentBreakdown(activeOrder) : null;

  return (
    <section id="tracking" className="min-h-[calc(100vh-12rem)] py-10 sm:py-14">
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
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-rose-700 mb-1.5">
              03. Order Tracking &amp; Notifikasi Real-Time
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
              Pantau Progres Cucian &amp; Kurir GrabExpress / Gojek
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 mt-2 max-w-2xl">
              Setiap tahapan dari penjemputan kurir GrabExpress / GoSend, pencucian, setrika, hingga
              pengantaran kembali tercatat bertahap beserta barcode QRIS dan notifikasi otomatis.
            </p>
          </div>

          {orders.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {orders.map((order) => {
                const isSelected = order.id === activeOrder?.id;
                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => onSelectOrder(order.id)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-mono font-semibold transition-all cursor-pointer tabular-nums ${
                      isSelected
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    {order.id} · {order.status === 'selesai' ? 'Selesai' : 'Aktif'}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onGoToServices}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Pesanan Baru</span>
              </button>
            </div>
          )}
        </div>

        {!activeOrder ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
            <Truck className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-zinc-900">
              Belum Ada Pesanan Laundry
            </h3>
            <p className="text-sm text-zinc-600 mt-1 mb-5">
              Pilih layanan kiloan, satuan, atau Express kilat untuk mulai memantau progres cucian.
            </p>
            <button
              type="button"
              onClick={onGoToServices}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 cursor-pointer"
            >
              Pilih Layanan Sekarang
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md p-6 sm:p-7 card-elevated">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-200">
                  <div className="flex items-start gap-4">
                    <img
                      src={VISUAL_ASSETS.courierDelivery}
                      alt={`Kurir ${activeOrder.courierProviderName || 'GrabExpress'}`}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-2xl object-cover border border-sky-200/80 hidden sm:block shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                        <span className="font-mono font-semibold text-zinc-900">{activeOrder.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-zinc-800">
                          {activeOrder.partnerName || 'KlinExpress 24 Jam'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-700">
                          Kurir {activeOrder.courierProviderName || 'GrabExpress'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{activeOrder.createdAt}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            activeOrder.deliverySpeed === 'express'
                              ? 'text-rose-700 font-semibold'
                              : 'text-zinc-700 font-medium'
                          }
                        >
                          {activeOrder.deliverySpeed === 'express'
                            ? 'Laundry Express Kilat'
                            : 'Layanan Reguler'}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-zinc-900 mt-1.5">
                        {ORDER_STATUS_STEPS[currentStepIndex]?.label}
                      </h3>
                      <p className="text-sm text-zinc-600 mt-0.5">
                        {activeOrder.estimatedCompletion}
                      </p>
                    </div>
                  </div>

                  {activeOrder.status !== 'selesai' && (
                    <button
                      type="button"
                      onClick={() => onAdvanceOrderStatus(activeOrder.id)}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Simulasikan Tahap Berikutnya</span>
                    </button>
                  )}
                </div>

                <div className="py-6">
                  <ol className="space-y-0">
                    {ORDER_STATUS_STEPS.map((step, idx) => {
                      const isDone = idx < currentStepIndex || activeOrder.status === 'selesai';
                      const isCurrent = idx === currentStepIndex && activeOrder.status !== 'selesai';
                      const isLast = idx === ORDER_STATUS_STEPS.length - 1;
                      return (
                        <li key={step.key} className="flex items-stretch gap-4">
                          <div className="flex flex-col items-center shrink-0">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-mono font-bold border ${
                                isDone
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : isCurrent
                                    ? 'bg-rose-600 border-rose-600 text-white'
                                    : 'bg-zinc-50 border-zinc-300 text-zinc-400'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <span>{idx + 1}</span>
                              )}
                            </div>
                            {!isLast && (
                              <div
                                aria-hidden="true"
                                className={`w-0.5 flex-1 min-h-[20px] my-1 ${
                                  isDone ? 'bg-emerald-500' : 'bg-zinc-200'
                                }`}
                              />
                            )}
                          </div>
                          <div className={`flex-1 pt-0.5 ${!isLast ? 'pb-5' : ''}`}>
                            <div className="flex items-center justify-between gap-2">
                              <p
                                className={`text-sm font-semibold ${
                                  isCurrent
                                    ? 'text-rose-700'
                                    : isDone
                                      ? 'text-zinc-900'
                                      : 'text-zinc-400'
                                }`}
                              >
                                {step.label}
                              </p>
                              <span className="text-xs font-mono text-zinc-500">
                                {isDone ? 'Selesai' : isCurrent ? 'Sedang Berjalan' : 'Menunggu'}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-500 mt-0.5">{step.shortDesc}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {activeOrder.status === 'diantar' && !activeOrder.confirmedReceived && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-emerald-950">
                        Cucian telah tiba di {activeOrder.roomNumber}?
                      </p>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        Periksa kelengkapan pakaian lalu konfirmasi penerimaan di bawah ini.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onConfirmReceived(activeOrder.id)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <PackageCheck className="w-4 h-4" />
                      <span>Konfirmasi Pakaian Diterima</span>
                    </button>
                  </div>
                )}

                  {activeOrder.status === 'selesai' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <p className="text-sm text-zinc-700">
                        Pesanan selesai dan pakaian bersih telah diterima lengkap di{' '}
                        <strong className="text-zinc-900">{activeOrder.roomNumber}</strong>.
                      </p>
                    </div>

                    {onRateOrder && (
                      <div className="p-4 rounded-2xl border border-amber-200/80 bg-amber-50/40 space-y-3">
                        {activeOrder.customerRating ? (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold text-zinc-900">
                                Ulasan Anda untuk {activeOrder.partnerName} &amp; Kurir{' '}
                                {activeOrder.courierProviderName || 'GrabExpress'}
                              </p>
                              {activeOrder.customerReview && (
                                <p className="text-xs text-zinc-600 mt-0.5">
                                  "{activeOrder.customerReview}"
                                </p>
                              )}
                            </div>
                            <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-amber-600 tabular-nums">
                              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                              {activeOrder.customerRating}.0 / 5
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-zinc-900">
                                Beri Rating Outlet &amp; Kurir {activeOrder.courierProviderName || 'GrabExpress'}
                              </p>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    aria-label={`Beri ${star} bintang`}
                                    onClick={() => setPendingRating(star)}
                                    className="p-1 cursor-pointer"
                                  >
                                    <Star
                                      className={`w-5 h-5 transition-colors ${
                                        star <= pendingRating
                                          ? 'fill-amber-500 text-amber-500'
                                          : 'text-zinc-300'
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                value={pendingReview}
                                onChange={(e) => setPendingReview(e.target.value)}
                                placeholder="Tulis ulasan singkat (opsional)..."
                                className="flex-1 min-h-[38px] px-3 rounded-xl border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  onRateOrder(activeOrder.id, pendingRating, pendingReview.trim())
                                }
                                className="min-h-[38px] px-4 rounded-xl bg-zinc-900 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                              >
                                Kirim Rating
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Connected Driver & Handover PIN Card (GrabFood / ShopeeFood style) */}
                <div className="mt-6 p-4 rounded-2xl border border-sky-200/80 bg-sky-50/50 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-600 to-sky-600 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                        {(activeOrder.driverName || 'DP')
                          .split(' ')
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="font-semibold text-emerald-700">
                            Driver {activeOrder.courierProviderName || 'GrabExpress'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 font-mono font-semibold text-amber-600 tabular-nums">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {(activeOrder.driverRating ?? 4.9).toFixed(1)}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-zinc-900 truncate">
                          {activeOrder.driverName || 'Dimas Pratama'} ·{' '}
                          <span className="font-mono font-semibold text-zinc-600">
                            {activeOrder.driverPlate || 'N 4128 ABG'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-right">
                        <p className="text-[10px] font-medium text-zinc-500 flex items-center gap-1 justify-end">
                          <KeyRound className="w-3 h-3 text-rose-600" />
                          <span>PIN Serah Terima</span>
                        </p>
                        <p className="font-mono text-sm font-bold text-zinc-900 tabular-nums">
                          #{activeOrder.handoverPin || '4821'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowDriverChat((prev) => !prev)}
                        className="min-h-[40px] px-3 py-2 rounded-xl border border-zinc-200 bg-white hover:border-rose-300 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-rose-600" />
                        <span>Chat Driver</span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-sky-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-600">
                    <span>
                      Rute: <strong className="text-zinc-900">{activeOrder.roomNumber}</strong> ↔{' '}
                      <strong className="text-zinc-900">
                        {activeOrder.partnerName || 'Outlet Mitra'}
                      </strong>
                    </span>
                    <span>Tunjukkan PIN ke driver &amp; outlet agar cucian tidak tertukar</span>
                  </div>

                  {showDriverChat && (
                    <div className="pt-3 border-t border-sky-200/70 space-y-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          'Saya sudah di depan gerbang',
                          'Titip ke pos penjaga jika hujan',
                          'Tolong konfirmasi berat timbangan ya Pak',
                        ].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              const id = String(Date.now());
                              setDriverChatLog((prev) => [
                                ...prev,
                                { id: `c-${id}`, sender: 'Pelanggan', text: preset },
                                {
                                  id: `d-${id}`,
                                  sender: 'Driver',
                                  text: `Siap Kak, pesanan menuju ${activeOrder.partnerName || 'outlet'} terpantau aman.`,
                                },
                              ]);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white border border-sky-200 hover:border-rose-300 text-[11px] text-zinc-700 cursor-pointer"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>

                      {driverChatLog.length > 0 && (
                        <div className="space-y-1.5 max-h-32 overflow-y-auto p-2.5 rounded-xl bg-white border border-sky-200/70 text-xs">
                          {driverChatLog.map((msg) => (
                            <div
                              key={msg.id}
                              className={
                                msg.sender === 'Pelanggan' ? 'text-right text-zinc-900' : 'text-left text-emerald-800'
                              }
                            >
                              <span className="font-semibold">{msg.sender}: </span>
                              <span>{msg.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!driverMessage.trim()) return;
                          const text = driverMessage.trim();
                          const id = String(Date.now());
                          setDriverChatLog((prev) => [
                            ...prev,
                            { id: `c-${id}`, sender: 'Pelanggan', text },
                            {
                              id: `d-${id}`,
                              sender: 'Driver',
                              text: `Baik Kak, pesan "${text}" sudah saya terima.`,
                            },
                          ]);
                          setDriverMessage('');
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={driverMessage}
                          onChange={(e) => setDriverMessage(e.target.value)}
                          placeholder={`Kirim pesan ke ${activeOrder.driverName || 'driver'}...`}
                          className="flex-1 min-h-[36px] px-3 rounded-xl border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                        />
                        <button
                          type="submit"
                          aria-label="Kirim pesan ke driver"
                          className="min-h-[36px] px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Kirim</span>
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-5 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-zinc-500 mb-1">Alamat &amp; Kurir Jemput-Antar</p>
                    <p className="font-semibold text-zinc-900">
                      {activeOrder.customerName} · {activeOrder.roomNumber}
                    </p>
                    <p className="text-xs text-zinc-600 mt-0.5">{activeOrder.deliveryAddress}</p>
                    <p className="text-xs text-zinc-600 mt-1">
                      Armada: <strong className="text-zinc-900">{activeOrder.courierProviderName || 'GrabExpress'}</strong>
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Jadwal Jemput: {activeOrder.pickupSchedule.date},{' '}
                      {activeOrder.pickupSchedule.slotLabel}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-zinc-500 mb-1">Rincian Item &amp; Pembayaran</p>
                    <ul className="space-y-1 text-xs text-zinc-700">
                      {activeOrder.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span>
                            {item.serviceName} ({item.quantity} {item.unit})
                          </span>
                          <span className="font-mono tabular-nums">
                            {formatRupiah(item.subtotal)}
                          </span>
                        </li>
                      ))}
                      {breakdown && (
                        <li className="flex justify-between gap-2 text-zinc-600">
                          <span>
                            Ongkos Kurir {activeOrder.courierProviderName || 'GrabExpress'}
                          </span>
                          <span className="font-mono tabular-nums">
                            {breakdown.courierFee > 0
                              ? formatRupiah(breakdown.courierFee)
                              : 'Rp 0 (Antar sendiri)'}
                          </span>
                        </li>
                      )}
                      {breakdown && breakdown.platformFee > 0 && (
                        <li className="flex justify-between gap-2 text-zinc-500">
                          <span>Biaya Layanan Aplikasi</span>
                          <span className="font-mono tabular-nums">
                            {formatRupiah(breakdown.platformFee)}
                          </span>
                        </li>
                      )}
                      {breakdown && breakdown.loyaltyDiscount > 0 && (
                        <li className="flex justify-between gap-2 text-emerald-700 font-semibold">
                          <span>
                            Diskon Loyalitas
                            {activeOrder.nftKgCovered
                              ? ` (Pass NFT ${activeOrder.nftKgCovered} kg)`
                              : activeOrder.appliedVoucherCode
                                ? ` (${activeOrder.appliedVoucherCode})`
                                : ''}
                          </span>
                          <span className="font-mono tabular-nums">
                            -{formatRupiah(breakdown.loyaltyDiscount)}
                          </span>
                        </li>
                      )}
                      {activeOrder.tokenRewardEarned && activeOrder.tokenRewardEarned > 0 && (
                        <li className="flex justify-between gap-2 text-amber-700 font-semibold">
                          <span>Reward Token Loyalitas</span>
                          <span className="font-mono tabular-nums">
                            +{activeOrder.tokenRewardEarned} $LXP
                          </span>
                        </li>
                      )}
                    </ul>
                    <div className="mt-2 pt-2 border-t border-zinc-200 flex items-center justify-between font-semibold text-zinc-900">
                      <span className="text-xs">
                        Total ({activeOrder.paymentMethod})
                      </span>
                      <span className="font-mono text-sm tabular-nums">
                        {formatRupiah(activeOrder.totalAmount)}
                      </span>
                    </div>

                    {breakdown && (
                      <div className="mt-2.5 rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 space-y-1 text-[11px] text-zinc-600">
                        <p className="font-semibold text-zinc-700">Alokasi Pembayaran 3 Pihak:</p>
                        <div className="flex justify-between gap-2">
                          <span>
                            Outlet {activeOrder.partnerName || 'Mitra Laundry'} (net 92%)
                          </span>
                          <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                            {formatRupiah(breakdown.netPartnerAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>Kurir {activeOrder.courierProviderName || 'GrabExpress'}</span>
                          <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                            {formatRupiah(breakdown.courierFee)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>Aplikasi LaundryExpress ({formatRupiah(breakdown.platformFee)} + komisi 8%)</span>
                          <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                            {formatRupiah(breakdown.platformTotalIncome)}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          isPaymentPending ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {isPaymentPending
                          ? isCodPayment
                            ? 'Status: Bayar di Tempat (COD) saat kurir tiba'
                            : 'Status: Menunggu Scan QRIS'
                          : 'Status: Lunas'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowQrisPanel((prev) => !prev)}
                        className="text-xs font-semibold text-rose-700 hover:text-rose-800 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>
                          {(isPaymentPending && !isCodPayment) || showQrisPanel
                            ? 'Sembunyikan Barcode QRIS'
                            : isCodPayment
                              ? 'Beralih Bayar QRIS'
                              : 'Tampilkan Barcode QRIS'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {isPaymentPending && isCodPayment && !showQrisPanel && (
                <div className="rounded-3xl border border-emerald-200 bg-white/95 backdrop-blur-md p-5 space-y-3 card-elevated">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700">
                      Pembayaran Tunai di Tempat (COD)
                    </p>
                    <p className="text-sm font-bold text-zinc-900 mt-0.5">
                      Siapkan uang tunai sebesar {formatRupiah(activeOrder.totalAmount)} untuk kurir{' '}
                      {activeOrder.courierProviderName || 'GrabExpress'}
                    </p>
                    <p className="text-xs text-zinc-600 mt-1">
                      Pembayaran sudah mencakup jasa laundry, ongkos kurir, dan biaya layanan aplikasi.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onConfirmPayment(activeOrder.id)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Konfirmasi Pembayaran COD Sudah Dibayar</span>
                  </button>
                </div>
              )}

              {((isPaymentPending && !isCodPayment) || showQrisPanel) && (
                <div className="space-y-3">
                  <QrisPaymentCard
                    merchantName={activeOrder.partnerName || 'LaundryExpress'}
                    amount={activeOrder.totalAmount}
                    referenceId={activeOrder.id}
                    isPaid={!isPaymentPending}
                  />
                  {isPaymentPending && (
                    <button
                      type="button"
                      onClick={() => onConfirmPayment(activeOrder.id)}
                      className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Konfirmasi Pembayaran QRIS Sudah Selesai</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md p-6 card-elevated">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-rose-600" />
                    <h3 className="font-display text-base font-bold text-zinc-900">
                      Notifikasi Otomatis (App &amp; WhatsApp)
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-zinc-500 tabular-nums">
                    {activeOrder.notifications.length} pesan
                  </span>
                </div>

                <div className="mt-4 space-y-3.5 max-h-[340px] overflow-y-auto pr-1">
                  {[...activeOrder.notifications].reverse().map((notif) => (
                    <div
                      key={notif.id}
                      className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-200/70"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-1">
                        <span className="font-semibold text-zinc-800">{notif.title}</span>
                        <span className="font-mono tabular-nums">
                          {notif.channel} · {notif.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 leading-relaxed">{notif.message}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-sky-200/80 bg-white/95 backdrop-blur-md p-6 card-elevated">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200">
                  <div>
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-rose-600" />
                      <h3 className="font-display text-base font-bold text-zinc-900">
                        Pengingat Jadwal Cuci Rutin
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-600 mt-1">
                      Cegah cucian menumpuk 3–4 hari dan kehabisan seragam kuliah mendadak.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={reminder.enabled}
                    onClick={() =>
                      onUpdateReminder({ ...reminder, enabled: !reminder.enabled })
                    }
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                      reminder.enabled
                        ? 'bg-rose-600 text-white'
                        : 'bg-zinc-200 text-zinc-700'
                    }`}
                  >
                    {reminder.enabled ? 'Aktif' : 'Nonaktif'}
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <label
                      htmlFor="reminder-freq"
                      className="block text-xs font-medium text-zinc-600 mb-1"
                    >
                      Frekuensi Pengingat
                    </label>
                    <select
                      id="reminder-freq"
                      value={reminder.frequencyDays}
                      onChange={(e) =>
                        onUpdateReminder({
                          ...reminder,
                          frequencyDays: Number(e.target.value),
                        })
                      }
                      className="w-full min-h-[40px] px-3 rounded-xl border border-zinc-300 bg-white text-xs font-medium text-zinc-900"
                    >
                      <option value={3}>Setiap 3 hari sekali</option>
                      <option value={4}>Setiap 4 hari sekali</option>
                      <option value={7}>Setiap 1 minggu sekali</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="reminder-time"
                      className="block text-xs font-medium text-zinc-600 mb-1"
                    >
                      Jam Pengingat
                    </label>
                    <div className="relative">
                      <Clock className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reminder-time"
                        type="time"
                        value={reminder.preferredTime}
                        onChange={(e) =>
                          onUpdateReminder({
                            ...reminder,
                            preferredTime: e.target.value,
                          })
                        }
                        className="w-full min-h-[40px] pl-8 pr-3 rounded-xl border border-zinc-300 bg-white text-xs font-mono text-zinc-900"
                      />
                    </div>
                  </div>
                </div>

                <p className="text-xs text-zinc-500 mt-3">
                  {reminder.enabled
                    ? `Pengingat aktif setiap ${reminder.frequencyDays} hari pada pukul ${reminder.preferredTime} WIB melalui ${reminder.channel}.`
                    : 'Aktifkan pengingat agar aplikasi mengingatkan sebelum baju bersih habis.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
