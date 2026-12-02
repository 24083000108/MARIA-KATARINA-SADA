import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Moon,
  Plus,
  ShoppingBag,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD,
  LAUNDRY_SERVICES,
  PAYMENT_METHODS,
  PICKUP_DELIVERY_BASE_FEE,
  PICKUP_SLOTS,
  formatRupiah,
} from '../data/services';
import {
  CartItem,
  DeliverySpeed,
  Order,
  OrderItemSnapshot,
  PaymentMethodId,
  UserProfile,
} from '../types/laundry';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  deliverySpeed: DeliverySpeed;
  onChangeDeliverySpeed: (speed: DeliverySpeed) => void;
  onUpdateQuantity: (serviceId: string, quantity: number) => void;
  onRemoveItem: (serviceId: string) => void;
  profile: UserProfile;
  onGoToProfile: () => void;
  onPlaceOrder: (order: Order) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  deliverySpeed,
  onChangeDeliverySpeed,
  onUpdateQuantity,
  onRemoveItem,
  profile,
  onGoToProfile,
  onPlaceOrder,
}) => {
  const [pickupDate, setPickupDate] = useState<'Hari Ini' | 'Besok'>('Hari Ini');
  const [slotId, setSlotId] = useState<string>('malam');
  const [deliveryBackToKost, setDeliveryBackToKost] = useState<boolean>(true);
  const [paymentMethodId, setPaymentMethodId] = useState<PaymentMethodId>('qris');
  const [addressError, setAddressError] = useState<string>('');

  const cartDetails = useMemo(() => {
    const snapshots: OrderItemSnapshot[] = [];
    let baseSubtotal = 0;
    let expressAdded = 0;
    let hasExpressEligible = false;

    for (const item of cart) {
      const srv = LAUNDRY_SERVICES.find((s) => s.id === item.serviceId);
      if (!srv) continue;
      if (srv.expressEligible) hasExpressEligible = true;

      const isExpressApplied =
        deliverySpeed === 'express' && srv.expressEligible && srv.category !== 'express';
      const unitPrice = isExpressApplied
        ? Math.round(srv.price * srv.expressMultiplier)
        : srv.price;
      const baseLine = srv.price * item.quantity;
      const lineTotal = unitPrice * item.quantity;

      baseSubtotal += baseLine;
      expressAdded += lineTotal - baseLine;

      snapshots.push({
        serviceId: srv.id,
        serviceName: srv.name,
        unit: srv.unit,
        quantity: item.quantity,
        unitPrice,
        subtotal: lineTotal,
      });
    }

    const subtotalLaundry = baseSubtotal + expressAdded;
    const qualifiesFree = subtotalLaundry >= FREE_DELIVERY_THRESHOLD;
    const pickupDeliveryFee =
      snapshots.length === 0
        ? 0
        : deliveryBackToKost
          ? qualifiesFree
            ? 0
            : PICKUP_DELIVERY_BASE_FEE
          : 0;
    const totalAmount = subtotalLaundry + pickupDeliveryFee;

    return {
      snapshots,
      baseSubtotal,
      expressAdded,
      subtotalLaundry,
      pickupDeliveryFee,
      qualifiesFree,
      totalAmount,
      hasExpressEligible,
    };
  }, [cart, deliverySpeed, deliveryBackToKost]);

  if (!isOpen) return null;

  const selectedSlot = PICKUP_SLOTS.find((s) => s.id === slotId) || PICKUP_SLOTS[0];
  const selectedPayment =
    PAYMENT_METHODS.find((p) => p.id === paymentMethodId) || PAYMENT_METHODS[0];

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim() || !profile.address.trim() || !profile.roomNumber.trim()) {
      setAddressError('Mohon lengkapi nama dan alamat penjemputan terlebih dahulu.');
      return;
    }
    setAddressError('');

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const newOrderId = `LX-2026-${rand}`;

    const isExpress =
      deliverySpeed === 'express' ||
      cartDetails.snapshots.some((i) => i.serviceId === 'express-seragam-mendesak');

    const newOrder: Order = {
      id: newOrderId,
      createdAt: `Hari ini, ${hh}:${mm} WIB`,
      items: cartDetails.snapshots,
      deliverySpeed: isExpress ? 'express' : 'reguler',
      pickupSchedule: {
        date: pickupDate,
        slotId: selectedSlot.id,
        slotLabel: selectedSlot.label,
        isNightSlot: selectedSlot.isNightSlot,
      },
      deliveryAddress: `${profile.address}, ${profile.kostName}`,
      roomNumber: profile.roomNumber,
      customerName: profile.name,
      customerPhone: profile.phone,
      washPreference: profile.washPreference,
      paymentMethod: selectedPayment.name,
      subtotalLaundry: cartDetails.baseSubtotal,
      expressFee: cartDetails.expressAdded,
      pickupDeliveryFee: cartDetails.pickupDeliveryFee,
      totalAmount: cartDetails.totalAmount,
      status: 'diterima',
      estimatedCompletion: isExpress
        ? 'Selesai & diantar dalam 6–8 jam (prioritas Express)'
        : 'Selesai & diantar dalam 36–48 jam (Reguler)',
      confirmedReceived: false,
      notifications: [
        {
          id: `notif-${Date.now()}`,
          timestamp: `${hh}:${mm} WIB`,
          channel: 'App',
          title: 'Pembayaran Berhasil & Pesanan Diterima',
          message: `Order ${newOrderId} terkonfirmasi via ${selectedPayment.name}. Kurir akan menjemput pada ${pickupDate} (${selectedSlot.label}) di ${profile.kostName}, ${profile.roomNumber}.`,
        },
        {
          id: `notif-wa-${Date.now()}`,
          timestamp: `${hh}:${mm} WIB`,
          channel: 'WhatsApp',
          title: 'Pengingat Penjemputan Terjadwal',
          message: `Halo ${profile.name}, pesanan laundry kamu sudah masuk jadwal jemput kurir LaundryExpress (${selectedSlot.label}).`,
        },
      ],
    };

    onPlaceOrder(newOrder);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang dan Checkout LaundryExpress"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-zinc-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-rose-600" />
            <h2 className="font-display text-lg font-bold text-zinc-900">
              Keranjang & Jadwal Penjemputan
            </h2>
          </div>
          <button
            type="button"
            aria-label="Tutup keranjang"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-lg hover:bg-zinc-100 flex items-center justify-center text-zinc-500 hover:text-zinc-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {cartDetails.snapshots.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="w-10 h-10 text-zinc-300 mb-3" />
            <h3 className="font-display text-lg font-bold text-zinc-900">
              Keranjang Cucian Masih Kosong
            </h3>
            <p className="text-sm text-zinc-600 mt-1 max-w-xs mb-6">
              Pilih layanan kiloan, satuan, paket hemat mahasiswa, atau gunakan kalkulator estimasi harga
              untuk mulai memesan.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
            >
              Lihat Daftar Layanan
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex-1 overflow-y-auto flex flex-col">
            <div className="p-6 space-y-6 flex-1">
              <div>
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                  1. Rincian Layanan Dipilih
                </h3>
                <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-zinc-50/40">
                  {cartDetails.snapshots.map((item) => (
                    <div key={item.serviceId} className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 truncate">
                          {item.serviceName}
                        </p>
                        <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                          {formatRupiah(item.unitPrice)} / {item.unit}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          aria-label={`Kurangi ${item.serviceName}`}
                          onClick={() => onUpdateQuantity(item.serviceId, item.quantity - 1)}
                          className="w-8 h-8 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center font-mono text-xs font-bold tabular-nums">
                          {item.quantity} {item.unit}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah ${item.serviceName}`}
                          onClick={() => onUpdateQuantity(item.serviceId, item.quantity + 1)}
                          className="w-8 h-8 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus ${item.serviceName}`}
                          onClick={() => onRemoveItem(item.serviceId)}
                          className="w-8 h-8 rounded-lg hover:bg-rose-50 text-zinc-400 hover:text-rose-600 flex items-center justify-center cursor-pointer ml-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                    2. Alamat Penjemputan & Pengantaran
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToProfile();
                    }}
                    className="text-xs font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
                  >
                    Ubah Alamat
                  </button>
                </div>

                <div className="p-4 rounded-xl border border-zinc-200 bg-white">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-semibold text-zinc-900">
                        {profile.name || 'Pengguna Belum Mengisi Nama'} ·{' '}
                        {profile.roomNumber || 'Nomor Kamar Belum Diisi'}
                      </p>
                      <p className="text-xs text-zinc-600 mt-0.5">
                        {profile.kostName ? `${profile.kostName}, ` : ''}
                        {profile.address || 'Alamat penjemputan belum dilengkapi.'}
                      </p>
                      {profile.courierNote && (
                        <p className="text-xs text-zinc-500 mt-1">
                          Catatan kurir: {profile.courierNote}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                {addressError && (
                  <p className="text-xs text-rose-600 font-medium mt-2">{addressError}</p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                  3. Jadwal Penjemputan Kurir
                </h3>
                <div className="flex items-center gap-2 mb-3">
                  {(['Hari Ini', 'Besok'] as const).map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setPickupDate(day)}
                      className={`min-h-[38px] px-4 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        pickupDate === day
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{day}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PICKUP_SLOTS.map((slot) => {
                    const selected = slotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSlotId(slot.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-rose-600 bg-rose-50/60 ring-1 ring-rose-600'
                            : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-zinc-900 tabular-nums">
                            {slot.label}
                          </span>
                          {slot.isNightSlot && <Moon className="w-3.5 h-3.5 text-rose-600" />}
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5">{slot.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                  4. Kecepatan Pengerjaan & Pengantaran
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <button
                    type="button"
                    onClick={() => onChangeDeliverySpeed('reguler')}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                      deliverySpeed === 'reguler'
                        ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                        : 'border-zinc-200 bg-white'
                    }`}
                  >
                    <p className="text-sm font-bold text-zinc-900">Reguler (36–48 Jam)</p>
                    <p className="text-xs text-zinc-500 mt-0.5">Tarif hemat standar harian</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChangeDeliverySpeed('express')}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                      deliverySpeed === 'express'
                        ? 'border-rose-600 bg-rose-50/60 ring-1 ring-rose-600'
                        : 'border-zinc-200 bg-white'
                    }`}
                  >
                    <p className="text-sm font-bold text-rose-700 inline-flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" />
                      <span>Express Kilat (6–8 Jam)</span>
                    </p>
                    <p className="text-xs text-zinc-600 mt-0.5">
                      Prioritas selesai sebelum kuliah pagi
                    </p>
                  </button>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deliveryBackToKost}
                    onChange={(e) => setDeliveryBackToKost(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-rose-600"
                  />
                  <span>
                    Antar kembali pakaian bersih langsung ke alamat Anda (Gratis mulai{' '}
                    {formatRupiah(FREE_DELIVERY_THRESHOLD)})
                  </span>
                </label>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                  5. Metode Pembayaran Digital
                </h3>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = paymentMethodId === pm.id;
                    return (
                      <label
                        key={pm.id}
                        className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                          selected
                            ? 'border-rose-600 bg-rose-50/40'
                            : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={selected}
                            onChange={() => setPaymentMethodId(pm.id)}
                            className="w-4 h-4 accent-rose-600"
                          />
                          <div>
                            <p className="text-sm font-semibold text-zinc-900">{pm.name}</p>
                            <p className="text-xs text-zinc-500">{pm.desc}</p>
                          </div>
                        </div>
                        <CreditCard className="w-4 h-4 text-zinc-400 shrink-0" />
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-zinc-200 bg-zinc-50 shrink-0 space-y-3">
              <div className="space-y-1.5 text-xs text-zinc-600">
                <div className="flex justify-between">
                  <span>Subtotal Layanan</span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(cartDetails.baseSubtotal)}
                  </span>
                </div>
                {cartDetails.expressAdded > 0 && (
                  <div className="flex justify-between text-rose-700">
                    <span>Penyesuaian Express Kilat</span>
                    <span className="font-mono tabular-nums">
                      +{formatRupiah(cartDetails.expressAdded)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Ongkos Pickup & Delivery</span>
                  <span className="font-mono tabular-nums">
                    {cartDetails.pickupDeliveryFee === 0
                      ? 'GRATIS'
                      : formatRupiah(cartDetails.pickupDeliveryFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-zinc-200 flex justify-between items-baseline text-zinc-900">
                  <span className="text-sm font-bold">Total Pembayaran</span>
                  <span className="font-mono text-xl font-bold tabular-nums">
                    {formatRupiah(cartDetails.totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Bayar via {selectedPayment.name} & Jemput Sekarang</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
