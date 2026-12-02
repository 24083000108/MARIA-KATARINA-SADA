import React, { useState } from 'react';
import { ArrowLeft, Check, Info, Plus, Minus, X, Zap } from 'lucide-react';
import { LAUNDRY_SERVICES, formatRupiah } from '../data/services';
import { CartItem, LaundryService, ServiceCategory } from '../types/laundry';
import { ActiveSection } from './Navbar';

interface ServiceCatalogProps {
  cart: CartItem[];
  onAddToCart: (serviceId: string, quantity: number) => void;
  onUpdateQuantity: (serviceId: string, quantity: number) => void;
  onOpenCart: () => void;
  onNavigate?: (section: ActiveSection) => void;
}

type FilterOption = 'all' | ServiceCategory;

export const ServiceCatalog: React.FC<ServiceCatalogProps> = ({
  cart,
  onAddToCart,
  onUpdateQuantity,
  onOpenCart,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [selectedService, setSelectedService] = useState<LaundryService | null>(null);
  const [addedToastId, setAddedToastId] = useState<string | null>(null);

  const filterOptions: { id: FilterOption; label: string }[] = [
    { id: 'all', label: 'Semua Layanan' },
    { id: 'kiloan', label: 'Kiloan Reguler' },
    { id: 'express', label: 'Express Kilat' },
    { id: 'satuan', label: 'Satuan Khusus' },
    { id: 'paket', label: 'Paket Hemat' },
  ];

  const visibleServices =
    filter === 'all'
      ? LAUNDRY_SERVICES
      : LAUNDRY_SERVICES.filter((s) => s.category === filter);

  const getCartQty = (serviceId: string) =>
    cart.find((item) => item.serviceId === serviceId)?.quantity ?? 0;

  const handleQuickAdd = (service: LaundryService) => {
    onAddToCart(service.id, service.minQty);
    setAddedToastId(service.id);
    window.setTimeout(() => {
      setAddedToastId((prev) => (prev === service.id ? null : prev));
    }, 1500);
  };

  return (
    <section id="layanan" className="min-h-[calc(100vh-12rem)] py-10 sm:py-14 bg-sky-50/80">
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
              01. Katalog & Ketentuan Layanan
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
              Pilih Layanan Sesuai Kebutuhan Anda
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 mt-2 max-w-2xl">
              Tersedia pencucian harian kiloan, satuan untuk kemeja/jas almamater, paket hemat
              mingguan, hingga Laundry Express kilat 6–8 jam.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori layanan"
            className="flex flex-wrap items-center gap-1 p-1 bg-sky-100/80 rounded-xl w-fit"
          >
            {filterOptions.map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(opt.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleServices.map((service) => {
            const qtyInCart = getCartQty(service.id);
            const isExpress = service.category === 'express';
            return (
              <article
                key={service.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between transition-all duration-150 ${
                  isExpress
                    ? 'bg-rose-50/40 border-rose-200 hover:border-rose-300'
                    : 'bg-white border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-2">
                    <span className={isExpress ? 'text-rose-700 font-semibold' : 'font-medium'}>
                      {service.categoryLabel}
                    </span>
                    <span className="font-mono tabular-nums">
                      Estimasi {service.regularDuration}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-zinc-900 leading-snug mb-2">
                    {service.name}
                  </h3>

                  <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                    {service.shortDesc}
                  </p>

                  <div className="text-xs text-zinc-500 pb-4 mb-4 border-b border-zinc-200/80">
                    Cocok untuk: <span className="text-zinc-700 font-medium">{service.recommendedFor}</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-3 mb-4">
                    <div>
                      <span className="font-mono text-xl font-bold text-zinc-900 tabular-nums">
                        {formatRupiah(service.price)}
                      </span>
                      <span className="text-xs text-zinc-500 ml-1">/ {service.unit}</span>
                    </div>

                    {service.expressEligible && service.category !== 'express' && (
                      <span className="text-xs text-rose-700 font-medium inline-flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" />
                        Bisa Express {service.expressDuration}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedService(service)}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Info className="w-4 h-4" />
                      <span>Detail & Ketentuan</span>
                    </button>

                    {qtyInCart === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(service)}
                        className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-zinc-900 hover:bg-rose-600 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer whitespace-nowrap"
                      >
                        {addedToastId === service.id ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Ditambahkan</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>Tambah ({service.minQty} {service.unit})</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="flex-1 min-h-[42px] px-2 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          aria-label={`Kurangi ${service.name}`}
                          onClick={() => onUpdateQuantity(service.id, qtyInCart - 1)}
                          className="w-8 h-8 rounded-lg bg-white border border-rose-200 flex items-center justify-center text-zinc-700 hover:text-rose-700 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={onOpenCart}
                          className="text-xs font-mono font-semibold text-rose-800 tabular-nums px-1 cursor-pointer"
                        >
                          {qtyInCart} {service.unit}
                        </button>
                        <button
                          type="button"
                          aria-label={`Tambah ${service.name}`}
                          onClick={() => onUpdateQuantity(service.id, qtyInCart + 1)}
                          className="w-8 h-8 rounded-lg bg-white border border-rose-200 flex items-center justify-center text-zinc-700 hover:text-rose-700 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {selectedService && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-detail-title"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-zinc-200 p-6 sm:p-7 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200">
              <div>
                <p className="text-xs font-medium text-rose-700">
                  {selectedService.categoryLabel} · Minimal {selectedService.minQty}{' '}
                  {selectedService.unit}
                </p>
                <h3
                  id="service-detail-title"
                  className="font-display text-xl font-bold text-zinc-900 mt-1"
                >
                  {selectedService.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup detail layanan"
                onClick={() => setSelectedService(null)}
                className="min-w-[40px] min-h-[40px] rounded-lg hover:bg-zinc-100 flex items-center justify-center text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-5">
              <p className="text-sm text-zinc-600 leading-relaxed">{selectedService.shortDesc}</p>

              <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-200">
                <div>
                  <p className="text-xs text-zinc-500">Tarif Reguler</p>
                  <p className="font-mono text-lg font-bold text-zinc-900 tabular-nums mt-0.5">
                    {formatRupiah(selectedService.price)}/{selectedService.unit}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Selesai {selectedService.regularDuration}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-rose-700 font-medium">Opsi Express Kilat</p>
                  <p className="font-mono text-lg font-bold text-rose-700 tabular-nums mt-0.5">
                    {selectedService.expressEligible
                      ? `${formatRupiah(
                          Math.round(selectedService.price * selectedService.expressMultiplier)
                        )}/${selectedService.unit}`
                      : 'Tidak tersedia'}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {selectedService.expressEligible
                      ? `Selesai ${selectedService.expressDuration}`
                      : 'Khusus reguler'}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-zinc-900 mb-2">Rincian Pengerjaan</h4>
                <ul className="space-y-2">
                  {selectedService.details.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-600">
                      <Check className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-zinc-900 mb-2">Ketentuan Layanan</h4>
                <ul className="space-y-1.5 text-sm text-zinc-600 list-disc pl-5">
                  {selectedService.terms.map((term, idx) => (
                    <li key={idx}>{term}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddToCart(selectedService.id, selectedService.minQty);
                  setSelectedService(null);
                  onOpenCart();
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                Pilih & Lanjut ke Keranjang
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
