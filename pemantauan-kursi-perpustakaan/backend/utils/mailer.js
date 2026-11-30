const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465, // false untuk port 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendClaimNotificationEmail({
  toEmail,
  nama,
  nim,
  floorName,
  seats,
  date,
  duration,
  claimCode,
}) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS || !toEmail) {
    throw new Error("Variabel SMTP_USER, SMTP_PASS, atau email tujuan kosong.");
  }

  const info = await transporter.sendMail({
    from: `"Perpustakaan UPNVJ" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: `Konfirmasi Klaim Kursi Perpustakaan (${claimCode})`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; border: 1px solid #e5e7eb; border-radius: 10px; padding: 20px;">
        <h2 style="color: #0f766e; margin-top: 0;">Klaim Kursi Berhasil!</h2>
        <p>Halo <strong>${nama}</strong> (NIM: ${nim}),</p>
        <p>Reservasi kursi belajar Anda di Perpustakaan telah dikonfirmasi dengan rincian berikut:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr><td style="padding: 6px 0; color: #6b7280;">Kode Klaim</td><td style="padding: 6px 0; font-weight: bold;">${claimCode}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Lokasi</td><td style="padding: 6px 0; font-weight: bold;">${floorName}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Nomor Kursi</td><td style="padding: 6px 0; font-weight: bold;">${Array.isArray(seats) ? seats.join(", ") : seats}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Tanggal</td><td style="padding: 6px 0;">${date}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Waktu & Durasi</td><td style="padding: 6px 0;">${duration}</td></tr>
        </table>
        <p style="font-size: 13px; color: #6b7280;">Harap tunjukkan kode klaim ini apabila diperlukan oleh petugas perpustakaan.</p>
      </div>
    `,
  });

  return info;
}

module.exports = { sendClaimNotificationEmail };