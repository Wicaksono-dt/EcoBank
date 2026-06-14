import { 
  getCitizens, 
  saveCitizens, 
  getOfficers, 
  saveOfficers,
  resetDb 
} from "./db.js";

export default async function handler(req, res) {
  const { method } = req;

  if (method === "GET") {
    // List users for admin panel
    const { type } = req.query;
    if (type === "petugas") {
      return res.status(200).json(getOfficers());
    }
    return res.status(200).json(getCitizens());
  }

  if (method === "POST") {
    const { action } = req.body;

    if (action === "reset") {
      resetDb();
      return res.status(200).json({ success: true, message: "Database reset to seeds successfully!" });
    }

    if (action === "login") {
      const { username, password, role } = req.body;
      const query = username.trim();

      if (role === "warga") {
        const citizens = getCitizens();
        const user = citizens.find(u => 
          (u.username === query || u.nik === query || u.telp === query) && u.password === password
        );
        if (user) {
          return res.status(200).json({ success: true, user: { ...user, role: "warga" } });
        }
      } else {
        const officers = getOfficers();
        const user = officers.find(u => 
          (u.username === query || u.telp === query) && u.password === password
        );
        if (user) {
          return res.status(200).json({ success: true, user: { ...user, role: user.level } });
        }
      }
      return res.status(401).json({ success: false, message: "Kredensial login Anda salah!" });
    }

    if (action === "register_warga") {
      const { nik, nama, username, password, telp, alamat } = req.body;
      const citizens = getCitizens();

      if (citizens.some(c => c.nik === nik)) {
        return res.status(400).json({ success: false, message: "NIK sudah terdaftar!" });
      }
      if (citizens.some(c => c.username === username)) {
        return res.status(400).json({ success: false, message: "Username sudah digunakan!" });
      }

      const newCitizen = { nik, nama, username, password, telp, saldo: 0, alamat };
      citizens.push(newCitizen);
      saveCitizens(citizens);
      return res.status(200).json({ success: true, user: { ...newCitizen, role: "warga" } });
    }

    if (action === "register_petugas") {
      const { nama_petugas, username, password, telp, level } = req.body;
      const officers = getOfficers();

      if (officers.some(o => o.username === username)) {
        return res.status(400).json({ success: false, message: "Username sudah digunakan!" });
      }

      const newOfficer = {
        id_petugas: Date.now(),
        nama_petugas,
        username,
        password,
        telp,
        level
      };
      officers.push(newOfficer);
      saveOfficers(officers);
      return res.status(200).json({ success: true, officer: newOfficer });
    }

    if (action === "adjust_balance") {
      const { nik, amount } = req.body;
      const citizens = getCitizens();
      let found = false;

      const updated = citizens.map(c => {
        if (c.nik === nik) {
          found = true;
          const newSaldo = Math.max(0, c.saldo + parseInt(amount));
          return { ...c, saldo: newSaldo };
        }
        return c;
      });

      if (!found) {
        return res.status(404).json({ success: false, message: "Warga tidak ditemukan!" });
      }

      saveCitizens(updated);
      return res.status(200).json({ success: true, message: "Saldo berhasil diperbarui!" });
    }

    if (action === "update_profile") {
      const { nik, nama, telp, alamat, password } = req.body;
      const citizens = getCitizens();
      let found = false;
      let updatedUser = null;

      const updated = citizens.map(c => {
        if (c.nik === nik) {
          found = true;
          updatedUser = {
            ...c,
            nama,
            telp,
            alamat,
            password: password || c.password
          };
          return updatedUser;
        }
        return c;
      });

      if (!found) {
        return res.status(404).json({ success: false, message: "Warga tidak ditemukan!" });
      }

      saveCitizens(updated);
      return res.status(200).json({ success: true, user: updatedUser });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}
