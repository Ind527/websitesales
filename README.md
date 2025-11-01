# SITUSKITA Affiliate & Order Tracking System

Sistem Affiliate dan Order Tracking berbasis web yang berjalan sepenuhnya di sisi client (browser) tanpa backend.

## 🚀 Fitur Utama

### 🔐 Sistem Login
- Login untuk Admin dan Sales
- Default Admin: `admin@situskita.site` / `STP@2025`
- Sales hanya dapat login jika status aktif
- Redirect otomatis sesuai peran

### 👑 Admin Panel
- Manajemen akun sales (tambah, edit, hapus, aktif/nonaktif)
- Lihat semua order dari seluruh sales
- Update status order
- Monitoring komisi sales (20% dari pesanan yang dibayar)

### 💼 Sales Panel
- Lihat order dari referral sendiri
- Monitoring komisi yang diperoleh
- Salin link referral pribadi

### 🛍️ Order Page
- Form pemesanan website dengan berbagai pilihan
- Otomatis generate kode pesanan
- Sistem referral tracking

### 🔎 Tracking Page
- Pelacakan status pesanan
- Informasi lengkap tentang pesanan

## 📁 Struktur File

```
situskita-affiliate/
├── index.html          # Halaman login
├── order.html          # Form order client
├── track.html          # Pelacakan order client
├── dashboard.html      # Dashboard sales
├── admin.html          # Dashboard admin
├── README.md           # Dokumentasi
└── assets/
    ├── css/style.css   # Style utama
    └── js/
        ├── auth.js     # Sistem autentikasi
        ├── referral.js # Logika order & referral
        ├── dashboard.js # Dashboard sales
        ├── admin.js    # Admin panel
        └── track.js    # Tracking system
```

## 🎨 Desain

- Warna utama: Biru (#2563EB)
- Tipografi: Poppins (heading), Inter (body)
- Desain clean, modern, dan profesional
- Responsive design

## 🧱 Teknis

- 100% client-side (HTML, CSS, JavaScript)
- Data tersimpan di localStorage
- Tidak memerlukan backend/database
- Kompatibel dengan deployment static hosting (Vercel, Netlify, dll)

## 📋 Jenis Website & Harga

- **Website Company Profile** – Mulai Rp 1,5 Jt
- **Toko Online (E-commerce)** – Mulai Rp 5 Jt
- **Landing Page Campaign** – Mulai Rp 2,5 Jt
- **Sistem Reservasi/Booking** – Mulai Rp 4 Jt
- **Website UMKM/Startup** – Mulai Rp 1 Jt
- **Custom Web App** – Konsultasi
- **SEO & Maintenance** – Mulai Rp 800 Rb/Bulan

## 🚀 Cara Deploy

1. Upload semua file ke static hosting (Vercel, Netlify, GitHub Pages)
2. Pastikan `index.html` sebagai entry point
3. Sistem siap digunakan tanpa konfigurasi tambahan

## 🔧 Status Order

- **Menunggu Pembayaran**: Order baru masuk
- **Dibayar**: Pembayaran telah diterima
- **Dalam Proses**: Sedang dikerjakan
- **Selesai**: Order telah selesai

## 💰 Sistem Komisi

- Komisi sales: 20% dari harga pesanan
- Komisi dihitung dari pesanan dengan status "Dibayar"
- Admin dapat melihat total komisi semua sales
- Sales dapat melihat komisi dari referral sendiri