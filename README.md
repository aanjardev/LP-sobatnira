# SobatNira Landing

Landing page berbahasa Indonesia untuk SobatNira, aplikasi operasional pabrik gula merah tebu. Dibangun dengan React, Vite, dan TypeScript; CSS serta SVG lokal tanpa library animasi.

## Menjalankan project

Gunakan Node.js 24 LTS dan npm.

```sh
npm ci
npm run dev
```

Buka URL lokal yang dicetak Vite. Launcher `./dev.sh` juga tersedia untuk workspace lokal.

```sh
npm run build   # Pemeriksaan TypeScript dan build statis ke dist/
npm run preview # Preview hasil build
npm run check   # Pemeriksaan TypeScript
npm test        # Tes tujuan CTA dengan node:test
```

## Isi halaman

- Hero dengan dashboard interaktif, manfaat, serta langkah pencatatan.
- Alur nota, draf tinjauan, hubungan kloter–batch, dan laporan yang mengikuti scroll desktop. Mobile dan viewport pendek memakai kontrol tahap manual.
- Empat tab preview produk dan pilihan peran Operator, Admin, serta Owner.
- Tentang project, FAQ, dialog demo/aplikasi segera hadir, dan footer.

Palet mengikuti warna maskot: hijau, putih, dan aksen kuning. Animasi masuk memakai Web Animations API dan IntersectionObserver, disertai dukungan reduced motion. Konten tetap terlihat jika pemicu animasi tidak datang. Navigasi anchor mendukung scroll halus, sedangkan kontrol tab dan dialog mendukung keyboard.

## Konfigurasi CTA

Isi `demoUrl` dan `appUrl` di [`src/config.ts`](src/config.ts) dengan URL web resmi. Nilai awal kosong; tombol **Coba Demo** dan **Buka Aplikasi** membuka dialog “segera hadir”. Tidak ada backend, pengiriman data kontak, atau analytics.

## Konten dan aset

Acuan produk: [repo SobatNira pada commit fa5f8163](https://github.com/ayiinee/SobatNira/tree/fa5f8163ca2e81018fc41a15068c28ff261679bc), khususnya `docs/project-overview.md`, `docs/ai/CAPABILITY_API.md`, dan `PR05F7A_FINAL_AUDIT.md`.

[`src/content.ts`](src/content.ts) menyimpan copy dan fixture sintetis: kloter DEMO-A, batch BATCH-A01, tebu 1.250 kg, nira 90 L, konsumsi 40 L, hasil gula 25 kg grade A, nilai produksi Rp500.000, biaya Rp125.000, serta margin produksi Rp375.000. Preview berlabel **Data simulasi**. OCR menghasilkan draf yang perlu ditinjau; margin produksi bukan laba bersih usaha.

- Maskot, ilustrasi panen, dan nota sintetis berasal dari repo sumber; aset raster dioptimalkan untuk web. Mockup produk dibuat dalam React, bukan screenshot aplikasi.
- Ilustrasi penggilingan dan pemasakan pada bagian Tentang dibuat sebagai SVG di [`src/ProductionIllustration.tsx`](src/ProductionIllustration.tsx).
- Font Inter dihosting lokal. Lisensi SIL Open Font License: [`public/assets/OFL.txt`](public/assets/OFL.txt).
- Ikon memakai sprite SVG dari [Lucide 0.468.0](https://github.com/lucide-icons/lucide/tree/0.468.0/icons). Lisensi: [`public/assets/lucide-LICENSE.txt`](public/assets/lucide-LICENSE.txt).

## Pemeriksaan browser

Jalankan server dev terlebih dahulu. Playwright dan instalasi Google Chrome/Chromium diperlukan untuk tes browser opsional:

```sh
npm install --no-save --package-lock=false playwright
node test/motion.cjs
```

Tes memakai Google Chrome di `/opt/google/chrome/chrome` secara default. Atur `CHROME_PATH` untuk lokasi browser lain dan `TEST_URL` untuk URL preview lain.

Pemeriksaan mencakup animasi masuk, scroll cepat bolak-balik, konten ketika observer tidak memicu, navigasi, grafik, empat tab fitur, pilihan peran, FAQ, dialog dan pemulihan fokus, alokasi nira, timeline, keyboard, reduced motion, serta mobile.

Hasil pemeriksaan lokal versi ini: build/TypeScript, tes CTA, dan tes browser lulus. Pemeriksaan responsif 360/768/1440/1920 px dengan teks 100%/200% tidak menemukan overflow; audit Axe pada preview desktop/mobile tidak mendeteksi pelanggaran WCAG A/AA. Lighthouse belum diukur ulang untuk versi terakhir.

## Publikasi

`dist/` dapat disajikan melalui hosting statis. Domain, deployment, serta tujuan kontak/aplikasi belum dikonfigurasi. Landing page tidak memanggil layanan produksi SobatNira.
