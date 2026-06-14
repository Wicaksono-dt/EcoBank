import React, { useState, useEffect } from "react";
import { 
  loginUser, 
  getTransactions, 
  getCategories, 
  getCitizens, 
  createTransaction,
  deleteTransaction,
  getPickups,
  confirmPickup,
  completePickupAndDeposit
} from "../../utils/db";
import InvoicePrint from "../shared/InvoicePrint";

export default function PetugasPortal({ currentUser, onLoginSuccess, onLogout }) {
  // Auth states
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [authError, setAuthError] = useState("");

  // Portal data states
  const [activeTab, setActiveTab] = useState("intake"); // intake, pickups, citizens
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  
  // Pickups list & popup states
  const [pickups, setPickups] = useState([]);
  const [weighingPickup, setWeighingPickup] = useState(null); // Selected pickup object for weighing popup
  const [weighForm, setWeighForm] = useState({ id_kategori: "", berat_kg: "" });
  const [weighPrice, setWeighPrice] = useState(0);

  // Search citizen state
  const [searchCitizen, setSearchCitizen] = useState("");

  // Form states
  const [newTx, setNewTx] = useState({
    nik: "",
    id_kategori: "",
    berat_kg: "",
    status: "berhasil"
  });
  const [calculatedPrice, setCalculatedPrice] = useState(0);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  useEffect(() => {
    loadData();
  }, [currentUser]);

  // Recalculate price for manual setoran
  useEffect(() => {
    if (newTx.id_kategori && newTx.berat_kg) {
      const cat = categories.find(c => c.id === parseInt(newTx.id_kategori));
      if (cat) {
        const total = parseFloat(newTx.berat_kg) * cat.harga_per_kg;
        setCalculatedPrice(Math.round(total));
      } else {
        setCalculatedPrice(0);
      }
    } else {
      setCalculatedPrice(0);
    }
  }, [newTx.id_kategori, newTx.berat_kg, categories]);

  // Recalculate price for pickup weighing popup
  useEffect(() => {
    if (weighForm.id_kategori && weighForm.berat_kg) {
      const cat = categories.find(c => c.id === parseInt(weighForm.id_kategori));
      if (cat) {
        const total = parseFloat(weighForm.berat_kg) * cat.harga_per_kg;
        setWeighPrice(Math.round(total));
      } else {
        setWeighPrice(0);
      }
    } else {
      setWeighPrice(0);
    }
  }, [weighForm.id_kategori, weighForm.berat_kg, categories]);

  const loadData = async () => {
    const listTx = await getTransactions();
    const listCats = await getCategories();
    const listCits = await getCitizens();
    const listPickups = await getPickups();

    setTransactions(listTx);
    setCategories(listCats);
    setCitizens(listCits);
    setPickups(listPickups);

    // Set default category in manual form
    if (listCats.length > 0 && !newTx.id_kategori) {
      setNewTx(prev => ({ ...prev, id_kategori: listCats[0].id.toString() }));
    }
    // Set default citizen in manual form
    if (listCits.length > 0 && !newTx.nik) {
      setNewTx(prev => ({ ...prev, nik: listCits[0].nik }));
    }
    // Set default category in pickup weighing form
    if (listCats.length > 0 && !weighForm.id_kategori) {
      setWeighForm(prev => ({ ...prev, id_kategori: listCats[0].id.toString() }));
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    const res = await loginUser(loginForm.username, loginForm.password, "petugas");
    if (res.success) {
      if (res.user.role === "petugas" || res.user.role === "admin") {
        onLoginSuccess(res.user);
        setLoginForm({ username: "", password: "" });
      } else {
        setAuthError("Akses ditolak! Kredensial warga tidak dapat masuk ke portal petugas.");
      }
    } else {
      setAuthError(res.message);
    }
  };

  const handleSubmitTransaction = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!newTx.nik || !newTx.id_kategori || !newTx.berat_kg) {
      setFormError("Semua field formulir wajib diisi!");
      return;
    }

    const weightNum = parseFloat(newTx.berat_kg);
    if (isNaN(weightNum) || weightNum <= 0) {
      setFormError("Berat sampah harus bernilai lebih dari 0!");
      return;
    }

    const created = await createTransaction(
      newTx.nik,
      parseInt(newTx.id_kategori),
      weightNum,
      calculatedPrice,
      newTx.status
    );

    setFormSuccess(`Transaksi INV-${created.id_transaksi} berhasil dicatat!`);
    setNewTx(prev => ({
      ...prev,
      berat_kg: ""
    }));
    await loadData();
  };

  const handleConfirmPickupSchedule = async (id) => {
    await confirmPickup(id);
    await loadData();
  };

  const handleOpenWeighingModal = (pickup) => {
    setWeighingPickup(pickup);
    setWeighForm({
      id_kategori: categories.length > 0 ? categories[0].id.toString() : "",
      berat_kg: ""
    });
  };

  const handleSubmitWeighing = async (e) => {
    e.preventDefault();
    if (!weighingPickup || !weighForm.id_kategori || !weighForm.berat_kg) return;

    const w = parseFloat(weighForm.berat_kg);
    if (isNaN(w) || w <= 0) {
      alert("Berat sampah harus lebih dari 0!");
      return;
    }

    await completePickupAndDeposit(
      weighingPickup.id_pickup,
      parseInt(weighForm.id_kategori),
      w,
      weighPrice
    );

    alert(`Penjemputan selesai! ${weighPrice.toLocaleString("id-ID")} Koin disalurkan ke nasabah.`);
    setWeighingPickup(null);
    await loadData();
  };

  const handleDeleteTx = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin membatalkan/menghapus transaksi ini?")) {
      await deleteTransaction(id);
      await loadData();
    }
  };

  // Helper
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

  // Stats
  const totalWeight = transactions.reduce((acc, c) => acc + c.berat_kg, 0);
  const totalPayout = transactions.reduce((acc, c) => acc + c.total_harga, 0);

  // Filter citizens list
  const filteredCitizens = citizens.filter(c => 
    c.nama.toLowerCase().includes(searchCitizen.toLowerCase()) || 
    c.nik.includes(searchCitizen) || 
    c.telp.includes(searchCitizen)
  );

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
              <span style={{ fontSize: "3rem" }}>👮</span>
              <h2 style={{ fontSize: "1.75rem", fontFamily: "var(--font-heading)", marginTop: "12px" }}>Portal Staf Petugas</h2>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                Silakan masuk untuk mencatat penyetoran sampah warga.
              </p>
            </div>

            {authError && (
              <div className="badge badge-pending" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "20px", borderRadius: "var(--radius-md)" }}>
                ⚠️ {authError}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Username / Telepon Petugas</label>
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

      {/* Weighing Popup overlay */}
      {weighingPickup && (
        <div className="no-print" style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div className="card" style={{ width: "100%", maxWidth: "450px", padding: "28px" }}>
            <h3 style={{ fontSize: "1.25rem", fontFamily: "var(--font-heading)", marginBottom: "8px" }}>Timbang & Konfirmasi Setoran</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "20px" }}>
              Input data berat sampah jemputan warga: <strong>{getCitizenName(weighingPickup.nik)}</strong>.
            </p>

            <form onSubmit={handleSubmitWeighing}>
              <div className="form-group">
                <label className="form-label">Pilih Kategori Sampah</label>
                <select 
                  className="form-control form-select"
                  value={weighForm.id_kategori}
                  onChange={(e) => setWeighForm({ ...weighForm, id_kategori: e.target.value })}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.kategori} ({cat.harga_per_kg} Koin/Kg)</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Berat Sampah Timbangan (Kg)</label>
                <input 
                  type="number"
                  step="0.1"
                  className="form-control"
                  placeholder="Contoh: 15.6"
                  value={weighForm.berat_kg}
                  onChange={(e) => setWeighForm({ ...weighForm, berat_kg: e.target.value })}
                  required
                />
              </div>

              {/* Price Preview Card */}
              <div style={{ backgroundColor: "var(--bg-primary)", padding: "16px", borderRadius: "var(--radius-sm)", marginBottom: "20px", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: "bold" }}>Koin Diperoleh:</span>
                <span style={{ fontSize: "1.25rem", color: "var(--primary-hover)", fontWeight: "900" }}>{weighPrice.toLocaleString("id-ID")} Koin</span>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setWeighingPickup(null)}>Batal</button>
                <button type="submit" className="btn btn-primary">Selesai & Salurkan Koin</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 48px", borderBottom: "1.5px solid var(--border)", backgroundColor: "var(--bg-secondary)", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontFamily: "var(--font-heading)", display: "flex", alignItems: "center", gap: "8px", color: "var(--primary-dark)" }}>
            <span>🍃</span> EcoBank Petugas Panel
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Staf Petugas Lapangan RT: <strong>{currentUser.nama_petugas}</strong></p>
        </div>
        <button className="btn btn-danger" style={{ padding: "8px 16px" }} onClick={onLogout}>Keluar Portal</button>
      </div>

      <div className="dashboard-layout animate-slide-up">
        {/* Sidebar Left */}
        <aside className="sidebar no-print">
          <button 
            className={`sidebar-link ${activeTab === "intake" ? "active" : ""}`} 
            onClick={() => setActiveTab("intake")}
          >
            📝 Catat Setoran Warga
          </button>
          <button 
            className={`sidebar-link ${activeTab === "pickups" ? "active" : ""}`} 
            onClick={() => setActiveTab("pickups")}
          >
            🚛 Daftar Jemput Sampah
          </button>
          <button 
            className={`sidebar-link ${activeTab === "citizens" ? "active" : ""}`} 
            onClick={() => setActiveTab("citizens")}
          >
            👥 Daftar Nasabah Warga
          </button>
        </aside>

        {/* Content Right */}
        <div className="dashboard-content" style={{ maxWidth: "1200px", width: "100%" }}>

          {/* 1. TAB: INTAKE (MANUAL SETORAN) */}
          {activeTab === "intake" && (
            <div className="no-print animate-fade-in">
              {/* Stats row */}
              <div className="stats-grid">
                <div className="card stat-card" style={{ borderLeftColor: "var(--primary)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Total Sampah Diinput</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{totalWeight.toFixed(1)} Kg</h2>
                  </div>
                  <div className="stat-icon stat-icon-green">♻️</div>
                </div>
                <div className="card stat-card" style={{ borderLeftColor: "var(--secondary)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Total Koin Disalurkan</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{totalPayout.toLocaleString("id-ID")} Koin</h2>
                  </div>
                  <div className="stat-icon stat-icon-blue">🪙</div>
                </div>
                <div className="card stat-card" style={{ borderLeftColor: "var(--warning)" }}>
                  <div>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 700 }}>Jumlah Nasabah RT</p>
                    <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>{citizens.length} Nasabah</h2>
                  </div>
                  <div className="stat-icon stat-icon-yellow">👥</div>
                </div>
              </div>

              {/* Form & List Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "32px", alignItems: "start" }}>
                
                {/* Manual setoran form */}
                <div className="card">
                  <h2 style={{ fontSize: "1.3rem", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Catat Setoran Baru</h2>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "24px" }}>Input hasil timbangan setor sampah warga secara langsung.</p>

                  {formError && (
                    <div className="badge badge-pending" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "16px", borderRadius: "var(--radius-md)" }}>
                      ⚠️ {formError}
                    </div>
                  )}

                  {formSuccess && (
                    <div className="badge badge-selesai" style={{ display: "block", textAlign: "left", width: "100%", padding: "12px", marginBottom: "16px", borderRadius: "var(--radius-md)" }}>
                      ✅ {formSuccess}
                    </div>
                  )}

                  <form onSubmit={handleSubmitTransaction}>
                    <div className="form-group">
                      <label className="form-label">Pilih Nasabah (Warga)</label>
                      <select 
                        className="form-control form-select"
                        value={newTx.nik}
                        onChange={(e) => setNewTx({ ...newTx, nik: e.target.value })}
                        required
                      >
                        {citizens.map(cit => (
                          <option key={cit.nik} value={cit.nik}>{cit.nama} - NIK: {cit.nik}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Kategori Sampah</label>
                      <select 
                        className="form-control form-select"
                        value={newTx.id_kategori}
                        onChange={(e) => setNewTx({ ...newTx, id_kategori: e.target.value })}
                        required
                      >
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.kategori} ({cat.harga_per_kg} Koin/Kg)</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Berat Timbangan (Kg)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        className="form-control" 
                        placeholder="Contoh: 12.5"
                        value={newTx.berat_kg}
                        onChange={(e) => setNewTx({ ...newTx, berat_kg: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Status Penyetoran</label>
                      <select 
                        className="form-control form-select"
                        value={newTx.status}
                        onChange={(e) => setNewTx({ ...newTx, status: e.target.value })}
                      >
                        <option value="berhasil">Berhasil (Langsung Salurkan Koin)</option>
                        <option value="proses">Proses (Menunggu Validasi RT)</option>
                      </select>
                    </div>

                    {/* Price Preview Card */}
                    <div style={{ backgroundColor: "var(--bg-primary)", padding: "16px", borderRadius: "var(--radius-sm)", marginBottom: "20px", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "0.85rem", fontWeight: "bold" }}>Reward Koin:</span>
                      <span style={{ fontSize: "1.25rem", color: "var(--primary-hover)", fontWeight: "900" }}>{calculatedPrice.toLocaleString("id-ID")} Koin</span>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Kirim & Catat Penyetoran</button>
                  </form>
                </div>

                {/* History logs */}
                <div className="card">
                  <h2 style={{ fontSize: "1.3rem", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Riwayat Transaksi Penyetoran</h2>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Daftar aktivitas timbangan terbaru.</p>

                  <div className="table-container" style={{ maxHeight: "480px", overflowY: "auto" }}>
                    <table className="custom-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Inv</th>
                          <th>Nasabah</th>
                          <th>Kategori</th>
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
                            <td>
                              <div style={{ fontWeight: "600" }}>{getCitizenName(tx.nik)}</div>
                              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>NIK {tx.nik}</div>
                            </td>
                            <td style={{ fontWeight: "bold", color: "var(--primary-dark)" }}>{tx.kategori}</td>
                            <td>{tx.berat_kg} Kg</td>
                            <td style={{ fontWeight: "bold", color: "var(--primary-hover)" }}>{tx.total_harga.toLocaleString("id-ID")} Koin</td>
                            <td>{renderStatusBadge(tx.status)}</td>
                            <td>
                              <div style={{ display: "flex", gap: "4px" }}>
                                <button className="btn btn-secondary" style={{ padding: "4px 8px", fontSize: "0.75rem" }} onClick={() => setSelectedTx(tx)}>Nota</button>
                                <button className="btn btn-danger" style={{ padding: "4px 8px", fontSize: "0.75rem" }} onClick={() => handleDeleteTx(tx.id_transaksi)}>X</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 2. TAB: DAFTAR JEMPUT SAMPAH (FLOWCHART PATH A PENJEMPUTAN) */}
          {activeTab === "pickups" && (
            <div className="no-print card animate-fade-in">
              <h2 style={{ fontSize: "1.3rem", marginBottom: "8px", fontFamily: "var(--font-heading)" }}>Manajemen Request Jemput Sampah</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "24px" }}>
                Konfirmasi jadwal penjemputan warga, lakukan penimbangan sampah di lokasi warga, dan salurkan koin otomatis.
              </p>

              {pickups.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", textAlign: "center", padding: "40px 0" }}>Belum ada permintaan penjemputan sampah.</p>
              ) : (
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>ID Pickup</th>
                        <th>Nasabah (Warga)</th>
                        <th>Alamat Penjemputan</th>
                        <th>Jadwal Penjemputan</th>
                        <th>Catatan Sampah</th>
                        <th>Status</th>
                        <th>Aksi Petugas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pickups.map(p => (
                        <tr key={p.id_pickup}>
                          <td><strong>JMP-{p.id_pickup}</strong></td>
                          <td>
                            <div style={{ fontWeight: "bold" }}>{getCitizenName(p.nik)}</div>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>NIK {p.nik}</div>
                          </td>
                          <td style={{ whiteSpace: "normal", fontSize: "0.85rem" }}>{p.alamat}</td>
                          <td>
                            <div style={{ fontWeight: "600" }}>{p.tanggal}</div>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Jam {p.waktu} WIB</div>
                          </td>
                          <td>{p.kategori}</td>
                          <td>{renderPickupBadge(p.status)}</td>
                          <td>
                            <div style={{ display: "flex", gap: "6px" }}>
                              {p.status === "menunggu" && (
                                <button 
                                  className="btn btn-secondary" 
                                  style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                                  onClick={() => handleConfirmPickupSchedule(p.id_pickup)}
                                >
                                  Konfirmasi
                                </button>
                              )}
                              {p.status === "dikonfirmasi" && (
                                <button 
                                  className="btn btn-success" 
                                  style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                                  onClick={() => handleOpenWeighingModal(p)}
                                >
                                  Timbang Sampah
                                </button>
                              )}
                              {p.status === "diambil" && (
                                <span style={{ color: "var(--text-muted)", fontSize: "0.8rem", fontWeight: "bold" }}>Selesai</span>
                              )}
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

          {/* 3. TAB: ROSTER CITIZENS */}
          {activeTab === "citizens" && (
            <div className="no-print card animate-fade-in">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
                <div>
                  <h2 style={{ fontSize: "1.3rem", fontFamily: "var(--font-heading)" }}>Daftar Nasabah Warga RT</h2>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Data saldo koin dan alamat nasabah terdaftar di database RT.</p>
                </div>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Cari nama, NIK, atau no HP warga..." 
                  style={{ maxWidth: "300px" }}
                  value={searchCitizen}
                  onChange={(e) => setSearchCitizen(e.target.value)}
                />
              </div>

              {filteredCitizens.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", textAlign: "center", padding: "20px 0" }}>Nasabah tidak ditemukan.</p>
              ) : (
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>NIK KTP</th>
                        <th>Nama Nasabah</th>
                        <th>No Telepon</th>
                        <th>Alamat Lengkap</th>
                        <th>Saldo Tabungan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCitizens.map(cit => (
                        <tr key={cit.nik}>
                          <td><code>{cit.nik}</code></td>
                          <td style={{ fontWeight: "bold" }}>{cit.nama}</td>
                          <td>{cit.telp}</td>
                          <td style={{ whiteSpace: "normal", fontSize: "0.85rem" }}>{cit.alamat}</td>
                          <td style={{ fontWeight: "900", color: "var(--primary-hover)" }}>
                            {cit.saldo.toLocaleString("id-ID")} Koin
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
