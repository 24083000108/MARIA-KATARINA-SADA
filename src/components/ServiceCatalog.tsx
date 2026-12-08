import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Store,
  X,
  Zap,
} from 'lucide-react';
import { LAUNDRY_SERVICES, formatRupiah } from '../data/services';
import { VISUAL_ASSETS } from '../data/visualAssets';
import { CartItem, LaundryPartner, LaundryService, ServiceCategory } from '../types/laundry';
import { ActiveSection } from './Navbar';

interface ServiceCatalogProps {
  partners: LaundryPartner[];
  selectedPartnerId: string;
  onSelectPartner: (partnerId: string) => void;
  cart: CartItem[];
  onAddToCart: (serviceId: string, quantity: number) => void;
  onUpdateQuantity: (serviceId: string, quantity: number) => void;
  onOpenCart: () => void;
  onNavigate?: (section: ActiveSection) => void;
}

type FilterOption = 'all' | ServiceCategory;
type PartnerSortOption = 'nearest' | 'cheapest' | 'rating';

export const ServiceCatalog: React.FC<ServiceCatalogProps> = ({
  partners,
  selectedPartnerId,
  onSelectPartner,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onOpenCart,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [partnerSearch, setPartnerSearch] = useState<string>('');
  const [partnerSort, setPartnerSort] = useState<PartnerSortOption>('nearest');
  const [selectedService, setSelectedService] = useState<LaundryService | null>(null);
  const [addedToastId, setAddedToastId] = useState<string | null>(null);

  const visiblePartners = useMemo(() => {
    const q = partnerSearch.trim().toLowerCase();
    const active = partners.filter((p) => {
      if (!p.isActive) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        p.specialty.toLowerCase().includes(q)
      );
    });
    return [...active].sort((a, b) => {
      if (partnerSort === 'cheapest') return a.startingPrice - b.startingPrice;
      if (partnerSort === 'rating') return (b.rating ?? 4.8) - (a.rating ?? 4.8);
      return (a.distanceKm ?? 1.5) - (b.distanceKm ?? 1.5);
    });
  }, [partners, partnerSearch, partnerSort]);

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

  const totalCartKg = useMemo(() => {
    return cart.reduce((sum, item) => {
      const srv = LAUNDRY_SERVICES.find((s) => s.id === item.serviceId);
      if (!srv) return sum;
      if (srv.unit === 'kg') return sum + item.quantity;
      if (srv.id === 'paket-hemat-kost') return sum + item.quantity * 5;
      return sum;
    }, 0);
  }, [cart]);

  const handleQuickAdd = (service: LaundryService) => {
    onAddToCart(service.id, service.minQty);
    setAddedToastId(service.id);
    window.setTimeout(() => {
      setAddedToastId((prev) => (prev === service.id ? null : prev));
    }, 1500);
  };

  const getServiceImage = (service: LaundryService) => {
    if (service.id === 'express-seragam-mendesak' || service.id === 'satuan-kemeja-almamater') {
      return VISUAL_ASSETS.serviceExpress;
    }
    if (service.id === 'satuan-bedcover-sprei' || service.id === 'paket-hemat-kost') {
      return VISUAL_ASSETS.loginHero;
    }
    return VISUAL_ASSETS.serviceKiloan;
  };

  return (
    <section id="layanan" className="min-h-[calc(100vh-12rem)] py-10 sm:py-14">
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
              01. Katalog Mitra &amp; Layanan Laundry
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
              Pilih Mitra Laundry &amp; Jenis Layanan
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 mt-2 max-w-2xl">
              Pilih outlet laundry mitra terdekat, lalu tentukan layanan kiloan, satuan kemeja/jas
              almamater, paket hemat, hingga Express kilat 6–8 jam.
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

        {/* Partner Laundry Selector */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <Store className="w-4 h-4 text-rose-600" />
              <span>
                Pilih Mitra Laundry Terdekat ({partners.filter((p) => p.isActive).length} Outlet Aktif)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={partnerSearch}
                  onChange={(e) => setPartnerSearch(e.target.value)}
                  placeholder="Cari nama outlet atau area..."
                  className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl border border-sky-200/90 bg-white/95 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-sky-100/80 rounded-xl">
                {(
                  [
                    { id: 'nearest', label: 'Terdekat' },
                    { id: 'cheapest', label: 'Termurah' },
                    { id: 'rating', label: 'Rating' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setPartnerSort(s.id)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      partnerSort === s.id
                        ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {partners.filter((p) => p.isActive).length === 0 ? (
            <div className="p-6 rounded-2xl border border-sky-200/80 bg-white/90 text-sm text-zinc-600">
              <span>
                Semua outlet laundry mitra sedang tutup sementara. Silakan cek kembali beberapa saat
                lagi.
              </span>
            </div>
          ) : visiblePartners.length === 0 ? (
            <div className="p-6 rounded-2xl border border-sky-200/80 bg-white/90 text-sm text-zinc-600 flex items-center justify-between gap-3">
              <span>Tidak ada outlet mitra yang cocok dengan pencarian "{partnerSearch}".</span>
              <button
                type="button"
                onClick={() => setPartnerSearch('')}
                className="text-xs font-semibold text-rose-700 hover:text-rose-800 cursor-pointer shrink-0"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {visiblePartners.map((partner) => {
                const isSelected = partner.id === selectedPartnerId;
                return (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() => onSelectPartner(partner.id)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? 'border-rose-600 bg-white ring-1 ring-rose-600 shadow-xs'
                        : 'border-sky-200/80 bg-white/90 hover:border-zinc-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                        <span className="truncate">{partner.area}</span>
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-amber-600 shrink-0 tabular-nums">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {(partner.rating ?? 4.8).toFixed(1)}
                        </span>
                      </div>
                      <p className="font-display text-sm font-bold text-zinc-900 mt-1 truncate">
                        {partner.name}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-0.5 truncate">{partner.specialty}</p>
                      <p className="text-xs text-zinc-500 mt-1.5 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-rose-600 shrink-0" />
                        <span className="truncate">
                          {partner.distanceKm ? `${partner.distanceKm} km · ` : ''}
                          {partner.openHours}
                        </span>
                      </p>
                    </div>
                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                        Mulai {formatRupiah(partner.startingPrice)}/kg
                      </span>
                      <span className={`font-medium ${isSelected ? 'text-rose-700' : 'text-zinc-500'}`}>
                        {isSelected ? 'Dipilih' : partner.pickupEta}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Inline Cart Summary Callout */}
        {cart.length > 0 && (
          <div className="mb-8 rounded-2xl border border-rose-200 bg-white/95 backdrop-blur-md px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-elevated">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-900">
                  {cart.length} layanan siap dipesan di keranjang Anda
                  {totalCartKg > 0 && (
                    <span className="font-mono text-xs font-semibold text-zinc-600 ml-2 tabular-nums">
                      ({totalCartKg} kg)
                    </span>
                  )}
                </p>
                {totalCartKg > 15 ? (
                  <p className="text-xs font-semibold text-amber-800 inline-flex items-center gap-1.5 mt-0.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>
                      Total {totalCartKg} kg melebihi batas kurir motor (maks. 15 kg) — bagi jadi 2
                      pesanan atau antar sendiri.
                    </span>
                  </p>
                ) : (
                  <p className="text-xs text-zinc-600">
                    Lanjutkan untuk memilih kurir GrabExpress / GoSend, jadwal jemput, dan scan QRIS.
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCart}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Buka Keranjang &amp; Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleServices.map((service) => {
            const qtyInCart = getCartQty(service.id);
            const isExpress = service.category === 'express';
            return (
              <article
                key={service.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-150 card-elevated ${
                  isExpress
                    ? 'bg-white/95 border-rose-200 hover:border-rose-300'
                    : 'bg-white/95 border-sky-200/80 hover:border-zinc-300'
                }`}
              >
                <div>
                  <div className="relative aspect-[16/9] w-full bg-sky-100 overflow-hidden">
                    <img
                      src={getServiceImage(service)}
                      alt={service.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent px-4 py-3 flex items-center justify-between gap-2 text-xs text-white">
                      <span className="font-semibold">{service.categoryLabel}</span>
                      <span className="font-mono tabular-nums text-slate-200">
                        Estimasi {service.regularDuration}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 pb-0">
                    <h3 className="font-display text-lg font-bold text-zinc-900 leading-snug mb-2">
                      {service.name}
                    </h3>

                    <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                      {service.shortDesc}
                    </p>

                    <div className="text-xs text-zinc-500 pb-4 mb-4 border-b border-zinc-200/80">
                      Cocok untuk:{' '}
                      <span className="text-zinc-700 font-medium">{service.recommendedFor}</span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6">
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
