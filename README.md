# Tama HD Studio

<p align="center">
  <img src="public/icon-512.png" width="150" alt="Tama HD Studio logo" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/VERSION-1.1.2-6D4AFF?style=for-the-badge" />
  <img src="https://img.shields.io/badge/VIDEO-EXPORT-168DFF?style=for-the-badge" />
  <img src="https://img.shields.io/badge/MADE%20BY-Tama--ID-111827?style=for-the-badge" />
</p>

Tama HD Studio adalah aplikasi web untuk menyiapkan video dan mengekspornya sebagai MP4 H.264. Pemrosesan dilakukan di browser menggunakan FFmpeg.wasm; video tidak perlu diunggah ke server aplikasi.

## Fitur

- Pilih video dari perangkat dan lihat pratinjau.
- Ekspor MP4 dengan resolusi 4K, Full HD, atau ukuran sumber.
- Pilihan frame rate mengikuti sumber, 30 FPS, atau 60 FPS.
- Pengaturan kualitas encoding.
- Simpan hasil ekspor langsung ke perangkat.
- Tampilan responsif dan dukungan instalasi PWA.
- Logo aplikasi menggunakan artwork Tama HD Studio yang disertakan.

## Teknologi

- Vite
- JavaScript
- FFmpeg.wasm
- HTML dan CSS
- Web App Manifest dan Service Worker

## Menjalankan secara lokal

```bash
git clone https://github.com/rhmdprtma/Tama-HD-Uploader.git
cd Tama-HD-Uploader
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Untuk membuat build produksi:

```bash
npm run build
npm run preview
```

Folder hasil build berada di `dist/`. Deploy folder tersebut ke layanan hosting statis seperti Vercel. Repository ini juga sudah menyertakan GitHub Actions untuk otomatis membangun dan menerbitkan situs ke GitHub Pages setiap kali ada push ke branch `main`.

### Deploy ke GitHub Pages

1. Upload seluruh isi repository ke GitHub dan pastikan branch utama bernama `main`.
2. Buka **Settings → Pages** pada repository.
3. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
4. Push perubahan ke branch `main`, atau jalankan workflow **Deploy Tama HD Studio to GitHub Pages** dari tab **Actions**.
5. Setelah workflow berhasil, buka URL Pages yang ditampilkan GitHub. Untuk repository `Tama-HD-Uploader`, alamatnya biasanya `https://rhmdprtma.github.io/Tama-HD-Uploader/`.

## Catatan penggunaan

- Ekspor 4K dari video beresolusi lebih rendah hanya memperbesar ukuran gambar, bukan menciptakan detail 4K asli.
- Proses video berukuran besar, terutama 4K, dapat membutuhkan RAM dan daya pemrosesan tinggi. Pada ponsel, Full HD biasanya lebih ringan.
- FFmpeg.wasm diunduh dari CDN saat pertama kali digunakan; koneksi internet diperlukan untuk memuat encoder.
- Pemrosesan dilakukan di perangkat pengguna. Jangan menutup tab selama ekspor berlangsung.
- Hasil unggahan ke platform sosial dapat dikompresi ulang oleh platform tersebut.
- Fitur ekspor bergantung pada dukungan browser dan kapasitas perangkat.

## Privasi

Aplikasi tidak meminta akun dan tidak mengirim video ke server aplikasi. File diproses secara lokal di browser. Ketika pertama kali digunakan, browser mengunduh komponen FFmpeg dari CDN.

## Developer

**Rahmad Pratama — Tama-ID**

GitHub: https://github.com/rhmdprtma

---

© 2026 Rahmad Pratama. Made with Tama-ID.
