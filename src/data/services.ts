import {
  GarmentType,
  LaundryService,
  Order,
  OrderStatus,
  PaymentMethodId,
  UserProfile,
  WashReminder,
} from '../types/laundry';

export const LAUNDRY_SERVICES: LaundryService[] = [
  {
    id: 'cuci-setrika-reguler',
    name: 'Cuci Setrika Rapi (Kiloan)',
    category: 'kiloan',
    categoryLabel: 'Kiloan Reguler',
    unit: 'kg',
    price: 8000,
    expressEligible: true,
    expressMultiplier: 1.65,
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
    price: 6000,
    expressEligible: true,
    expressMultiplier: 1.75,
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
    price: 14000,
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
    price: 18000,
    expressEligible: true,
    expressMultiplier: 1.5,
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
    price: 32000,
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
    price: 35000,
    expressEligible: true,
    expressMultiplier: 1.5,
    regularDuration: '48 jam',
    expressDuration: '8 jam',
    shortDesc:
      'Paket 5 kg Cuci Setrika Rapi dengan tarif lebih hemat untuk tumpukan cucian mingguan yang menumpuk.',
    details: [
      'Termasuk hingga 5 kg Cuci + Kering + Setrika Rapi (hemat Rp 5.000)',
      'Bebas pilih pewangi lembut atau non-parfum',
      'Cocok untuk mahasiswa tanpa kendaraan saat cuaca mendung/hujan',
    ],
    terms: [
      'Kelebihan berat di atas 5 kg dikenakan tarif Rp 7.000/kg',
      'Berlaku 1x antar-jemput dalam satu pemesanan',
    ],
    minQty: 1,
    recommendedFor: 'Cucian menumpuk 3–5 hari di rumah atau asrama',
  },
];

export const GARMENT_ESTIMATOR_ITEMS: GarmentType[] = [
  { id: 'kaos', label: 'Kaos / T-Shirt', avgWeightKg: 0.22, unitPriceSatuan: 5000 },
  { id: 'kemeja', label: 'Kemeja / Seragam Formal', avgWeightKg: 0.28, unitPriceSatuan: 15000 },
  { id: 'celana_jeans', label: 'Celana Jeans / Bahan', avgWeightKg: 0.55, unitPriceSatuan: 12000 },
  { id: 'jaket', label: 'Jaket / Hoodie / Almamater', avgWeightKg: 0.65, unitPriceSatuan: 18000 },
  { id: 'handuk', label: 'Handuk / Kain Tebal', avgWeightKg: 0.45, unitPriceSatuan: 12000 },
];

export const PICKUP_SLOTS = [
  { id: 'pagi', label: '08:00 – 10:00 WIB', sub: 'Sebelum jam kuliah pagi', isNightSlot: false },
  { id: 'siang', label: '12:00 – 14:00 WIB', sub: 'Jeda istirahat kuliah', isNightSlot: false },
  { id: 'sore', label: '16:00 – 18:00 WIB', sub: 'Pulang aktivitas kampus', isNightSlot: false },
  { id: 'malam', label: '19:30 – 22:00 WIB', sub: 'Slot malam (saat toko biasa tutup)', isNightSlot: true },
];

export const PAYMENT_METHODS: {
  id: PaymentMethodId;
  name: string;
  desc: string;
}[] = [
  { id: 'qris', name: 'QRIS Instan', desc: 'Scan via semua e-wallet & mobile banking' },
  { id: 'gopay', name: 'GoPay', desc: 'Pembayaran langsung tanpa biaya admin' },
  { id: 'ovo', name: 'OVO', desc: 'Verifikasi otomatis dalam hitungan detik' },
  { id: 'shopeepay', name: 'ShopeePay', desc: 'Praktis untuk transaksi harian mahasiswa' },
  { id: 'va_bca', name: 'Transfer Virtual Account', desc: 'BCA / Mandiri / BRI / BNI otomatis' },
];

export const PICKUP_DELIVERY_BASE_FEE = 5000;
export const FREE_DELIVERY_THRESHOLD = 45000;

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
      name: 'Tesa (Mahasiswa Akhir)',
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

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'LX-2026-0412',
    createdAt: 'Hari ini, 20:15 WIB',
    items: [
      {
        serviceId: 'express-seragam-mendesak',
        serviceName: 'Laundry Express Kilat (6–8 Jam)',
        unit: 'kg',
        quantity: 2,
        unitPrice: 14000,
        subtotal: 28000,
      },
      {
        serviceId: 'satuan-kemeja-almamater',
        serviceName: 'Cuci Satuan Kemeja & Jas Almamater',
        unit: 'pcs',
        quantity: 1,
        unitPrice: 27000,
        subtotal: 27000,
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
    paymentMethod: 'QRIS Instan',
    subtotalLaundry: 55000,
    expressFee: 0,
    pickupDeliveryFee: 0,
    totalAmount: 55000,
    status: 'dicuci',
    estimatedCompletion: 'Selesai & diantar sebelum 06:30 WIB besok',
    confirmedReceived: false,
    notifications: [
      {
        id: 'n1',
        timestamp: '20:16 WIB',
        channel: 'App',
        title: 'Pesanan Express Dikonfirmasi',
        message: 'Order LX-2026-0412 berhasil dibayar via QRIS. Kurir dijadwalkan menjemput ke Unit 204.',
      },
      {
        id: 'n2',
        timestamp: '20:32 WIB',
        channel: 'WhatsApp',
        title: 'Kurir Menjemput Cucian',
        message: 'Kurir LaundryExpress (Mas Dimas) telah mengambil 2 kg Express + 1 Jas Almamater dari Griya Putri Melati Indah.',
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

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
