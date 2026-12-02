import React from 'react';
import { Home, Shirt, Calculator, Truck, User } from 'lucide-react';

export type ActiveSection = 'beranda' | 'layanan' | 'estimasi' | 'tracking' | 'profil';

interface NavbarProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  cartCount,
  onOpenCart,
}) => {
  const navItems: { id: ActiveSection; label: string }[] = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'layanan', label: 'Layanan' },
    { id: 'estimasi', label: 'Estimasi Biaya' },
    { id: 'tracking', label: 'Lacak Pesanan' },
    { id: 'profil', label: 'Profil & Alamat' },
  ];

  const mobileTabs: { id: ActiveSection; label: string; icon: React.ReactNode }[] = [
    { id: 'beranda', label: 'Beranda', icon: <Home className="w-5 h-5" /> },
    { id: 'layanan', label: 'Layanan', icon: <Shirt className="w-5 h-5" /> },
    { id: 'estimasi', label: 'Estimasi', icon: <Calculator className="w-5 h-5" /> },
    { id: 'tracking', label: 'Lacak', icon: <Truck className="w-5 h-5" /> },
    { id: 'profil', label: 'Profil', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-sky-50/90 backdrop-blur-md border-b border-sky-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded-md cursor-pointer"
          >
            LaundryExpress
          </button>

          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-2 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 ${
                    isActive
                      ? 'text-rose-700 border-rose-600 font-semibold'
                      : 'text-zinc-600 border-transparent hover:text-zinc-900 hover:border-zinc-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-rose-600"
            >
              {cartCount > 0 ? `Keranjang (${cartCount})` : 'Pesan Sekarang'}
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Navigasi Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-sky-50/95 backdrop-blur-md border-t border-sky-200/80"
      >
        <div className="grid grid-cols-5 h-14">
          {mobileTabs.map((tab) => {
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] transition-colors cursor-pointer ${
                  isActive ? 'text-rose-600 font-semibold' : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                {tab.icon}
                <span className="text-[10px] mt-0.5 tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
