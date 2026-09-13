/**
 * generate-icons.js
 * Generates icon-16.png, icon-48.png, icon-128.png for the DeepStudy extension.
 * Run: node scripts/generate-icons.js
 * Requires: npm install canvas  (or: apt install libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev)
 */

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const SIZES = [16, 48, 128];
const OUT_DIR = path.resolve(__dirname, '../icons');

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background — purple gradient circle
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#8B5CF6');
  grad.addColorStop(1, '#6E36E4');

  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  if (size >= 48) {
    // Tomato emoji-style circle (Pomodoro symbol)
    const r = size * 0.28;
    const cx = size / 2;
    const cy = size / 2 + size * 0.04;

    // Red tomato body
    const tomGrad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
    tomGrad.addColorStop(0, '#FF6B6B');
    tomGrad.addColorStop(1, '#E53E3E');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = tomGrad;
    ctx.fill();

    // Green stem
    ctx.fillStyle = '#48BB78';
    ctx.beginPath();
    ctx.roundRect(cx - size * 0.03, cy - r - size * 0.08, size * 0.06, size * 0.12, size * 0.01);
    ctx.fill();
  } else {
    // Tiny sizes: just a white "D" letter
    ctx.fillStyle = 'white';
    ctx.font = `bold ${size * 0.55}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('D', size / 2, size / 2 + size * 0.04);
  }

  return canvas.toBuffer('image/png');
}

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

for (const size of SIZES) {
  const buf = drawIcon(size);
  const outPath = path.join(OUT_DIR, `icon-${size}.png`);
  fs.writeFileSync(outPath, buf);
  console.log(`✅  Generated ${outPath}  (${buf.length} bytes)`);
}

console.log('\nAll icons generated successfully!');
