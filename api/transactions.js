import { 
  getTransactions, 
  saveTransactions, 
  getCategories, 
  getCitizens, 
  saveCitizens 
} from "./db.js";

export default async function handler(req, res) {
  const { method } = req;

  if (method === "GET") {
    return res.status(200).json(getTransactions());
  }

  if (method === "POST") {
    const { action } = req.body;

    if (action === "create") {
      const { nik, id_kategori, berat_kg, total_harga, status } = req.body;
      const transactions = getTransactions();
      const categories = getCategories();
      const categoryObj = categories.find(cat => cat.id === parseInt(id_kategori));

      const newTx = {
        id_transaksi: Date.now() % 100000,
        tanggal: new Date().toISOString().split("T")[0],
        nik,
        id_kategori: parseInt(id_kategori),
        kategori: categoryObj ? categoryObj.kategori : "Lainnya",
        berat_kg: parseFloat(berat_kg),
        total_harga: parseInt(total_harga),
        status: status || "proses"
      };

      transactions.unshift(newTx);
      saveTransactions(transactions);

      // If successful, increase citizen balance
      if (newTx.status === "berhasil") {
        const citizens = getCitizens();
        const updated = citizens.map(c => {
          if (c.nik === nik) {
            return { ...c, saldo: Math.max(0, c.saldo + newTx.total_harga) };
          }
          return c;
        });
        saveCitizens(updated);
      }

      return res.status(200).json(newTx);
    }

    if (action === "verify") {
      const { id } = req.body;
      const transactions = getTransactions();
      let tx = null;

      const updatedTxs = transactions.map(t => {
        if (t.id_transaksi === parseInt(id) && t.status !== "berhasil") {
          tx = t;
          return { ...t, status: "berhasil" };
        }
        return t;
      });

      if (tx) {
        saveTransactions(updatedTxs);
        
        // Increase citizen balance
        const citizens = getCitizens();
        const updatedCits = citizens.map(c => {
          if (c.nik === tx.nik) {
            return { ...c, saldo: Math.max(0, c.saldo + tx.total_harga) };
          }
          return c;
        });
        saveCitizens(updatedCits);

        return res.status(200).json({ success: true, message: "Transaksi berhasil diverifikasi!" });
      }

      return res.status(400).json({ success: false, message: "Transaksi tidak ditemukan atau sudah diverifikasi." });
    }

    if (action === "delete") {
      const { id } = req.body;
      const transactions = getTransactions();
      const tx = transactions.find(t => t.id_transaksi === parseInt(id));

      if (!tx) {
        return res.status(404).json({ success: false, message: "Transaksi tidak ditemukan!" });
      }

      // Deduct balance if successful
      if (tx.status === "berhasil") {
        const citizens = getCitizens();
        const updatedCits = citizens.map(c => {
          if (c.nik === tx.nik) {
            return { ...c, saldo: Math.max(0, c.saldo - tx.total_harga) };
          }
          return c;
        });
        saveCitizens(updatedCits);
      }

      const filtered = transactions.filter(t => t.id_transaksi !== parseInt(id));
      saveTransactions(filtered);
      return res.status(200).json({ success: true, message: "Transaksi berhasil dihapus." });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}
