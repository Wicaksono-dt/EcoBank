import { 
  getRewards, 
  saveRewards, 
  getRedemptions, 
  saveRedemptions, 
  getCitizens, 
  saveCitizens 
} from "./db.js";

export default async function handler(req, res) {
  const { method } = req;

  if (method === "GET") {
    const { type } = req.query;
    if (type === "redemptions") {
      return res.status(200).json(getRedemptions());
    }
    return res.status(200).json(getRewards());
  }

  if (method === "POST") {
    const { action } = req.body;

    if (action === "redeem") {
      const { nik, itemId } = req.body;
      const rewards = getRewards();
      const itemIndex = rewards.findIndex(i => i.id === parseInt(itemId));
      
      if (itemIndex === -1) {
        return res.status(404).json({ success: false, message: "Barang tidak ditemukan!" });
      }
      
      const item = rewards[itemIndex];
      if (item.stok <= 0) {
        return res.status(400).json({ success: false, message: "Koin tidak cukup atau stok tidak tersedia" });
      }

      const citizens = getCitizens();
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
        return res.status(400).json({ success: false, message: errorMsg || "Koin tidak cukup atau stok tidak tersedia" });
      }

      // Deduct stock and save
      item.stok -= 1;
      saveRewards(rewards);
      saveCitizens(updatedCitizens);

      // Log redemption
      const redemptions = getRedemptions();
      const newRed = {
        id_redemption: Date.now() % 100000,
        nik,
        item_id: item.id,
        item_nama: item.nama,
        item_poin: item.poin,
        tanggal: new Date().toISOString().split("T")[0]
      };
      redemptions.unshift(newRed);
      saveRedemptions(redemptions);

      return res.status(200).json({ success: true, message: `Berhasil menukarkan ${item.poin} Koin untuk ${item.nama}!` });
    }

    if (action === "update_stock") {
      const { id, stock } = req.body;
      const rewards = getRewards();
      const updated = rewards.map(item => {
        if (item.id === parseInt(id)) {
          return { ...item, stok: parseInt(stock) };
        }
        return item;
      });
      saveRewards(updated);
      return res.status(200).json({ success: true, message: "Stok reward berhasil diperbarui!" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}
