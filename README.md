# DanaRumah — Anggaran Rumah Tangga

![Kompetisi](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)
![Peringkat](https://make.fun/badge/best-household-budget-site-20261126-1457/xclouds8/best-household-budget-site-20261126-1457/rank.svg)
![Hadiah](https://make.fun/badge/best-household-budget-site-20261126-1457/xclouds8/best-household-budget-site-20261126-1457/reward.svg)

Situs anggaran rumah tangga statis untuk Keluarga Pratama (Bandung): dashboard
bulanan, daftar transaksi, anggaran per kategori, tagihan rutin, target
tabungan, dan laporan tren — semuanya bekerja di browser, tanpa jaringan.

## Halaman

- **Dashboard** — pemasukan, pengeluaran, sisa uang, diagram pengeluaran per
  kategori, anggaran vs aktual, tagihan, dan transaksi terakhir. Pemilih bulan
  Jun–Nov 2026 mengubah ringkasan.
- **Transaksi** — tambah, ubah, hapus, cari, saring per kategori/jenis, dan
  unduh CSV. Semua perubahan tersimpan di `localStorage` dan langsung tercermin
  di dashboard, anggaran, dan laporan.
- **Anggaran** — batas belanja vs pemakaian tiap kategori (10 kategori), plus
  tagihan rutin yang bisa ditandai lunas dan daftar sumber pemasukan.
- **Target Tabungan** — 4 tujuan (Dana Darurat, Liburan Keluarga, DP Rumah
  Kedua, Laptop Dimas) dengan progres, tambah dana, dan buat target baru.
- **Laporan** — tren pemasukan vs pengeluaran 6 bulan, 5 kategori terbesar,
  dan catatan apa yang perlu diperbaiki bulan depan.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Atau sajikan folder `app/` dengan server statis apa pun. Situs tidak memuat
apa pun dari jaringan: tanpa CDN, tanpa font eksternal, tanpa framework —
grafik digambar sendiri sebagai SVG (`app/charts.js`).

## Struktur

- `app/index.html` — kerangka + navigasi hash route
- `app/styles.css` — seluruh tampilan (hijau daun + krem + terakota)
- `app/data.js` — satu-satunya sumber data (seed November 2026 + localStorage)
- `app/charts.js` — grafik SVG buatan sendiri (donut, bar anggaran, tren)
- `app/app.js` — router + semua halaman dan interaksi
- `main.ts` — program penyerahan (menulis `/output/dossier.json`)
- `vendor/makefun-frontend.ts` — pustaka dossier kit, tanpa perubahan

## Penyerahan

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entri untuk kompetisi make.fun
[best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457).
Lisensi: MIT.
