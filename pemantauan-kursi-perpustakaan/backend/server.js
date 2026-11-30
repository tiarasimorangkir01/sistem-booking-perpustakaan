
const express = require("express");
const cors = require("cors");
const { sendClaimNotificationEmail } = require("./utils/mailer");
require("dotenv").config();

// Mengambil data lantai dari folder data
const floors = require("./data/floor");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Route utama
app.get("/", (req, res) => {
  res.json({
    message: "API Perpustakaan berhasil berjalan!"
  });
});

// Mengambil seluruh data lantai dan kursi
app.get("/api/floors", (req, res) => {
  res.json(floors);
});

// Mengambil data berdasarkan ID lantai
app.get("/api/floors/:id", (req, res) => {
  const floor = floors[req.params.id];

  if (!floor) {
    return res.status(404).json({
      message: "Data lantai tidak ditemukan"
    });
  }

  res.json(floor);
});

// Menjalankan server
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});

// Di dalam route POST klaim kursi Anda, setelah insert ke database berhasil:
app.post("/api/claims", async (req, res) => {
  try {
    const { nim, nama, email, floorId, floorName, seats, date, duration } = req.body;

    // ... kode existing penyimpanan klaim kursi ke Supabase ...
    // Misal: const claimCode = `CLM-${Date.now().toString().slice(-6)}`;

    // Ambil email dari req.body atau query tabel mahasiswa berdasarkan nim jika email belum dikirim
    let userEmail = email;
    if (!userEmail && nim) {
      const { data: mhs } = await supabase
        .from("mahasiswa")
        .select("email, nama")
        .eq("nim", nim)
        .single();
      if (mhs?.email) userEmail = mhs.email;
    }

    // Kirim notifikasi email secara non-blocking agar respon UI tetap cepat
    sendClaimNotificationEmail({
      toEmail: userEmail,
      nama: nama || "Mahasiswa",
      nim,
      floorName: floorName || `Lantai ${floorId}`,
      seats,
      date,
      duration,
      claimCode,
    }).catch((err) => {
      console.error("Gagal mengirim email notifikasi klaim:", err.message);
    });

    return res.status(200).json({
      success: true,
      message: "Klaim kursi berhasil & notifikasi dikirim ke email.",
      claimCode,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});
