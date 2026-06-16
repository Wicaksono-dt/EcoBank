import React, { useState, useEffect } from "react";
import { initDb } from "./utils/db";
import WargaPortal from "./components/warga/WargaPortal";
import PetugasPortal from "./components/petugas/PetugasPortal";
import AdminPortal from "./components/admin/AdminPortal";

export default function App() {
  const [portal, setPortal] = useState("warga"); // warga, petugas, admin
  const [currentUser, setCurrentUser] = useState(null);
  const [theme, setTheme] = useState("light");
  const [wargaAuthMode, setWargaAuthMode] = useState("landing");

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
    if (newPortal === "warga") {
      setWargaAuthMode("landing");
    }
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
          {/* Active Portal Selector or Role Badge */}
          {!currentUser ? (
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <button 
                className={`btn ${portal === "warga" ? "btn-primary" : "btn-secondary"}`} 
                style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                onClick={() => {
                  setPortal("warga");
                  setWargaAuthMode("login");
                }}
              >
                🙋 Portal Warga
              </button>
              <button 
                className={`btn ${portal === "petugas" ? "btn-primary" : "btn-secondary"}`} 
                style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                onClick={() => handlePortalSwitch("petugas")}
              >
                👮 Portal Petugas
              </button>
              <button 
                className={`btn ${portal === "admin" ? "btn-primary" : "btn-secondary"}`} 
                style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                onClick={() => handlePortalSwitch("admin")}
              >
                🛡️ Portal Admin
              </button>
            </div>
          ) : (
            <span className="nav-role-badge">
              {portal === "warga" && "🙋 Portal Nasabah Warga"}
              {portal === "petugas" && "👮 Portal Staf Petugas"}
              {portal === "admin" && "🛡️ Portal Administrator"}
            </span>
          )}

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
            authMode={wargaAuthMode}
            setAuthMode={setWargaAuthMode}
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
    </div>
  );
}
