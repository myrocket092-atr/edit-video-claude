# Projek: edit video talking-head guna Remotion

Pengguna bercakap Bahasa Melayu — balas dalam Bahasa Melayu.

## Cara projek ni berfungsi
- `src/edit.ts` ialah pelan edit. Hampir semua permintaan edit = ubah fail ni sahaja.
- `src/captions.json` = transkrip perkataan `{text,start,end}` (saat). Guna timestamp ni untuk tentukan `from`/`to` setiap overlay, supaya grafik keluar tepat bila perkataan disebut.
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
- Preview satu frame: `npx remotion still Video out/f.png --frame=<n>` (30fps → frame = saat × 30)
- Render: `npm run render`
- Komponen baru: tambah jenis dalam `src/types.ts`, komponen dalam `src/components/overlays/`, dan kes dalam `OverlayView` di `src/Video.tsx`.
