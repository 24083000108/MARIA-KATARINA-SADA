import { useEffect, useState } from 'react';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { LaundryCanvasBackground } from './components/LaundryCanvasBackground';
import { LoginPage } from './components/LoginPage';
import { ActiveSection, Navbar } from './components/Navbar';
import { OnboardingHero } from './components/OnboardingHero';
import { OrderTrackingPanel } from './components/OrderTrackingPanel';
import { OwnerDashboard } from './components/OwnerDashboard';
import { PriceEstimator } from './components/PriceEstimator';
import { ProfileAddressView } from './components/ProfileAddressView';
import { ServiceCatalog } from './components/ServiceCatalog';
import {
  INITIAL_LAUNDRY_PARTNERS,
  INITIAL_LOYALTY_STATE,
  INITIAL_ORDERS,
  INITIAL_REMINDER,
  LOYALTY_VOUCHER_CATALOG,
  NFT_PASS_PLANS,
  ORDER_STATUS_STEPS,
  PERSONA_PRESETS,
} from './data/services';
import {
  CartItem,
  DeliverySpeed,
  LaundryPartner,
  LoyaltyState,
  Order,
  OrderStatus,
  UserProfile,
  WashReminder,
} from './types/laundry';

const STORAGE_KEYS = {
  profile: 'laundryexpress_profile_v1',
  orders: 'laundryexpress_orders_v1',
  reminder: 'laundryexpress_reminder_v1',
  partners: 'laundryexpress_partners_v1',
  loyalty: 'laundryexpress_loyalty_v1',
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

const VALID_SECTIONS: ActiveSection[] = [
  'beranda',
  'layanan',
  'estimasi',
  'tracking',
  'mitra',
  'owner_outlets',
  'owner_qris',
  'profil',
];

const OWNER_SECTIONS: ActiveSection[] = ['mitra', 'owner_outlets', 'owner_qris', 'profil'];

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

  const [partners, setPartners] = useState<LaundryPartner[]>(() => {
    const stored = readStorage<LaundryPartner[]>(STORAGE_KEYS.partners, INITIAL_LAUNDRY_PARTNERS);
    const oldDefaults: Record<string, number> = {
      'mitra-klinexpress': 7000,
      'mitra-harumwangi': 6000,
      'mitra-berkahclean': 6500,
      'mitra-suryafresh': 8000,
    };
    const migratedStored = stored.map((partner) => {
      const fresh = INITIAL_LAUNDRY_PARTNERS.find((p) => p.id === partner.id);
      if (!fresh) return partner;
      return {
        ...partner,
        rating: partner.rating ?? fresh.rating,
        distanceKm: partner.distanceKm ?? fresh.distanceKm,
        startingPrice:
          oldDefaults[partner.id] === partner.startingPrice
            ? fresh.startingPrice
            : partner.startingPrice,
      };
    });
    const missingDefaults = INITIAL_LAUNDRY_PARTNERS.filter(
      (def) => !migratedStored.some((p) => p.id === def.id)
    );
    return [...migratedStored, ...missingDefaults];
  });
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    () => INITIAL_LAUNDRY_PARTNERS[0].id
  );

  const [profile, setProfile] = useState<UserProfile>(() => {
    const stored = readStorage<UserProfile>(STORAGE_KEYS.profile, PERSONA_PRESETS[0].profile);
    if (stored.name === 'Aleena (Ririn)') return { ...stored, name: 'Ririn' };
    if (stored.name === 'Chelsea (Chatlyn)') return { ...stored, name: 'Chatlyn' };
    return stored;
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    const stored = readStorage<Order[]>(STORAGE_KEYS.orders, INITIAL_ORDERS);
    return stored.map((order) => {
      let updated = order;
      if (updated.customerName === 'Aleena (Ririn)') updated = { ...updated, customerName: 'Ririn' };
      if (updated.customerName === 'Chelsea (Chatlyn)') updated = { ...updated, customerName: 'Chatlyn' };
      if (updated.courierProviderName === 'Grab') {
        updated = { ...updated, courierProviderName: 'GrabExpress' };
      }
      if (!updated.driverName) {
        updated = {
          ...updated,
          driverName: updated.courierProvider === 'gojek' ? 'Bima Saputra' : 'Dimas Pratama',
          driverPlate: updated.courierProvider === 'gojek' ? 'N 6219 DDE' : 'N 4128 ABG',
          driverRating: 4.9,
          handoverPin: updated.handoverPin || '4821',
        };
      }
      if (
        updated.id === 'LX-2026-0412' &&
        (updated.pickupDeliveryFee === 0 ||
          updated.platformFee === undefined ||
          updated.totalAmount === 62500)
      ) {
        updated = {
          ...updated,
          items: INITIAL_ORDERS[0].items,
          subtotalLaundry: 34000,
          pickupDeliveryFee: 4000,
          platformFee: 1000,
          commissionFee: 2720,
          netPartnerAmount: 31280,
          totalAmount: 39000,
        };
      }
      return updated;
    });
  });
  const [reminder, setReminder] = useState<WashReminder>(() =>
    readStorage<WashReminder>(STORAGE_KEYS.reminder, INITIAL_REMINDER)
  );
  const [loyalty, setLoyalty] = useState<LoyaltyState>(() =>
    readStorage<LoyaltyState>(STORAGE_KEYS.loyalty, INITIAL_LOYALTY_STATE)
  );

  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('reguler');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderResetKey, setOrderResetKey] = useState(0);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders[0]?.id ?? ''
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.partners, JSON.stringify(partners));
    } catch {
      // Ignore storage quota errors
    }
  }, [partners]);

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
    try {
      window.localStorage.setItem(STORAGE_KEYS.loyalty, JSON.stringify(loyalty));
    } catch {
      // Ignore storage quota errors
    }
  }, [loyalty]);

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
    const isOwner = newProfile.role === 'owner';
    const targetSection: ActiveSection = isOwner
      ? 'mitra'
      : OWNER_SECTIONS.includes(activeSection) && activeSection !== 'mitra' && activeSection !== 'profil'
        ? 'beranda'
        : activeSection;
    setProfile({ ...newProfile, isSignedIn: true });
    setSessionChoice('authenticated');
    setActiveSection(targetSection);
    setShowLoginPage(false);
    try {
      if (rememberMe) {
        window.localStorage.setItem(STORAGE_KEYS.session, 'authenticated');
        window.sessionStorage.removeItem(STORAGE_KEYS.session);
      } else {
        window.sessionStorage.setItem(STORAGE_KEYS.session, 'authenticated');
        window.localStorage.removeItem(STORAGE_KEYS.session);
      }
      window.location.hash = `#/${targetSection}`;
    } catch {
      // Ignore storage errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterPartner = (newPartner: LaundryPartner) => {
    setPartners((prev) => [newPartner, ...prev]);
    setSelectedPartnerId(newPartner.id);
  };

  const handleUpdatePartner = (updatedPartner: LaundryPartner) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === updatedPartner.id ? updatedPartner : p))
    );
  };

  const handleTogglePartnerActive = (partnerId: string) => {
    setPartners((prev) => {
      const updated = prev.map((p) =>
        p.id === partnerId ? { ...p, isActive: !p.isActive } : p
      );
      if (selectedPartnerId === partnerId) {
        const stillActive = updated.find((p) => p.id === partnerId)?.isActive;
        if (!stillActive) {
          const fallback = updated.find((p) => p.isActive);
          if (fallback) {
            setSelectedPartnerId(fallback.id);
          }
        }
      }
      return updated;
    });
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
    setCart([]);
    setDeliverySpeed('reguler');
    setIsCartOpen(false);
    setOrderResetKey((prev) => prev + 1);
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

  const handleClaimVoucher = (catalogId: string) => {
    const item = LOYALTY_VOUCHER_CATALOG.find((v) => v.id === catalogId);
    if (!item) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const rand4 = String(Math.floor(1000 + Math.random() * 9000));

    setLoyalty((prev) => {
      if (prev.tokenBalance < item.tokenCost) return prev;
      return {
        ...prev,
        tokenBalance: prev.tokenBalance - item.tokenCost,
        vouchers: [
          {
            id: `vch-${Date.now()}`,
            code: `${item.codePrefix}-${rand4}`,
            title: item.title,
            tokenCost: item.tokenCost,
            discountAmount: item.discountAmount,
            minOrderAmount: item.minOrderAmount,
            tokenId: `#LXP-VCH-${rand4}`,
            claimedAt: `Hari ini, ${hh}:${mm} WIB`,
            used: false,
          },
          ...prev.vouchers,
        ],
        history: [
          {
            id: `lh-${Date.now()}`,
            timestamp: `Hari ini, ${hh}:${mm} WIB`,
            label: `Tukar ${item.title}`,
            delta: -item.tokenCost,
          },
          ...prev.history,
        ].slice(0, 12),
      };
    });
  };

  const handleMintNftPass = (planId: string, payWith: 'tokens' | 'qris_sim') => {
    const plan = NFT_PASS_PLANS.find((p) => p.id === planId);
    if (!plan) return;

    const now = new Date();
    const expiry = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const expiryLabel = expiry.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const rand4 = String(Math.floor(1000 + Math.random() * 9000));

    setLoyalty((prev) => {
      if (payWith === 'tokens' && prev.tokenBalance < plan.tokenCost) return prev;
      const bonusTokens = payWith === 'qris_sim' ? 25 : 0;
      const delta = payWith === 'tokens' ? -plan.tokenCost : bonusTokens;
      return {
        ...prev,
        tokenBalance: prev.tokenBalance + delta,
        totalEarnedTokens: prev.totalEarnedTokens + bonusTokens,
        nftPass: {
          id: `nft-${Date.now()}`,
          tokenId: `#NFT-PASS-${rand4}`,
          name: plan.name,
          tier: plan.tier,
          totalKg: plan.totalKg,
          remainingKg: plan.totalKg,
          validUntil: expiryLabel,
          mintedAt: `Hari ini, ${hh}:${mm} WIB`,
          active: true,
        },
        history: [
          {
            id: `lh-${Date.now()}`,
            timestamp: `Hari ini, ${hh}:${mm} WIB`,
            label:
              payWith === 'tokens'
                ? `Mint ${plan.name} (Token)`
                : `Aktifkan ${plan.name} (+25 $LXP Bonus)`,
            delta,
          },
          ...prev.history,
        ].slice(0, 12),
      };
    });
  };

  const handlePlaceOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const reward = newOrder.tokenRewardEarned ?? 20;

    setLoyalty((prev) => {
      const updatedVouchers = newOrder.appliedVoucherCode
        ? prev.vouchers.map((v) =>
            v.code === newOrder.appliedVoucherCode ? { ...v, used: true } : v
          )
        : prev.vouchers;

      let updatedNftPass = prev.nftPass;
      if (updatedNftPass && newOrder.nftKgCovered && newOrder.nftKgCovered > 0) {
        const nextRemaining = Math.max(0, updatedNftPass.remainingKg - newOrder.nftKgCovered);
        updatedNftPass = {
          ...updatedNftPass,
          remainingKg: nextRemaining,
          active: nextRemaining > 0,
        };
      }

      return {
        ...prev,
        tokenBalance: prev.tokenBalance + reward,
        totalEarnedTokens: prev.totalEarnedTokens + reward,
        vouchers: updatedVouchers,
        nftPass: updatedNftPass,
        history: [
          {
            id: `lh-ord-${Date.now()}`,
            timestamp: `Hari ini, ${hh}:${mm} WIB`,
            label: `Reward Order #${newOrder.id}${
              newOrder.nftKgCovered ? ` (Pass NFT -${newOrder.nftKgCovered} kg)` : ''
            }`,
            delta: reward,
          },
          ...prev.history,
        ].slice(0, 12),
      };
    });

    setSelectedOrderId(newOrder.id);
    setCart([]);
    setDeliverySpeed('reguler');
    setSelectedPartnerId(
      partners.find((p) => p.isActive)?.id ?? INITIAL_LAUNDRY_PARTNERS[0].id
    );
    setIsCartOpen(false);
    setOrderResetKey((prev) => prev + 1);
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

        const courierLabel = order.courierProviderName || 'GrabExpress';
        const messageMap: Record<OrderStatus, string> = {
          diterima: `Pesanan ${order.id} telah diterima sistem.`,
          dijemput: `Kurir ${courierLabel} sedang dalam perjalanan menjemput cucian ke ${order.roomNumber}.`,
          dicuci: `Cucian ${order.id} sudah tiba di outlet ${
            order.partnerName || 'mitra laundry'
          } dan mulai dicuci terpisah.`,
          disetrika: `Proses cuci selesai! Cucian sedang dikeringkan tuntas dan disetrika uap rapi.`,
          diantar: `Cucian bersih ${order.id} sudah selesai dan sedang diantar kurir ${courierLabel} menuju ${order.deliveryAddress}.`,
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

  const handleConfirmPayment = (orderId: string) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const isCod =
          order.paymentMethod.toLowerCase().includes('cod') ||
          order.paymentMethod.toLowerCase().includes('bayar di tempat');
        return {
          ...order,
          paymentStatus: 'paid',
          notifications: [
            ...order.notifications,
            {
              id: `notif-paid-${Date.now()}`,
              timestamp: `${hh}:${mm} WIB`,
              channel: 'App',
              title: isCod ? 'Pembayaran COD Lunas' : 'Pembayaran Barcode QRIS Berhasil',
              message: isCod
                ? `Pembayaran tunai di tempat (COD) untuk order ${order.id} (${
                    order.partnerName || 'Mitra Laundry'
                  }) telah diterima melalui kurir ${order.courierProviderName || 'GrabExpress'}.`
                : `Pembayaran QRIS untuk order ${order.id} (${
                    order.partnerName || 'Mitra Laundry'
                  }) telah terverifikasi. Driver ${
                    order.courierProviderName || 'GrabExpress'
                  } siap melakukan penjemputan.`,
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

  const handleRateOrder = (orderId: string, rating: number, review: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          customerRating: rating,
          customerReview: review || undefined,
        };
      })
    );
  };

  const totalCartItems = cart.length;
  const isOwnerMode = profile.isSignedIn && profile.role === 'owner';
  const effectiveSection: ActiveSection = isOwnerMode
    ? OWNER_SECTIONS.includes(activeSection)
      ? activeSection
      : 'mitra'
    : OWNER_SECTIONS.includes(activeSection) && activeSection !== 'profil'
      ? 'beranda'
      : activeSection;

  if (showLoginPage) {
    return (
      <LoginPage
        initialMode={loginInitialMode}
        canReturnToApp={sessionChoice !== null}
        onSuccessAuth={handleSuccessAuth}
        onRegisterPartner={handleRegisterPartner}
        onBrowseAsGuest={handleBrowseAsGuest}
      />
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col text-zinc-900 pb-16 md:pb-0">
      <LaundryCanvasBackground />
      <Navbar
        activeSection={effectiveSection}
        onNavigate={navigateTo}
        cartCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
        isOwnerMode={isOwnerMode}
      />

      <main className="flex-1">
        {isOwnerMode ? (
          <OwnerDashboard
            activeSection={effectiveSection}
            profile={profile}
            partners={partners}
            orders={orders}
            onNavigate={navigateTo}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onConfirmPayment={handleConfirmPayment}
            onTogglePartnerActive={handleTogglePartnerActive}
            onUpdatePartner={handleUpdatePartner}
            onRegisterPartner={handleRegisterPartner}
            onSaveProfile={(updated) => setProfile(updated)}
            onLogout={handleLogout}
          />
        ) : (
          <>
            {effectiveSection === 'beranda' && (
              <OnboardingHero onNavigate={navigateTo} />
            )}

            {effectiveSection === 'layanan' && (
              <ServiceCatalog
                key={orderResetKey}
                partners={partners}
                selectedPartnerId={selectedPartnerId}
                onSelectPartner={setSelectedPartnerId}
                cart={cart}
                onAddToCart={handleAddToCart}
                onUpdateQuantity={handleUpdateQuantity}
                onOpenCart={() => setIsCartOpen(true)}
                onNavigate={navigateTo}
              />
            )}

            {effectiveSection === 'estimasi' && (
              <PriceEstimator
                key={orderResetKey}
                resetCount={orderResetKey}
                onApplyToCart={handleApplyEstimatorToCart}
                onNavigate={navigateTo}
              />
            )}

            {effectiveSection === 'tracking' && (
              <OrderTrackingPanel
                orders={orders}
                selectedOrderId={selectedOrderId}
                onSelectOrder={setSelectedOrderId}
                onAdvanceOrderStatus={handleAdvanceOrderStatus}
                onConfirmPayment={handleConfirmPayment}
                onConfirmReceived={handleConfirmReceived}
                onRateOrder={handleRateOrder}
                reminder={reminder}
                onUpdateReminder={setReminder}
                onGoToServices={() => navigateTo('layanan')}
                onNavigate={navigateTo}
              />
            )}

            {effectiveSection === 'profil' && (
              <ProfileAddressView
                profile={profile}
                orders={orders}
                loyalty={loyalty}
                onClaimVoucher={handleClaimVoucher}
                onMintNftPass={handleMintNftPass}
                onSaveProfile={(updated) => setProfile(updated)}
                onOpenLogin={() => handleOpenAuthPage('login')}
                onLogout={handleLogout}
                onNavigate={navigateTo}
              />
            )}
          </>
        )}
      </main>

      {!isOwnerMode && (
        <CartCheckoutDrawer
          key={orderResetKey}
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          partners={partners}
          selectedPartnerId={selectedPartnerId}
          onSelectPartner={setSelectedPartnerId}
          cart={cart}
          deliverySpeed={deliverySpeed}
          onChangeDeliverySpeed={setDeliverySpeed}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          profile={profile}
          loyalty={loyalty}
          onGoToProfile={() => navigateTo('profil')}
          onPlaceOrder={handlePlaceOrder}
        />
      )}
    </div>
  );
}
