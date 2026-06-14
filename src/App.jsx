import React, { useState, useEffect } from "react";
import { initDb, resetDb } from "./utils/db";
import WargaPortal from "./components/warga/WargaPortal";
import PetugasPortal from "./components/petugas/PetugasPortal";
import AdminPortal from "./components/admin/AdminPortal";

export default function App() {
  const [portal, setPortal] = useState("warga"); // warga, petugas, admin
  const [currentUser, setCurrentUser] = useState(null);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    // Initialize LocalStorage Database with EcoBank mock data
    initDb();

    // Load theme from localStorage
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handlePortalSwitch = (newPortal) => {
    setPortal(newPortal);
    setCurrentUser(null);
  };

  return (
    <div className="app-container">
      {/* Background blobs for Figma High-Fidelity */}
      <div className="glowing-bg-blob blob-1"></div>
      <div className="glowing-bg-blob blob-2"></div>
      <div className="glowing-bg-blob blob-3"></div>

      {/* Main Navigation Bar */}
      <nav className="main-nav no-print">
        <a href="#" className="brand" onClick={() => handlePortalSwitch("warga")}>
          <span>🍃</span> EcoBank
        </a>

        {/* Links / Actions */}
        <div className="nav-links">
          {/* Active Portal Info */}
          <span className="nav-role-badge">
            {portal === "warga" && "🙋 Portal Nasabah Warga"}
            {portal === "petugas" && "👮 Portal Staf Petugas"}
            {portal === "admin" && "🛡️ Portal Administrator"}
          </span>

          {/* Theme Toggle Button */}
          <button 
            className="btn btn-secondary btn-icon-only" 
            onClick={toggleTheme}
            title={theme === "light" ? "Aktifkan Mode Gelap" : "Aktifkan Mode Terang"}
            style={{ padding: "8px", fontSize: "1.2rem" }}
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>
        </div>
      </nav>

      {/* Main Display Area */}
      <main className="main-content">
        {portal === "warga" && (
          <WargaPortal 
            currentUser={currentUser} 
            onLoginSuccess={handleLoginSuccess} 
            onLogout={handleLogout} 
          />
        )}
        {portal === "petugas" && (
          <PetugasPortal 
            currentUser={currentUser} 
            onLoginSuccess={handleLoginSuccess} 
            onLogout={handleLogout} 
          />
        )}
        {portal === "admin" && (
          <AdminPortal 
            currentUser={currentUser} 
            onLoginSuccess={handleLoginSuccess} 
            onLogout={handleLogout} 
          />
        )}
      </main>

      {/* Floating Demo Portal Selector (no-print) */}
      <div 
        className="no-print glass DEMO-switcher" 
        style={{
          position: "fixed",
          bottom: "24px",
          left: "50%",
          transform: "translateX(-50%)",
          padding: "12px 24px",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-xl)",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          zIndex: 1000,
          border: "1px solid var(--border)"
        }}
      >
        <span style={{ fontSize: "0.85rem", fontWeight: "800", color: "var(--primary-dark)" }}>
          DEMO PORTAL SWITCHER:
        </span>
        
        <div style={{ display: "flex", gap: "8px" }}>
          <button 
            className={`btn ${portal === "warga" ? "btn-primary" : "btn-secondary"}`} 
            style={{ padding: "6px 12px", fontSize: "0.85rem" }}
            onClick={() => handlePortalSwitch("warga")}
          >
            🙋 Warga
          </button>
          
          <button 
            className={`btn ${portal === "petugas" ? "btn-primary" : "btn-secondary"}`} 
            style={{ padding: "6px 12px", fontSize: "0.85rem" }}
            onClick={() => handlePortalSwitch("petugas")}
          >
            👮 Petugas
          </button>
          
          <button 
            className={`btn ${portal === "admin" ? "btn-primary" : "btn-secondary"}`} 
            style={{ padding: "6px 12px", fontSize: "0.85rem" }}
            onClick={() => handlePortalSwitch("admin")}
          >
            🛡️ Admin
          </button>
          
          <button 
            className="btn btn-secondary" 
            style={{ padding: "6px 12px", fontSize: "0.85rem", backgroundColor: "var(--danger-light)", color: "var(--danger)", borderColor: "rgba(239, 68, 68, 0.2)" }}
            onClick={async () => {
              if (window.confirm("Apakah Anda yakin ingin me-reset data uji coba ke setelan awal?")) {
                await resetDb();
                window.location.reload();
              }
            }}
          >
            🔄 Reset Data
          </button>
        </div>
      </div>
    </div>
  );
}
