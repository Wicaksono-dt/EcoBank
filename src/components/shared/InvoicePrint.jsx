import React from "react";

export default function InvoicePrint({ transaction, citizenName, onClose }) {
  if (!transaction) return null;

  return (
    <div className="card animate-fade-in" style={{ padding: "40px", maxWidth: "550px", margin: "20px auto", backgroundColor: "#ffffff", color: "#000000", border: "1px solid #000000", borderRadius: "0", boxShadow: "none" }}>
      
      {/* Header */}
      <div style={{ textAlign: "center", borderBottom: "1px dashed #000000", paddingBottom: "20px", marginBottom: "20px" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: "900", color: "#000000", fontFamily: "var(--font-heading)" }}>🍃 ECOBANK</h2>
        <p style={{ fontSize: "0.85rem", color: "#475569", fontWeight: "600", marginTop: "4px" }}>Platform Penyetoran Sampah Hijau</p>
        <p style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "2px" }}>Bekasi, Jawa Barat, Indonesia</p>
      </div>

      {/* Invoice Details */}
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "20px" }}>
        <div>
          <p>No. Transaksi: <strong>INV-{transaction.id_transaksi}</strong></p>
          <p>Tanggal: <strong>{transaction.tanggal}</strong></p>
          <p>Status: <strong style={{ color: transaction.status === "berhasil" ? "green" : "orange", textTransform: "uppercase" }}>{transaction.status}</strong></p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p>Nama Warga: <strong>{citizenName}</strong></p>
          <p>NIK: <strong>{transaction.nik}</strong></p>
        </div>
      </div>

      {/* Transaction Table */}
      <table style={{ width: "100%", borderCollapse: "collapse", borderTop: "1px solid #000000", borderBottom: "1px solid #000000", fontSize: "0.85rem", marginBottom: "24px" }}>
        <thead>
          <tr>
            <th style={{ padding: "8px 0", textAlign: "left" }}>Kategori Sampah</th>
            <th style={{ padding: "8px 0", textAlign: "center" }}>Berat (Kg)</th>
            <th style={{ padding: "8px 0", textAlign: "right" }}>Harga/Kg</th>
            <th style={{ padding: "8px 0", textAlign: "right" }}>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ padding: "8px 0", textAlign: "left", fontWeight: "bold" }}>{transaction.kategori}</td>
            <td style={{ padding: "8px 0", textAlign: "center" }}>{transaction.berat_kg} Kg</td>
            <td style={{ padding: "8px 0", textAlign: "right" }}>{(transaction.total_harga / transaction.berat_kg).toLocaleString("id-ID")} Koin</td>
            <td style={{ padding: "8px 0", textAlign: "right", fontWeight: "bold" }}>{transaction.total_harga.toLocaleString("id-ID")} Koin</td>
          </tr>
        </tbody>
      </table>

      {/* Totals Box */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "32px", fontSize: "0.95rem" }}>
        <div style={{ width: "220px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", borderTop: "2px double #000000", paddingTop: "8px" }}>
            <span>TOTAL KOIN:</span>
            <span>{transaction.total_harga.toLocaleString("id-ID")} Koin</span>
          </div>
        </div>
      </div>

      {/* Simulated Barcode (High Fidelity!) */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "32px", gap: "6px" }}>
        <div style={{ display: "flex", height: "36px", width: "220px", alignItems: "flex-end" }}>
          {/* Barcode line loop */}
          {[2, 4, 1, 3, 2, 5, 1, 2, 4, 1, 3, 1, 2, 4, 2, 1, 5, 2, 1, 3, 1, 4, 2, 1, 3, 2].map((width, idx) => (
            <div 
              key={idx} 
              style={{
                width: `${width}px`,
                height: "100%",
                backgroundColor: "#000000",
                marginLeft: idx % 3 === 0 ? "3px" : "1px"
              }}
            ></div>
          ))}
        </div>
        <span style={{ fontSize: "0.75rem", fontFamily: "monospace", letterSpacing: "3px" }}>*INV-{transaction.id_transaksi}*</span>
      </div>

      {/* Footer Text */}
      <div style={{ textAlign: "center", fontSize: "0.8rem", color: "#475569", borderTop: "1px dashed #000000", paddingTop: "16px" }}>
        <p>Terima kasih telah menyetor sampah di EcoBank.</p>
        <p>Sampah Anda adalah investasi bumi masa depan kita. 🌱</p>
      </div>

      {/* Action panel (no-print) */}
      <div className="no-print" style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "32px", borderTop: "1px solid var(--border)", paddingTop: "20px" }}>
        <button className="btn btn-success" onClick={() => window.print()}>🖨️ Cetak Resi</button>
        <button className="btn btn-secondary" onClick={onClose}>Tutup Resi</button>
      </div>

    </div>
  );
}
