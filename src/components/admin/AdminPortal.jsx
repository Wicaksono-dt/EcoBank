import React, { useState, useEffect } from "react";
import { 
  loginUser, 
  getTransactions, 
  getCategories, 
  getCitizens, 
  getOfficers, 
  verifyTransaction, 
  deleteTransaction, 
  addCategory, 
  updateCategoryPrice, 
  deleteCategory,
  registerOfficer,
  adjustCitizenBalance,
  getRewardItems,
  updateRewardStock,
  getPickups,
  getRedemptions
} from "../../utils/db";
import InvoicePrint from "../shared/InvoicePrint";

export default function AdminPortal({ currentUser, onLoginSuccess, onLogout }) {
  // Auth states
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [authError, setAuthError] = useState("");

  // Portal states
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard, transactions, categories, users, report
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);

  // Pickups & Rewards states
  const [pickups, setPickups] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);

  // New Category Form states
  const [newCat, setNewCat] = useState({ kategori: "", harga_per_kg: "", foto: "", keterangan: "" });
  const [catError, setCatError] = useState("");
  const [catSuccess, setCatSuccess] = useState("");
  const [editingPrice, setEditingPrice] = useState({ id: "", price: "" });

  // Officer Registration form states
  const [newOfficer, setNewOfficer] = useState({ nama: "", username: "", password: "", telp: "", level: "petugas" });
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  // Balance adjustment states
  const [adjustBalance, setAdjustBalance] = useState({ nik: "", amount: "" });

  // Sub-report state inside the "report" tab
  const [activeReportTab, setActiveReportTab] = useState("sampah_masuk"); // sampah_masuk, penjemputan, koin_flow, penukaran_reward, stok_reward
  const [editingStock, setEditingStock] = useState({ id: "", stock: "" });

  useEffect(() => {
    loadData();
  }, [currentUser, activeTab]);

  const loadData = async () => {
    const listTx = await getTransactions();
    const listCats = await getCategories();
    const listCits = await getCitizens();
    const listOfficers = await getOfficers();
    const listPickups = await getPickups();
    const listRewards = await getRewardItems();
    const listRedemptions = await getRedemptions();

    setTransactions(listTx);
    setCategories(listCats);
    setCitizens(listCits);
    setOfficers(listOfficers);
    setPickups(listPickups);
    setRewards(listRewards);
    setRedemptions(listRedemptions);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    const res = await loginUser(loginForm.username, loginForm.password, "admin");
    if (res.success) {
      if (res.user.role === "admin") {
        onLoginSuccess(res.user);
        setLoginForm({ username: "", password: "" });
      } else {
        setAuthError("Akses ditolak! Anda terdaftar sebagai petugas lapangan biasa.");
      }
    } else {
      setAuthError(res.message);
    }
  };

  const handleVerifyTx = async (id) => {
    await verifyTransaction(id);
    await loadData();
  };

  const handleDeleteTx = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin membatalkan/menghapus transaksi ini? Saldo koin warga akan disesuaikan jika transaksi ini sebelumnya berhasil.")) {
      await deleteTransaction(id);
      await loadData();
      if (selectedTx && selectedTx.id_transaksi === id) {
        setSelectedTx(null);
      }
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setCatError("");
    setCatSuccess("");

    if (newCat.kategori.trim() === "" || newCat.harga_per_kg.trim() === "") {
      setCatError("Kategori dan harga tidak boleh kosong!");
      return;
    }

    await addCategory(newCat.kategori, newCat.harga_per_kg, newCat.foto, newCat.keterangan);
    setCatSuccess("Kategori sampah baru berhasil ditambahkan!");
    setNewCat({ kategori: "", harga_per_kg: "", foto: "", keterangan: "" });
    await loadData();
  };

  const handleUpdatePrice = async (id) => {
    if (editingPrice.price.trim() === "") return;
    await updateCategoryPrice(id, editingPrice.price);
    setEditingPrice({ id: "", price: "" });
    await loadData();
  };

  const handleDeleteCategory = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus kategori sampah ini?")) {
      await deleteCategory(id);
      await loadData();
    }
  };

  const handleRegisterOfficer = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    if (newOfficer.nama.trim() === "" || newOfficer.username.trim() === "" || newOfficer.password.trim() === "") {
      setRegError("Semua kolom nama, username, dan password wajib diisi!");
      return;
    }

    const res = await registerOfficer(
      newOfficer.nama,
      newOfficer.username,
      newOfficer.password,
      newOfficer.telp,
      newOfficer.level
    );

    if (res.success) {
      setRegSuccess(`Akun ${newOfficer.level === "admin" ? "Admin" : "Petugas"} baru berhasil dibuat!`);
      setNewOfficer({ nama: "", username: "", password: "", telp: "", level: "petugas" });
      await loadData();
    } else {
      setRegError(res.message);
    }
  };

  const handleAdjustBalanceSubmit = async (e) => {
    e.preventDefault();
    if (!adjustBalance.nik || !adjustBalance.amount) return;
    
    await adjustCitizenBalance(adjustBalance.nik, parseInt(adjustBalance.amount));
    alert("Saldo koin warga berhasil disesuaikan!");
    setAdjustBalance({ nik: "", amount: "" });
    await loadData();
  };

  // Stock editor handler
  const handleUpdateStock = async (itemId) => {
    if (editingStock.stock.trim() === "") return;
    const count = parseInt(editingStock.stock);
    if (isNaN(count) || count < 0) {
      alert("Stok tidak boleh negatif!");
      return;
    }

    await updateRewardStock(itemId, count);
    setEditingStock({ id: "", stock: "" });
    await loadData();
  };

  // Helper Name
  const getCitizenName = (nik) => {
    const c = citizens.find(cit => cit.nik === nik);
    return c ? c.nama : "Warga Anonim";
  };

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

  // Stats for Dashboard charts
  const getCategoryStats = () => {
    return categories.map(cat => {
      const weight = transactions.filter(t => t.id_kategori === cat.id).reduce((acc, c) => acc + c.berat_kg, 0);
      return { category: cat.kategori, weight };
    });
  };

  const getStatusStats = () => {
    const totalWeight = transactions.reduce((acc, c) => acc + c.berat_kg, 0);
    const totalPayout = transactions.reduce((acc, c) => acc + c.total_harga, 0);
    const pendingTx = transactions.filter(t => t.status === "proses").length;
    const successTx = transactions.filter(t => t.status === "berhasil").length;
    return { totalWeight, totalPayout, pendingTx, successTx };
  };

  // LOGIN GATE
  if (!currentUser) {
    return (
      <div className="split-login-container animate-fade-in" style={{ width: "100%" }}>
        {/* Left Green Branding Panel */}
        <div className="split-login-left">
          <div className="split-login-left-content">
            <span style={{ fontSize: "4.5rem" }}>🍃</span>
            <h1 style={{ fontSize: "3.5rem", color: "#ffffff", fontWeight: "950" }}>EcoBank</h1>
            <p style={{ fontSize: "1.25rem", color: "#e6fcf5" }}>Mari Mulai Langkah Kecil Perubahan Hijau.</p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="split-login-right">
          <div className="card" style={{ width: "100%", maxWidth: "420px", padding: "40px 32px" }}>
            <div style={{ textAlign: "center", marginBottom: "32px" }}>
              <span style={{ fontSize: "3rem" }}>🛡️</span>
              <h2 style={{ fontSize: "1.75rem", fontFamily: "var(--font-heading)", marginTop: "12px" }}>Portal Administrator</h2>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                Silakan masuk dengan kredensial administrator EcoBank Anda.
              </p>
            </div>

            {authError && (
              <div className="badge badge-pending" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "20px", borderRadius: "var(--radius-md)" }}>
                ⚠️ {authError}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Username / Telepon Admin</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Masukkan username atau no telp"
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
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard animate-fade-in" style={{ padding: "0 0 80px 0" }}>
      
      {/* Detail Invoice Overlay */}
      {selectedTx && (
        <div className="no-print" style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, overflowY: "auto", padding: "20px" }}>
          <InvoicePrint 
            transaction={selectedTx} 
            citizenName={getCitizenName(selectedTx.nik)} 
            onClose={() => setSelectedTx(null)} 
          />
        </div>
      )}

      {/* Navigation Top Bar */}
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 48px", borderBottom: "1.5px solid var(--border)", backgroundColor: "var(--bg-secondary)", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontFamily: "var(--font-heading)", display: "flex", alignItems: "center", gap: "8px", color: "var(--primary-dark)" }}>
            <span>🍃</span> EcoBank Admin Control Panel
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Administrator RT: <strong>{currentUser.nama_petugas}</strong></p>
        </div>
        <button className="btn btn-danger" style={{ padding: "8px 16px" }} onClick={onLogout}>Keluar Portal</button>
      </div>

      <div className="dashboard-layout animate-slide-up">
        {/* Sidebar Left */}
        <aside className="sidebar no-print">
          <button className={`sidebar-link ${activeTab === "dashboard" ? "active" : ""}`} onClick={() => setActiveTab("dashboard")}>
            📊 Dashboard
          </button>
          <button className={`sidebar-link ${activeTab === "transactions" ? "active" : ""}`} onClick={() => setActiveTab("transactions")}>
            ♻️ Kelola Setoran
          </button>
          <button className={`sidebar-link ${activeTab === "categories" ? "active" : ""}`} onClick={() => setActiveTab("categories")}>
            🏷️ Kategori & Harga
          </button>
          <button className={`sidebar-link ${activeTab === "users" ? "active" : ""}`} onClick={() => setActiveTab("users")}>
            👥 Kelola User
          </button>
          <button className={`sidebar-link ${activeTab === "report" ? "active" : ""}`} onClick={() => setActiveTab("report")}>
            📑 Laporan & Monitoring
          </button>
        </aside>

        {/* Content Right */}
        <div className="dashboard-content">

          {/* 1. TAB: DASHBOARD OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className="no-print animate-fade-in">
              {/* Quick Stats Grid */}
              <div className="stats-grid">
                <div className="card stat-card" style={{ borderLeftColor: "var(--primary)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Total Berat Sampah</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{getStatusStats().totalWeight.toFixed(1)} Kg</h2>
                  </div>
                  <div className="stat-icon stat-icon-green">♻️</div>
                </div>
                <div className="card stat-card" style={{ borderLeftColor: "var(--secondary)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Koin Disirkulasikan</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{getStatusStats().totalPayout.toLocaleString("id-ID")} Koin</h2>
                  </div>
                  <div className="stat-icon stat-icon-blue">🪙</div>
                </div>
                <div className="card stat-card" style={{ borderLeftColor: "var(--warning)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Nasabah Terdaftar</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{citizens.length} Nasabah</h2>
                  </div>
                  <div className="stat-icon stat-icon-yellow">👥</div>
                </div>
                <div className="card stat-card" style={{ borderLeftColor: "var(--danger)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Setoran Pending</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{getStatusStats().pendingTx} Transaksi</h2>
                  </div>
                  <div className="stat-icon stat-icon-red">⏳</div>
                </div>
              </div>

              {/* Charts section */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "32px", marginTop: "32px" }}>
                
                {/* Category Chart (Pure SVG / CSS representation) */}
                <div className="card">
                  <h3 style={{ fontSize: "1.2rem", marginBottom: "24px", borderBottom: "1px solid var(--border)", paddingBottom: "12px" }}>Berat Sampah Berdasarkan Kategori</h3>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {getCategoryStats().map(item => {
                      const maxVal = Math.max(...getCategoryStats().map(o => o.weight), 1);
                      const percentage = (item.weight / maxVal) * 100;
                      return (
                        <div key={item.category} style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "left" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", fontWeight: "600" }}>
                            <span>{item.category}</span>
                            <span>{item.weight.toFixed(1)} Kg</span>
                          </div>
                          <div style={{ width: "100%", height: "12px", backgroundColor: "var(--bg-tertiary)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                            <div style={{ width: `${percentage}%`, height: "100%", backgroundColor: "var(--primary)", borderRadius: "var(--radius-full)", transition: "width 0.8s ease-in-out" }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Status Ring Chart */}
                <div className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <h3 style={{ fontSize: "1.2rem", marginBottom: "24px", borderBottom: "1px solid var(--border)", paddingBottom: "12px" }}>Verifikasi Transaksi</h3>
                  </div>

                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "40px", flexWrap: "wrap", padding: "20px 0" }}>
                    
                    <div style={{ position: "relative", width: "160px", height: "160px" }}>
                      <svg width="100%" height="100%" viewBox="0 0 42 42">
                        <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="var(--bg-tertiary)" strokeWidth="4"></circle>
                        {(() => {
                          const totalTx = transactions.length;
                          if (totalTx === 0) return null;
                          const successPct = (getStatusStats().successTx / totalTx) * 100;
                          const pendingPct = (getStatusStats().pendingTx / totalTx) * 100;
                          return (
                            <>
                              <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="var(--success)" strokeWidth="4" 
                                strokeDasharray={`${successPct} ${100 - successPct}`} 
                                strokeDashoffset="25">
                              </circle>
                              <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="var(--warning)" strokeWidth="4" 
                                strokeDasharray={`${pendingPct} ${100 - pendingPct}`} 
                                strokeDashoffset={`${25 - successPct}`}>
                              </circle>
                            </>
                          );
                        })()}
                      </svg>
                      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center" }}>
                        <p style={{ fontSize: "1.75rem", fontWeight: "bold", fontFamily: "var(--font-heading)" }}>
                          {(() => {
                            const total = transactions.length;
                            if (total === 0) return "0%";
                            return Math.round((getStatusStats().successTx / total) * 100) + "%";
                          })()}
                        </p>
                        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "bold" }}>VALID</p>
                      </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "12px", textAlign: "left" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "var(--success)" }}></div>
                        <span style={{ fontSize: "0.9rem", fontWeight: "600" }}>Valid ({getStatusStats().successTx})</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: "var(--warning)" }}></div>
                        <span style={{ fontSize: "0.9rem", fontWeight: "600" }}>Pending ({getStatusStats().pendingTx})</span>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 2. TAB: TRANSACTIONS MANAGEMENT */}
          {activeTab === "transactions" && (
            <div className="no-print card animate-fade-in">
              <h2 style={{ fontSize: "1.3rem", fontFamily: "var(--font-heading)", marginBottom: "8px" }}>Kelola Setoran Warga</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "24px" }}>
                Verifikasi setoran yang masih pending untuk menyalurkan koin warga, cetak struk nota, atau hapus transaksi.
              </p>

              {transactions.length === 0 ? (
                <div style={{ padding: "60px", textAlign: "center", color: "var(--text-muted)" }}>
                  <span style={{ fontSize: "2.5rem" }}>📂</span>
                  <p style={{ marginTop: "12px", fontSize: "0.95rem" }}>Belum ada transaksi terdaftar.</p>
                </div>
              ) : (
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Invoice ID</th>
                        <th>Tanggal</th>
                        <th>Nasabah (Warga)</th>
                        <th>NIK Warga</th>
                        <th>Kategori Sampah</th>
                        <th>Berat</th>
                        <th>Koin</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map(tx => (
                        <tr key={tx.id_transaksi}>
                          <td><strong>INV-{tx.id_transaksi}</strong></td>
                          <td style={{ whiteSpace: "nowrap" }}>{tx.tanggal}</td>
                          <td style={{ fontWeight: "600" }}>{getCitizenName(tx.nik)}</td>
                          <td><code>{tx.nik}</code></td>
                          <td style={{ fontWeight: "bold", color: "var(--primary-dark)" }}>{tx.kategori}</td>
                          <td>{tx.berat_kg} Kg</td>
                          <td style={{ fontWeight: "bold", color: "var(--primary-hover)" }}>{tx.total_harga.toLocaleString("id-ID")} Koin</td>
                          <td>{renderStatusBadge(tx.status)}</td>
                          <td>
                            <div style={{ display: "flex", gap: "6px" }}>
                              {tx.status === "proses" && (
                                <button className="btn btn-success" style={{ padding: "6px 12px", fontSize: "0.8rem" }} onClick={() => handleVerifyTx(tx.id_transaksi)}>Verifikasi</button>
                              )}
                              <button className="btn btn-primary" style={{ padding: "6px 12px", fontSize: "0.8rem" }} onClick={() => setSelectedTx(tx)}>Nota</button>
                              <button className="btn btn-danger" style={{ padding: "6px 12px", fontSize: "0.8rem" }} onClick={() => handleDeleteTx(tx.id_transaksi)}>Hapus</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 3. TAB: CATEGORIES MANAGEMENT */}
          {activeTab === "categories" && (
            <div className="no-print" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))", gap: "32px", alignItems: "start" }}>
              
              {/* Left Box: Add new category */}
              <div className="card">
                <h2 style={{ fontSize: "1.3rem", fontFamily: "var(--font-heading)", marginBottom: "8px" }}>Tambah Kategori Sampah</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "24px" }}>Daftarkan jenis sampah baru beserta tarif koin per kg.</p>

                {catError && (
                  <div className="badge badge-pending" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "16px", borderRadius: "var(--radius-md)" }}>
                    ⚠️ {catError}
                  </div>
                )}
                {catSuccess && (
                  <div className="badge badge-selesai" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "16px", borderRadius: "var(--radius-md)" }}>
                    ✅ {catSuccess}
                  </div>
                )}

                <form onSubmit={handleAddCategory}>
                  <div className="form-group">
                    <label className="form-label">Nama Kategori Sampah</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Contoh: Logam Tembaga"
                      value={newCat.kategori}
                      onChange={(e) => setNewCat({ ...newCat, kategori: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Harga Reward Koin / Kg</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      placeholder="Contoh: 3000"
                      value={newCat.harga_per_kg}
                      onChange={(e) => setNewCat({ ...newCat, harga_per_kg: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Keterangan Deskripsi</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Contoh: Kabel, tembaga bakar, dll"
                      value={newCat.keterangan}
                      onChange={(e) => setNewCat({ ...newCat, keterangan: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">URL Foto Kategori</label>
                    <input 
                      type="url" 
                      className="form-control" 
                      placeholder="Masukkan link gambar ilustrasi"
                      value={newCat.foto}
                      onChange={(e) => setNewCat({ ...newCat, foto: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Tambah Kategori</button>
                </form>
              </div>

              {/* Right Box: Roster Table */}
              <div className="card">
                <h2 style={{ fontSize: "1.3rem", fontFamily: "var(--font-heading)", marginBottom: "8px" }}>Daftar Harga Sampah (RT Catalog)</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Daftar tarif nilai koin penimbangan per Kg.</p>

                <div className="table-container">
                  <table className="custom-table" style={{ fontSize: "0.85rem" }}>
                    <thead>
                      <tr>
                        <th>Jenis Sampah</th>
                        <th>Tarif Koin</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map(cat => (
                        <tr key={cat.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <img src={cat.foto} alt={cat.kategori} style={{ width: "30px", height: "30px", objectFit: "cover", borderRadius: "3px" }} />
                              <strong style={{ color: "var(--primary-dark)" }}>{cat.kategori}</strong>
                            </div>
                          </td>
                          <td>
                            {editingPrice.id === cat.id.toString() ? (
                              <div style={{ display: "flex", gap: "4px" }}>
                                <input 
                                  type="number" 
                                  className="form-control" 
                                  style={{ padding: "4px 8px", width: "80px", height: "30px" }}
                                  value={editingPrice.price}
                                  onChange={(e) => setEditingPrice({ ...editingPrice, price: e.target.value })}
                                />
                                <button className="btn btn-primary" style={{ padding: "4px 8px", fontSize: "0.75rem" }} onClick={() => handleUpdatePrice(cat.id)}>Ok</button>
                              </div>
                            ) : (
                              <span style={{ fontWeight: "bold", color: "var(--primary-hover)" }}>
                                {cat.harga_per_kg.toLocaleString("id-ID")} Koin/Kg
                              </span>
                            )}
                          </td>
                          <td>
                            <div style={{ display: "flex", gap: "4px" }}>
                              <button 
                                className="btn btn-secondary" 
                                style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                                onClick={() => setEditingPrice({ id: cat.id.toString(), price: cat.harga_per_kg.toString() })}
                              >
                                Edit
                              </button>
                              <button 
                                className="btn btn-danger" 
                                style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                                onClick={() => handleDeleteCategory(cat.id)}
                              >
                                X
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* 4. TAB: USERS MANAGEMENT */}
          {activeTab === "users" && (
            <div className="no-print" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))", gap: "32px", alignItems: "start" }}>
              
              {/* Roster lists left */}
              <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
                {/* Warga */}
                <div className="card">
                  <h2 style={{ fontSize: "1.3rem", fontFamily: "var(--font-heading)", marginBottom: "16px" }}>Roster Nasabah Warga</h2>
                  <div className="table-container" style={{ maxHeight: "250px", overflowY: "auto" }}>
                    <table className="custom-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Nama</th>
                          <th>NIK</th>
                          <th>Saldo Koin</th>
                        </tr>
                      </thead>
                      <tbody>
                        {citizens.map(c => (
                          <tr key={c.nik}>
                            <td style={{ fontWeight: "bold" }}>{c.nama}</td>
                            <td><code>{c.nik}</code></td>
                            <td style={{ fontWeight: "800", color: "var(--primary-hover)" }}>{c.saldo.toLocaleString("id-ID")} Koin</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Petugas */}
                <div className="card">
                  <h2 style={{ fontSize: "1.3rem", fontFamily: "var(--font-heading)", marginBottom: "16px" }}>Daftar Petugas & Admin</h2>
                  <div className="table-container" style={{ maxHeight: "250px", overflowY: "auto" }}>
                    <table className="custom-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Nama</th>
                          <th>Username</th>
                          <th>Level</th>
                        </tr>
                      </thead>
                      <tbody>
                        {officers.map(o => (
                          <tr key={o.id_petugas}>
                            <td style={{ fontWeight: "bold" }}>{o.nama_petugas}</td>
                            <td><code>{o.username}</code></td>
                            <td><span className={`badge ${o.level === "admin" ? "badge-selesai" : "badge-proses"}`}>{o.level}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Action Forms right */}
              <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
                {/* Add new officer */}
                <div className="card">
                  <h2 style={{ fontSize: "1.3rem", fontFamily: "var(--font-heading)", marginBottom: "8px" }}>Registrasi Petugas Baru</h2>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Daftarkan akun admin atau petugas lapangan baru.</p>

                  {regError && <div className="badge badge-pending" style={{ display: "block", marginBottom: "16px" }}>⚠️ {regError}</div>}
                  {regSuccess && <div className="badge badge-selesai" style={{ display: "block", marginBottom: "16px" }}>✅ {regSuccess}</div>}

                  <form onSubmit={handleRegisterOfficer}>
                    <div className="form-group">
                      <label className="form-label">Nama Lengkap Petugas</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={newOfficer.nama}
                        onChange={(e) => setNewOfficer({ ...newOfficer, nama: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Username</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={newOfficer.username}
                        onChange={(e) => setNewOfficer({ ...newOfficer, username: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Kata Sandi</label>
                      <input 
                        type="password" 
                        className="form-control" 
                        value={newOfficer.password}
                        onChange={(e) => setNewOfficer({ ...newOfficer, password: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">No. Telepon / HP</label>
                      <input 
                        type="tel" 
                        className="form-control" 
                        placeholder="Contoh: 0811..."
                        value={newOfficer.telp}
                        onChange={(e) => setNewOfficer({ ...newOfficer, telp: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Level Otoritas</label>
                      <select 
                        className="form-control form-select"
                        value={newOfficer.level}
                        onChange={(e) => setNewOfficer({ ...newOfficer, level: e.target.value })}
                      >
                        <option value="petugas">Petugas Lapangan RT</option>
                        <option value="admin">Administrator Sistem RT</option>
                      </select>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Daftar Akun Staf</button>
                  </form>
                </div>

                {/* Adjust citizen points/balance directly */}
                <div className="card">
                  <h2 style={{ fontSize: "1.3rem", fontFamily: "var(--font-heading)", marginBottom: "8px" }}>Penyesuaian Koin Manual</h2>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Tambah atau kurangi saldo koin warga secara langsung (rekonsiliasi).</p>

                  <form onSubmit={handleAdjustBalanceSubmit}>
                    <div className="form-group">
                      <label className="form-label">Pilih Nasabah (Warga)</label>
                      <select 
                        className="form-control form-select"
                        value={adjustBalance.nik}
                        onChange={(e) => setAdjustBalance({ ...adjustBalance, nik: e.target.value })}
                        required
                      >
                        <option value="">-- Pilih Warga --</option>
                        {citizens.map(c => (
                          <option key={c.nik} value={c.nik}>{c.nama} - NIK: {c.nik}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Jumlah Koin (Gunakan tanda minus untuk mengurangi)</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        placeholder="Contoh: 5000 atau -3000"
                        value={adjustBalance.amount}
                        onChange={(e) => setAdjustBalance({ ...adjustBalance, amount: e.target.value })}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Sesuaikan Saldo Koin</button>
                  </form>
                </div>
              </div>

            </div>
          )}

          {/* 5. TAB: LAPORAN & MONITORING (FLOWCHART USAGE) */}
          {activeTab === "report" && (
            <div className="no-print animate-fade-in">
              
              {/* Laporan Sub-tab Navigation */}
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", borderBottom: "2px solid var(--border)", paddingBottom: "12px", marginBottom: "24px" }}>
                <button 
                  className={`btn ${activeReportTab === "sampah_masuk" ? "btn-primary" : "btn-secondary"}`}
                  style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                  onClick={() => setActiveReportTab("sampah_masuk")}
                >
                  📈 Laporan Sampah Masuk
                </button>
                <button 
                  className={`btn ${activeReportTab === "penjemputan" ? "btn-primary" : "btn-secondary"}`}
                  style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                  onClick={() => setActiveReportTab("penjemputan")}
                >
                  🚛 Laporan Penjemputan
                </button>
                <button 
                  className={`btn ${activeReportTab === "koin_flow" ? "btn-primary" : "btn-secondary"}`}
                  style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                  onClick={() => setActiveReportTab("koin_flow")}
                >
                  🪙 Laporan Koin In/Out
                </button>
                <button 
                  className={`btn ${activeReportTab === "penukaran_reward" ? "btn-primary" : "btn-secondary"}`}
                  style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                  onClick={() => setActiveReportTab("penukaran_reward")}
                >
                  🎁 Laporan Penukaran Reward
                </button>
                <button 
                  className={`btn ${activeReportTab === "stok_reward" ? "btn-primary" : "btn-secondary"}`}
                  style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                  onClick={() => setActiveReportTab("stok_reward")}
                >
                  📦 Laporan Stok Reward
                </button>
              </div>

              {/* Sub-report content */}
              <div className="card">

                {/* 5a. LAPORAN SAMPAH MASUK */}
                {activeReportTab === "sampah_masuk" && (
                  <div>
                    <h3 style={{ fontSize: "1.2rem", marginBottom: "8px" }}>Laporan Berat Sampah & Alokasi Koin</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Rekapitulasi kuantitas sampah masuk berdasarkan kategori.</p>

                    <div className="table-container">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Kategori Sampah</th>
                            <th>Total Penimbangan (Kg)</th>
                            <th>Nilai Acuan</th>
                            <th>Total Koin Dialokasikan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {categories.map(cat => {
                            const successTxs = transactions.filter(t => t.id_kategori === cat.id && t.status === "berhasil");
                            const totalWeightCat = successTxs.reduce((acc, c) => acc + c.berat_kg, 0);
                            const totalKoinCat = successTxs.reduce((acc, c) => acc + c.total_harga, 0);
                            return (
                              <tr key={cat.id}>
                                <td style={{ fontWeight: "bold" }}>{cat.kategori}</td>
                                <td>{totalWeightCat.toFixed(1)} Kg</td>
                                <td>{cat.harga_per_kg} Koin/Kg</td>
                                <td style={{ fontWeight: "bold", color: "var(--primary-hover)" }}>{totalKoinCat.toLocaleString("id-ID")} Koin</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5b. LAPORAN PENJEMPUTAN */}
                {activeReportTab === "penjemputan" && (
                  <div>
                    <h3 style={{ fontSize: "1.2rem", marginBottom: "8px" }}>Laporan Request Penjemputan Sampah</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Log penjemputan sampah warga oleh staf RT.</p>

                    {pickups.length === 0 ? (
                      <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Belum ada penjemputan terdaftar.</p>
                    ) : (
                      <div className="table-container">
                        <table className="custom-table" style={{ fontSize: "0.85rem" }}>
                          <thead>
                            <tr>
                              <th>ID Jemput</th>
                              <th>Nama Nasabah</th>
                              <th>Jadwal Penjemputan</th>
                              <th>Alamat Rumah</th>
                              <th>Sampah Catatan</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {pickups.map(p => (
                              <tr key={p.id_pickup}>
                                <td><strong>JMP-{p.id_pickup}</strong></td>
                                <td style={{ fontWeight: "bold" }}>{getCitizenName(p.nik)}</td>
                                <td>{p.tanggal} - Jam {p.waktu}</td>
                                <td style={{ whiteSpace: "normal" }}>{p.alamat}</td>
                                <td>{p.kategori}</td>
                                <td>{renderPickupBadge(p.status)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* 5c. LAPORAN KOIN IN/OUT */}
                {activeReportTab === "koin_flow" && (
                  <div>
                    <h3 style={{ fontSize: "1.2rem", marginBottom: "8px" }}>Laporan Arus Distribusi Koin RT</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Log sirkulasi koin: masuk dari setoran sampah (+Koin) dan keluar dari tukar sembako (-Koin).</p>

                    <div className="table-container">
                      <table className="custom-table" style={{ fontSize: "0.85rem" }}>
                        <thead>
                          <tr>
                            <th>Waktu/Tanggal</th>
                            <th>Nasabah (Warga)</th>
                            <th>Aktivitas Transaksi</th>
                            <th>Keterangan</th>
                            <th>Aliran Koin</th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* Map deposits */}
                          {transactions.filter(t => t.status === "berhasil").map(tx => (
                            <tr key={`tx-${tx.id_transaksi}`}>
                              <td>{tx.tanggal}</td>
                              <td style={{ fontWeight: "bold" }}>{getCitizenName(tx.nik)}</td>
                              <td><span className="badge badge-selesai">Setor Sampah</span></td>
                              <td>Setor {tx.kategori} ({tx.berat_kg} Kg) via INV-{tx.id_transaksi}</td>
                              <td style={{ fontWeight: "bold", color: "var(--primary-hover)" }}>+{tx.total_harga.toLocaleString("id-ID")} Koin</td>
                            </tr>
                          ))}
                          {/* Map redemptions */}
                          {redemptions.map(red => (
                            <tr key={`red-${red.id_redemption}`}>
                              <td>{red.tanggal}</td>
                              <td style={{ fontWeight: "bold" }}>{getCitizenName(red.nik)}</td>
                              <td><span className="badge badge-pending">Tukar Sembako</span></td>
                              <td>Tukar reward {red.item_nama} via RED-{red.id_redemption}</td>
                              <td style={{ fontWeight: "bold", color: "var(--danger)" }}>-{red.item_poin.toLocaleString("id-ID")} Koin</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5d. LAPORAN PENUKARAN REWARD */}
                {activeReportTab === "penukaran_reward" && (
                  <div>
                    <h3 style={{ fontSize: "1.2rem", marginBottom: "8px" }}>Laporan Penukaran Hadiah Warga</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Log klaim sembako/hadiah nasabah menggunakan koin.</p>

                    {redemptions.length === 0 ? (
                      <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Belum ada penukaran hadiah.</p>
                    ) : (
                      <div className="table-container">
                        <table className="custom-table" style={{ fontSize: "0.85rem" }}>
                          <thead>
                            <tr>
                              <th>Redeem ID</th>
                              <th>Tanggal Klaim</th>
                              <th>Nama Nasabah</th>
                              <th>Barang Hadiah</th>
                              <th>Nilai Koin Penukaran</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {redemptions.map(red => (
                              <tr key={red.id_redemption}>
                                <td><strong>RED-{red.id_redemption}</strong></td>
                                <td>{red.tanggal}</td>
                                <td style={{ fontWeight: "bold" }}>{getCitizenName(red.nik)}</td>
                                <td>{red.item_nama}</td>
                                <td style={{ fontWeight: "bold", color: "var(--danger)" }}>{red.item_poin.toLocaleString("id-ID")} Koin</td>
                                <td><span className="badge badge-selesai">Siap Diambil di RT</span></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* 5e. LAPORAN STOK REWARD & STOCK CONTROL */}
                {activeReportTab === "stok_reward" && (
                  <div>
                    <h3 style={{ fontSize: "1.2rem", marginBottom: "8px" }}>Manajemen Stok & Ketersediaan Barang Reward</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Kendalikan ketersediaan sembako dan elektronik penukaran koin EcoBank RT.</p>

                    <div className="table-container">
                      <table className="custom-table" style={{ fontSize: "0.85rem" }}>
                        <thead>
                          <tr>
                            <th>Barang Sembako/Hadiah</th>
                            <th>Kategori</th>
                            <th>Tarif Koin</th>
                            <th>Stok Ketersediaan</th>
                            <th>Pengaturan Stok</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rewards.map(item => (
                            <tr key={item.id}>
                              <td>
                                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                  <img src={item.foto} alt={item.nama} style={{ width: "35px", height: "35px", objectFit: "cover", borderRadius: "3px" }} />
                                  <strong style={{ color: "var(--text-primary)" }}>{item.nama}</strong>
                                </div>
                              </td>
                              <td>{item.kategori}</td>
                              <td>{item.poin.toLocaleString("id-ID")} Koin</td>
                              <td>
                                <span className={`badge ${item.stok > 0 ? "badge-selesai" : "badge-pending"}`} style={{ fontSize: "0.8rem" }}>
                                  {item.stok} unit
                                </span>
                              </td>
                              <td>
                                {editingStock.id === item.id.toString() ? (
                                  <div style={{ display: "flex", gap: "6px" }}>
                                    <input 
                                      type="number"
                                      className="form-control"
                                      style={{ padding: "4px 8px", width: "70px", height: "30px" }}
                                      value={editingStock.stock}
                                      onChange={(e) => setEditingStock({ ...editingStock, stock: e.target.value })}
                                    />
                                    <button className="btn btn-primary" style={{ padding: "4px 8px", fontSize: "0.7rem" }} onClick={() => handleUpdateStock(item.id)}>Simpan</button>
                                  </div>
                                ) : (
                                  <button 
                                    className="btn btn-secondary" 
                                    style={{ padding: "4px 8px", fontSize: "0.7rem" }}
                                    onClick={() => setEditingStock({ id: item.id.toString(), stock: item.stok.toString() })}
                                  >
                                    Ubah Stok
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
