export type ServiceCategory = 'kiloan' | 'express' | 'satuan' | 'paket';

export type DeliverySpeed = 'reguler' | 'express';

export type PaymentMethodId = 'qris' | 'gopay' | 'ovo' | 'shopeepay' | 'va_bca' | 'cod';

export type CourierProviderId = 'grab' | 'gojek';

export type UserRole = 'customer' | 'owner';

export type OrderStatus =
  | 'diterima'
  | 'dijemput'
  | 'dicuci'
  | 'disetrika'
  | 'diantar'
  | 'selesai';

export interface LaundryPartner {
  id: string;
  name: string;
  ownerName: string;
  area: string;
  address: string;
  openHours: string;
  supportsExpress: boolean;
  pickupEta: string;
  startingPrice: number;
  completedOrders: number;
  specialty: string;
  rating?: number;
  distanceKm?: number;
  isActive: boolean;
}

export interface LaundryService {
  id: string;
  name: string;
  category: ServiceCategory;
  categoryLabel: string;
  unit: 'kg' | 'pcs' | 'paket';
  price: number;
  expressEligible: boolean;
  expressMultiplier: number;
  regularDuration: string;
  expressDuration: string;
  shortDesc: string;
  details: string[];
  terms: string[];
  minQty: number;
  recommendedFor: string;
}

export interface GarmentType {
  id: string;
  label: string;
  avgWeightKg: number;
  unitPriceSatuan: number;
}

export interface UserProfile {
  isSignedIn: boolean;
  role?: UserRole;
  managedPartnerId?: string;
  name: string;
  email?: string;
  phone: string;
  campusArea: string;
  kostName: string;
  roomNumber: string;
  address: string;
  courierNote: string;
  washPreference: string;
  fragrancePreference: 'normal' | 'soft' | 'non_perfume';
}

export interface CartItem {
  serviceId: string;
  quantity: number;
  notes?: string;
}

export interface PickupSchedule {
  date: string;
  slotId: string;
  slotLabel: string;
  isNightSlot: boolean;
}

export interface OrderNotification {
  id: string;
  timestamp: string;
  channel: 'App' | 'WhatsApp';
  title: string;
  message: string;
}

export interface OrderItemSnapshot {
  serviceId: string;
  serviceName: string;
  unit: 'kg' | 'pcs' | 'paket';
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: string;
  createdAt: string;
  partnerId?: string;
  partnerName?: string;
  courierProvider?: CourierProviderId;
  courierProviderName?: string;
  driverName?: string;
  driverPlate?: string;
  driverRating?: number;
  handoverPin?: string;
  items: OrderItemSnapshot[];
  deliverySpeed: DeliverySpeed;
  pickupSchedule: PickupSchedule;
  deliveryAddress: string;
  roomNumber: string;
  customerName: string;
  customerPhone: string;
  washPreference: string;
  paymentMethod: string;
  paymentStatus?: 'pending' | 'paid';
  subtotalLaundry: number;
  expressFee: number;
  pickupDeliveryFee: number;
  platformFee?: number;
  commissionFee?: number;
  netPartnerAmount?: number;
  totalAmount: number;
  status: OrderStatus;
  estimatedCompletion: string;
  confirmedReceived: boolean;
  customerRating?: number;
  customerReview?: string;
  notifications: OrderNotification[];
}

export interface WashReminder {
  enabled: boolean;
  frequencyDays: number;
  preferredDay: string;
  preferredTime: string;
  channel: 'App & WhatsApp' | 'Notifikasi Aplikasi';
}
