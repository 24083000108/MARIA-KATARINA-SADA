import { useEffect, useState } from 'react';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { LoginPage } from './components/LoginPage';
import { ActiveSection, Navbar } from './components/Navbar';
import { OnboardingHero } from './components/OnboardingHero';
import { OrderTrackingPanel } from './components/OrderTrackingPanel';
import { PriceEstimator } from './components/PriceEstimator';
import { ProfileAddressView } from './components/ProfileAddressView';
import { ServiceCatalog } from './components/ServiceCatalog';
import {
  INITIAL_ORDERS,
  INITIAL_REMINDER,
  ORDER_STATUS_STEPS,
  PERSONA_PRESETS,
} from './data/services';
import {
  CartItem,
  DeliverySpeed,
  Order,
  OrderStatus,
  UserProfile,
  WashReminder,
} from './types/laundry';

const STORAGE_KEYS = {
  profile: 'laundryexpress_profile_v1',
  orders: 'laundryexpress_orders_v1',
  reminder: 'laundryexpress_reminder_v1',
  session: 'laundryexpress_auth_session_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readInitialSessionChoice(): 'authenticated' | 'guest' | null {
  try {
    const remembered = window.localStorage.getItem(STORAGE_KEYS.session);
    if (remembered === 'authenticated' || remembered === 'guest') return remembered;
    const tempSession = window.sessionStorage.getItem(STORAGE_KEYS.session);
    if (tempSession === 'authenticated' || tempSession === 'guest') return tempSession;
    return null;
  } catch {
    return null;
  }
}

const VALID_SECTIONS: ActiveSection[] = ['beranda', 'layanan', 'estimasi', 'tracking', 'profil'];

function parseHashRoute(): { isLogin: boolean; section: ActiveSection | null } {
  try {
    const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
    if (!raw) return { isLogin: false, section: null };
    if (raw === 'login') return { isLogin: true, section: null };
    if (VALID_SECTIONS.includes(raw as ActiveSection)) {
      return { isLogin: false, section: raw as ActiveSection };
    }
    return { isLogin: false, section: null };
  } catch {
    return { isLogin: false, section: null };
  }
}

export default function App() {
  const initialRoute = parseHashRoute();
  const [activeSection, setActiveSection] = useState<ActiveSection>(
    initialRoute.section ?? 'beranda'
  );
  const [sessionChoice, setSessionChoice] = useState<'authenticated' | 'guest' | null>(() =>
    readInitialSessionChoice()
  );
  const [showLoginPage, setShowLoginPage] = useState<boolean>(() => {
    if (initialRoute.isLogin) return true;
    if (initialRoute.section) return false;
    return readInitialSessionChoice() === null;
  });
  const [loginInitialMode, setLoginInitialMode] = useState<'login' | 'signup'>('login');

  const [profile, setProfile] = useState<UserProfile>(() => {
    const stored = readStorage<UserProfile>(STORAGE_KEYS.profile, PERSONA_PRESETS[0].profile);
    if (stored.name === 'Aleena (Ririn)') return { ...stored, name: 'Ririn' };
    if (stored.name === 'Chelsea (Chatlyn)') return { ...stored, name: 'Chatlyn' };
    return stored;
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    const stored = readStorage<Order[]>(STORAGE_KEYS.orders, INITIAL_ORDERS);
    return stored.map((order) => {
      if (order.customerName === 'Aleena (Ririn)') return { ...order, customerName: 'Ririn' };
      if (order.customerName === 'Chelsea (Chatlyn)') return { ...order, customerName: 'Chatlyn' };
      return order;
    });
  });
  const [reminder, setReminder] = useState<WashReminder>(() =>
    readStorage<WashReminder>(STORAGE_KEYS.reminder, INITIAL_REMINDER)
  );

  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('reguler');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders[0]?.id ?? ''
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reminder, JSON.stringify(reminder));
    } catch {
      // Ignore storage quota errors
    }
  }, [reminder]);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute();
      if (parsed.isLogin) {
        setShowLoginPage(true);
        window.scrollTo({ top: 0 });
        return;
      }
      if (parsed.section) {
        setActiveSection(parsed.section);
        setShowLoginPage(false);
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (section: ActiveSection) => {
    setActiveSection(section);
    setShowLoginPage(false);
    try {
      const targetHash = `#/${section}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    } catch {
      // Ignore hash errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSuccessAuth = (newProfile: UserProfile, rememberMe: boolean) => {
    setProfile({ ...newProfile, isSignedIn: true });
    setSessionChoice('authenticated');
    setShowLoginPage(false);
    try {
      if (rememberMe) {
        window.localStorage.setItem(STORAGE_KEYS.session, 'authenticated');
        window.sessionStorage.removeItem(STORAGE_KEYS.session);
      } else {
        window.sessionStorage.setItem(STORAGE_KEYS.session, 'authenticated');
        window.localStorage.removeItem(STORAGE_KEYS.session);
      }
      window.location.hash = `#/${activeSection}`;
    } catch {
      // Ignore storage errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrowseAsGuest = () => {
    if (sessionChoice === null) {
      setProfile((prev) => ({ ...prev, isSignedIn: false }));
    }
    setSessionChoice((prev) => prev ?? 'guest');
    setShowLoginPage(false);
    try {
      if (sessionChoice === null) {
        window.sessionStorage.setItem(STORAGE_KEYS.session, 'guest');
      }
      window.location.hash = `#/${activeSection}`;
    } catch {
      // Ignore storage errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuthPage = (mode: 'login' | 'signup') => {
    setLoginInitialMode(mode);
    setShowLoginPage(true);
    try {
      window.location.hash = '#/login';
    } catch {
      // Ignore hash errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    setProfile((prev) => ({ ...prev, isSignedIn: false }));
    setSessionChoice(null);
    setLoginInitialMode('login');
    setShowLoginPage(true);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.session);
      window.sessionStorage.removeItem(STORAGE_KEYS.session);
      window.location.hash = '#/login';
    } catch {
      // Ignore storage errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (serviceId: string, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.serviceId === serviceId);
      if (existing) {
        return prev.map((i) =>
          i.serviceId === serviceId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { serviceId, quantity }];
    });
  };

  const handleUpdateQuantity = (serviceId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.serviceId !== serviceId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.serviceId === serviceId ? { ...i, quantity } : i))
    );
  };

  const handleRemoveItem = (serviceId: string) => {
    setCart((prev) => prev.filter((i) => i.serviceId !== serviceId));
  };

  const handleApplyEstimatorToCart = (
    serviceId: string,
    quantity: number,
    speed: DeliverySpeed
  ) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.serviceId === serviceId);
      if (existing) {
        return prev.map((i) =>
          i.serviceId === serviceId ? { ...i, quantity } : i
        );
      }
      return [...prev, { serviceId, quantity }];
    });
    setDeliverySpeed(speed);
    setIsCartOpen(true);
  };

  const handlePlaceOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(newOrder.id);
    setCart([]);
    setIsCartOpen(false);
    navigateTo('tracking');
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const timeLabel = `${hh}:${mm} WIB`;

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const currentIdx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);
        if (currentIdx === -1 || currentIdx >= ORDER_STATUS_STEPS.length - 1) {
          return order;
        }
        const nextStep = ORDER_STATUS_STEPS[currentIdx + 1];
        const nextStatus: OrderStatus = nextStep.key;

        const messageMap: Record<OrderStatus, string> = {
          diterima: `Pesanan ${order.id} telah diterima sistem.`,
          dijemput: `Kurir LaundryExpress sedang dalam perjalanan menjemput cucian ke ${order.roomNumber}.`,
          dicuci: `Cucian ${order.id} sudah tiba di outlet dan mulai dicuci terpisah.`,
          disetrika: `Proses cuci selesai! Cucian sedang dikeringkan tuntas dan disetrika uap rapi.`,
          diantar: `Cucian bersih ${order.id} sudah selesai dan sedang diantar kurir menuju ${order.deliveryAddress}.`,
          selesai: `Pesanan ${order.id} telah diterima lengkap di ${order.roomNumber}. Terima kasih telah menggunakan LaundryExpress.`,
        };

        return {
          ...order,
          status: nextStatus,
          confirmedReceived: nextStatus === 'selesai' ? true : order.confirmedReceived,
          notifications: [
            ...order.notifications,
            {
              id: `notif-${Date.now()}`,
              timestamp: timeLabel,
              channel: nextStatus === 'diantar' || nextStatus === 'dijemput' ? 'WhatsApp' : 'App',
              title: nextStep.label,
              message: messageMap[nextStatus],
            },
          ],
        };
      })
    );
  };

  const handleConfirmReceived = (orderId: string) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          status: 'selesai',
          confirmedReceived: true,
          notifications: [
            ...order.notifications,
            {
              id: `notif-${Date.now()}`,
              timestamp: `${hh}:${mm} WIB`,
              channel: 'App',
              title: 'Konfirmasi Pakaian Diterima',
              message: `Pelanggan mengonfirmasi pakaian bersih order ${order.id} telah diterima lengkap di ${order.roomNumber}.`,
            },
          ],
        };
      })
    );
  };

  const totalCartItems = cart.length;

  if (showLoginPage) {
    return (
      <LoginPage
        initialMode={loginInitialMode}
        canReturnToApp={sessionChoice !== null}
        onSuccessAuth={handleSuccessAuth}
        onBrowseAsGuest={handleBrowseAsGuest}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-sky-50/70 text-zinc-900 pb-16 md:pb-0">
      <Navbar
        activeSection={activeSection}
        onNavigate={navigateTo}
        cartCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {activeSection === 'beranda' && (
          <OnboardingHero
            profile={profile}
            onNavigate={navigateTo}
            onOpenAuthModal={handleOpenAuthPage}
          />
        )}

        {activeSection === 'layanan' && (
          <ServiceCatalog
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
            onOpenCart={() => setIsCartOpen(true)}
            onNavigate={navigateTo}
          />
        )}

        {activeSection === 'estimasi' && (
          <PriceEstimator
            onApplyToCart={handleApplyEstimatorToCart}
            onNavigate={navigateTo}
          />
        )}

        {activeSection === 'tracking' && (
          <OrderTrackingPanel
            orders={orders}
            selectedOrderId={selectedOrderId}
            onSelectOrder={setSelectedOrderId}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onConfirmReceived={handleConfirmReceived}
            reminder={reminder}
            onUpdateReminder={setReminder}
            onGoToServices={() => navigateTo('layanan')}
            onNavigate={navigateTo}
          />
        )}

        {activeSection === 'profil' && (
          <ProfileAddressView
            profile={profile}
            onSaveProfile={(updated) => setProfile(updated)}
            onOpenLogin={() => handleOpenAuthPage('login')}
            onLogout={handleLogout}
            onNavigate={navigateTo}
          />
        )}
      </main>

      <footer className="bg-sky-100/50 border-t border-sky-200/80 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            <p className="font-display font-bold text-sm text-zinc-900">LaundryExpress</p>
            <p className="mt-0.5">
              On-Demand Laundry &amp; Express Delivery untuk Mahasiswa &amp; Umum
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('layanan')}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Layanan
            </button>
            <button
              type="button"
              onClick={() => navigateTo('estimasi')}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Estimasi Harga
            </button>
            <button
              type="button"
              onClick={() => navigateTo('tracking')}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Lacak Pesanan
            </button>
            <button
              type="button"
              onClick={() => navigateTo('profil')}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Profil &amp; Alamat
            </button>
            <button
              type="button"
              onClick={() => (profile.isSignedIn ? handleLogout() : handleOpenAuthPage('login'))}
              className="font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
            >
              {profile.isSignedIn ? 'Keluar Akun' : 'Halaman Login'}
            </button>
          </div>
        </div>
      </footer>

      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        deliverySpeed={deliverySpeed}
        onChangeDeliverySpeed={setDeliverySpeed}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        profile={profile}
        onGoToProfile={() => navigateTo('profil')}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
