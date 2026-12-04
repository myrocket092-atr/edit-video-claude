// Usage: node render.js <scene> [--stills 1,3.2,6] [--fps 30]
const path = require('path');
const fs = require('fs');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const name = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const fps = +opt('--fps', 30);
const stills = opt('--stills', null);
const scene = require(`./scenes/${name}.js`);
const OUT = path.join(__dirname, '..', 'out');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'page.html'));
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode?.())); });
  await page.waitForTimeout(300);
  const draw = async (t) => {
    const svg = scene.frame(t, {});
    await page.evaluate((h) => { document.getElementById('dyn').innerHTML = h; }, svg);
  };
  if (stills) {
    for (const ts of stills.split(',').map(Number)) {
      await draw(ts);
      await page.screenshot({ path: path.join(OUT, `${name}_still_${ts}.png`) });
    }
    await browser.close();
    return;
  }
  const silent = path.join(OUT, `${name}_silent.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(scene.DURATION * fps);
  for (let f = 0; f < n; f++) {
    await draw(f / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 60 === 0) process.stdout.write(`frame ${f}/${n}\n`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await browser.close();
  // audio
  const cues = path.join(OUT, `${name}_cues.json`);
  fs.writeFileSync(cues, JSON.stringify({ duration: scene.DURATION, sfx: scene.sfx }));
  const wav = path.join(OUT, `${name}_sfx.wav`);
  execFileSync('python3', [path.join(__dirname, 'sfx.py'), cues, wav], { stdio: 'inherit' });
  const final = path.join(OUT, `PMAG_${name}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', final]);
  fs.unlinkSync(cues); fs.unlinkSync(wav);
  console.log('done', final);
})();
