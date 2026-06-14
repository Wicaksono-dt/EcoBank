// Mock Database for EcoBank (Bank Sampah) using localStorage

const INITIAL_CITIZENS = [
  {
    nik: "3275012345670001",
    nama: "Budi Santoso",
    username: "warga",
    password: "warga",
    telp: "081234567890",
    saldo: 250000, // in Koin
    poin: 1250, // Legacy fallback
    alamat: "Jl. Merdeka No. 12, RT 01/RW 05, Bekasi"
  },
  {
    nik: "3275012345670002",
    nama: "Siti Rahma",
    username: "siti",
    password: "siti",
    telp: "082345678901",
    saldo: 120000, // in Koin
    poin: 600, // Legacy fallback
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
    total_harga: 30000, // 20 * 1500
    status: "berhasil"
  },
  {
    id_transaksi: 10002,
    tanggal: "2026-06-03",
    nik: "3275012345670002",
    id_kategori: 3,
    kategori: "Kertas",
    berat_kg: 40.0,
    total_harga: 60000, // 40 * 1500
    status: "berhasil"
  },
  {
    id_transaksi: 10003,
    tanggal: "2026-06-04",
    nik: "3275012345670001",
    id_kategori: 4,
    kategori: "Logam",
    berat_kg: 10.0,
    total_harga: 25000, // 10 * 2500
    status: "proses" // Waiting validation
  }
];

const INITIAL_REWARDS = [
  {
    id: 1,
    nama: "Mie Instan 5 Bungkus",
    poin: 3000, // Price in koin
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
    status: "menunggu" // menunggu, dikonfirmasi, diambil, dibatalkan
  }
];

export const initDb = () => {
  try {
    const warga = JSON.parse(localStorage.getItem("eco_warga"));
    if (!warga || !Array.isArray(warga) || warga.length === 0) {
      localStorage.setItem("eco_warga", JSON.stringify(INITIAL_CITIZENS));
    }
  } catch (e) {
    localStorage.setItem("eco_warga", JSON.stringify(INITIAL_CITIZENS));
  }

  try {
    const petugas = JSON.parse(localStorage.getItem("eco_petugas"));
    if (!petugas || !Array.isArray(petugas) || petugas.length === 0) {
      localStorage.setItem("eco_petugas", JSON.stringify(INITIAL_OFFICERS));
    }
  } catch (e) {
    localStorage.setItem("eco_petugas", JSON.stringify(INITIAL_OFFICERS));
  }

  try {
    const kategori = JSON.parse(localStorage.getItem("eco_kategori"));
    if (!kategori || !Array.isArray(kategori) || kategori.length === 0) {
      localStorage.setItem("eco_kategori", JSON.stringify(INITIAL_CATEGORIES));
    }
  } catch (e) {
    localStorage.setItem("eco_kategori", JSON.stringify(INITIAL_CATEGORIES));
  }

  try {
    const transaksi = JSON.parse(localStorage.getItem("eco_transaksi"));
    if (!transaksi || !Array.isArray(transaksi) || transaksi.length === 0) {
      localStorage.setItem("eco_transaksi", JSON.stringify(INITIAL_TRANSACTIONS));
    }
  } catch (e) {
    localStorage.setItem("eco_transaksi", JSON.stringify(INITIAL_TRANSACTIONS));
  }

  try {
    const rewards = JSON.parse(localStorage.getItem("eco_rewards"));
    if (!rewards || !Array.isArray(rewards) || rewards.length === 0) {
      localStorage.setItem("eco_rewards", JSON.stringify(INITIAL_REWARDS));
    }
  } catch (e) {
    localStorage.setItem("eco_rewards", JSON.stringify(INITIAL_REWARDS));
  }

  try {
    const pickups = JSON.parse(localStorage.getItem("eco_pickups"));
    if (!pickups || !Array.isArray(pickups) || pickups.length === 0) {
      localStorage.setItem("eco_pickups", JSON.stringify(INITIAL_PICKUPS));
    }
  } catch (e) {
    localStorage.setItem("eco_pickups", JSON.stringify(INITIAL_PICKUPS));
  }
};

const apiCall = async (url, options = {}) => {
  if (options.body && typeof options.body === "object") {
    options.body = JSON.stringify(options.body);
    options.headers = {
      "Content-Type": "application/json",
      ...options.headers
    };
  }
  const response = await fetch(url, options);
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.message || `HTTP error! status: ${response.status}`);
  }
  return await response.json();
};

export const resetDb = async () => {
  localStorage.removeItem("eco_warga");
  localStorage.removeItem("eco_petugas");
  localStorage.removeItem("eco_kategori");
  localStorage.removeItem("eco_transaksi");
  localStorage.removeItem("eco_rewards");
  localStorage.removeItem("eco_pickups");
  localStorage.removeItem("eco_redemptions");
  
  try {
    await apiCall("/api/auth", {
      method: "POST",
      body: { action: "reset" }
    });
  } catch (err) {
    console.warn("API resetDb failed, resetting LocalStorage:", err);
  }
  initDb();
};

// Data Retrieval
export const getCitizens = async () => {
  try {
    return await apiCall("/api/auth");
  } catch (err) {
    console.warn("API getCitizens failed, using LocalStorage:", err);
    return JSON.parse(localStorage.getItem("eco_warga") || "[]");
  }
};

export const getOfficers = async () => {
  try {
    return await apiCall("/api/auth?type=petugas");
  } catch (err) {
    console.warn("API getOfficers failed, using LocalStorage:", err);
    return JSON.parse(localStorage.getItem("eco_petugas") || "[]");
  }
};

export const getCategories = async () => {
  try {
    return await apiCall("/api/categories");
  } catch (err) {
    console.warn("API getCategories failed, using LocalStorage:", err);
    return JSON.parse(localStorage.getItem("eco_kategori") || "[]");
  }
};

export const getTransactions = async () => {
  try {
    return await apiCall("/api/transactions");
  } catch (err) {
    console.warn("API getTransactions failed, using LocalStorage:", err);
    return JSON.parse(localStorage.getItem("eco_transaksi") || "[]");
  }
};

export const getRewardItems = async () => {
  try {
    return await apiCall("/api/rewards");
  } catch (err) {
    console.warn("API getRewardItems failed, using LocalStorage:", err);
    return JSON.parse(localStorage.getItem("eco_rewards") || "[]");
  }
};

export const getPickups = async () => {
  try {
    return await apiCall("/api/pickups");
  } catch (err) {
    console.warn("API getPickups failed, using LocalStorage:", err);
    return JSON.parse(localStorage.getItem("eco_pickups") || "[]");
  }
};

export const getRedemptions = async () => {
  try {
    return await apiCall("/api/rewards?type=redemptions");
  } catch (err) {
    console.warn("API getRedemptions failed, using LocalStorage:", err);
    return JSON.parse(localStorage.getItem("eco_redemptions") || "[]");
  }
};

// Data Saving
export const saveCitizens = async (citizens) => {
  localStorage.setItem("eco_warga", JSON.stringify(citizens));
};

export const saveOfficers = async (officers) => {
  localStorage.setItem("eco_petugas", JSON.stringify(officers));
};

export const saveCategories = async (categories) => {
  localStorage.setItem("eco_kategori", JSON.stringify(categories));
};

export const saveTransactions = async (transactions) => {
  localStorage.setItem("eco_transaksi", JSON.stringify(transactions));
};

export const saveRewardItems = async (rewards) => {
  localStorage.setItem("eco_rewards", JSON.stringify(rewards));
};

export const savePickups = async (pickups) => {
  localStorage.setItem("eco_pickups", JSON.stringify(pickups));
};

// Authentication
export const loginUser = async (username, password, role) => {
  try {
    return await apiCall("/api/auth", {
      method: "POST",
      body: { action: "login", username, password, role }
    });
  } catch (err) {
    console.warn("API loginUser failed, falling back to LocalStorage:", err);
    const query = username.trim();
    if (role === "warga") {
      const citizens = JSON.parse(localStorage.getItem("eco_warga") || "[]");
      const user = citizens.find(u => 
        (u.username === query || u.nik === query || u.telp === query) && u.password === password
      );
      if (user) return { success: true, user: { ...user, role: "warga" } };
    } else {
      const officers = JSON.parse(localStorage.getItem("eco_petugas") || "[]");
      const user = officers.find(u => 
        (u.username === query || u.telp === query) && u.password === password
      );
      if (user) return { success: true, user: { ...user, role: user.level } };
    }
    return { success: false, message: "Kredensial login Anda salah!" };
  }
};

export const registerCitizen = async (nik, nama, username, password, telp, alamat) => {
  try {
    return await apiCall("/api/auth", {
      method: "POST",
      body: { action: "register_warga", nik, nama, username, password, telp, alamat }
    });
  } catch (err) {
    console.warn("API registerCitizen failed, falling back to LocalStorage:", err);
    const citizens = JSON.parse(localStorage.getItem("eco_warga") || "[]");
    if (citizens.some(c => c.nik === nik)) {
      return { success: false, message: "NIK sudah terdaftar!" };
    }
    if (citizens.some(c => c.username === username)) {
      return { success: false, message: "Username sudah digunakan!" };
    }
    const newCitizen = { nik, nama, username, password, telp, saldo: 0, poin: 0, alamat };
    citizens.push(newCitizen);
    localStorage.setItem("eco_warga", JSON.stringify(citizens));
    return { success: true, user: { ...newCitizen, role: "warga" } };
  }
};

export const registerOfficer = async (nama_petugas, username, password, telp, level) => {
  try {
    return await apiCall("/api/auth", {
      method: "POST",
      body: { action: "register_petugas", nama_petugas, username, password, telp, level }
    });
  } catch (err) {
    console.warn("API registerOfficer failed, falling back to LocalStorage:", err);
    const officers = JSON.parse(localStorage.getItem("eco_petugas") || "[]");
    if (officers.some(o => o.username === username)) {
      return { success: false, message: "Username sudah digunakan!" };
    }
    const newOfficer = {
      id_petugas: Date.now(),
      nama_petugas,
      username,
      password,
      telp,
      level
    };
    officers.push(newOfficer);
    localStorage.setItem("eco_petugas", JSON.stringify(officers));
    return { success: true, officer: newOfficer };
  }
};

// Trash category manager
export const addCategory = async (kategori, harga_per_kg, foto, keterangan = "") => {
  try {
    return await apiCall("/api/categories", {
      method: "POST",
      body: { action: "add", kategori, harga_per_kg, foto, keterangan }
    });
  } catch (err) {
    console.warn("API addCategory failed, falling back to LocalStorage:", err);
    const list = JSON.parse(localStorage.getItem("eco_kategori") || "[]");
    const newItem = {
      id: Date.now(),
      kategori,
      harga_per_kg: parseFloat(harga_per_kg),
      foto: foto || "https://images.unsplash.com/photo-1590086782957-93c06ef21604?auto=format&fit=crop&w=600&q=80",
      keterangan
    };
    list.push(newItem);
    localStorage.setItem("eco_kategori", JSON.stringify(list));
    return newItem;
  }
};

export const updateCategoryPrice = async (id, newPrice) => {
  try {
    return await apiCall("/api/categories", {
      method: "POST",
      body: { action: "update_price", id, price: newPrice }
    });
  } catch (err) {
    console.warn("API updateCategoryPrice failed, falling back to LocalStorage:", err);
    const list = JSON.parse(localStorage.getItem("eco_kategori") || "[]");
    const updated = list.map(item => {
      if (item.id === parseInt(id)) {
        return { ...item, harga_per_kg: parseFloat(newPrice) };
      }
      return item;
    });
    localStorage.setItem("eco_kategori", JSON.stringify(updated));
  }
};

export const deleteCategory = async (id) => {
  try {
    return await apiCall("/api/categories", {
      method: "POST",
      body: { action: "delete", id }
    });
  } catch (err) {
    console.warn("API deleteCategory failed, falling back to LocalStorage:", err);
    const list = JSON.parse(localStorage.getItem("eco_kategori") || "[]");
    const filtered = list.filter(item => item.id !== parseInt(id));
    localStorage.setItem("eco_kategori", JSON.stringify(filtered));
  }
};

// Deposits (Setor Sampah)
export const createTransaction = async (nik, id_kategori, berat_kg, total_harga, status = "proses") => {
  try {
    return await apiCall("/api/transactions", {
      method: "POST",
      body: { action: "create", nik, id_kategori, berat_kg, total_harga, status }
    });
  } catch (err) {
    console.warn("API createTransaction failed, falling back to LocalStorage:", err);
    const transactions = JSON.parse(localStorage.getItem("eco_transaksi") || "[]");
    const categories = JSON.parse(localStorage.getItem("eco_kategori") || "[]");
    const categoryObj = categories.find(cat => cat.id === parseInt(id_kategori));

    const newTx = {
      id_transaksi: Date.now() % 100000,
      tanggal: new Date().toISOString().split("T")[0],
      nik,
      id_kategori: parseInt(id_kategori),
      kategori: categoryObj ? categoryObj.kategori : "Lainnya",
      berat_kg: parseFloat(berat_kg),
      total_harga: parseInt(total_harga),
      status
    };

    transactions.unshift(newTx);
    localStorage.setItem("eco_transaksi", JSON.stringify(transactions));

    if (status === "berhasil") {
      await adjustCitizenBalance(nik, parseInt(total_harga));
    }

    return newTx;
  }
};

export const verifyTransaction = async (id_transaksi) => {
  try {
    return await apiCall("/api/transactions", {
      method: "POST",
      body: { action: "verify", id: id_transaksi }
    });
  } catch (err) {
    console.warn("API verifyTransaction failed, falling back to LocalStorage:", err);
    const transactions = JSON.parse(localStorage.getItem("eco_transaksi") || "[]");
    let tx = null;
    const updated = transactions.map(t => {
      if (t.id_transaksi === parseInt(id_transaksi) && t.status !== "berhasil") {
        tx = t;
        return { ...t, status: "berhasil" };
      }
      return t;
    });

    if (tx) {
      localStorage.setItem("eco_transaksi", JSON.stringify(updated));
      await adjustCitizenBalance(tx.nik, tx.total_harga);
      return true;
    }
    return false;
  }
};

export const deleteTransaction = async (id_transaksi) => {
  try {
    return await apiCall("/api/transactions", {
      method: "POST",
      body: { action: "delete", id: id_transaksi }
    });
  } catch (err) {
    console.warn("API deleteTransaction failed, falling back to LocalStorage:", err);
    const transactions = JSON.parse(localStorage.getItem("eco_transaksi") || "[]");
    const tx = transactions.find(t => t.id_transaksi === parseInt(id_transaksi));
    
    if (tx && tx.status === "berhasil") {
      await adjustCitizenBalance(tx.nik, -tx.total_harga);
    }

    const filtered = transactions.filter(t => t.id_transaksi !== parseInt(id_transaksi));
    localStorage.setItem("eco_transaksi", JSON.stringify(filtered));
  }
};

// Balance helper (Koin adjustment)
export const adjustCitizenBalance = async (nik, amount) => {
  try {
    return await apiCall("/api/auth", {
      method: "POST",
      body: { action: "adjust_balance", nik, amount }
    });
  } catch (err) {
    console.warn("API adjustCitizenBalance failed, falling back to LocalStorage:", err);
    const citizens = JSON.parse(localStorage.getItem("eco_warga") || "[]");
    const updated = citizens.map(c => {
      if (c.nik === nik) {
        const newSaldo = Math.max(0, c.saldo + amount);
        return { ...c, saldo: newSaldo };
      }
      return c;
    });
    localStorage.setItem("eco_warga", JSON.stringify(updated));
  }
};

// Pickup Request System
export const createPickupRequest = async (nik, tanggal, waktu, kategori, alamat) => {
  try {
    return await apiCall("/api/pickups", {
      method: "POST",
      body: { action: "create", nik, tanggal, waktu, kategori, alamat }
    });
  } catch (err) {
    console.warn("API createPickupRequest failed, falling back to LocalStorage:", err);
    const list = JSON.parse(localStorage.getItem("eco_pickups") || "[]");
    const newPickup = {
      id_pickup: Date.now() % 100000,
      nik,
      tanggal,
      waktu,
      kategori: kategori || "Campuran",
      alamat,
      status: "menunggu"
    };
    list.unshift(newPickup);
    localStorage.setItem("eco_pickups", JSON.stringify(list));
    return newPickup;
  }
};

export const confirmPickup = async (id) => {
  try {
    return await apiCall("/api/pickups", {
      method: "POST",
      body: { action: "confirm", id }
    });
  } catch (err) {
    console.warn("API confirmPickup failed, falling back to LocalStorage:", err);
    const list = JSON.parse(localStorage.getItem("eco_pickups") || "[]");
    const updated = list.map(p => {
      if (p.id_pickup === parseInt(id)) {
        return { ...p, status: "dikonfirmasi" };
      }
      return p;
    });
    localStorage.setItem("eco_pickups", JSON.stringify(updated));
  }
};

export const completePickupAndDeposit = async (id, id_kategori, berat_kg, total_harga) => {
  try {
    return await apiCall("/api/pickups", {
      method: "POST",
      body: { action: "complete", id, id_kategori, berat_kg, total_harga }
    });
  } catch (err) {
    console.warn("API completePickupAndDeposit failed, falling back to LocalStorage:", err);
    const list = JSON.parse(localStorage.getItem("eco_pickups") || "[]");
    let pickup = null;
    const updated = list.map(p => {
      if (p.id_pickup === parseInt(id)) {
        pickup = p;
        return { ...p, status: "diambil" };
      }
      return p;
    });

    if (pickup) {
      localStorage.setItem("eco_pickups", JSON.stringify(updated));
      await createTransaction(pickup.nik, id_kategori, berat_kg, total_harga, "berhasil");
      return true;
    }
    return false;
  }
};

// Redeem a product using Koin
export const redeemPoints = async (nik, itemId) => {
  try {
    return await apiCall("/api/rewards", {
      method: "POST",
      body: { action: "redeem", nik, itemId }
    });
  } catch (err) {
    console.warn("API redeemPoints failed, falling back to LocalStorage:", err);
    const rewards = JSON.parse(localStorage.getItem("eco_rewards") || "[]");
    const itemIndex = rewards.findIndex(i => i.id === parseInt(itemId));
    if (itemIndex === -1) return { success: false, message: "Barang tidak ditemukan!" };
    const item = rewards[itemIndex];

    if (item.stok <= 0) {
      return { success: false, message: "Koin tidak cukup atau stok tidak tersedia" };
    }

    const citizens = JSON.parse(localStorage.getItem("eco_warga") || "[]");
    let success = false;
    let errorMsg = "";

    const updatedCitizens = citizens.map(c => {
      if (c.nik === nik) {
        const currentSaldo = c.saldo || 0;
        if (currentSaldo < item.poin) {
          errorMsg = "Koin tidak cukup atau stok tidak tersedia";
          return c;
        }
        success = true;
        return { ...c, saldo: currentSaldo - item.poin };
      }
      return c;
    });

    if (!success) {
      return { success: false, message: errorMsg || "Koin tidak cukup atau stok tidak tersedia" };
    }

    item.stok -= 1;
    localStorage.setItem("eco_rewards", JSON.stringify(rewards));
    localStorage.setItem("eco_warga", JSON.stringify(updatedCitizens));

    const redemptions = JSON.parse(localStorage.getItem("eco_redemptions") || "[]");
    redemptions.unshift({
      id_redemption: Date.now() % 100000,
      nik,
      item_id: item.id,
      item_nama: item.nama,
      item_poin: item.poin,
      tanggal: new Date().toISOString().split("T")[0]
    });
    localStorage.setItem("eco_redemptions", JSON.stringify(redemptions));

    return { success: true, message: `Berhasil menukarkan ${item.poin} Koin untuk ${item.nama}!` };
  }
};

// Profile update helper
export const updateProfile = async (nik, nama, telp, alamat, password) => {
  try {
    return await apiCall("/api/auth", {
      method: "POST",
      body: { action: "update_profile", nik, nama, telp, alamat, password }
    });
  } catch (err) {
    console.warn("API updateProfile failed, falling back to LocalStorage:", err);
    const citizens = JSON.parse(localStorage.getItem("eco_warga") || "[]");
    let found = false;
    let updatedUser = null;
    const updated = citizens.map(c => {
      if (c.nik === nik) {
        found = true;
        updatedUser = {
          ...c,
          nama,
          telp,
          alamat,
          password: password || c.password
        };
        return updatedUser;
      }
      return c;
    });
    if (!found) {
      return { success: false, message: "Warga tidak ditemukan!" };
    }
    localStorage.setItem("eco_warga", JSON.stringify(updated));
    return { success: true, user: updatedUser };
  }
};

// Reward Stock update helper
export const updateRewardStock = async (itemId, count) => {
  try {
    return await apiCall("/api/rewards", {
      method: "POST",
      body: { action: "update_stock", id: itemId, stock: count }
    });
  } catch (err) {
    console.warn("API updateRewardStock failed, falling back to LocalStorage:", err);
    const rewards = JSON.parse(localStorage.getItem("eco_rewards") || "[]");
    const updated = rewards.map(item => {
      if (item.id === parseInt(itemId)) {
        return { ...item, stok: count };
      }
      return item;
    });
    localStorage.setItem("eco_rewards", JSON.stringify(updated));
  }
};
