import { 
  getPickups, 
  savePickups, 
  getCategories, 
  getTransactions, 
  saveTransactions, 
  getCitizens, 
  saveCitizens 
} from "./db.js";

export default async function handler(req, res) {
  const { method } = req;

  if (method === "GET") {
    return res.status(200).json(getPickups());
  }

  if (method === "POST") {
    const { action } = req.body;

    if (action === "create") {
      const { nik, tanggal, waktu, kategori, alamat } = req.body;
      const list = getPickups();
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
      savePickups(list);
      return res.status(200).json(newPickup);
    }

    if (action === "confirm") {
      const { id } = req.body;
      const list = getPickups();
      const updated = list.map(p => {
        if (p.id_pickup === parseInt(id)) {
          return { ...p, status: "dikonfirmasi" };
        }
        return p;
      });
      savePickups(updated);
      return res.status(200).json({ success: true, message: "Jadwal penjemputan berhasil dikonfirmasi!" });
    }

    if (action === "complete") {
      const { id, id_kategori, berat_kg, total_harga } = req.body;
      const list = getPickups();
      let pickupObj = null;

      const updatedList = list.map(p => {
        if (p.id_pickup === parseInt(id)) {
          pickupObj = p;
          return { ...p, status: "diambil" };
        }
        return p;
      });

      if (pickupObj) {
        savePickups(updatedList);

        // Inject transaction
        const transactions = getTransactions();
        const categories = getCategories();
        const categoryObj = categories.find(cat => cat.id === parseInt(id_kategori));

        const newTx = {
          id_transaksi: Date.now() % 100000,
          tanggal: new Date().toISOString().split("T")[0],
          nik: pickupObj.nik,
          id_kategori: parseInt(id_kategori),
          kategori: categoryObj ? categoryObj.kategori : "Lainnya",
          berat_kg: parseFloat(berat_kg),
          total_harga: parseInt(total_harga),
          status: "berhasil"
        };
        transactions.unshift(newTx);
        saveTransactions(transactions);

        // Add balance
        const citizens = getCitizens();
        const updatedCitizens = citizens.map(c => {
          if (c.nik === pickupObj.nik) {
            return { ...c, saldo: Math.max(0, c.saldo + newTx.total_harga) };
          }
          return c;
        });
        saveCitizens(updatedCitizens);

        return res.status(200).json({ success: true, message: "Penjemputan selesai dan koin berhasil disalurkan!" });
      }

      return res.status(404).json({ success: false, message: "Permintaan penjemputan tidak ditemukan." });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}
