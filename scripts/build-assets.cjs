// Готовит ресурсы приложения: сжимает фото, копирует шрифты, рисует иконки.
// Запуск: npm run assets
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const WWW = path.join(ROOT, 'www');
const RES = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');

// ---------- Фото ----------
// width: ширина после сжатия (экран телефона ~400px, плотность до 3x — 900px хватает с запасом для фона под затемнением)
const PHOTOS = {
  'hero-today': { w: 1000, q: 58 },
  'hero-food': { w: 1000, q: 58 },
  'hero-weight': { w: 1000, q: 58 },
  'hero-more': { w: 1000, q: 55 },
  steps: { w: 800, q: 55 },
  walk: { w: 800, q: 55 },
  fruit: { w: 800, q: 55 },
};

// Вертикальные фоны для темы Liquid Glass (1080×1920, обрезка под экран телефона)
const BACKGROUNDS = ['bg-today', 'bg-food', 'bg-weight', 'bg-more'];

async function photos() {
  const out = path.join(WWW, 'img');
  fs.mkdirSync(out, { recursive: true });
  for (const name of BACKGROUNDS) {
    const src = path.join(ROOT, 'assets-src', 'bg', name + '.jpg');
    const dst = path.join(out, name + '.webp');
    await sharp(src).resize({ width: 1080, height: 1920, fit: 'cover' }).webp({ quality: 45, effort: 6 }).toFile(dst);
    console.log('bg ', name, Math.round(fs.statSync(dst).size / 1024) + ' KB');
  }
  for (const [name, o] of Object.entries(PHOTOS)) {
    const src = path.join(ROOT, 'assets-src', 'photos', name + '.jpg');
    const dst = path.join(out, name + '.webp');
    await sharp(src).resize({ width: o.w, withoutEnlargement: true }).webp({ quality: o.q, effort: 6 }).toFile(dst);
    console.log('img', name, Math.round(fs.statSync(dst).size / 1024) + ' KB');
  }
}

// ---------- Шрифты ----------
function fonts() {
  const out = path.join(WWW, 'fonts');
  fs.mkdirSync(out, { recursive: true });
  const list = [
    ['unbounded', [600, 700, 800]],
    ['manrope', [500, 600, 700, 800]],
  ];
  for (const [fam, weights] of list) {
    for (const w of weights) {
      for (const sub of ['cyrillic', 'latin']) {
        const f = `${fam}-${sub}-${w}-normal.woff2`;
        fs.copyFileSync(path.join(ROOT, 'node_modules', '@fontsource', fam, 'files', f), path.join(out, f));
      }
    }
  }
  console.log('fonts copied');
}

// ---------- Иконки ----------
const BG = `
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFB23F"/>
      <stop offset=".48" stop-color="#FF4F5E"/>
      <stop offset="1" stop-color="#8A3DFF"/>
    </linearGradient>
    <radialGradient id="h" cx=".25" cy=".15" r=".8">
      <stop offset="0" stop-color="#fff" stop-opacity=".35"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

// Знак: кольцо прогресса (как кольцо калорий) и галочка внутри. Рисуется в квадрате 108x108 (размер адаптивной иконки Android).
const GLYPH = `
  <g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="54" cy="54" r="22" stroke-opacity=".28" stroke-width="7"/>
    <path d="M54 32 A22 22 0 1 1 32.6 59" stroke-width="7"/>
    <path d="M44.5 54.5 l6.5 6.5 l13 -14" stroke-width="7"/>
  </g>
  <circle cx="32.6" cy="59" r="5.2" fill="#D9FF4A"/>`;

const svgForeground = (s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 108 108">${GLYPH}</svg>`);
const svgBackground = (s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 108 108">${BG}<rect width="108" height="108" fill="url(#g)"/><rect width="108" height="108" fill="url(#h)"/></svg>`);
// Обычная иконка (для старых Android): знак на градиенте, обрезанный в скруглённый квадрат или круг.
const svgLegacy = (s, round) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="18 18 72 72">${BG}
  <clipPath id="c">${round ? '<circle cx="54" cy="54" r="36"/>' : '<rect x="18" y="18" width="72" height="72" rx="16"/>'}</clipPath>
  <g clip-path="url(#c)"><rect width="108" height="108" fill="url(#g)"/><rect width="108" height="108" fill="url(#h)"/></g>
  <g transform="translate(54 54) scale(0.92) translate(-54 -54)">${GLYPH}</g></svg>`);

async function icons() {
  // Большая иконка для README и вкладки браузера
  fs.mkdirSync(path.join(WWW, 'img'), { recursive: true });
  await sharp(svgLegacy(512, false)).png().toFile(path.join(WWW, 'img', 'icon.png'));

  if (!fs.existsSync(RES)) {
    console.log('android/ ещё нет, иконки Android пропущены');
    return;
  }
  const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, k] of Object.entries(dens)) {
    const dir = path.join(RES, 'mipmap-' + d);
    fs.mkdirSync(dir, { recursive: true });
    const legacy = Math.round(48 * k);
    const adaptive = Math.round(108 * k);
    await sharp(svgLegacy(legacy, false)).png().toFile(path.join(dir, 'ic_launcher.png'));
    await sharp(svgLegacy(legacy, true)).png().toFile(path.join(dir, 'ic_launcher_round.png'));
    await sharp(svgForeground(adaptive)).png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
    await sharp(svgBackground(adaptive)).png().toFile(path.join(dir, 'ic_launcher_background.png'));
  }
  const any = path.join(RES, 'mipmap-anydpi-v26');
  fs.mkdirSync(any, { recursive: true });
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
    <monochrome android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
  fs.writeFileSync(path.join(any, 'ic_launcher.xml'), xml);
  fs.writeFileSync(path.join(any, 'ic_launcher_round.xml'), xml);

  // Маленькая белая иконка для строки уведомлений
  const drw = path.join(RES, 'drawable');
  fs.mkdirSync(drw, { recursive: true });
  fs.writeFileSync(path.join(drw, 'ic_stat_plan.xml'), `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:strokeColor="#FFFFFFFF" android:strokeWidth="2.4" android:strokeLineCap="round"
        android:pathData="M12,3 A9,9 0 1,1 3.2,14"/>
    <path android:strokeColor="#FFFFFFFF" android:strokeWidth="2.4" android:strokeLineCap="round" android:strokeLineJoin="round"
        android:pathData="M8.2,12.2 L10.9,14.9 L16,9.4"/>
</vector>
`);
  console.log('android icons written');
}

(async () => {
  const only = process.argv[2];
  if (!only || only === 'photos') await photos();
  if (!only || only === 'fonts') fonts();
  if (!only || only === 'icons') await icons();
})().catch((e) => { console.error(e); process.exit(1); });
