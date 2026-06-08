# KasirPos Toko Computer

Aplikasi Point of Sale (POS) untuk toko komputer, dibuat untuk membantu proses penjualan harian, pengelolaan produk, shift kasir, riwayat transaksi, laporan, serta cetak invoice.

> Aplikasi ini gratis untuk di-download, dipelajari, dimodifikasi, dan digunakan.

## Tentang Aplikasi

KasirPos Toko Computer adalah aplikasi kasir berbasis web lokal. Data disimpan di browser menggunakan IndexedDB, sehingga cocok untuk penggunaan toko kecil sampai menengah yang membutuhkan aplikasi kasir ringan tanpa server backend.

Aplikasi ini dibuat dengan tampilan gelap, alur kerja cepat untuk kasir, serta fitur master data yang dibutuhkan toko komputer seperti produk, kategori, brand, dan supplier.

## Fitur Utama

- Setup awal toko dan akun admin.
- Login admin/kasir.
- Buka dan tutup shift kasir.
- Penjualan produk dengan keranjang belanja.
- Diskon item dan diskon transaksi.
- Pembayaran tunai, transfer, QRIS, dan debit.
- Cetak invoice setelah transaksi.
- Cetak ulang invoice dari riwayat transaksi.
- Riwayat transaksi harian.
- Void transaksi oleh admin.
- Master data produk, kategori, brand, dan supplier.
- Laporan penjualan.
- Pengaturan toko, shift, user, backup, dan restore data JSON.
- Reminder backup data untuk keamanan.

## Gratis Digunakan

Repository ini boleh di-download dan digunakan secara gratis. Silakan gunakan untuk kebutuhan belajar, pengembangan internal, atau operasional toko.

Jika aplikasi ini dikembangkan lebih lanjut untuk produksi, sangat disarankan untuk melakukan pengujian ulang sesuai kebutuhan toko masing-masing.

## Teknologi

- React
- Vite
- Tailwind CSS
- Dexie / IndexedDB
- Zustand
- React Router
- React Hook Form
- Zod
- Vitest

## Cara Menjalankan

Pastikan Node.js sudah terinstall.

```bash
npm install
npm run dev
```

Setelah server berjalan, buka URL lokal yang muncul di terminal, biasanya:

```bash
http://localhost:5173
```

## Build Production

```bash
npm run build
```

Untuk mencoba hasil build:

```bash
npm run preview
```

## Test dan Lint

```bash
npm run lint
npm test
```

## Setup Awal

Saat pertama kali aplikasi dibuka, sistem akan menampilkan halaman setup.

Isi data berikut:

- Nama toko
- Alamat toko
- Username admin
- Password admin
- Emergency PIN

Setelah setup selesai, login menggunakan akun admin yang dibuat.

## Catatan Data

Aplikasi ini menyimpan data di browser lokal menggunakan IndexedDB. Jika cache/data browser dihapus, data aplikasi juga bisa hilang.

Gunakan fitur backup secara rutin untuk menyimpan data dalam bentuk file JSON.

## Lisensi Penggunaan

Aplikasi ini disediakan gratis. Pengguna bertanggung jawab penuh atas penggunaan, penyesuaian, backup data, dan validasi sebelum digunakan untuk operasional nyata.
