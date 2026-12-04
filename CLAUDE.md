# Projek: edit video talking-head guna Remotion

Pengguna bercakap Bahasa Melayu — balas dalam Bahasa Melayu.

## Cara projek ni berfungsi
- Setiap video = satu folder dalam `src/projects/<projek>/` (`plan.ts` + `captions.json`), didaftar dalam `src/projects/index.ts`. Hampir semua permintaan edit = ubah `plan.ts` sahaja.
- `captions.json` = transkrip perkataan `{text,start,end}` dalam masa rakaman ASAL. Overlay guna masa video AKHIR. Kalau ada `segments`, tukar: masa akhir = outStart segmen + (masa asal − start segmen).
- Semak transkrip untuk salah eja nama tempat/jenama sebelum render.
- Jenis overlay & pilihannya ditakrif dalam `src/types.ts`; komponen dalam `src/components/overlays/`.
- `durationInSeconds` mesti ≥ hujung perkataan terakhir + ~0.5s.

## Panduan gaya (ikut video rujukan)
- Tukar visual setiap 2–4 saat; jangan biar talking head kosong lebih ~4 saat — guna `zoom` sekurang-kurangnya.
- Hook (0–2s): `title` besar serif italic + `icons` banyak, sebahagian `blur` di tepi untuk depth.
- Bila skrip membandingkan dua benda → `versus`.
- Bila sebut objek/aksi konkrit → `imageTitle` dengan ilustrasi.
- Setiap poin bernombor ("yang pertama", "kedua"…) → `numberCard` dengan `step`/`totalSteps`.
- `emphasis`: pilih 1 perkataan kunci setiap ayat (bukan kata hubung).
- Overlay jangan bertindih kecuali `icons`/`zoom` dengan yang lain.

## Arahan
- Semak jenis: `npm run typecheck`
- Preview satu frame: `npx remotion still <Projek> out/f.png --frame=<n>` (30fps → frame = saat × 30)
- Render: `npx remotion render <Projek> out/<nama>.mp4`
- Komponen baru: tambah jenis dalam `src/types.ts`, komponen dalam `src/components/overlays/`, dan kes dalam `OverlayView` di `src/Video.tsx`.
