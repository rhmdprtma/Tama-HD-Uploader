import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';
import './style.css';

const app = document.querySelector('#app');
app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <img class="brand-mark" src="${import.meta.env.BASE_URL}icon-512.png" alt="Logo Tama HD Studio" />
      <div><div class="brand">TAMA <span>HD</span> STUDIO</div><div class="tagline">PHOTO · VIDEO · EDITING</div></div>
      <div class="local-pill"><i></i> PROSES LOKAL</div>
    </header>

    <section class="hero">
      <div class="eyebrow"><span></span> READY FOR TIKTOK</div>
      <h1>Bikin video tampil<br><em>lebih tajam.</em></h1>
      <p>Siapkan video vertikal dengan pengaturan ekspor berkualitas tinggi. Setelah selesai, simpan lalu unggah sendiri ke TikTok.</p>
    </section>

    <section class="panel upload-panel">
      <div class="section-head"><div><div class="step">01 / MEDIA</div><h2>Pilih video</h2></div><span class="file-type">MP4 · MOV · WEBM</span></div>
      <label class="dropzone" id="dropzone" for="videoInput">
        <input id="videoInput" type="file" accept="video/*,.mov,.mp4,.m4v,.webm" />
        <span class="upload-icon">↑</span>
        <strong>Ketuk untuk pilih video</strong>
        <small>atau seret file ke area ini</small>
        <span class="choose">PILIH DARI GALERI</span>
      </label>
      <div id="fileInfo" class="file-info hidden"></div>
      <div id="previewWrap" class="preview-wrap hidden"><video id="preview" controls playsinline></video></div>
    </section>

    <section class="panel settings-panel">
      <div class="section-head"><div><div class="step">02 / EXPORT</div><h2>Pengaturan kualitas</h2></div><span class="quality-tag" id="qualityTag">FULL HD READY</span></div>
      <div class="setting-row">
        <div><strong>Resolusi output</strong><small>4K vertikal untuk sumber 9:16</small></div>
        <select id="resolution"><option value="4k">4K · 2160 × 3840</option><option value="1080" selected>Full HD · 1080 × 1920</option><option value="source">Ikuti resolusi sumber</option></select>
      </div>
      <div class="setting-row">
        <div><strong>Frame rate</strong><small>Jaga gerakan tetap natural</small></div>
        <select id="fps"><option value="source" selected>Ikuti sumber</option><option value="30">30 FPS</option><option value="60">60 FPS</option></select>
      </div>
      <div class="setting-row">
        <div><strong>Kualitas encoding</strong><small>Bitrate tinggi, ukuran file bisa besar</small></div>
        <select id="quality"><option value="high" selected>High · CRF 16</option><option value="balanced">Balanced · CRF 19</option><option value="max">Maximum · CRF 14</option></select>
      </div>
      <div class="notice"><span>ⓘ</span><p><b>Catatan kualitas:</b> ekspor 4K memperbesar video sumber beresolusi lebih rendah dan tidak menciptakan detail asli. Pada iPhone atau perangkat dengan memori terbatas, gunakan Full HD agar proses lebih stabil.</p></div>
      <button id="exportBtn" class="primary" disabled><span>✦</span> OPTIMALKAN & EKSPOR VIDEO</button>
      <div id="progressWrap" class="progress-wrap hidden"><div class="progress-top"><span id="progressLabel">Menyiapkan encoder…</span><b id="progressPct">0%</b></div><div class="track"><div id="progressBar"></div></div><small id="progressHint">Jangan tutup tab selama proses berjalan.</small></div>
      <div id="result" class="result hidden"></div>
    </section>

    <section class="steps panel">
      <div class="step">03 / POSTING</div><h2>Upload manual ke TikTok</h2>
      <div class="how"><b>1</b><span><strong>Simpan hasil ekspor</strong><small>Video MP4 akan diunduh ke perangkat.</small></span></div>
      <div class="how"><b>2</b><span><strong>Buka TikTok</strong><small>Pilih tombol + lalu pilih video hasil ekspor.</small></span></div>
      <div class="how"><b>3</b><span><strong>Aktifkan kualitas tinggi</strong><small>Jika tersedia, buka More options dan aktifkan Allow high-quality uploads.</small></span></div>
      <a class="tiktok-link" href="https://www.tiktok.com/upload" target="_blank" rel="noreferrer">BUKA TIKTOK UPLOAD ↗</a>
    </section>
    <footer><span>TAMA HD STUDIO</span><span>v1.2.0 · WEB EDITION</span></footer>
  </main>
`;

const $ = (id) => document.getElementById(id);
const input = $('videoInput');
const exportBtn = $('exportBtn');
const ffmpeg = new FFmpeg();
let selectedFile = null;
let inputUrl = null;
let outputUrl = null;
let loaded = false;
let sourceMeta = null;
let progressListenerAttached = false;

const fmtBytes = (n) => n < 1024 ** 2 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`;
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function showFile(file) {
  if (!file) return;
  if ( !(file.type.startsWith('video/') || /\.(mp4|mov|m4v|webm|mkv)$/i.test(file.name))) {
    alert('Pilih file video yang valid.');
    return;
  }
  selectedFile = file;
  sourceMeta = null;
  if (inputUrl) URL.revokeObjectURL(inputUrl);
  inputUrl = URL.createObjectURL(file);
  $('preview').src = inputUrl;
  $('previewWrap').classList.remove('hidden');
  $('fileInfo').classList.remove('hidden');
  $('fileInfo').innerHTML = `<span class="file-dot">●</span><span class="file-name">${escapeHtml(file.name)}</span><span>${fmtBytes(file.size)}</span>`;
  exportBtn.disabled = false;
  $('result').classList.add('hidden');
  $('preview').onloadedmetadata = () => {
    const v = $('preview');
    sourceMeta = { width: v.videoWidth, height: v.videoHeight, duration: Number.isFinite(v.duration) ? v.duration : 0 };
    $('fileInfo').innerHTML = `<span class="file-dot">●</span><span class="file-name">${escapeHtml(file.name)}</span><span>${sourceMeta.width}×${sourceMeta.height} · ${fmtTime(sourceMeta.duration)} · ${fmtBytes(file.size)}</span>`;
  };
}

input.addEventListener('change', e => { showFile(e.target.files[0]); e.target.value = ''; });
const dropzone = $('dropzone');
const resolutionSelect = $('resolution');
const qualityTag = $('qualityTag');
function updateQualityTag() {
  const labels = { '4k': '4K EXPORT', '1080': 'FULL HD READY', source: 'SOURCE SIZE' };
  qualityTag.textContent = labels[resolutionSelect.value] || 'READY';
}
resolutionSelect.addEventListener('change', updateQualityTag);
updateQualityTag();
['dragenter','dragover'].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.add('dragging'); }));
['dragleave','drop'].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.remove('dragging'); }));
dropzone.addEventListener('drop', e => showFile(e.dataTransfer.files[0]));

function setProgress(p, label) {
  const pct = Math.max(0, Math.min(100, Math.round(p * 100)));
  $('progressWrap').classList.remove('hidden');
  $('progressLabel').textContent = label;
  $('progressPct').textContent = `${pct}%`;
  $('progressBar').style.width = `${pct}%`;
}

async function loadEncoder() {
  if (loaded) return;
  if (!progressListenerAttached) {
    ffmpeg.on('progress', ({ progress }) => {
      const p = Math.max(0, Math.min(1, progress || 0));
      setProgress(0.15 + p * 0.8, 'Sedang memproses video…');
    });
    progressListenerAttached = true;
  }
  setProgress(0.02, 'Mengunduh encoder video…');

  // Use the official single-thread core. It does not require SharedArrayBuffer,
  // which makes it more compatible with Safari/iPhone than the multi-thread core.
  const bases = [
    'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd',
    'https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd'
  ];

  let lastError = null;
  for (const base of bases) {
    try {
      await ffmpeg.load({
        coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${base}/ffmpeg-core.wasm`, 'application/wasm')
      });
      loaded = true;
      return;
    } catch (e) {
      console.warn('Gagal load dari', base, e);
      lastError = e;
      loaded = false;
    }
  }
  throw new Error(`Encoder FFmpeg gagal dimuat. Periksa koneksi internet lalu muat ulang halaman. Detail: ${lastError?.message || lastError || 'tidak diketahui'}`);
}

exportBtn.addEventListener('click', async () => {
  if (!selectedFile) return;
  exportBtn.disabled = true;
  exportBtn.innerHTML = '<span class="spinner"></span> MEMPROSES…';
  $('result').classList.add('hidden');
  let tempInputName = null;
  const outputName = 'tama-hd-output.mp4';
  try {
    await loadEncoder();
    setProgress(0.12, 'Membaca video sumber…');
    const ext = (selectedFile.name.split('.').pop() || 'mov').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mov';
    const inputName = `source.${ext}`;
    tempInputName = inputName;
    // Remove a stale output from a previous failed run before writing a new one.
    try { await ffmpeg.deleteFile(outputName); } catch {}
    await ffmpeg.writeFile(inputName, new Uint8Array(await selectedFile.arrayBuffer()));
    const resolution = $('resolution').value;
    const fpsChoice = $('fps').value;
    const quality = $('quality').value;
    const crf = quality === 'max' ? '14' : quality === 'balanced' ? '19' : '16';
    const dimensions = resolution === '4k' ? '2160:3840' : '1080:1920';
    const filters = [];
    if (resolution === 'source') {
      filters.push("scale='min(1080,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2");
    } else {
      const [w, h] = dimensions.split(':');
      filters.push(`scale=${w}:${h}:force_original_aspect_ratio=decrease:force_divisible_by=2`);
      filters.push(`pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=black`);
    }
    filters.push('setsar=1');
    const fpsArgs = fpsChoice === 'source' ? [] : ['-r', fpsChoice];
    const args = ['-i', inputName, '-map', '0:v:0', '-map', '0:a:0?', '-vf', filters.join(','), ...fpsArgs, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', crf, '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-metadata', 'title=Tama HD Studio', '-y', outputName];
    setProgress(0.15, 'Sedang memproses video…');
    await ffmpeg.exec(args);
    setProgress(0.97, 'Menyiapkan file hasil…');
    const data = await ffmpeg.readFile(outputName);
    const blob = new Blob([data], { type: 'video/mp4' });
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    outputUrl = URL.createObjectURL(blob);
    const outName = `${selectedFile.name.replace(/\.[^.]+$/, '')}-TamaHD.mp4`;
    $('result').innerHTML = `<div class="success-line"><span>✓</span><strong>Video berhasil diekspor</strong></div><div class="result-meta">MP4 · ${fmtBytes(blob.size)} · ${resolution === '4k' ? '4K output' : resolution === '1080' ? '1080p output' : 'source-fit output'}</div><a class="download" href="${outputUrl}" download="${escapeHtml(outName)}">↓ SIMPAN VIDEO MP4</a><small>Periksa hasilnya sebelum upload. Jika file terlalu besar untuk perangkat atau koneksi, coba opsi 1080p.</small>`;
    $('result').classList.remove('hidden');
    setProgress(1, 'Selesai — video siap disimpan.');
  } catch (err) {
    console.error(err);
    $('progressWrap').classList.remove('hidden');
    $('progressLabel').textContent = 'Ekspor gagal';
    $('progressHint').textContent = `Detail: ${err?.message || err}. Coba muat ulang halaman, gunakan koneksi stabil, atau pilih Full HD.`;
    $('result').innerHTML = `<div class="success-line"><strong>Ekspor belum berhasil</strong></div><div class="result-meta">${escapeHtml(err?.message || String(err))}</div>`;
    $('result').classList.remove('hidden');
  } finally {
    if (tempInputName) { try { await ffmpeg.deleteFile(tempInputName); } catch {} }
    try { await ffmpeg.deleteFile(outputName); } catch {}
    exportBtn.disabled = !selectedFile;
    exportBtn.innerHTML = '<span>✦</span> OPTIMALKAN & EKSPOR VIDEO';
  }
});
