// In-memory backend database for Vercel Serverless Functions
// seeded with standard EcoBank configurations

const INITIAL_CITIZENS = [
  {
    nik: "3275012345670001",
    nama: "Budi Santoso",
    username: "warga",
    password: "warga",
    telp: "081234567890",
    saldo: 250000,
    alamat: "Jl. Merdeka No. 12, RT 01/RW 05, Bekasi"
  },
  {
    nik: "3275012345670002",
    nama: "Siti Rahma",
    username: "siti",
    password: "siti",
    telp: "082345678901",
    saldo: 120000,
    alamat: "Kp. Rawa Bebek No. 45, RT 03/RW 02, Bekasi"
  }
];

const INITIAL_OFFICERS = [
  {
    id_petugas: 1,
    nama_petugas: "Luhut Binsar",
    username: "admin",
    password: "admin",
    telp: "081122334455",
    level: "admin"
  },
  {
    id_petugas: 2,
    nama_petugas: "Prabowo Subianto",
    username: "petugas",
    password: "petugas",
    telp: "085544332211",
    level: "petugas"
  }
];

const INITIAL_CATEGORIES = [
  {
    id: 1,
    kategori: "Organik",
    harga_per_kg: 500,
    foto: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80",
    keterangan: "Sisa makanan, daun, kulit buah, sayuran, dll"
  },
  {
    id: 2,
    kategori: "Plastik",
    harga_per_kg: 1500,
    foto: "https://images.unsplash.com/photo-1595278069441-2cf29f8005a4?auto=format&fit=crop&w=600&q=80",
    keterangan: "Botol plastik, bungkus plastik, sachet, dll"
  },
  {
    id: 3,
    kategori: "Kertas",
    harga_per_kg: 1500,
    foto: "https://images.unsplash.com/photo-1603517812168-5762af0aa279?auto=format&fit=crop&w=600&q=80",
    keterangan: "Kardus, kertas HVS, koran, majalah, dll"
  },
  {
    id: 4,
    kategori: "Logam",
    harga_per_kg: 2500,
    foto: "https://images.unsplash.com/photo-15162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    keterangan: "Kaleng, besi, aluminium, logam lainnya"
  },
  {
    id: 5,
    kategori: "Kaca",
    harga_per_kg: 1000,
    foto: "https://images.unsplash.com/photo-1618042164219-62c820f10723?auto=format&fit=crop&w=600&q=80",
    keterangan: "Botol kaca, pecahan kaca, gelas kaca, dll"
  },
  {
    id: 6,
    kategori: "Lainnya",
    harga_per_kg: 1000,
    foto: "https://images.unsplash.com/photo-1590086782957-93c06ef21604?auto=format&fit=crop&w=600&q=80",
    keterangan: "Jenis sampah lainnya yang bernilai guna"
  }
];

const INITIAL_TRANSACTIONS = [
  {
    id_transaksi: 10001,
    tanggal: "2026-06-01",
    nik: "3275012345670001",
    id_kategori: 2,
    kategori: "Plastik",
    berat_kg: 20.0,
    total_harga: 30000,
    status: "berhasil"
  },
  {
    id_transaksi: 10002,
    tanggal: "2026-06-03",
    nik: "3275012345670002",
    id_kategori: 3,
    kategori: "Kertas",
    berat_kg: 40.0,
    total_harga: 60000,
    status: "berhasil"
  }
];

const INITIAL_REWARDS = [
  {
    id: 1,
    nama: "Mie Instan 5 Bungkus",
    poin: 3000,
    kategori: "Sembako",
    estimasi: "±1 hari",
    stok: 100,
    foto: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 2,
    nama: "Sabun Mandi / Deterjen",
    poin: 5000,
    kategori: "Kebutuhan Rumah",
    estimasi: "±1–2 hari",
    stok: 80,
    foto: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 3,
    nama: "Gula Pasir 1 Kg",
    poin: 6000,
    kategori: "Sembako",
    estimasi: "±2 hari",
    stok: 50,
    foto: "https://images.unsplash.com/photo-1581447101375-75ddaca4d2cc?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 4,
    nama: "Telur 1 Kg",
    poin: 8000,
    kategori: "Sembako",
    estimasi: "±2–3 hari",
    stok: 40,
    foto: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 5,
    nama: "Minyak Goreng 1 Liter",
    poin: 9000,
    kategori: "Sembako",
    estimasi: "±2–3 hari",
    stok: 45,
    foto: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 6,
    nama: "Beras 2 Kg",
    poin: 10000,
    kategori: "Sembako",
    estimasi: "±3 hari",
    stok: 30,
    foto: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 7,
    nama: "Deterjen Besar",
    poin: 15000,
    kategori: "Kebutuhan Rumah",
    estimasi: "±4–5 hari",
    stok: 25,
    foto: "https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 8,
    nama: "Beras 5 Kg",
    poin: 18000,
    kategori: "Sembako",
    estimasi: "±5 hari",
    stok: 20,
    foto: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 9,
    nama: "Setrika Listrik",
    poin: 35000,
    kategori: "Elektronik",
    estimasi: "±1–2 minggu",
    stok: 10,
    foto: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 10,
    nama: "Rice Cooker",
    poin: 45000,
    kategori: "Elektronik",
    estimasi: "±2 minggu",
    stok: 8,
    foto: "https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 11,
    nama: "Blender",
    poin: 50000,
    kategori: "Elektronik",
    estimasi: "±2 minggu",
    stok: 6,
    foto: "https://images.unsplash.com/photo-1578643463396-0997cb5328c1?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 12,
    nama: "Kipas Angin",
    poin: 60000,
    kategori: "Elektronik",
    estimasi: "±2–3 minggu",
    stok: 5,
    foto: "https://images.unsplash.com/photo-1618945997453-6bbdbf2e46ca?auto=format&fit=crop&w=300&q=80"
  }
];

const INITIAL_PICKUPS = [
  {
    id_pickup: 20001,
    nik: "3275012345670001",
    tanggal: "2026-06-08",
    waktu: "10:00",
    kategori: "Plastik & Kertas",
    alamat: "Jl. Merdeka No. 12, RT 01/RW 05, Bekasi",
    status: "menunggu"
  }
];

// Serverless global memory store (persists across warm lambdas)
global.db_citizens = global.db_citizens || [...INITIAL_CITIZENS];
global.db_officers = global.db_officers || [...INITIAL_OFFICERS];
global.db_categories = global.db_categories || [...INITIAL_CATEGORIES];
global.db_transactions = global.db_transactions || [...INITIAL_TRANSACTIONS];
global.db_rewards = global.db_rewards || [...INITIAL_REWARDS];
global.db_pickups = global.db_pickups || [...INITIAL_PICKUPS];
global.db_redemptions = global.db_redemptions || [];

export const getCitizens = () => global.db_citizens;
export const saveCitizens = (data) => { global.db_citizens = data; };

export const getOfficers = () => global.db_officers;
export const saveOfficers = (data) => { global.db_officers = data; };

export const getCategories = () => global.db_categories;
export const saveCategories = (data) => { global.db_categories = data; };

export const getTransactions = () => global.db_transactions;
export const saveTransactions = (data) => { global.db_transactions = data; };

export const getRewards = () => global.db_rewards;
export const saveRewards = (data) => { global.db_rewards = data; };

export const getPickups = () => global.db_pickups;
export const savePickups = (data) => { global.db_pickups = data; };

export const getRedemptions = () => global.db_redemptions;
export const saveRedemptions = (data) => { global.db_redemptions = data; };

export const resetDb = () => {
  global.db_citizens = [...INITIAL_CITIZENS];
  global.db_officers = [...INITIAL_OFFICERS];
  global.db_categories = [...INITIAL_CATEGORIES];
  global.db_transactions = [...INITIAL_TRANSACTIONS];
  global.db_rewards = [...INITIAL_REWARDS];
  global.db_pickups = [...INITIAL_PICKUPS];
  global.db_redemptions = [];
};
