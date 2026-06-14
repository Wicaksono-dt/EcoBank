import React, { useState, useEffect } from "react";
import { 
  loginUser, 
  registerCitizen, 
  getTransactions, 
  getCategories,
  getRewardItems,
  getRedemptions,
  redeemPoints,
  getCitizens,
  getPickups,
  createPickupRequest,
  updateProfile
} from "../../utils/db";
import InvoicePrint from "../shared/InvoicePrint";

export default function WargaPortal({ currentUser, onLoginSuccess, onLogout }) {
  // Authentication states
  const [authMode, setAuthMode] = useState("landing"); // landing, login, register
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [regForm, setRegForm] = useState({ nik: "", nama: "", username: "", password: "", telp: "", alamat: "" });
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Portal states
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard, pickup, prices, shop, edu, profile
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  
  // Pickups list
  const [pickups, setPickups] = useState([]);
  const [pickupForm, setPickupForm] = useState({ tanggal: "", waktu: "", kategori: "", alamat: "" });
  const [pickupError, setPickupError] = useState("");
  const [pickupSuccess, setPickupSuccess] = useState("");

  // Statistics
  const [stats, setStats] = useState({ totalWeight: 0, totalSaldo: 0, totalTx: 0 });
  const [globalStats, setGlobalStats] = useState({ totalWeight: 0, totalSaldo: 0, totalWarga: 0 });

  // EcoShop/Reward items
  const [rewardItems, setRewardItems] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [redeemSuccess, setRedeemSuccess] = useState("");
  const [redeemError, setRedeemError] = useState("");

  // Profile Form states
  const [profileForm, setProfileForm] = useState({ nama: "", telp: "", alamat: "", password: "" });
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    loadData();
    if (currentUser) {
      setProfileForm({
        nama: currentUser.nama || "",
        telp: currentUser.telp || "",
        alamat: currentUser.alamat || "",
        password: currentUser.password || ""
      });
      setPickupForm(prev => ({ ...prev, alamat: currentUser.alamat || "" }));
    }
  }, [currentUser]);

  const loadData = async () => {
    const listTx = await getTransactions();
    const listCats = await getCategories();
    setCategories(listCats);

    const citizens = await getCitizens();

    // Global Stats for Landing Page
    const gWeight = listTx.reduce((acc, c) => acc + c.berat_kg, 0);
    const gSaldo = listTx.reduce((acc, c) => acc + c.total_harga, 0);
    setGlobalStats({
      totalWeight: gWeight,
      totalSaldo: gSaldo,
      totalWarga: citizens.length
    });

    if (currentUser && currentUser.role === "warga") {
      // Find current user's profile to get latest saldo
      const currentProfile = citizens.find(c => c.nik === currentUser.nik) || currentUser;
      
      const userTx = listTx.filter(t => t.nik === currentUser.nik);
      setTransactions(userTx);

      const userWeight = userTx.reduce((acc, c) => acc + c.berat_kg, 0);
      setStats({
        totalWeight: userWeight,
        totalSaldo: currentProfile.saldo, // in Koin
        totalTx: userTx.length
      });

      // Load user point redemptions
      const allRedemptions = await getRedemptions();
      const userRedemptions = allRedemptions.filter(r => r.nik === currentUser.nik);
      setRedemptions(userRedemptions);

      // Load user pickups
      const allPickups = await getPickups();
      const userPickups = allPickups.filter(p => p.nik === currentUser.nik);
      setPickups(userPickups);

      // Load rewards list from db
      const rewardsList = await getRewardItems();
      setRewardItems(rewardsList);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    const res = await loginUser(loginForm.username, loginForm.password, "warga");
    if (res.success) {
      onLoginSuccess(res.user);
      setLoginForm({ username: "", password: "" });
    } else {
      setAuthError(res.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (regForm.nik.length !== 16 || !/^\d+$/.test(regForm.nik)) {
      setAuthError("NIK harus 16 digit angka!");
      return;
    }
    if (regForm.nama.trim() === "" || regForm.username.trim() === "" || regForm.password.trim() === "") {
      setAuthError("Semua field wajib diisi!");
      return;
    }

    const res = await registerCitizen(
      regForm.nik,
      regForm.nama,
      regForm.username,
      regForm.password,
      regForm.telp,
      regForm.alamat
    );

    if (res.success) {
      setAuthSuccess("Pendaftaran berhasil! Silakan masuk ke akun Anda.");
      setAuthMode("login");
      setRegForm({ nik: "", nama: "", username: "", password: "", telp: "", alamat: "" });
    } else {
      setAuthError(res.message);
    }
  };

  const handleCreatePickup = async (e) => {
    e.preventDefault();
    setPickupSuccess("");
    setPickupError("");

    if (pickupForm.tanggal.trim() === "" || pickupForm.waktu.trim() === "") {
      setPickupError("Tanggal dan Waktu penjemputan wajib diisi!");
      return;
    }

    await createPickupRequest(
      currentUser.nik,
      pickupForm.tanggal,
      pickupForm.waktu,
      pickupForm.kategori,
      pickupForm.alamat || currentUser.alamat
    );

    setPickupSuccess("Permintaan penjemputan sampah berhasil dikirim!");
    setPickupForm({ tanggal: "", waktu: "", kategori: "", alamat: currentUser.alamat });
    await loadData();
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess("");
    setProfileError("");

    if (profileForm.nama.trim() === "" || profileForm.telp.trim() === "" || profileForm.alamat.trim() === "") {
      setProfileError("Nama, Telepon, dan Alamat wajib diisi!");
      return;
    }

    const res = await updateProfile(
      currentUser.nik,
      profileForm.nama,
      profileForm.telp,
      profileForm.alamat,
      profileForm.password
    );

    if (res.success) {
      setProfileSuccess("Profil Anda berhasil diperbarui!");
      onLoginSuccess({ ...res.user, role: "warga" });
    } else {
      setProfileError(res.message || "Gagal memperbarui profil.");
    }
  };

  const handleRedeem = async (itemId) => {
    setRedeemSuccess("");
    setRedeemError("");

    const res = await redeemPoints(currentUser.nik, itemId);
    if (res.success) {
      setRedeemSuccess(res.message);
      await loadData();
    } else {
      setRedeemError(res.message);
    }
  };

  // Helper status badge
  const renderStatusBadge = (status) => {
    switch (status) {
      case "berhasil":
        return <span className="badge badge-selesai">Berhasil</span>;
      default:
        return <span className="badge badge-pending">Proses</span>;
    }
  };

  const renderPickupBadge = (status) => {
    switch (status) {
      case "menunggu":
        return <span className="badge badge-pending">Menunggu</span>;
      case "dikonfirmasi":
        return <span className="badge badge-proses">Dikonfirmasi</span>;
      case "diambil":
        return <span className="badge badge-selesai">Diambil</span>;
      default:
        return <span className="badge badge-pending">Batal</span>;
    }
  };

  // LANDING PAGE FOR NON-LOGGED IN CITIZENS
  if (!currentUser) {
    return (
      <div className="warga-container animate-fade-in" style={{ padding: "0 0 80px 0" }}>
        
        {authMode === "landing" && (
          <>
            <section className="hero">
              <span style={{ fontSize: "4rem" }}>🍃</span>
              <h1 style={{ marginTop: "16px" }}>Ubah Sampah Jadi Berkah,<br/>Kumpulkan Koin Hijau Anda</h1>
              <p>Selamat datang di EcoBank. Layanan bank sampah digital RT berbasis koin dan reward. Setor sampah rumah tangga Anda, dapatkan koin penukaran, dan tukarkan dengan sembako kebutuhan sehari-hari.</p>
              <div style={{ display: "flex", gap: "16px", justifyContent: "center" }}>
                <button className="btn btn-primary" onClick={() => setAuthMode("login")}>Mulai Setor Sekarang</button>
                <button className="btn btn-secondary" onClick={() => {
                  const elem = document.getElementById("price-list");
                  if (elem) elem.scrollIntoView({ behavior: "smooth" });
                }}>Lihat Nilai Koin Sampah</button>
              </div>
            </section>

            {/* Quick Stats Grid */}
            <section style={{ maxWidth: "1100px", margin: "0 auto", padding: "20px" }}>
              <div className="stats-grid">
                <div className="card stat-card">
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Total Sampah Terkumpul</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{globalStats.totalWeight.toFixed(1)} Kg</h2>
                  </div>
                  <div className="stat-icon stat-icon-green">♻️</div>
                </div>
                <div className="card stat-card">
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Koin Telah Didistribusikan</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{globalStats.totalSaldo.toLocaleString("id-ID")} Koin</h2>
                  </div>
                  <div className="stat-icon stat-icon-blue">🪙</div>
                </div>
                <div className="card stat-card">
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Nasabah Warga Terdaftar</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{globalStats.totalWarga} Nasabah</h2>
                  </div>
                  <div className="stat-icon stat-icon-yellow">👥</div>
                </div>
              </div>
            </section>

            {/* Waste Pricing List */}
            <section id="price-list" style={{ maxWidth: "900px", margin: "40px auto", padding: "0 20px" }}>
              <h2 style={{ fontSize: "1.75rem", textAlign: "center", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Katalog Nilai Koin Per Kilogram</h2>
              <p style={{ color: "var(--text-secondary)", textAlign: "center", marginBottom: "32px" }}>
                Pilah sampah rumah tangga Anda dan dapatkan nilai koin reward sesuai acuan resmi berikut:
              </p>
              
              <div className="trash-grid">
                {categories.map(cat => (
                  <div key={cat.id} className="card trash-card card-hoverable">
                    <img src={cat.foto} alt={cat.kategori} className="trash-card-img" />
                    <h3 style={{ fontSize: "1.05rem", marginBottom: "8px" }}>{cat.kategori}</h3>
                    <p style={{ fontSize: "1.2rem", fontWeight: "800", color: "var(--primary-hover)" }}>
                      {cat.harga_per_kg.toLocaleString("id-ID")}<span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: "normal" }}> Koin/Kg</span>
                    </p>
                    <small style={{ color: "var(--text-secondary)", fontSize: "0.75rem", display: "block", marginTop: "4px" }}>{cat.keterangan}</small>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* LOGIN / REGISTER CARDS */}
        {(authMode === "login" || authMode === "register") && (
          <div style={{ maxWidth: "450px", margin: "60px auto", padding: "0 20px" }}>
            <div className="card animate-fade-in" style={{ padding: "40px 32px" }}>
              <div style={{ textAlign: "center", marginBottom: "32px" }}>
                <span style={{ fontSize: "2.5rem" }}>🍃</span>
                <h2 style={{ fontSize: "1.75rem", fontFamily: "var(--font-heading)", marginTop: "8px" }}>
                  {authMode === "login" ? "Masuk Nasabah Warga" : "Daftar Rekening EcoBank"}
                </h2>
                <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                  {authMode === "login" 
                    ? "Gunakan akun warga Anda untuk mengelola koin & jemput sampah" 
                    : "Lengkapi data diri sesuai KTP untuk membuat akun bank sampah"}
                </p>
              </div>

              {authError && (
                <div className="badge badge-pending" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "20px", borderRadius: "var(--radius-md)" }}>
                  ⚠️ {authError}
                </div>
              )}
              
              {authSuccess && (
                <div className="badge badge-selesai" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "20px", borderRadius: "var(--radius-md)" }}>
                  ✅ {authSuccess}
                </div>
              )}

              {authMode === "login" ? (
                <form onSubmit={handleLogin}>
                  <div className="form-group">
                    <label className="form-label">Nomor Induk Kependudukan (NIK) / Username</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Masukkan NIK atau username warga"
                      value={loginForm.username}
                      onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Kata Sandi</label>
                    <input 
                      type="password" 
                      className="form-control" 
                      placeholder="••••••••"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "12px" }}>Masuk Portal</button>
                </form>
              ) : (
                <form onSubmit={handleRegister}>
                  <div className="form-group">
                    <label className="form-label">Nomor Induk Kependudukan (NIK)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="16 digit angka NIK KTP"
                      maxLength="16"
                      value={regForm.nik}
                      onChange={(e) => setRegForm({ ...regForm, nik: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nama Lengkap (Sesuai KTP)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Nama lengkap Anda"
                      value={regForm.nama}
                      onChange={(e) => setRegForm({ ...regForm, nama: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Alamat Lengkap Rumah</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Alamat rumah, RT/RW, Kecamatan"
                      value={regForm.alamat}
                      onChange={(e) => setRegForm({ ...regForm, alamat: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Username</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Username untuk login"
                      value={regForm.username}
                      onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input 
                      type="password" 
                      className="form-control" 
                      placeholder="••••••••"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nomor HP/Telepon</label>
                    <input 
                      type="tel" 
                      className="form-control" 
                      placeholder="Contoh: 08123456789"
                      value={regForm.telp}
                      onChange={(e) => setRegForm({ ...regForm, telp: e.target.value })}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "12px" }}>Daftar Rekening</button>
                </form>
              )}

              <div style={{ marginTop: "24px", textAlign: "center", borderTop: "1px solid var(--border)", paddingTop: "20px" }}>
                {authMode === "login" ? (
                  <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                    Belum punya rekening bank sampah? {" "}
                    <button type="button" onClick={() => setAuthMode("register")} style={{ background: "none", border: "none", color: "var(--primary)", fontWeight: "bold", cursor: "pointer" }}>Daftar</button>
                  </p>
                ) : (
                  <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                    Sudah terdaftar sebagai nasabah? {" "}
                    <button type="button" onClick={() => setAuthMode("login")} style={{ background: "none", border: "none", color: "var(--primary)", fontWeight: "bold", cursor: "pointer" }}>Masuk</button>
                  </p>
                )}
                <button type="button" className="btn btn-secondary" style={{ marginTop: "16px", width: "100%" }} onClick={() => setAuthMode("landing")}>Kembali ke Halaman Utama</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // CITIZEN DASHBOARD (LOGGED IN CITIZEN WITH FLOWCHART SIDEBAR DESIGN)
  return (
    <div className="admin-dashboard animate-fade-in" style={{ padding: "0 0 80px 0" }}>
      
      {/* Detail Invoice Overlay */}
      {selectedTx && (
        <div className="no-print" style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, overflowY: "auto", padding: "20px" }}>
          <InvoicePrint 
            transaction={selectedTx} 
            citizenName={currentUser.nama} 
            onClose={() => setSelectedTx(null)} 
          />
        </div>
      )}

      {/* Header Profile */}
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 48px", borderBottom: "1.5px solid var(--border)", backgroundColor: "var(--bg-secondary)", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontFamily: "var(--font-heading)", display: "flex", alignItems: "center", gap: "8px", color: "var(--primary-dark)" }}>
            <span>🍃</span> EcoBank Nasabah Panel
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
            Selamat Datang, <strong>{currentUser.nama}</strong> | NIK: <code>{currentUser.nik}</code>
          </p>
        </div>
        <button className="btn btn-danger" style={{ padding: "8px 16px" }} onClick={onLogout}>Keluar Portal Warga</button>
      </div>

      <div className="dashboard-layout animate-slide-up">
        {/* Sidebar Left */}
        <aside className="sidebar no-print">
          <button 
            className={`sidebar-link ${activeTab === "dashboard" ? "active" : ""}`} 
            onClick={() => setActiveTab("dashboard")}
          >
            📊 Saldo & Riwayat Koin
          </button>
          <button 
            className={`sidebar-link ${activeTab === "pickup" ? "active" : ""}`} 
            onClick={() => setActiveTab("pickup")}
          >
            🚛 Request Jemput Sampah
          </button>
          <button 
            className={`sidebar-link ${activeTab === "prices" ? "active" : ""}`} 
            onClick={() => setActiveTab("prices")}
          >
            🏷️ Harga Sampah (Koin)
          </button>
          <button 
            className={`sidebar-link ${activeTab === "shop" ? "active" : ""}`} 
            onClick={() => setActiveTab("shop")}
          >
            🛍️ Penukaran Koin (Reward)
          </button>
          <button 
            className={`sidebar-link ${activeTab === "edu" ? "active" : ""}`} 
            onClick={() => setActiveTab("edu")}
          >
            📖 Informasi & Edukasi
          </button>
          <button 
            className={`sidebar-link ${activeTab === "profile" ? "active" : ""}`} 
            onClick={() => setActiveTab("profile")}
          >
            👤 Profil & Pengaturan
          </button>
        </aside>

        {/* Content Right */}
        <div className="dashboard-content" style={{ maxWidth: "1200px", width: "100%" }}>

          {/* 1. TAB: SALDO & RIWAYAT KOIN */}
          {activeTab === "dashboard" && (
            <div className="no-print animate-fade-in">
              
              {/* Stats Cards */}
              <div className="stats-grid">
                <div className="card stat-card" style={{ borderLeftColor: "var(--primary)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Saldo Koin Anda</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px", color: "var(--primary-hover)" }}>
                      {stats.totalSaldo.toLocaleString("id-ID")} <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>Koin</span>
                    </h2>
                  </div>
                  <div className="stat-icon stat-icon-green">🪙</div>
                </div>

                <div className="card stat-card" style={{ borderLeftColor: "var(--secondary)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Total Berat Disetor</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>
                      {stats.totalWeight.toFixed(1)} Kg
                    </h2>
                  </div>
                  <div className="stat-icon stat-icon-blue">♻️</div>
                </div>

                <div className="card stat-card" style={{ borderLeftColor: "var(--warning)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Jumlah Transaksi</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>
                      {stats.totalTx} Setoran
                    </h2>
                  </div>
                  <div className="stat-icon stat-icon-yellow">📝</div>
                </div>
              </div>

              {/* Transaction History Table */}
              <div className="card">
                <h2 style={{ fontSize: "1.3rem", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Catatan Penyetoran Saya</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>
                  Daftar penyerahan sampah yang masuk ke rekening RT/EcoBank Anda.
                </p>

                {transactions.length === 0 ? (
                  <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
                    <span style={{ fontSize: "2.5rem" }}>📭</span>
                    <p style={{ marginTop: "12px", fontSize: "0.95rem" }}>Belum ada catatan transaksi penyetoran.</p>
                  </div>
                ) : (
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Invoice</th>
                          <th>Tanggal</th>
                          <th>Kategori Sampah</th>
                          <th>Berat Bersih</th>
                          <th>Reward Koin</th>
                          <th>Status</th>
                          <th>Struk</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map(tx => (
                          <tr key={tx.id_transaksi}>
                            <td><strong>INV-{tx.id_transaksi}</strong></td>
                            <td>{tx.tanggal}</td>
                            <td style={{ fontWeight: "bold", color: "var(--primary-dark)" }}>{tx.kategori}</td>
                            <td>{tx.berat_kg} Kg</td>
                            <td style={{ fontWeight: "bold", color: "var(--primary-hover)" }}>
                              {tx.total_harga.toLocaleString("id-ID")} Koin
                            </td>
                            <td>{renderStatusBadge(tx.status)}</td>
                            <td>
                              <button 
                                className="btn btn-secondary" 
                                style={{ padding: "6px 12px", fontSize: "0.8rem" }} 
                                onClick={() => setSelectedTx(tx)}
                              >
                                Detail
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* 2. TAB: REQUEST JEMPUT SAMPAH (FLOWCHART PATH A) */}
          {activeTab === "pickup" && (
            <div className="no-print animate-fade-in" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "32px", alignItems: "start" }}>
              
              {/* Request form */}
              <div className="card">
                <h2 style={{ fontSize: "1.3rem", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Request Jemput Sampah</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>
                  Pilih tanggal & waktu penjemputan sampah ke rumah oleh petugas RT.
                </p>

                {pickupSuccess && (
                  <div className="badge badge-selesai" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "16px", borderRadius: "var(--radius-md)" }}>
                    ✅ {pickupSuccess}
                  </div>
                )}
                {pickupError && (
                  <div className="badge badge-pending" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "16px", borderRadius: "var(--radius-md)" }}>
                    ⚠️ {pickupError}
                  </div>
                )}

                <form onSubmit={handleCreatePickup}>
                  <div className="form-group">
                    <label className="form-label">Tanggal Penjemputan</label>
                    <input 
                      type="date" 
                      className="form-control" 
                      value={pickupForm.tanggal}
                      onChange={(e) => setPickupForm({ ...pickupForm, tanggal: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Waktu / Jam Penjemputan</label>
                    <input 
                      type="time" 
                      className="form-control" 
                      value={pickupForm.waktu}
                      onChange={(e) => setPickupForm({ ...pickupForm, waktu: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Perkiraan Kategori / Jenis Sampah (Opsional)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Contoh: Plastik & Logam Kaleng"
                      value={pickupForm.kategori}
                      onChange={(e) => setPickupForm({ ...pickupForm, kategori: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Alamat Penjemputan</label>
                    <textarea 
                      className="form-control" 
                      value={pickupForm.alamat}
                      onChange={(e) => setPickupForm({ ...pickupForm, alamat: e.target.value })}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Kirim Permintaan Jemput</button>
                </form>
              </div>

              {/* Pickups log list */}
              <div className="card">
                <h2 style={{ fontSize: "1.3rem", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Riwayat Request Jemput</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Aktivitas request penjemputan sampah Anda.</p>

                {pickups.length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", padding: "20px 0" }}>Belum ada request penjemputan sampah.</p>
                ) : (
                  <div className="table-container">
                    <table className="custom-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Jadwal</th>
                          <th>Sampah</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pickups.map(p => (
                          <tr key={p.id_pickup}>
                            <td>
                              <div style={{ fontWeight: "bold" }}>{p.tanggal}</div>
                              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Jam {p.waktu} WIB</div>
                            </td>
                            <td>
                              <div style={{ fontWeight: "600" }}>{p.kategori}</div>
                              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", whiteSpace: "normal" }}>{p.alamat}</div>
                            </td>
                            <td>{renderPickupBadge(p.status)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* 3. TAB: KATALOG HARGA SAMPAH PER KG (DALAM KOIN) */}
          {activeTab === "prices" && (
            <div className="no-print animate-fade-in">
              <div className="card">
                <h2 style={{ fontSize: "1.3rem", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Harga Sampah Per Kg (Dalam Koin)</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "24px" }}>
                  Daftar nilai koin penukaran yang diperoleh berdasarkan berat timbangan sampah per kilogram.
                </p>

                <div className="table-container" style={{ marginBottom: "24px" }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th style={{ width: "50px", textAlign: "center" }}>No</th>
                        <th>Kategori Sampah</th>
                        <th>Harga / Kg</th>
                        <th>Keterangan Deskripsi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat, idx) => (
                        <tr key={cat.id}>
                          <td style={{ textAlign: "center", fontWeight: "bold" }}>{idx + 1}</td>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                              <img src={cat.foto} alt={cat.kategori} style={{ width: "40px", height: "40px", objectFit: "cover", borderRadius: "var(--radius-sm)" }} />
                              <strong style={{ color: "var(--primary-dark)" }}>{cat.kategori}</strong>
                            </div>
                          </td>
                          <td style={{ fontWeight: "800", color: "var(--primary-hover)", fontSize: "1.05rem" }}>
                            {cat.harga_per_kg.toLocaleString("id-ID")} Koin
                          </td>
                          <td style={{ fontSize: "0.85rem", color: "var(--text-secondary)", whiteSpace: "normal" }}>
                            {cat.keterangan}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Catatan */}
                <div style={{ backgroundColor: "var(--primary-light)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", padding: "20px", display: "flex", gap: "16px", alignItems: "flex-start" }}>
                  <span style={{ fontSize: "1.8rem" }}>ℹ️</span>
                  <div>
                    <h4 style={{ color: "var(--primary-dark)", fontWeight: "bold" }}>Catatan Nilai Koin:</h4>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                      1 Koin bernilai setara <strong>Rp 1,-</strong> (konversi nilai koin mengikuti harga sampah rata-rata Rp 1.500 / kg).
                    </p>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                      Harga koin dapat berubah sewaktu-waktu mengikuti perkembangan harga pasar sampah.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 4. TAB: KATALOG REWARD / PENUKARAN KOIN (FLOWCHART REWARDS) */}
          {activeTab === "shop" && (
            <div className="no-print animate-fade-in">
              
              <div className="card" style={{ marginBottom: "32px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", borderBottom: "1px solid var(--border)", paddingBottom: "16px", marginBottom: "20px" }}>
                  <div>
                    <h2 style={{ fontSize: "1.3rem", fontFamily: "var(--font-heading)" }}>Katalog Reward Penukaran Sembako</h2>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Tukarkan koin tabungan Anda dengan sembako atau barang reward rumah tangga.</p>
                  </div>
                  <div style={{ padding: "12px 24px", backgroundColor: "var(--primary-light)", borderRadius: "var(--radius-md)", border: "1.5px solid var(--border)", textAlign: "right" }}>
                    <span style={{ fontSize: "0.85rem", color: "var(--primary-dark)", fontWeight: "bold" }}>SALDO KOIN ANDA:</span>
                    <h3 style={{ fontSize: "1.5rem", color: "var(--primary-hover)", fontWeight: "900", margin: 0 }}>
                      {stats.totalSaldo.toLocaleString("id-ID")} <span style={{ fontSize: "0.9rem", fontWeight: "bold" }}>Koin</span>
                    </h3>
                  </div>
                </div>

                {redeemSuccess && (
                  <div className="badge badge-selesai" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "20px", borderRadius: "var(--radius-md)" }}>
                    ✅ {redeemSuccess}
                  </div>
                )}
                {redeemError && (
                  <div className="badge badge-pending" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "20px", borderRadius: "var(--radius-md)" }}>
                    ⚠️ {redeemError}
                  </div>
                )}

                <div className="shop-grid">
                  {rewardItems.map(item => (
                    <div key={item.id} className="shop-card">
                      <span className="shop-badge" style={{ backgroundColor: item.stok > 0 ? "var(--primary-light)" : "var(--danger-light)", color: item.stok > 0 ? "var(--primary-hover)" : "var(--danger)" }}>
                        {item.stok > 0 ? `Stok: ${item.stok}` : "Habis"}
                      </span>
                      <img src={item.foto} alt={item.nama} className="shop-card-img" />
                      <div>
                        <h4 className="shop-title" style={{ minHeight: "40px" }}>{item.nama}</h4>
                        <div className="shop-points" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span>{item.poin.toLocaleString("id-ID")} Koin</span>
                          <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: "bold" }}>{item.estimasi}</span>
                        </div>
                      </div>
                      <button 
                        className="btn btn-primary" 
                        style={{ width: "100%", padding: "8px", fontSize: "0.85rem" }}
                        onClick={() => handleRedeem(item.id)}
                        disabled={stats.totalSaldo < item.poin || item.stok <= 0}
                      >
                        {item.stok <= 0 ? "Stok Habis" : stats.totalSaldo >= item.poin ? "Tukarkan Koin" : "Koin Tidak Cukup"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Redemption History */}
              <div className="card">
                <h3 style={{ fontSize: "1.2rem", fontFamily: "var(--font-heading)", marginBottom: "16px" }}>Riwayat Penukaran Sembako</h3>
                {redemptions.length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Belum ada penukaran koin yang dilakukan.</p>
                ) : (
                  <div className="table-container">
                    <table className="custom-table" style={{ fontSize: "0.85rem" }}>
                      <thead>
                        <tr>
                          <th>Redeem ID</th>
                          <th>Tanggal</th>
                          <th>Barang Reward</th>
                          <th>Koin Ditukar</th>
                          <th>Status Pengambilan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {redemptions.map(red => (
                          <tr key={red.id_redemption}>
                            <td><strong>RED-{red.id_redemption}</strong></td>
                            <td>{red.tanggal}</td>
                            <td style={{ fontWeight: "bold" }}>{red.item_nama}</td>
                            <td style={{ fontWeight: "bold", color: "var(--danger)" }}>-{red.item_poin.toLocaleString("id-ID")} Koin</td>
                            <td>
                              <span className="badge badge-selesai">Siap Diambil di Kantor RT</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* 5. TAB: INFORMASI & EDUKASI */}
          {activeTab === "edu" && (
            <div className="no-print animate-fade-in">
              <div className="card">
                <h2 style={{ fontSize: "1.3rem", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Informasi & Edukasi Bank Sampah</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "28px" }}>
                  Panduan praktis pengelolaan dan pemilahan sampah rumah tangga di lingkungan RT.
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
                  <div className="card card-hoverable" style={{ padding: "20px", border: "1px solid var(--border)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <span style={{ fontSize: "2rem" }}>🗑️</span>
                      <h3 style={{ fontSize: "1.1rem", margin: "12px 0 8px 0" }}>Panduan Memilah Sampah</h3>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: "1.5" }}>
                        Pisahkan sampah menjadi Organik (sisa makanan, daun) dan Anorganik (plastik, logam, kertas, kaca) sebelum menyetorkannya ke petugas RT. Sampah yang bersih memiliki nilai koin lebih stabil.
                      </p>
                    </div>
                    <a href="https://zerowaste.id" target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ marginTop: "16px", padding: "8px", fontSize: "0.8rem", width: "100%" }}>Baca Selengkapnya</a>
                  </div>

                  <div className="card card-hoverable" style={{ padding: "20px", border: "1px solid var(--border)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <span style={{ fontSize: "2rem" }}>🍂</span>
                      <h3 style={{ fontSize: "1.1rem", margin: "12px 0 8px 0" }}>Tips Membuat Kompos RT</h3>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: "1.5" }}>
                        Manfaatkan sisa makanan dan daun kering organik untuk membuat pupuk kompos alami di rumah. Kurangi tumpukan sampah yang dikirim ke TPA dan suburkan tanaman pekarangan Anda.
                      </p>
                    </div>
                    <a href="https://sustaination.id" target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ marginTop: "16px", padding: "8px", fontSize: "0.8rem", width: "100%" }}>Baca Selengkapnya</a>
                  </div>

                  <div className="card card-hoverable" style={{ padding: "20px", border: "1px solid var(--border)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <span style={{ fontSize: "2rem" }}>🐢</span>
                      <h3 style={{ fontSize: "1.1rem", margin: "12px 0 8px 0" }}>Bahaya Sampah Plastik</h3>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: "1.5" }}>
                        Bahan plastik membutuhkan ratusan tahun untuk terurai. Mengurangi bungkus plastik sekali pakai dan mendaur ulangnya melalui EcoBank RT sangat membantu melestarikan ekosistem darat dan laut.
                      </p>
                    </div>
                    <a href="https://wwf.id" target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ marginTop: "16px", padding: "8px", fontSize: "0.8rem", width: "100%" }}>Baca Selengkapnya</a>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 6. TAB: PROFIL & SETTINGS */}
          {activeTab === "profile" && (
            <div className="no-print animate-fade-in" style={{ maxWidth: "600px" }}>
              <div className="card">
                <h2 style={{ fontSize: "1.3rem", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Pengaturan Profil Rekening</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "24px" }}>
                  Perbarui nama lengkap, alamat tinggal, nomor telepon, dan sandi akun EcoBank Anda.
                </p>

                {profileSuccess && (
                  <div className="badge badge-selesai" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "20px", borderRadius: "var(--radius-md)" }}>
                    ✅ {profileSuccess}
                  </div>
                )}
                {profileError && (
                  <div className="badge badge-pending" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "20px", borderRadius: "var(--radius-md)" }}>
                    ⚠️ {profileError}
                  </div>
                )}

                <form onSubmit={handleUpdateProfile}>
                  <div className="form-group">
                    <label className="form-label">Nomor Induk Kependudukan (NIK - Kunci KTP)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={currentUser.nik} 
                      disabled 
                      style={{ backgroundColor: "var(--bg-tertiary)", cursor: "not-allowed" }}
                    />
                    <small style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block", marginTop: "4px" }}>NIK KTP tidak dapat diubah karena merupakan nomor rekening utama.</small>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nama Lengkap Sesuai KTP</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      value={profileForm.nama}
                      onChange={(e) => setProfileForm({ ...profileForm, nama: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nomor Telepon / WhatsApp</label>
                    <input 
                      type="tel" 
                      className="form-control" 
                      value={profileForm.telp}
                      onChange={(e) => setProfileForm({ ...profileForm, telp: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Alamat Tinggal</label>
                    <textarea 
                      className="form-control" 
                      value={profileForm.alamat}
                      onChange={(e) => setProfileForm({ ...profileForm, alamat: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Ubah Kata Sandi (Password)</label>
                    <input 
                      type="password" 
                      className="form-control" 
                      placeholder="Masukkan sandi baru jika ingin diubah"
                      value={profileForm.password}
                      onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "12px" }}>Simpan Perubahan</button>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
