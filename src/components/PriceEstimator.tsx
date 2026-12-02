import React, { useMemo, useState } from 'react';
import { ArrowLeft, Calculator, Minus, Plus, RotateCcw, ShoppingBag, Zap } from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD,
  GARMENT_ESTIMATOR_ITEMS,
  LAUNDRY_SERVICES,
  PICKUP_DELIVERY_BASE_FEE,
  formatRupiah,
} from '../data/services';
import { DeliverySpeed } from '../types/laundry';
import { ActiveSection } from './Navbar';

interface PriceEstimatorProps {
  onApplyToCart: (serviceId: string, quantity: number, speed: DeliverySpeed) => void;
  onNavigate?: (section: ActiveSection) => void;
}

export const PriceEstimator: React.FC<PriceEstimatorProps> = ({
  onApplyToCart,
  onNavigate,
}) => {
  const [selectedServiceId, setSelectedServiceId] = useState<string>('cuci-setrika-reguler');
  const [speed, setSpeed] = useState<DeliverySpeed>('reguler');
  const [includePickupDelivery, setIncludePickupDelivery] = useState<boolean>(true);
  const [manualWeight, setManualWeight] = useState<number>(3);
  const [useGarmentHelper, setUseGarmentHelper] = useState<boolean>(true);
  const [garmentCounts, setGarmentCounts] = useState<Record<string, number>>({
    kaos: 6,
    kemeja: 2,
    celana_jeans: 2,
    jaket: 1,
    handuk: 1,
  });

  const selectedService =
    LAUNDRY_SERVICES.find((s) => s.id === selectedServiceId) || LAUNDRY_SERVICES[0];

  const estimatedWeightFromGarments = useMemo(() => {
    const rawKg = GARMENT_ESTIMATOR_ITEMS.reduce((sum, item) => {
      const count = garmentCounts[item.id] ?? 0;
      return sum + count * item.avgWeightKg;
    }, 0);
    return Math.max(selectedService.minQty, Math.ceil(rawKg * 2) / 2);
  }, [garmentCounts, selectedService.minQty]);

  const effectiveQty =
    selectedService.unit === 'kg'
      ? useGarmentHelper
        ? Math.max(selectedService.minQty, Math.ceil(estimatedWeightFromGarments))
        : Math.max(selectedService.minQty, manualWeight)
      : Math.max(selectedService.minQty, manualWeight);

  const effectiveSpeed: DeliverySpeed =
    selectedService.expressEligible && (speed === 'express' || selectedService.category === 'express')
      ? 'express'
      : 'reguler';

  const calculation = useMemo(() => {
    const baseSubtotal = selectedService.price * effectiveQty;
    const isExpressActive = effectiveSpeed === 'express';
    const expressMultiplier = isExpressActive ? selectedService.expressMultiplier : 1;
    const laundryTotal = Math.round(baseSubtotal * expressMultiplier);
    const expressAddition = laundryTotal - baseSubtotal;
    const qualifiesFreeDelivery = laundryTotal >= FREE_DELIVERY_THRESHOLD;
    const pickupFee = includePickupDelivery
      ? qualifiesFreeDelivery
        ? 0
        : PICKUP_DELIVERY_BASE_FEE
      : 0;
    const grandTotal = laundryTotal + pickupFee;

    return {
      baseSubtotal,
      expressAddition,
      laundryTotal,
      pickupFee,
      qualifiesFreeDelivery,
      grandTotal,
    };
  }, [selectedService, effectiveQty, effectiveSpeed, includePickupDelivery]);

  const updateGarmentCount = (id: string, delta: number) => {
    setGarmentCounts((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));
  };

  const resetGarments = () => {
    setGarmentCounts({
      kaos: 0,
      kemeja: 0,
      celana_jeans: 0,
      jaket: 0,
      handuk: 0,
    });
  };

  return (
    <section id="estimasi" className="min-h-[calc(100vh-12rem)] py-10 sm:py-14 bg-gradient-to-b from-white to-sky-50/70">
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
        <div className="mb-8">
          <p className="text-xs font-semibold text-rose-700 mb-1.5">
            02. Kalkulator Estimasi Harga Otomatis
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
            Hitung Perkiraan Biaya Sebelum Memesan
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 mt-2 max-w-2xl">
            Tidak perlu menebak-nebak total harga cucian atau ongkos antar-jemput. Masukkan jumlah
            pakaian atau perkiraan berat untuk melihat rincian biaya secara transparan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6 rounded-2xl border border-sky-200/80 bg-sky-50/50 p-6 sm:p-7">
            <div>
              <label
                htmlFor="calc-service-select"
                className="block text-sm font-semibold text-zinc-900 mb-2"
              >
                Pilih Jenis Layanan Laundry
              </label>
              <select
                id="calc-service-select"
                value={selectedServiceId}
                onChange={(e) => {
                  const next = LAUNDRY_SERVICES.find((s) => s.id === e.target.value);
                  setSelectedServiceId(e.target.value);
                  if (next) {
                    setManualWeight(Math.max(next.minQty, 2));
                    if (next.category === 'express') setSpeed('express');
                    if (!next.expressEligible) setSpeed('reguler');
                  }
                }}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
              >
                {LAUNDRY_SERVICES.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name} — {formatRupiah(srv.price)}/{srv.unit}
                  </option>
                ))}
              </select>
            </div>

            {selectedService.unit === 'kg' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-sm font-semibold text-zinc-900">
                    Metode Hitung Berat Cucian
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setUseGarmentHelper(true)}
                      className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                        useGarmentHelper
                          ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                          : 'text-zinc-600'
                      }`}
                    >
                      Bantu Hitung Pakaian
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseGarmentHelper(false)}
                      className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                        !useGarmentHelper
                          ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                          : 'text-zinc-600'
                      }`}
                    >
                      Input Kilogram Manual
                    </button>
                  </div>
                </div>

                {useGarmentHelper ? (
                  <div className="rounded-xl border border-zinc-200 bg-white p-4">
                    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-zinc-100">
                      <span className="text-xs text-zinc-500">
                        Estimasi berat otomatis:{' '}
                        <strong className="font-mono text-zinc-900 tabular-nums">
                          {estimatedWeightFromGarments.toFixed(1)} kg
                        </strong>{' '}
                        (dibulatkan ke {effectiveQty} kg)
                      </span>
                      <button
                        type="button"
                        onClick={resetGarments}
                        className="text-xs font-medium text-zinc-500 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>

                    <div className="divide-y divide-zinc-100">
                      {GARMENT_ESTIMATOR_ITEMS.map((item) => {
                        const count = garmentCounts[item.id] ?? 0;
                        return (
                          <div
                            key={item.id}
                            className="py-2.5 flex items-center justify-between gap-4"
                          >
                            <div>
                              <p className="text-sm font-medium text-zinc-900">{item.label}</p>
                              <p className="text-xs text-zinc-500 font-mono tabular-nums">
                                ~{Math.round(item.avgWeightKg * 1000)} gram / pcs
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Kurangi ${item.label}`}
                                onClick={() => updateGarmentCount(item.id, -1)}
                                className="w-9 h-9 rounded-lg border border-zinc-200 hover:bg-zinc-100 flex items-center justify-center text-zinc-700 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                                {count}
                              </span>
                              <button
                                type="button"
                                aria-label={`Tambah ${item.label}`}
                                onClick={() => updateGarmentCount(item.id, 1)}
                                className="w-9 h-9 rounded-lg border border-zinc-200 hover:bg-zinc-100 flex items-center justify-center text-zinc-700 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-zinc-200 bg-white p-4">
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="manual-weight-range" className="text-sm font-medium text-zinc-700">
                        Perkiraan Berat Cucian
                      </label>
                      <span className="font-mono text-lg font-bold text-zinc-900 tabular-nums">
                        {manualWeight} kg
                      </span>
                    </div>
                    <input
                      id="manual-weight-range"
                      type="range"
                      min={selectedService.minQty}
                      max={15}
                      step={1}
                      value={manualWeight}
                      onChange={(e) => setManualWeight(Number(e.target.value))}
                      className="w-full accent-rose-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-zinc-400 font-mono mt-1">
                      <span>{selectedService.minQty} kg</span>
                      <span>8 kg</span>
                      <span>15 kg</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedService.unit !== 'kg' && (
              <div className="rounded-xl border border-zinc-200 bg-white p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    Jumlah ({selectedService.unit})
                  </p>
                  <p className="text-xs text-zinc-500">
                    Minimal pemesanan {selectedService.minQty} {selectedService.unit}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setManualWeight((w) => Math.max(selectedService.minQty, w - 1))}
                    className="w-10 h-10 rounded-lg border border-zinc-200 hover:bg-zinc-100 flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-mono text-base font-bold tabular-nums">
                    {effectiveQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setManualWeight((w) => w + 1)}
                    className="w-10 h-10 rounded-lg border border-zinc-200 hover:bg-zinc-100 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setSpeed('reguler')}
                disabled={selectedService.category === 'express'}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-50 ${
                  effectiveSpeed === 'reguler'
                    ? 'border-zinc-900 bg-white ring-1 ring-zinc-900'
                    : 'border-zinc-200 bg-white hover:border-zinc-300'
                }`}
              >
                <p className="text-sm font-bold text-zinc-900">Pengerjaan Reguler</p>
                <p className="text-xs text-zinc-500 mt-1">
                  Estimasi {selectedService.regularDuration} · Tarif standar
                </p>
              </button>

              <button
                type="button"
                disabled={!selectedService.expressEligible}
                onClick={() => setSpeed('express')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  effectiveSpeed === 'express'
                    ? 'border-rose-600 bg-rose-50/50 ring-1 ring-rose-600'
                    : 'border-zinc-200 bg-white hover:border-zinc-300'
                }`}
              >
                <p className="text-sm font-bold text-rose-700 inline-flex items-center gap-1.5">
                  <Zap className="w-4 h-4" />
                  <span>Laundry Express Kilat</span>
                </p>
                <p className="text-xs text-zinc-600 mt-1">
                  {selectedService.expressEligible
                    ? `Selesai ${selectedService.expressDuration} · Prioritas mendesak`
                    : 'Tidak tersedia untuk layanan ini'}
                </p>
              </button>
            </div>

            <label className="flex items-start gap-3 p-4 rounded-xl border border-zinc-200 bg-white cursor-pointer">
              <input
                type="checkbox"
                checked={includePickupDelivery}
                onChange={(e) => setIncludePickupDelivery(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-rose-600 rounded"
              />
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  Antar-Jemput Langsung ke Lokasi (Pickup & Delivery)
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Ongkos flat {formatRupiah(PICKUP_DELIVERY_BASE_FEE)} atau GRATIS untuk transaksi
                  mulai {formatRupiah(FREE_DELIVERY_THRESHOLD)}.
                </p>
              </div>
            </label>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-zinc-200 bg-zinc-900 text-zinc-50 p-6 sm:p-7">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-rose-400" />
                <h3 className="font-display text-lg font-bold">Ringkasan Estimasi Biaya</h3>
              </div>
              <span className="font-mono text-xs text-zinc-400">Otomatis</span>
            </div>

            <div className="py-5 space-y-3.5 text-sm border-b border-zinc-800">
              <div className="flex items-start justify-between gap-4">
                <span className="text-zinc-400">Layanan dipilih</span>
                <span className="font-medium text-right">{selectedService.name}</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">Volume / Jumlah</span>
                <span className="font-mono font-semibold tabular-nums">
                  {effectiveQty} {selectedService.unit}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">Biaya dasar layanan</span>
                <span className="font-mono tabular-nums">
                  {formatRupiah(calculation.baseSubtotal)}
                </span>
              </div>

              {calculation.expressAddition > 0 && (
                <div className="flex items-center justify-between gap-4 text-rose-300">
                  <span>Penyesuaian Express Kilat</span>
                  <span className="font-mono tabular-nums">
                    +{formatRupiah(calculation.expressAddition)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">Ongkos Pickup & Delivery</span>
                <span className="font-mono tabular-nums">
                  {!includePickupDelivery
                    ? 'Rp 0 (Antar sendiri)'
                    : calculation.qualifiesFreeDelivery
                      ? 'GRATIS (Min. Rp 45rb)'
                      : formatRupiah(calculation.pickupFee)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">Estimasi waktu selesai</span>
                <span className="font-medium text-rose-300">
                  {effectiveSpeed === 'express'
                    ? selectedService.expressDuration
                    : selectedService.regularDuration}
                </span>
              </div>
            </div>

            <div className="py-5">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-zinc-300">Total Estimasi Pembayaran</span>
                <span className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {formatRupiah(calculation.grandTotal)}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-2">
                Berat final akan diverifikasi oleh kurir menggunakan timbangan digital saat
                penjemputan di lokasi Anda.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onApplyToCart(selectedService.id, effectiveQty, effectiveSpeed)}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Masukkan ke Keranjang & Pilih Jadwal</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
