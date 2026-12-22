# Tama HD Studio — v1.1.3

Web app untuk menyiapkan dan mengekspor video secara lokal di browser. Aplikasi tidak mengunggah video ke server Tama-ID dan tidak dapat menjamin platform sosial tidak melakukan kompresi ulang.

## Penting: struktur repository

Upload **isi folder ZIP ini** langsung ke root repository GitHub Pages. Setelah di-upload, `index.html`, `package.json`, `vite.config.js`, `src/`, `public/`, dan `.github/` harus terlihat langsung di halaman utama repository. Jangan membungkus semuanya di dalam folder `Tama-HD-Uploader-v1.1.3-GitHub-Pages-Root/`.

## Deploy ke GitHub Pages

1. Buka repository yang dipakai untuk situs `rhmdprtma.github.io`.
2. Upload seluruh isi ZIP ini ke root repository (bukan folder pembungkus).
3. Commit ke branch `main` atau `master`.
4. Buka **Settings → Pages** dan pilih **GitHub Actions** pada Build and deployment.
5. Buka tab **Actions**. Tunggu workflow **Build and Deploy Tama HD Studio** selesai dengan tanda hijau.
6. Buka `https://rhmdprtma.github.io/` dan muat ulang. Jika masih blank, periksa log job Build di Actions.

## Development

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Catatan

- Ekspor video berjalan di browser dan dapat memerlukan RAM besar, terutama untuk 4K.
- Pilih Full HD jika perangkat kehabisan memori atau proses gagal.
- Kualitas ekspor tidak dapat mengendalikan kompresi yang dilakukan TikTok setelah upload.
