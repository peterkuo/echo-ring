// Generate ECHO RING neon concentric rings + gold arc + melody ball PNG icons.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function clampByte(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cx = n / 2;
  const cy = n / 2;
  const rOuter = n * 0.37;
  const rInner = n * 0.25;
  const strokeOuter = n * 0.048;
  const strokeInner = n * 0.032;
  const ballX = cx + n * 0.07;
  const ballY = cy - n * 0.07;
  const ballR = n * 0.075;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx); // [-pi, pi]

      // Deep space gradient background
      const bgFactor = Math.max(0, 1 - dist / (n * 0.72));
      let r = 7 + bgFactor * 14;
      let g = 10 + bgFactor * 22;
      let b = 20 + bgFactor * 42;

      // Outer ring with fatal gap near bottom-right & gold arc near top-left
      const inGap = ang > 0.35 && ang < 1.15;
      const inGold = ang > -2.55 && ang < -1.35;
      const dOuter = Math.abs(dist - rOuter);
      if (!inGap && dOuter < strokeOuter * 1.9) {
        const core = Math.max(0, 1 - dOuter / (strokeOuter * 0.65));
        const glow = Math.exp(-dOuter / (strokeOuter * 0.75));
        if (inGold) {
          r += 255 * (core * 0.85 + glow * 0.45);
          g += 205 * (core * 0.85 + glow * 0.35);
          b += 85 * (core * 0.7 + glow * 0.18);
        } else {
          r += 56 * (core * 0.85 + glow * 0.35);
          g += 242 * (core * 0.85 + glow * 0.4);
          b += 255 * (core * 0.9 + glow * 0.45);
        }
      }

      // Inner preview ring
      const dInner = Math.abs(dist - rInner);
      if (dInner < strokeInner * 1.6 && !(ang > -0.6 && ang < 0.2)) {
        const glow = Math.exp(-dInner / (strokeInner * 0.65));
        r += 80 * glow * 0.45;
        g += 190 * glow * 0.45;
        b += 255 * glow * 0.55;
      }

      // Luminous melody ball
      const dBall = Math.hypot(x + 0.5 - ballX, y + 0.5 - ballY);
      if (dBall < ballR * 2.4) {
        const core = Math.max(0, 1 - dBall / ballR);
        const halo = Math.exp(-dBall / (ballR * 0.9));
        r += 255 * (core * 0.95 + halo * 0.35);
        g += 255 * (core * 0.95 + halo * 0.45);
        b += 255 * (core * 0.98 + halo * 0.55);
      }

      const off = y * (n * 3 + 1) + 1 + x * 3;
      data[off] = clampByte(r);
      data[off + 1] = clampByte(g);
      data[off + 2] = clampByte(b);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated ECHO RING icons (180, 192, 512).');
