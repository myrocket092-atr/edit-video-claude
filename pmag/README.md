# PMAG – Video Promo Kartun TikTok

Video animasi kartun (9:16, 1080x1920, 30fps), dijana dengan kod (SVG + Playwright + ffmpeg).

## Render
```bash
cd pmag/src
node render.js ladies                       # -> pmag/out/PMAG_ladies.mp4
node render.js day1                         # -> 'First Day' gaya gym (watak berbaju, pita)
node render.js beginner                     # -> pmag/out/PMAG_beginner.mp4 (5 tips beginner)
node render.js ladies --stills 1.5,6,14     # gambar pratonton sahaja
```

## Struktur
- `src/person.js` – watak manusia berbaju gaya flat (pelatih, coach), IK tangan/kaki
- `src/gym.js` – gaya PMAG: dinding gym konkrit, label pita, beg gym, ikon barang, end card
- `src/lib.js` – watak kartun, beg tinju, teks komik, kesan POW/flash/shake, end card logo
- `src/scenes/<nama>.js` – skrip satu video (teks, masa, tumbukan, bunyi)
- `src/sfx.py` – jana bunyi (loceng, tumbukan, whoosh)
- `assets/` – logo PMAG + font komik (Bangers, Luckiest Guy – OFL)
