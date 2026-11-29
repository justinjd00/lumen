// Pulls the dominant vivid colour out of a skin's art. The splash is drawn
// into a tiny canvas, pixels are bucketed by hue, and buckets are weighted by
// saturation so a gold rim beats a grey sky. The result is turned into an
// accent bright enough for text on the client's dark ground, plus a deep tone
// for washes.

const cache = new Map();
const FALLBACK = { accent: "#c8aa6e", deep: "#1e2328", glow: "rgba(200,170,110,0.35)", rgb: [200, 170, 110] };

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

function hsl(h, s, l) {
  return `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
}

function hslToRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function paletteFor(src) {
  if (!src) return FALLBACK;
  if (cache.has(src)) return cache.get(src);
  const job = (async () => {
    try {
      const img = await loadImage(src);
      const W = 48, H = 27;
      const canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, W, H);
      const px = ctx.getImageData(0, 0, W, H).data;
      const buckets = new Array(24).fill(0).map(() => ({ w: 0, h: 0, s: 0, l: 0 }));
      for (let i = 0; i < px.length; i += 4) {
        const [h, s, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
        if (l < 0.12 || l > 0.92 || s < 0.18) continue;
        const w = s * s * (1 - Math.abs(l - 0.5) * 1.4);
        const b = buckets[Math.floor(h / 15) % 24];
        b.w += w; b.h += h * w; b.s += s * w; b.l += l * w;
      }
      const best = buckets.reduce((a, b) => (b.w > a.w ? b : a));
      if (best.w < 0.5) return FALLBACK;
      const h = best.h / best.w;
      const s = Math.min(0.85, Math.max(0.45, best.s / best.w));
      // Accent sits around 68% lightness: readable on #010a13 at 4.5:1 or better.
      const accent = hsl(h, s, 0.68);
      const deep = hsl(h, Math.min(0.6, s), 0.1);
      const glow = `hsl(${Math.round(h)} ${Math.round(s * 100)}% 60% / 0.35)`;
      return { accent, deep, glow, rgb: hslToRgb(h, s, 0.68) };
    } catch {
      return FALLBACK;
    }
  })();
  cache.set(src, job);
  return job;
}

export const DEFAULT_PALETTE = FALLBACK;
