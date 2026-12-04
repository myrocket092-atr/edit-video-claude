# PMAG – Video Promo Kartun TikTok

Video animasi kartun (9:16, 1080x1920, 30fps), dijana dengan kod (SVG + Playwright + ffmpeg).

## Render
```bash
cd pmag/src
node render.js ladies                       # -> pmag/out/PMAG_ladies.mp4
node render.js jab_mistake                  # -> gaya 'fight lab' mannequin (maskulin)
node render.js beginner                     # -> pmag/out/PMAG_beginner.mp4 (5 tips beginner)
node render.js ladies --stills 1.5,6,14     # gambar pratonton sahaja
```

## Struktur
- `src/mannequin.js` – petinju mannequin 3D (IK tangan/kaki, pose, aim tumbukan)
- `src/dark.js` – gaya gelap: spotlight, health bar, anotasi marker, stamp, end card
- `src/lib.js` – watak kartun, beg tinju, teks komik, kesan POW/flash/shake, end card logo
- `src/scenes/<nama>.js` – skrip satu video (teks, masa, tumbukan, bunyi)
- `src/sfx.py` – jana bunyi (loceng, tumbukan, whoosh)
- `assets/` – logo PMAG + font komik (Bangers, Luckiest Guy – OFL)
