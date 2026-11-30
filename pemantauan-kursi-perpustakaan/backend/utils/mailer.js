const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465, // true jika 465, false jika 587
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
  if (!toEmail || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("Konfigurasi SMTP atau email tujuan kosong, email dilewati.");
    return;
  }

  const seatList = Array.isArray(seats) ? seats.join(", ") : seats;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #15803d; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">Konfirmasi Klaim Kursi Perpustakaan UPNVJ</h2>
      </div>
      <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
        <p style="margin-top: 0;">Halo, <strong>${nama}</strong> (${nim})</p>
        <p>Klaim kursi Anda di Perpustakaan UPNVJ telah <strong>berhasil dicatat</strong>. Berikut detail reservasi kursi Anda:</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; background: #f8fafc; border-radius: 8px;">
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; color: #64748b; width: 40%;">Kode Klaim</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #15803d;">${claimCode}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; color: #64748b;">Lokasi Lantai</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">${floorName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; color: #64748b;">Nomor Kursi</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">${seatList}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; color: #64748b;">Tanggal Kunjungan</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">${date}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; color: #64748b;">Durasi Penggunaan</td>
            <td style="padding: 10px 14px; font-weight: bold;">${duration}</td>
          </tr>
        </table>

        <p style="font-size: 13px; color: #64748b; margin-bottom: 0;">
          Harap tunjukkan kode klaim ini kepada petugas perpustakaan apabila diperlukan. Terima kasih telah menggunakan layanan Perpustakaan UPNVJ.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Perpustakaan UPNVJ" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: `[Perpustakaan UPNVJ] Konfirmasi Klaim Kursi (${seatList}) - ${claimCode}`,
    html: htmlContent,
  });
}

module.exports = { sendClaimNotificationEmail };