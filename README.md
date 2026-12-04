# edit-video-claude

Template untuk edit video talking-head gaya **"Edited by Claude"**: caption kinetik (sans + serif italic), ikon 3D terapung, kad "A vs B", ilustrasi atas kepala dan kad nombor skrin penuh. Semuanya dibina guna kod dengan [Remotion](https://www.remotion.dev), jadi awak boleh minta Claude Code yang buat edit.

## Persediaan (sekali sahaja)

Perlu: [Node.js 18+](https://nodejs.org), [Python 3.9+](https://python.org) dan [Claude Code](https://claude.com/claude-code).

```bash
npm install
pip install -r scripts/requirements.txt
```

## Aliran kerja

### 1. Rakam
Rakam talking head (menegak 9:16 lebih baik). Letak fail dalam `public/footage/`, contohnya `public/footage/rakaman.mp4`.

### 2. Transkrip
```bash
python scripts/transcribe.py public/footage/rakaman.mp4
```
Skrip ni hasilkan `src/captions.json`, iaitu setiap perkataan dengan masa mula dan tamat.

### 3. (Pilihan) Buang background
Kalau nak ganti latar dengan biru gelap macam contoh, eksport versi tanpa background sebagai **WebM lutsinar** (alpha) ke `public/footage/cutout.webm`. Antara cara buat:
- **CapCut** → Remove background → eksport dengan latar hijau, lepas tu chroma key
- **Runway** → Remove Background → eksport WebM/ProRes 4444
- **DaVinci Resolve** → Magic Mask → render ProRes 4444 / WebM alpha

Tanpa cutout pun boleh, cuma latar asal rakaman yang akan nampak.

### 4. Sediakan aset
Letak PNG lutsinar dalam `public/assets/`: watak 3D, ikon (TikTok, Google, mentol dan lain-lain).
Watak gaya clay/Pixar boleh dijana guna AI gambar (ChatGPT, Gemini, Midjourney). Contoh prompt:
> *3D clay render of a young Malaysian man in a black hoodie holding a phone, Pixar style, soft studio lighting, transparent background, full body*

Sebelum ada aset, guna emoji dulu (contohnya `"💡"`) sebagai pengganti sementara.

### 5. Minta Claude edit
Buka Claude Code dalam folder ni dan bagi arahan, contohnya:

> Saya dah letak `footage/rakaman.mp4` dan dah transkrip. Baca `src/captions.json` dan buat pelan edit dalam `src/edit.ts`:
> hook dengan tajuk besar + ikon terapung, bila sebut "Gen Z dan Millennial" keluarkan kad vs guna `assets/genz.png` dan `assets/millennial.png`, dan setiap poin utama guna kad nombor.

Claude akan ubah `src/edit.ts`. Semua grafik dikawal dari fail ni.

### 6. Preview & render
```bash
npm run studio   # preview dalam browser, boleh scrub timeline
npm run render   # → out/video.mp4 (1080×1920, 30fps)
```

## Struktur

```
src/edit.ts          ← PELAN EDIT (fail yang selalu diubah)
src/captions.json    ← transkrip (dijana oleh scripts/transcribe.py)
src/types.ts         ← jenis overlay yang ada & pilihannya
src/components/      ← TalkingHead, Captions, overlays/*
src/lib/theme.ts     ← font, warna, latar belakang
public/footage/      ← rakaman (tidak di-commit)
public/assets/       ← PNG watak & ikon
```

## Jenis overlay

| `type` | Kegunaan |
|---|---|
| `title` | Tajuk besar di atas, cth. `"*perasan?*"` |
| `icons` | Ikon terapung; `blur` untuk kesan "dekat kamera" |
| `versus` | Dua kad "A vs B" |
| `imageTitle` | Tajuk + ilustrasi besar atas kepala |
| `numberCard` | Kad skrin penuh bernombor (caption disembunyi automatik) |
| `zoom` | Punch-in zoom pada talking head |
| `background` | Tukar latar (perlu cutout) |

Gaya teks: `*perkataan*` → serif italic, `_perkataan_` → kecil.
