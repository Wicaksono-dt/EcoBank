import { getCategories, saveCategories } from "./db.js";

export default async function handler(req, res) {
  const { method } = req;

  if (method === "GET") {
    return res.status(200).json(getCategories());
  }

  if (method === "POST") {
    const { action } = req.body;

    if (action === "add") {
      const { kategori, harga_per_kg, foto, keterangan } = req.body;
      const list = getCategories();
      const newItem = {
        id: Date.now(),
        kategori,
        harga_per_kg: parseFloat(harga_per_kg),
        foto: foto || "https://images.unsplash.com/photo-1590086782957-93c06ef21604?auto=format&fit=crop&w=600&q=80",
        keterangan: keterangan || ""
      };
      list.push(newItem);
      saveCategories(list);
      return res.status(200).json(newItem);
    }

    if (action === "update_price") {
      const { id, price } = req.body;
      const list = getCategories();
      const updated = list.map(item => {
        if (item.id === parseInt(id)) {
          return { ...item, harga_per_kg: parseFloat(price) };
        }
        return item;
      });
      saveCategories(updated);
      return res.status(200).json({ success: true, message: "Harga berhasil diperbarui!" });
    }

    if (action === "delete") {
      const { id } = req.body;
      const list = getCategories();
      const filtered = list.filter(item => item.id !== parseInt(id));
      saveCategories(filtered);
      return res.status(200).json({ success: true, message: "Kategori berhasil dihapus!" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}
