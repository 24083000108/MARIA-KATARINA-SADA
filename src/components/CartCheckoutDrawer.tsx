import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  MapPin,
  Minus,
  Moon,
  Plus,
  QrCode,
  ShoppingBag,
  Ticket,
  Trash2,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import {
  COURIER_PARTNERS,
  LAUNDRY_SERVICES,
  PAYMENT_METHODS,
  PICKUP_SLOTS,
  PLATFORM_COMMISSION_RATE,
  PLATFORM_SERVICE_FEE,
  assignCourierDriver,
  calculateOrderTokenReward,
  formatRupiah,
  getOrderPaymentBreakdown,
} from '../data/services';
import {
  CartItem,
  CourierProviderId,
  DeliverySpeed,
  LaundryPartner,
  LoyaltyState,
  Order,
  OrderItemSnapshot,
  PaymentMethodId,
  UserProfile,
} from '../types/laundry';
import { QrisPaymentCard } from './QrisPaymentCard';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  partners: LaundryPartner[];
  selectedPartnerId: string;
  onSelectPartner: (partnerId: string) => void;
  cart: CartItem[];
  deliverySpeed: DeliverySpeed;
  onChangeDeliverySpeed: (speed: DeliverySpeed) => void;
  onUpdateQuantity: (serviceId: string, quantity: number) => void;
  onRemoveItem: (serviceId: string) => void;
  profile: UserProfile;
  loyalty?: LoyaltyState;
  onGoToProfile: () => void;
  onPlaceOrder: (order: Order) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  partners,
  selectedPartnerId,
  onSelectPartner,
  cart,
  deliverySpeed,
  onChangeDeliverySpeed,
  onUpdateQuantity,
  onRemoveItem,
  profile,
  loyalty,
  onGoToProfile,
  onPlaceOrder,
}) => {
  const [pickupDate, setPickupDate] = useState<'Hari Ini' | 'Besok'>('Hari Ini');
  const [slotId, setSlotId] = useState<string>('malam');
  const [courierProviderId, setCourierProviderId] = useState<CourierProviderId>('grab');
  const [deliveryBackToKost, setDeliveryBackToKost] = useState<boolean>(true);
  const [paymentMethodId, setPaymentMethodId] = useState<PaymentMethodId>('qris');
  const [selectedVoucherId, setSelectedVoucherId] = useState<string>('');
  const [useNftPass, setUseNftPass] = useState<boolean>(false);
  const [addressError, setAddressError] = useState<string>('');
  const [pendingQrisOrder, setPendingQrisOrder] = useState<Order | null>(null);
  const [qrisSecondsLeft, setQrisSecondsLeft] = useState<number>(900);

  useEffect(() => {
    if (!isOpen) {
      setPendingQrisOrder(null);
      setQrisSecondsLeft(900);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!pendingQrisOrder) return;
    const timer = window.setInterval(() => {
      setQrisSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pendingQrisOrder]);

  const selectedCourier =
    COURIER_PARTNERS.find((c) => c.id === courierProviderId) || COURIER_PARTNERS[0];

  const availableVouchers = useMemo(
    () => (loyalty?.vouchers ?? []).filter((v) => !v.used),
    [loyalty]
  );

  const activeVoucher =
    availableVouchers.find((v) => v.id === selectedVoucherId) || null;

  const activeNftPass =
    loyalty?.nftPass && loyalty.nftPass.active && loyalty.nftPass.remainingKg > 0
      ? loyalty.nftPass
      : null;

  const cartDetails = useMemo(() => {
    const snapshots: OrderItemSnapshot[] = [];
    let baseSubtotal = 0;
    let expressAdded = 0;
    let hasExpressEligible = false;
    let estimatedKg = 0;
    let kiloanKgTotal = 0;
    let kiloanSubtotalTotal = 0;

    for (const item of cart) {
      const srv = LAUNDRY_SERVICES.find((s) => s.id === item.serviceId);
      if (!srv) continue;
      if (srv.expressEligible) hasExpressEligible = true;
      if (srv.unit === 'kg') {
        estimatedKg += item.quantity;
      } else if (srv.id === 'paket-hemat-kost') {
        estimatedKg += item.quantity * 5;
      }

      const isExpressApplied =
        deliverySpeed === 'express' && srv.expressEligible && srv.category !== 'express';
      const unitPrice = isExpressApplied
        ? Math.round(srv.price * srv.expressMultiplier)
        : srv.price;
      const baseLine = srv.price * item.quantity;
      const lineTotal = unitPrice * item.quantity;

      if (srv.unit === 'kg') {
        kiloanKgTotal += item.quantity;
        kiloanSubtotalTotal += lineTotal;
      }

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
    const pickupDeliveryFee =
      snapshots.length === 0 ? 0 : deliveryBackToKost ? selectedCourier.fee : 0;
    const platformFee = snapshots.length === 0 ? 0 : PLATFORM_SERVICE_FEE;
    const commissionFee = Math.round(subtotalLaundry * PLATFORM_COMMISSION_RATE);
    const netPartnerAmount = Math.max(0, subtotalLaundry - commissionFee);
    const platformTotalIncome = platformFee + commissionFee;

    let nftKgCovered = 0;
    let nftDiscount = 0;
    if (useNftPass && activeNftPass && kiloanKgTotal > 0) {
      nftKgCovered = Math.min(kiloanKgTotal, activeNftPass.remainingKg);
      const avgKgPrice = kiloanSubtotalTotal / kiloanKgTotal;
      nftDiscount = Math.round(avgKgPrice * nftKgCovered);
    }

    const voucherEligible =
      activeVoucher && subtotalLaundry >= activeVoucher.minOrderAmount;
    const voucherDiscount = voucherEligible ? activeVoucher.discountAmount : 0;

    const grossTotal = subtotalLaundry + pickupDeliveryFee + platformFee;
    const loyaltyDiscountAmount = Math.min(grossTotal, nftDiscount + voucherDiscount);
    const totalAmount = Math.max(0, grossTotal - loyaltyDiscountAmount);

    const isExpressAny =
      deliverySpeed === 'express' ||
      snapshots.some((i) => i.serviceId === 'express-seragam-mendesak');
    const tokenRewardEarned =
      snapshots.length === 0 ? 0 : calculateOrderTokenReward(subtotalLaundry, isExpressAny);

    return {
      snapshots,
      baseSubtotal,
      expressAdded,
      subtotalLaundry,
      pickupDeliveryFee,
      platformFee,
      commissionFee,
      netPartnerAmount,
      platformTotalIncome,
      kiloanKgTotal,
      nftKgCovered,
      voucherDiscount,
      voucherEligible,
      loyaltyDiscountAmount,
      totalAmount,
      hasExpressEligible,
      estimatedKg,
      tokenRewardEarned,
    };
  }, [
    cart,
    deliverySpeed,
    deliveryBackToKost,
    selectedCourier,
    useNftPass,
    activeNftPass,
    activeVoucher,
  ]);

  if (!isOpen) return null;

  const selectedSlot = PICKUP_SLOTS.find((s) => s.id === slotId) || PICKUP_SLOTS[0];
  const selectedPayment =
    PAYMENT_METHODS.find((p) => p.id === paymentMethodId) || PAYMENT_METHODS[0];

  const activePartners = partners.filter((p) => p.isActive);
  const chosenPartner =
    activePartners.find((p) => p.id === selectedPartnerId) ||
    activePartners[0] ||
    partners[0];

  const buildOrderDraft = (paymentStatus: 'paid' | 'pending'): Order => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const newOrderId = `LX-2026-${rand}`;

    const isExpress =
      deliverySpeed === 'express' ||
      cartDetails.snapshots.some((i) => i.serviceId === 'express-seragam-mendesak');

    const partnerLabel = chosenPartner?.name || 'KlinExpress 24 Jam';
    const assignedDriver = assignCourierDriver(selectedCourier.id);
    const paymentLabel =
      paymentStatus === 'paid'
        ? `Pembayaran ${selectedPayment.name} Lunas`
        : paymentMethodId === 'cod'
          ? 'Bayar di Tempat (COD) Terjadwal'
          : 'Menunggu Scan Barcode QRIS';

    return {
      id: newOrderId,
      createdAt: `Hari ini, ${hh}:${mm} WIB`,
      partnerId: chosenPartner?.id,
      partnerName: partnerLabel,
      courierProvider: selectedCourier.id,
      courierProviderName: selectedCourier.name,
      driverName: assignedDriver.driverName,
      driverPlate: assignedDriver.driverPlate,
      driverRating: assignedDriver.driverRating,
      handoverPin: assignedDriver.handoverPin,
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
      paymentStatus,
      subtotalLaundry: cartDetails.baseSubtotal,
      expressFee: cartDetails.expressAdded,
      pickupDeliveryFee: cartDetails.pickupDeliveryFee,
      platformFee: cartDetails.platformFee,
      commissionFee: cartDetails.commissionFee,
      netPartnerAmount: cartDetails.netPartnerAmount,
      totalAmount: cartDetails.totalAmount,
      status: 'diterima',
      estimatedCompletion: isExpress
        ? 'Selesai & diantar dalam 6–8 jam (prioritas Express)'
        : 'Selesai & diantar dalam 36–48 jam (Reguler)',
      confirmedReceived: false,
      tokenRewardEarned: cartDetails.tokenRewardEarned,
      loyaltyDiscountAmount: cartDetails.loyaltyDiscountAmount || undefined,
      appliedVoucherCode:
        cartDetails.voucherEligible && activeVoucher ? activeVoucher.code : undefined,
      nftKgCovered: cartDetails.nftKgCovered > 0 ? cartDetails.nftKgCovered : undefined,
      nftPassTokenId:
        cartDetails.nftKgCovered > 0 && activeNftPass ? activeNftPass.tokenId : undefined,
      notifications: [
        {
          id: `notif-${Date.now()}`,
          timestamp: `${hh}:${mm} WIB`,
          channel: 'App',
          title: `${paymentLabel} & Pesanan Masuk ke ${partnerLabel}`,
          message: `Order ${newOrderId} terhubung ke kasir ${partnerLabel}. Driver ${selectedCourier.name} (${assignedDriver.driverName} · ${assignedDriver.driverPlate}) ditugaskan menjemput pada ${pickupDate} (${selectedSlot.label}). PIN serah terima: #${assignedDriver.handoverPin}.`,
        },
        {
          id: `notif-wa-${Date.now()}`,
          timestamp: `${hh}:${mm} WIB`,
          channel: 'WhatsApp',
          title: `Driver ${selectedCourier.name} Terhubung`,
          message: `Halo ${profile.name}, driver ${selectedCourier.name} (${assignedDriver.driverName}) akan menjemput cucian ke ${profile.roomNumber} untuk diantar ke ${partnerLabel}. Tunjukkan PIN #${assignedDriver.handoverPin} saat serah terima.`,
        },
      ],
    };
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim() || !profile.address.trim() || !profile.roomNumber.trim()) {
      setAddressError('Mohon lengkapi nama dan alamat penjemputan terlebih dahulu.');
      return;
    }
    setAddressError('');

    if (paymentMethodId === 'qris') {
      setPendingQrisOrder(buildOrderDraft('pending'));
      setQrisSecondsLeft(900);
      return;
    }

    if (paymentMethodId === 'cod') {
      onPlaceOrder(buildOrderDraft('pending'));
      return;
    }

    onPlaceOrder(buildOrderDraft('paid'));
  };

  const handleConfirmQrisPaid = () => {
    if (!pendingQrisOrder) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const paidOrder: Order = {
      ...pendingQrisOrder,
      paymentStatus: 'paid',
      notifications: [
        ...pendingQrisOrder.notifications.slice(1),
        {
          id: `notif-qris-${Date.now()}`,
          timestamp: `${hh}:${mm} WIB`,
          channel: 'App',
          title: 'Pembayaran Barcode QRIS Berhasil',
          message: `Pembayaran QRIS sebesar ${formatRupiah(
            pendingQrisOrder.totalAmount
          )} untuk ${pendingQrisOrder.partnerName} telah terverifikasi. Driver ${
            pendingQrisOrder.courierProviderName || 'GrabExpress'
          } siap menuju lokasi.`,
        },
      ],
    };

    setPendingQrisOrder(null);
    onPlaceOrder(paidOrder);
  };

  const handlePlaceQrisLater = () => {
    if (!pendingQrisOrder) return;
    const order = pendingQrisOrder;
    setPendingQrisOrder(null);
    onPlaceOrder(order);
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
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
            {pendingQrisOrder ? (
              <QrCode className="w-5 h-5 text-rose-600" />
            ) : (
              <ShoppingBag className="w-5 h-5 text-rose-600" />
            )}
            <h2 className="font-display text-lg font-bold text-zinc-900">
              {pendingQrisOrder
                ? 'Scan Barcode Pembayaran QRIS'
                : 'Keranjang & Jadwal Penjemputan'}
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

        {pendingQrisOrder ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setPendingQrisOrder(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-rose-700 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Ubah Pesanan / Metode Bayar</span>
                </button>
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-rose-700 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Berlaku {formatCountdown(qrisSecondsLeft)}</span>
                </div>
              </div>

              <QrisPaymentCard
                merchantName={pendingQrisOrder.partnerName || 'LaundryExpress'}
                amount={pendingQrisOrder.totalAmount}
                referenceId={pendingQrisOrder.id}
              />

              {(() => {
                const qrisBreakdown = getOrderPaymentBreakdown(pendingQrisOrder);
                return (
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-3 text-xs text-zinc-600">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span>Jasa Laundry ({pendingQrisOrder.partnerName})</span>
                        <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                          {formatRupiah(qrisBreakdown.laundryGross)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Ongkos Kurir {pendingQrisOrder.courierProviderName}</span>
                        <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                          {formatRupiah(qrisBreakdown.courierFee)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Biaya Layanan Aplikasi</span>
                        <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                          {formatRupiah(qrisBreakdown.platformFee)}
                        </span>
                      </div>
                      {qrisBreakdown.loyaltyDiscount > 0 && (
                        <div className="flex items-center justify-between text-emerald-700 font-semibold">
                          <span>Diskon Loyalitas / Pass NFT</span>
                          <span className="font-mono tabular-nums">
                            -{formatRupiah(qrisBreakdown.loyaltyDiscount)}
                          </span>
                        </div>
                      )}
                      <div className="pt-1.5 border-t border-zinc-200 flex items-center justify-between font-bold text-zinc-900">
                        <span>Total Tagihan QRIS</span>
                        <span className="font-mono tabular-nums">
                          {formatRupiah(pendingQrisOrder.totalAmount)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-zinc-200 space-y-1">
                      <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                        Pembagian Otomatis 3 Pihak
                      </p>
                      <div className="flex items-center justify-between">
                        <span>Pemilik {pendingQrisOrder.partnerName} (92% jasa)</span>
                        <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                          {formatRupiah(qrisBreakdown.netPartnerAmount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Kurir {pendingQrisOrder.courierProviderName}</span>
                        <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                          {formatRupiah(qrisBreakdown.courierFee)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Aplikasi LaundryExpress ({formatRupiah(PLATFORM_SERVICE_FEE)} + komisi 8%)</span>
                        <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                          {formatRupiah(qrisBreakdown.platformTotalIncome)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-200 flex items-center justify-between">
                      <span>Jadwal Penjemputan</span>
                      <span className="font-medium text-zinc-900">
                        {pendingQrisOrder.pickupSchedule.date},{' '}
                        {pendingQrisOrder.pickupSchedule.slotLabel}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="pt-4 border-t border-zinc-200 space-y-2.5">
              <button
                type="button"
                onClick={handleConfirmQrisPaid}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Konfirmasi Sudah Bayar QRIS &amp; Panggil Kurir</span>
              </button>
              <button
                type="button"
                onClick={handlePlaceQrisLater}
                className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 cursor-pointer"
              >
                Simpan Pesanan &amp; Scan QRIS di Halaman Tracking
              </button>
            </div>
          </div>
        ) : cartDetails.snapshots.length === 0 ? (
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

                {cartDetails.estimatedKg > 15 && (
                  <div
                    role="alert"
                    className="mt-3 p-3.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 flex items-start gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed space-y-1.5">
                      <p className="font-bold">
                        Peringatan: Total cucian {cartDetails.estimatedKg} kg melebihi batas kurir motor (maks. 15 kg)
                      </p>
                      <p className="text-amber-900">
                        Kurir motor {selectedCourier.name} hanya mampu membawa maksimal 15 kg.
                        Kurangi berat cucian, bagi menjadi 2 pesanan terpisah, atau pilih antar/ambil
                        sendiri ke outlet.
                      </p>
                      {deliveryBackToKost && (
                        <button
                          type="button"
                          onClick={() => setDeliveryBackToKost(false)}
                          className="inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Ubah ke Antar / Ambil Sendiri ke Outlet
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-partner-select"
                  className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2"
                >
                  Mitra Outlet Laundry
                </label>
                <select
                  id="checkout-partner-select"
                  value={selectedPartnerId}
                  onChange={(e) => onSelectPartner(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-zinc-300 bg-white text-sm font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                >
                  {partners
                    .filter((p) => p.isActive)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.area}
                        {p.distanceKm ? ` · ${p.distanceKm} km` : ''}) — ★{' '}
                        {(p.rating ?? 4.8).toFixed(1)} · {p.pickupEta}
                      </option>
                    ))}
                </select>
                <p className="text-[11px] text-zinc-500 mt-1.5">
                  Pesanan otomatis terhubung ke aplikasi kasir outlet &amp; driver {selectedCourier.name}{' '}
                  terdekat (seperti sistem GrabFood / ShopeeFood).
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                    2. Alamat Penjemputan &amp; Pengantaran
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
                        {profile.roomNumber || 'Detail Unit Belum Diisi'}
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
                  3. Mitra Kurir Jemput &amp; Antar (GrabExpress / Gojek)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {COURIER_PARTNERS.map((courier) => {
                    const selected = courierProviderId === courier.id;
                    return (
                      <button
                        key={courier.id}
                        type="button"
                        onClick={() => setCourierProviderId(courier.id)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-rose-600 bg-rose-50/50 ring-1 ring-rose-600'
                            : 'border-zinc-200 bg-white hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-zinc-900 inline-flex items-center gap-1.5">
                            <Truck className={`w-4 h-4 ${courier.accentClass}`} />
                            <span>{courier.name}</span>
                          </span>
                          <span className="text-xs font-mono font-bold text-zinc-900 tabular-nums shrink-0">
                            {formatRupiah(courier.fee)}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                          Kurir Motor · Maks. 15 kg · {courier.eta}
                        </p>
                        <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                          {courier.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {cartDetails.estimatedKg > 15 && deliveryBackToKost && (
                  <div
                    role="alert"
                    className="mb-4 p-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 flex items-start gap-2 text-xs"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>
                      Muatan saat ini <strong className="font-mono">{cartDetails.estimatedKg} kg</strong>{' '}
                      melebihi batas kurir motor (maks. 15 kg). Pertimbangkan memecah menjadi 2 order
                      atau antar sendiri.
                    </span>
                  </div>
                )}

                <h4 className="text-xs font-semibold text-zinc-700 mb-2">
                  Jadwal Penjemputan {selectedCourier.brand}
                </h4>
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
                  4. Kecepatan Pengerjaan &amp; Pengantaran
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
                    Gunakan kurir antar-jemput {selectedCourier.name} (
                    <span className="font-mono font-semibold text-zinc-900">
                      {formatRupiah(selectedCourier.fee)}
                    </span>
                    ) — hapus centang jika antar/ambil sendiri ke outlet
                  </span>
                </label>
              </div>

              {loyalty && (
                <div>
                  <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                    5. Token Loyalitas &amp; Pass NFT Bulanan
                  </h3>

                  <div className="space-y-3">
                    {activeNftPass && (
                      <label
                        className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                          useNftPass
                            ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600'
                            : 'border-zinc-200 bg-white hover:border-sky-300'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={useNftPass}
                            onChange={(e) => setUseNftPass(e.target.checked)}
                            disabled={cartDetails.kiloanKgTotal === 0}
                            className="mt-0.5 w-4 h-4 accent-sky-600"
                          />
                          <div>
                            <p className="text-xs font-bold text-zinc-900 inline-flex items-center gap-1.5">
                              <Award className="w-3.5 h-3.5 text-sky-700" />
                              <span>
                                Pakai Pass NFT ({activeNftPass.tier}) · Sisa {activeNftPass.remainingKg} kg
                              </span>
                            </p>
                            <p className="text-[11px] text-zinc-600 mt-0.5">
                              {cartDetails.kiloanKgTotal > 0
                                ? `Menanggung hingga ${Math.min(
                                    cartDetails.kiloanKgTotal,
                                    activeNftPass.remainingKg
                                  )} kg cuci kiloan di ${chosenPartner?.name || 'outlet ini'}.`
                                : 'Tambahkan layanan kiloan (kg) untuk memakai kuota Pass NFT.'}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-[11px] font-semibold text-sky-800 shrink-0">
                          {activeNftPass.tokenId}
                        </span>
                      </label>
                    )}

                    <div className="p-3.5 rounded-xl border border-zinc-200 bg-sky-50/35 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-zinc-800 inline-flex items-center gap-1.5">
                          <Ticket className="w-3.5 h-3.5 text-rose-600" />
                          <span>Voucher Token ($LXP)</span>
                        </span>
                        <span className="font-mono text-[11px] text-zinc-600 tabular-nums">
                          Saldo: {loyalty.tokenBalance} $LXP
                        </span>
                      </div>

                      {availableVouchers.length === 0 ? (
                        <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-600">
                          <span>Belum ada voucher aktif.</span>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onGoToProfile();
                            }}
                            className="font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
                          >
                            Tukar Token di Profil →
                          </button>
                        </div>
                      ) : (
                        <select
                          aria-label="Pilih voucher token loyalitas"
                          value={selectedVoucherId}
                          onChange={(e) => setSelectedVoucherId(e.target.value)}
                          className="w-full min-h-[38px] px-3 rounded-xl border border-zinc-300 bg-white text-xs font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                        >
                          <option value="">Tidak memakai voucher token</option>
                          {availableVouchers.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.title} (-{formatRupiah(v.discountAmount)} · min.{' '}
                              {formatRupiah(v.minOrderAmount)})
                            </option>
                          ))}
                        </select>
                      )}

                      {activeVoucher && !cartDetails.voucherEligible && (
                        <p className="text-[11px] text-amber-800 font-medium">
                          Minimal jasa laundry {formatRupiah(activeVoucher.minOrderAmount)} untuk
                          memakai {activeVoucher.code}.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                  {loyalty ? '6. Metode Pembayaran' : '5. Metode Pembayaran'}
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
                        {pm.id === 'qris' ? (
                          <QrCode className="w-4 h-4 text-rose-600 shrink-0" />
                        ) : pm.id === 'cod' ? (
                          <Banknote className="w-4 h-4 text-emerald-700 shrink-0" />
                        ) : (
                          <CreditCard className="w-4 h-4 text-zinc-400 shrink-0" />
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-zinc-200 bg-zinc-50 shrink-0 space-y-3">
              <div className="space-y-1.5 text-xs text-zinc-600">
                <div className="flex justify-between">
                  <span>Jasa Laundry ({chosenPartner?.name || 'Outlet'})</span>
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
                  <span>Ongkos Kurir {selectedCourier.name} (Jemput &amp; Antar)</span>
                  <span className="font-mono tabular-nums">
                    {cartDetails.pickupDeliveryFee === 0
                      ? 'Rp 0 (Antar sendiri)'
                      : formatRupiah(cartDetails.pickupDeliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Biaya Layanan Aplikasi</span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(cartDetails.platformFee)}
                  </span>
                </div>
                {cartDetails.loyaltyDiscountAmount > 0 && (
                  <div className="flex justify-between font-semibold text-emerald-700">
                    <span>
                      Diskon Loyalitas
                      {cartDetails.nftKgCovered > 0 ? ` (Pass ${cartDetails.nftKgCovered} kg)` : ''}
                    </span>
                    <span className="font-mono tabular-nums">
                      -{formatRupiah(cartDetails.loyaltyDiscountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-amber-800 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-amber-600" />
                    <span>Reward Token Setelah Pesan</span>
                  </span>
                  <span className="font-mono font-bold tabular-nums">
                    +{cartDetails.tokenRewardEarned} $LXP
                  </span>
                </div>
                <div className="pt-2 border-t border-zinc-200 flex justify-between items-baseline text-zinc-900">
                  <span className="text-sm font-bold">Total Pembayaran</span>
                  <span className="font-mono text-xl font-bold tabular-nums">
                    {formatRupiah(cartDetails.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-1 text-[11px] text-zinc-600">
                <p className="font-semibold text-zinc-700">
                  Pembagian Pembayaran 3 Pihak (Otomatis):
                </p>
                <div className="flex justify-between">
                  <span>Pemilik Laundry ({chosenPartner?.name || 'Outlet'}, net 92%)</span>
                  <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                    {formatRupiah(cartDetails.netPartnerAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Kurir {selectedCourier.name} (100% ongkos)</span>
                  <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                    {formatRupiah(cartDetails.pickupDeliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Aplikasi LaundryExpress ({formatRupiah(PLATFORM_SERVICE_FEE)} + komisi 8%)</span>
                  <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                    {formatRupiah(cartDetails.platformTotalIncome)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {paymentMethodId === 'qris' ? (
                  <>
                    <QrCode className="w-4 h-4" />
                    <span>Tampilkan Barcode QRIS &amp; Pesan {selectedCourier.brand}</span>
                  </>
                ) : paymentMethodId === 'cod' ? (
                  <>
                    <Banknote className="w-4 h-4" />
                    <span>Pesan &amp; Bayar di Tempat (COD) via {selectedCourier.brand}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Bayar via {selectedPayment.name} &amp; Jemput {selectedCourier.brand}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
