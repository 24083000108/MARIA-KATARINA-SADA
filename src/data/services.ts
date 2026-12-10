import {
  CourierProviderId,
  GarmentType,
  LaundryPartner,
  LaundryService,
  Order,
  OrderStatus,
  PaymentMethodId,
  UserProfile,
  WashReminder,
  LoyaltyState,
} from '../types/laundry';

export const INITIAL_LAUNDRY_PARTNERS: LaundryPartner[] = [
  {
    id: 'mitra-klinexpress',
    name: 'KlinExpress 24 Jam',
    ownerName: 'Pak Hendra',
    area: 'Dinoyo & Sekitar Kampus',
    address: 'Jl. MT Haryono No. 112, Dinoyo',
    openHours: '07:00 – 22:00 WIB',
    supportsExpress: true,
    pickupEta: 'Jemput ±20 mnt',
    startingPrice: 5500,
    completedOrders: 1420,
    specialty: 'Spesialis Express Kilat & Kemeja Formal',
    rating: 4.9,
    distanceKm: 0.6,
    isActive: true,
  },
  {
    id: 'mitra-harumwangi',
    name: 'Harum Wangi Laundry',
    ownerName: 'Bu Sari',
    area: 'Sumbersari',
    address: 'Jl. Sigura-gura No. 24, Sumbersari',
    openHours: '08:00 – 21:30 WIB',
    supportsExpress: true,
    pickupEta: 'Jemput ±25 mnt',
    startingPrice: 4500,
    completedOrders: 980,
    specialty: 'Cuci Kiloan Hemat & Pewangi Lembut',
    rating: 4.8,
    distanceKm: 0.8,
    isActive: true,
  },
  {
    id: 'mitra-berkahclean',
    name: 'Berkah Clean Laundry',
    ownerName: 'Mas Bagus',
    area: 'Ketawanggede',
    address: 'Jl. Kerto Pamuji No. 9, Ketawanggede',
    openHours: '07:30 – 22:00 WIB',
    supportsExpress: true,
    pickupEta: 'Jemput ±15 mnt',
    startingPrice: 5000,
    completedOrders: 1150,
    specialty: 'Pengeringan Mesin 100% & Paket Mahasiswa',
    rating: 4.9,
    distanceKm: 0.9,
    isActive: true,
  },
  {
    id: 'mitra-suryafresh',
    name: 'Surya Fresh Wash',
    ownerName: 'Mbak Maya',
    area: 'Veteran & Pusat Kota',
    address: 'Jl. Veteran Dalam No. 15, Malang',
    openHours: '08:00 – 21:00 WIB',
    supportsExpress: false,
    pickupEta: 'Jemput ±30 mnt',
    startingPrice: 6000,
    completedOrders: 640,
    specialty: 'Perawatan Jas Almamater, Bedcover & Sprei',
    rating: 4.7,
    distanceKm: 1.4,
    isActive: true,
  },
  {
    id: 'mitra-bintangsuhat',
    name: 'Bintang Kiloan & Express',
    ownerName: 'Mas Rizky',
    area: 'Soekarno-Hatta (Suhat)',
    address: 'Jl. Soekarno Hatta No. 88, Lowokwaru',
    openHours: '07:00 – 22:00 WIB',
    supportsExpress: true,
    pickupEta: 'Jemput ±18 mnt',
    startingPrice: 5000,
    completedOrders: 1090,
    specialty: 'Express Kilat 6 Jam & Setrika Uap Rapi',
    rating: 4.8,
    distanceKm: 1.6,
    isActive: true,
  },
  {
    id: 'mitra-pelangitlogomas',
    name: 'Pelangi Laundry Mahasiswa',
    ownerName: 'Bu Rina',
    area: 'Tlogomas',
    address: 'Jl. Raya Tlogomas No. 41, Malang',
    openHours: '07:30 – 21:30 WIB',
    supportsExpress: true,
    pickupEta: 'Jemput ±22 mnt',
    startingPrice: 4500,
    completedOrders: 870,
    specialty: 'Paket Hemat Mingguan & Cuci Kering Lipat',
    rating: 4.7,
    distanceKm: 1.8,
    isActive: true,
  },
  {
    id: 'mitra-amanahcare',
    name: 'Amanah Wash & Care',
    ownerName: 'Pak Arifin',
    area: 'Lowokwaru',
    address: 'Jl. Kalpataru No. 19, Lowokwaru',
    openHours: '08:00 – 22:00 WIB',
    supportsExpress: true,
    pickupEta: 'Jemput ±20 mnt',
    startingPrice: 5000,
    completedOrders: 1260,
    specialty: 'Cuci Terpisah Higienis & Anti Alergi',
    rating: 4.9,
    distanceKm: 1.2,
    isActive: true,
  },
  {
    id: 'mitra-daulaundry',
    name: 'Dau Fresh Express',
    ownerName: 'Mbak Nita',
    area: 'Landungsari & Dau',
    address: 'Jl. Tirto Utomo No. 12, Landungsari',
    openHours: '07:00 – 21:30 WIB',
    supportsExpress: true,
    pickupEta: 'Jemput ±25 mnt',
    startingPrice: 4500,
    completedOrders: 730,
    specialty: 'Cuci Kiloan Murah & Selimut / Bedcover',
    rating: 4.8,
    distanceKm: 2.1,
    isActive: true,
  },
];

export const LAUNDRY_SERVICES: LaundryService[] = [
  {
    id: 'cuci-setrika-reguler',
    name: 'Cuci Setrika Rapi (Kiloan)',
    category: 'kiloan',
    categoryLabel: 'Kiloan Reguler',
    unit: 'kg',
    price: 6000,
    expressEligible: true,
    expressMultiplier: 1.5,
    regularDuration: '48 jam',
    expressDuration: '6–8 jam',
    shortDesc:
      'Layanan harian lengkap: cuci higienis, pengering mesin tuntas tanpa bau apek, setrika uap rapi, dan lipat siap simpan.',
    details: [
      'Pencucian terpisah per pelanggan (tidak dicampur dengan cucian lain)',
      'Pengeringan mesin 100% kering meski cuaca hujan di area kampus',
      '1 kg setara sekitar 4–5 kaos atau 2 celana panjang',
    ],
    terms: [
      'Minimal pemesanan 2 kg per transaksi',
      'Pakaian luntur mohon diberi catatan agar dipisahkan',
      'Gratis plastik kemasan & gantungan untuk kemeja pilihan',
    ],
    minQty: 2,
    recommendedFor: 'Cucian rutin mingguan mahasiswa & aktivitas harian',
  },
  {
    id: 'cuci-kering-lipat',
    name: 'Cuci Kering Lipat (Hemat)',
    category: 'kiloan',
    categoryLabel: 'Kiloan Reguler',
    unit: 'kg',
    price: 4500,
    expressEligible: true,
    expressMultiplier: 1.6,
    regularDuration: '36–48 jam',
    expressDuration: '6 jam',
    shortDesc:
      'Solusi paling hemat untuk kaos harian, celana santai, dan pakaian sehari-hari tanpa perlu menunggu jadwal jemur.',
    details: [
      'Dicuci dengan deterjen antibakteri & pelembut pilihan',
      'Dikeringkan tuntas menggunakan mesin pengering suhu terkontrol',
      'Dilipat rapi per kategori pakaian agar mudah masuk lemari',
    ],
    terms: [
      'Minimal pemesanan 2 kg',
      'Tidak termasuk proses setrika uap',
    ],
    minQty: 2,
    recommendedFor: 'Tumpukan pakaian harian 3–4 hari tanpa setrika',
  },
  {
    id: 'express-seragam-mendesak',
    name: 'Laundry Express Kilat (6–8 Jam)',
    category: 'express',
    categoryLabel: 'Express Kilat',
    unit: 'kg',
    price: 10000,
    expressEligible: true,
    expressMultiplier: 1.0,
    regularDuration: '6–8 jam',
    expressDuration: '6–8 jam',
    shortDesc:
      'Prioritas pengerjaan kilat untuk seragam, kemeja presentasi, atau pakaian mendesak meski dipesan malam hari.',
    details: [
      'Slot antrian prioritas utama dengan jaminan selesai sebelum kuliah pagi',
      'Tersedia penjemputan kurir malam hingga pukul 22:00 WIB',
      'Termasuk cuci, pengeringan penuh, setrika uap, dan pengantaran ke alamat Anda',
    ],
    terms: [
      'Minimal pemesanan 1 kg (cocok untuk kebutuhan mendesak)',
      'Garansi tepat waktu sesuai estimasi SLA aplikasi',
    ],
    minQty: 1,
    recommendedFor: 'Kebutuhan mendesak esok pagi / presentasi / acara organisasi',
  },
  {
    id: 'satuan-kemeja-almamater',
    name: 'Cuci Satuan Kemeja & Jas Almamater',
    category: 'satuan',
    categoryLabel: 'Satuan Khusus',
    unit: 'pcs',
    price: 10000,
    expressEligible: true,
    expressMultiplier: 1.4,
    regularDuration: '24–36 jam',
    expressDuration: '6 jam',
    shortDesc:
      'Perawatan khusus per potong untuk kemeja formal, jas almamater, blazer organisasi, atau celana bahan.',
    details: [
      'Penanganan kerah & manset lebih teliti menggunakan treatment lembut',
      'Disetrika dengan gantungan (hanger) dan pelindung pakaian',
      'Menjaga bentuk bahu jas/almamater tetap rapi untuk sidang atau seminar',
    ],
    terms: [
      'Dihitung per potong pakaian (pcs)',
      'Dapat digabungkan dengan layanan kiloan dalam satu penjemputan',
    ],
    minQty: 1,
    recommendedFor: 'Sidang skripsi, presentasi kelas, atau rapat organisasi',
  },
  {
    id: 'satuan-bedcover-sprei',
    name: 'Cuci Satuan Bedcover & Sprei',
    category: 'satuan',
    categoryLabel: 'Satuan Khusus',
    unit: 'pcs',
    price: 20000,
    expressEligible: false,
    expressMultiplier: 1.0,
    regularDuration: '48 jam',
    expressDuration: '48 jam',
    shortDesc:
      'Pencucian mesin kapasitas besar untuk sprei, selimut tebal, dan bedcover tanpa repot membawa beban berat.',
    details: [
      'Pencucian dalam tabung besar agar busa terbilas bersih menyeluruh',
      'Bebas tungau dan bau lembap dengan pengeringan suhu tinggi',
      'Dijemput langsung dari lokasi Anda sehingga tidak perlu angkat beban berat',
    ],
    terms: [
      'Berlaku untuk ukuran Single / Queen standar',
      'Pengerjaan standar 48 jam agar pengeringan maksimal',
    ],
    minQty: 1,
    recommendedFor: 'Perawatan sprei & selimut bulanan',
  },
  {
    id: 'paket-hemat-kost',
    name: 'Paket Hemat Mahasiswa (5 kg)',
    category: 'paket',
    categoryLabel: 'Paket Hemat',
    unit: 'paket',
    price: 26000,
    expressEligible: true,
    expressMultiplier: 1.5,
    regularDuration: '48 jam',
    expressDuration: '8 jam',
    shortDesc:
      'Paket 5 kg Cuci Setrika Rapi dengan tarif lebih hemat untuk tumpukan cucian mingguan yang menumpuk.',
    details: [
      'Termasuk hingga 5 kg Cuci + Kering + Setrika Rapi (hemat Rp 4.000)',
      'Bebas pilih pewangi lembut atau non-parfum',
      'Cocok untuk mahasiswa tanpa kendaraan saat cuaca mendung/hujan',
    ],
    terms: [
      'Kelebihan berat di atas 5 kg dikenakan tarif Rp 5.500/kg',
      'Berlaku 1x antar-jemput dalam satu pemesanan',
    ],
    minQty: 1,
    recommendedFor: 'Cucian menumpuk 3–5 hari di rumah atau asrama',
  },
];

export const GARMENT_ESTIMATOR_ITEMS: GarmentType[] = [
  { id: 'kaos', label: 'Kaos / T-Shirt', avgWeightKg: 0.22, unitPriceSatuan: 4000 },
  { id: 'kemeja', label: 'Kemeja / Seragam Formal', avgWeightKg: 0.28, unitPriceSatuan: 10000 },
  { id: 'celana_jeans', label: 'Celana Jeans / Bahan', avgWeightKg: 0.55, unitPriceSatuan: 9000 },
  { id: 'jaket', label: 'Jaket / Hoodie / Almamater', avgWeightKg: 0.65, unitPriceSatuan: 12000 },
  { id: 'handuk', label: 'Handuk / Kain Tebal', avgWeightKg: 0.45, unitPriceSatuan: 9000 },
];

export const PICKUP_SLOTS = [
  { id: 'pagi', label: '08:00 – 10:00 WIB', sub: 'Sebelum jam kuliah pagi', isNightSlot: false },
  { id: 'siang', label: '12:00 – 14:00 WIB', sub: 'Jeda istirahat kuliah', isNightSlot: false },
  { id: 'sore', label: '16:00 – 18:00 WIB', sub: 'Pulang aktivitas kampus', isNightSlot: false },
  { id: 'malam', label: '19:30 – 22:00 WIB', sub: 'Slot malam (saat toko biasa tutup)', isNightSlot: true },
];

export const COURIER_PARTNERS: {
  id: CourierProviderId;
  name: string;
  brand: string;
  serviceLabel: string;
  desc: string;
  eta: string;
  fee: number;
  accentClass: string;
}[] = [
  {
    id: 'grab',
    name: 'GrabExpress',
    brand: 'Grab',
    serviceLabel: 'GrabExpress Instant',
    desc: 'Mitra driver GrabExpress menjemput & mengantar cucian langsung ke titik alamat Anda.',
    eta: 'Tiba ±10–15 mnt',
    fee: 4000,
    accentClass: 'text-emerald-700',
  },
  {
    id: 'gojek',
    name: 'GoSend (Gojek)',
    brand: 'Gojek',
    serviceLabel: 'GoSend Instant',
    desc: 'Armada Gojek mengantar-jemput cucian aman dengan pelacakan perjalanan.',
    eta: 'Tiba ±10–15 mnt',
    fee: 5000,
    accentClass: 'text-green-700',
  },
];

export const PAYMENT_METHODS: {
  id: PaymentMethodId;
  name: string;
  desc: string;
}[] = [
  { id: 'qris', name: 'QRIS Instan (Barcode)', desc: 'Scan barcode via GoPay, OVO, DANA, ShopeePay & m-Banking' },
  { id: 'gopay', name: 'GoPay', desc: 'Pembayaran langsung tanpa biaya admin' },
  { id: 'ovo', name: 'OVO', desc: 'Verifikasi otomatis dalam hitungan detik' },
  { id: 'shopeepay', name: 'ShopeePay', desc: 'Praktis untuk transaksi harian mahasiswa' },
  { id: 'va_bca', name: 'Transfer Virtual Account', desc: 'BCA / Mandiri / BRI / BNI otomatis' },
  {
    id: 'cod',
    name: 'Bayar di Tempat (COD)',
    desc: 'Bayar tunai langsung ke kurir saat penjemputan atau pengantaran selesai',
  },
];

export const PICKUP_DELIVERY_BASE_FEE = 4000;
export const FREE_DELIVERY_THRESHOLD = 40000;
export const PLATFORM_SERVICE_FEE = 1000;
export const PLATFORM_COMMISSION_RATE = 0.08;

export const COURIER_DRIVER_POOL: Record<
  CourierProviderId,
  { name: string; plate: string; rating: number }[]
> = {
  grab: [
    { name: 'Dimas Pratama', plate: 'N 4128 ABG', rating: 4.9 },
    { name: 'Rendra Wijaya', plate: 'N 5504 EAA', rating: 4.8 },
    { name: 'Fajar Santoso', plate: 'N 3891 BBK', rating: 4.9 },
  ],
  gojek: [
    { name: 'Bima Saputra', plate: 'N 6219 DDE', rating: 4.9 },
    { name: 'Agus Kurniawan', plate: 'N 2947 ABJ', rating: 4.8 },
    { name: 'Ilham Ramadhan', plate: 'N 4712 EBC', rating: 4.9 },
  ],
};

export function assignCourierDriver(providerId: CourierProviderId) {
  const pool = COURIER_DRIVER_POOL[providerId] || COURIER_DRIVER_POOL.grab;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const handoverPin = String(Math.floor(1000 + Math.random() * 9000));
  return {
    driverName: chosen.name,
    driverPlate: chosen.plate,
    driverRating: chosen.rating,
    handoverPin,
  };
}

export const ORDER_STATUS_STEPS: {
  key: OrderStatus;
  label: string;
  shortDesc: string;
}[] = [
  { key: 'diterima', label: 'Pesanan Diterima', shortDesc: 'Slot penjemputan terkonfirmasi di sistem' },
  { key: 'dijemput', label: 'Kurir Menjemput', shortDesc: 'Kurir mengambil cucian langsung ke lokasi Anda' },
  { key: 'dicuci', label: 'Proses Pencucian', shortDesc: 'Dicuci terpisah dengan deterjen higienis' },
  { key: 'disetrika', label: 'Pengeringan & Setrika', shortDesc: 'Dikeringkan tuntas dan disetrika uap rapi' },
  { key: 'diantar', label: 'Sedang Diantar ke Lokasi', shortDesc: 'Kurir dalam perjalanan mengantar pakaian bersih' },
  { key: 'selesai', label: 'Pakaian Diterima', shortDesc: 'Pesanan selesai & diterima lengkap di lokasi' },
];

export const PERSONA_PRESETS: {
  id: string;
  tag: string;
  summary: string;
  profile: UserProfile;
}[] = [
  {
    id: 'ririn',
    tag: 'Responden 1 · Mahasiswa Aktif Organisasi',
    summary: 'Sering butuh seragam/baju formal bersih mendesak untuk presentasi pagi saat toko laundry biasa sudah tutup.',
    profile: {
      isSignedIn: true,
      name: 'Ririn',
      phone: '0812-3456-7891',
      campusArea: 'Sekitar Kampus Pusat',
      kostName: 'Griya Putri Melati Indah',
      roomNumber: 'Unit 204 (Lantai 2)',
      address: 'Jl. Sigura-gura Barat No. 18, Kel. Sumbersari',
      courierNote: 'Gerbang pagar putih, hubungi WA saat tiba di depan gerbang.',
      washPreference: 'Pisahkan kemeja putih & seragam organisasi, gantung dengan hanger',
      fragrancePreference: 'soft',
    },
  },
  {
    id: 'chatlyn',
    tag: 'Responden 2 · Mahasiswa Mobilitas Terbatas',
    summary: 'Tidak memiliki kendaraan pribadi; cucian menumpuk setiap 3–4 hari dan sulit dibawa saat cuaca hujan.',
    profile: {
      isSignedIn: true,
      name: 'Chatlyn',
      phone: '0857-9012-3344',
      campusArea: 'Area Ketawanggede',
      kostName: 'Asrama Mahasiswa Griya Cendana',
      roomNumber: 'Unit B-12',
      address: 'Jl. Kerto Raharjo No. 42, Ketawanggede',
      courierNote: 'Jika hujan deras bisa titip ke pos penjaga depan lorong B.',
      washPreference: 'Keringkan 100% agar tidak bau apek, lipat rapi per kategori',
      fragrancePreference: 'normal',
    },
  },
  {
    id: 'tesa',
    tag: 'Responden 3 · Mahasiswa Tingkat Akhir',
    summary: 'Menginginkan transparansi status pengerjaan dan notifikasi otomatis tanpa harus chat admin berulang kali.',
    profile: {
      isSignedIn: true,
      name: 'Tesa',
      phone: '0813-8877-2201',
      campusArea: 'Sekitar Fakultas Teknik',
      kostName: 'Griya Taman Surya',
      roomNumber: 'Unit 108',
      address: 'Jl. Veteran Dalam No. 7B, Dinoyo',
      courierNote: 'Kirim notifikasi otomatis sebelum kurir berangkat antar.',
      washPreference: 'Setrika uap rapi untuk kemeja bimbingan & pakaian harian',
      fragrancePreference: 'non_perfume',
    },
  },
];

export const OWNER_PRESETS: {
  id: string;
  tag: string;
  partnerId: string;
  profile: UserProfile;
}[] = [
  {
    id: 'owner-hendra',
    tag: 'Mitra Express · Dinoyo & Sekitar Kampus',
    partnerId: 'mitra-klinexpress',
    profile: {
      isSignedIn: true,
      role: 'owner',
      managedPartnerId: 'mitra-klinexpress',
      name: 'Pak Hendra (KlinExpress)',
      phone: '0812-9988-1122',
      campusArea: 'Dinoyo & Sekitar Kampus',
      kostName: 'KlinExpress 24 Jam',
      roomNumber: 'Outlet Utama',
      address: 'Jl. MT Haryono No. 112, Dinoyo',
      courierNote: 'Kurir siap jemput hingga pukul 22:00 WIB.',
      washPreference: 'Pengerjaan Express Kilat & Reguler',
      fragrancePreference: 'normal',
    },
  },
  {
    id: 'owner-sari',
    tag: 'Mitra Kiloan & Satuan · Sumbersari',
    partnerId: 'mitra-harumwangi',
    profile: {
      isSignedIn: true,
      role: 'owner',
      managedPartnerId: 'mitra-harumwangi',
      name: 'Bu Sari (Harum Wangi)',
      phone: '0856-7744-2233',
      campusArea: 'Sumbersari',
      kostName: 'Harum Wangi Laundry',
      roomNumber: 'Outlet Sumbersari',
      address: 'Jl. Sigura-gura No. 24, Sumbersari',
      courierNote: 'Penjemputan rutin pagi, siang, sore, dan malam.',
      washPreference: 'Cuci Kiloan Hemat & Pewangi Lembut',
      fragrancePreference: 'soft',
    },
  },
  {
    id: 'owner-bagus',
    tag: 'Mitra Pengeringan & Paket Mahasiswa · Ketawanggede',
    partnerId: 'mitra-berkahclean',
    profile: {
      isSignedIn: true,
      role: 'owner',
      managedPartnerId: 'mitra-berkahclean',
      name: 'Mas Bagus (Berkah Clean)',
      phone: '0813-5566-7788',
      campusArea: 'Ketawanggede',
      kostName: 'Berkah Clean Laundry',
      roomNumber: 'Outlet Ketawanggede',
      address: 'Jl. Kerto Pamuji No. 9, Ketawanggede',
      courierNote: 'Driver GrabExpress & GoSend bisa langsung parkir di halaman depan outlet.',
      washPreference: 'Pengeringan Mesin 100% & Paket Mahasiswa',
      fragrancePreference: 'normal',
    },
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'LX-2026-0412',
    createdAt: 'Hari ini, 20:15 WIB',
    partnerId: 'mitra-klinexpress',
    partnerName: 'KlinExpress 24 Jam',
    courierProvider: 'grab',
    courierProviderName: 'GrabExpress',
    driverName: 'Dimas Pratama',
    driverPlate: 'N 4128 ABG',
    driverRating: 4.9,
    handoverPin: '4821',
    items: [
      {
        serviceId: 'express-seragam-mendesak',
        serviceName: 'Laundry Express Kilat (6–8 Jam)',
        unit: 'kg',
        quantity: 2,
        unitPrice: 10000,
        subtotal: 20000,
      },
      {
        serviceId: 'satuan-kemeja-almamater',
        serviceName: 'Cuci Satuan Kemeja & Jas Almamater',
        unit: 'pcs',
        quantity: 1,
        unitPrice: 14000,
        subtotal: 14000,
      },
    ],
    deliverySpeed: 'express',
    pickupSchedule: {
      date: 'Hari Ini',
      slotId: 'malam',
      slotLabel: '19:30 – 22:00 WIB',
      isNightSlot: true,
    },
    deliveryAddress: 'Jl. Sigura-gura Barat No. 18, Griya Putri Melati Indah',
    roomNumber: 'Unit 204',
    customerName: 'Ririn',
    customerPhone: '0812-3456-7891',
    washPreference: 'Pisahkan kemeja putih & seragam organisasi, gantung dengan hanger',
    paymentMethod: 'QRIS Instan (Barcode)',
    paymentStatus: 'paid',
    subtotalLaundry: 34000,
    expressFee: 0,
    pickupDeliveryFee: 4000,
    platformFee: 1000,
    commissionFee: 2720,
    netPartnerAmount: 31280,
    totalAmount: 39000,
    status: 'dicuci',
    estimatedCompletion: 'Selesai & diantar sebelum 06:30 WIB besok',
    confirmedReceived: false,
    tokenRewardEarned: 49,
    notifications: [
      {
        id: 'n1',
        timestamp: '20:16 WIB',
        channel: 'App',
        title: 'Pesanan Express & QRIS Terkonfirmasi',
        message: 'Order LX-2026-0412 berhasil dibayar via Barcode QRIS. Kurir GrabExpress dijadwalkan menjemput ke Unit 204.',
      },
      {
        id: 'n2',
        timestamp: '20:32 WIB',
        channel: 'WhatsApp',
        title: 'Kurir GrabExpress Menjemput Cucian',
        message: 'Driver GrabExpress (Mas Dimas) telah mengambil 2 kg Express + 1 Jas Almamater dari Griya Putri Melati Indah.',
      },
      {
        id: 'n3',
        timestamp: '21:05 WIB',
        channel: 'App',
        title: 'Sedang Dicuci Prioritas',
        message: 'Cucian masuk mesin cuci terpisah dengan mode Express Kilat. Estimasi selesai sebelum 06:30 WIB.',
      },
    ],
  },
];

export const INITIAL_REMINDER: WashReminder = {
  enabled: true,
  frequencyDays: 4,
  preferredDay: 'Minggu',
  preferredTime: '09:00',
  channel: 'App & WhatsApp',
};

export const LOYALTY_VOUCHER_CATALOG: {
  id: string;
  codePrefix: string;
  title: string;
  desc: string;
  tokenCost: number;
  discountAmount: number;
  minOrderAmount: number;
}[] = [
  {
    id: 'vch-ongkir',
    codePrefix: 'LXP-ONGKIR',
    title: 'Voucher Gratis Ongkir Motor',
    desc: 'Potongan Rp 4.000 ongkos kurir motor di seluruh outlet mitra.',
    tokenCost: 40,
    discountAmount: 4000,
    minOrderAmount: 10000,
  },
  {
    id: 'vch-hemat-5k',
    codePrefix: 'LXP-HEMAT5',
    title: 'Voucher Diskon Cuci Rp 5.000',
    desc: 'Potongan langsung Rp 5.000 untuk layanan kiloan maupun satuan.',
    tokenCost: 50,
    discountAmount: 5000,
    minOrderAmount: 15000,
  },
  {
    id: 'vch-express-10k',
    codePrefix: 'LXP-KILAT10',
    title: 'Voucher Express Kilat Rp 10.000',
    desc: 'Diskon Rp 10.000 berlaku di semua 8+ mitra outlet LaundryExpress.',
    tokenCost: 90,
    discountAmount: 10000,
    minOrderAmount: 25000,
  },
];

export const NFT_PASS_PLANS: {
  id: string;
  tier: 'Silver 15 kg' | 'Gold 30 kg';
  name: string;
  totalKg: number;
  tokenCost: number;
  priceRp: number;
  desc: string;
}[] = [
  {
    id: 'pass-silver',
    tier: 'Silver 15 kg',
    name: 'NFT Pass Kiloan Mahasiswa (15 kg)',
    totalKg: 15,
    tokenCost: 150,
    priceRp: 65000,
    desc: 'Kuota 15 kg/bulan cuci kiloan berlaku di semua outlet mitra LaundryExpress.',
  },
  {
    id: 'pass-gold',
    tier: 'Gold 30 kg',
    name: 'NFT Pass Kiloan Super (30 kg)',
    totalKg: 30,
    tokenCost: 280,
    priceRp: 120000,
    desc: 'Kuota 30 kg/bulan berlaku lintas seluruh mitra outlet + prioritas antrean.',
  },
];

export const INITIAL_LOYALTY_STATE: LoyaltyState = {
  tokenBalance: 165,
  totalEarnedTokens: 215,
  vouchers: [
    {
      id: 'vch-init-1',
      code: 'LXP-HEMAT5-1042',
      title: 'Voucher Diskon Cuci Rp 5.000',
      tokenCost: 50,
      discountAmount: 5000,
      minOrderAmount: 15000,
      tokenId: '#LXP-VCH-1042',
      claimedAt: 'Aktif · Berlaku Semua Mitra',
      used: false,
    },
  ],
  nftPass: null,
  history: [
    {
      id: 'lh-1',
      timestamp: 'Hari ini, 20:16 WIB',
      label: 'Reward Order #LX-2026-0412 (Express Kilat)',
      delta: 49,
    },
    {
      id: 'lh-2',
      timestamp: '3 hari lalu',
      label: 'Tukar Voucher Diskon Cuci Rp 5.000',
      delta: -50,
    },
    {
      id: 'lh-3',
      timestamp: '5 hari lalu',
      label: 'Bonus Pelanggan Rutin Mingguan (4x Cuci)',
      delta: 166,
    },
  ],
};

export function calculateOrderTokenReward(subtotalLaundry: number, isExpress: boolean): number {
  return Math.max(15, Math.round(subtotalLaundry / 1000) + (isExpress ? 15 : 5));
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getOrderPaymentBreakdown(order: Order) {
  const laundryGross = order.subtotalLaundry + order.expressFee;
  const courierFee = order.pickupDeliveryFee;
  const platformFee = order.platformFee ?? 0;
  const commissionFee =
    order.commissionFee ?? Math.round(laundryGross * PLATFORM_COMMISSION_RATE);
  const netPartnerAmount =
    order.netPartnerAmount ?? Math.max(0, laundryGross - commissionFee);
  const platformTotalIncome = platformFee + commissionFee;
  const loyaltyDiscount = order.loyaltyDiscountAmount ?? 0;
  const grandTotal = Math.max(0, laundryGross + courierFee + platformFee - loyaltyDiscount);

  return {
    laundryGross,
    courierFee,
    platformFee,
    commissionFee,
    netPartnerAmount,
    platformTotalIncome,
    loyaltyDiscount,
    grandTotal,
  };
}

