import React from 'react';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Clock,
  MessageSquare,
  PackageCheck,
  Play,
  Truck,
} from 'lucide-react';
import { ORDER_STATUS_STEPS, formatRupiah } from '../data/services';
import { Order, WashReminder } from '../types/laundry';
import { ActiveSection } from './Navbar';

interface OrderTrackingPanelProps {
  orders: Order[];
  selectedOrderId: string;
  onSelectOrder: (orderId: string) => void;
  onAdvanceOrderStatus: (orderId: string) => void;
  onConfirmReceived: (orderId: string) => void;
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
  onConfirmReceived,
  reminder,
  onUpdateReminder,
  onGoToServices,
  onNavigate,
}) => {
  const activeOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];

  const currentStepIndex = activeOrder
    ? ORDER_STATUS_STEPS.findIndex((s) => s.key === activeOrder.status)
    : 0;

  return (
    <section id="tracking" className="min-h-[calc(100vh-12rem)] py-10 sm:py-14 bg-sky-50/80">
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
              03. Order Tracking & Notifikasi Real-Time
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
              Pantau Progres Cucian Tanpa Perlu Tanya Admin
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 mt-2 max-w-2xl">
              Setiap tahapan dari penjemputan di lokasi, pencucian, setrika, hingga pengantaran kembali
              tercatat bertahap beserta notifikasi otomatis.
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
              <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-200">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span className="font-mono font-semibold text-zinc-900">{activeOrder.id}</span>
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
                  <ol className="space-y-5">
                    {ORDER_STATUS_STEPS.map((step, idx) => {
                      const isDone = idx < currentStepIndex || activeOrder.status === 'selesai';
                      const isCurrent = idx === currentStepIndex && activeOrder.status !== 'selesai';
                      return (
                        <li key={step.key} className="flex items-start gap-4">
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
                          <div className="flex-1 pt-0.5">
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
                  <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <p className="text-sm text-zinc-700">
                      Pesanan selesai dan pakaian bersih telah diterima lengkap di{' '}
                      <strong className="text-zinc-900">{activeOrder.roomNumber}</strong>.
                    </p>
                  </div>
                )}

                <div className="mt-6 pt-5 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-zinc-500 mb-1">Alamat Pickup & Pengantaran</p>
                    <p className="font-semibold text-zinc-900">
                      {activeOrder.customerName} · {activeOrder.roomNumber}
                    </p>
                    <p className="text-xs text-zinc-600 mt-0.5">{activeOrder.deliveryAddress}</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      Jadwal Jemput: {activeOrder.pickupSchedule.date},{' '}
                      {activeOrder.pickupSchedule.slotLabel}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-zinc-500 mb-1">Rincian Item & Pembayaran</p>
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
                    </ul>
                    <div className="mt-2 pt-2 border-t border-zinc-200 flex items-center justify-between font-semibold text-zinc-900">
                      <span className="text-xs">Total ({activeOrder.paymentMethod})</span>
                      <span className="font-mono text-sm tabular-nums">
                        {formatRupiah(activeOrder.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-rose-600" />
                    <h3 className="font-display text-base font-bold text-zinc-900">
                      Notifikasi Otomatis (App & WhatsApp)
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
                      className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80"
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

              <div className="rounded-2xl border border-zinc-200 bg-white p-6">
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
