// Turns an element into a PNG, drawn by the browser itself (D-057): the element is copied into an
// SVG <foreignObject> together with this site's own CSS and the font files it uses (fetched from
// this site and embedded), then painted onto a canvas at `scale`. No library and no other site is
// involved. Only the element passed in is drawn; nothing is sent anywhere.

const FAMILIES = ['Dela Gothic One', 'Zen Maru Gothic'];

// Every rule of this site's stylesheets except @font-face (the fonts are embedded instead) and
// @import (whose sheets are walked into).
function cssText() {
  const out = [];
  const walk = (rules) => {
    for (const rule of rules) {
      if (rule instanceof CSSImportRule) { if (rule.styleSheet) walk(rule.styleSheet.cssRules); continue; }
      if (rule instanceof CSSFontFaceRule) continue;
      out.push(rule.cssText);
    }
  };
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules); } catch { /* a sheet from another site: not ours to read */ }
  }
  return out.join('\n');
}

function faceRules() {
  const out = [];
  const walk = (rules, base) => {
    for (const rule of rules) {
      if (rule instanceof CSSImportRule) { if (rule.styleSheet) walk(rule.styleSheet.cssRules, rule.styleSheet.href || base); continue; }
      if (rule instanceof CSSFontFaceRule) out.push({ rule, base });
    }
  };
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules, sheet.href || location.href); } catch { /* another site's sheet */ }
  }
  return out;
}

// Whether a unicode-range ("U+0000-00FF, U+0131, U+4??") covers any of the code points.
function covers(range, points) {
  if (!range) return true;
  return range.split(',').some((part) => {
    const p = part.trim().replace(/^U\+/i, '');
    let lo; let hi;
    if (p.includes('?')) { lo = parseInt(p.replace(/\?/g, '0'), 16); hi = parseInt(p.replace(/\?/g, 'F'), 16); }
    else { [lo, hi] = p.split('-').map((x) => parseInt(x, 16)); if (hi === undefined || Number.isNaN(hi)) hi = lo; }
    for (const c of points) if (c >= lo && c <= hi) return true;
    return false;
  });
}

function base64(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

const fontCache = new Map();

// @font-face rules for the slices of our two typefaces that the text needs, with each file
// embedded as a data: URL. Only files from this site are fetched.
async function fontFaces(text) {
  const points = new Set([...text].map((ch) => ch.codePointAt(0)));
  const faces = faceRules().filter(({ rule }) => {
    const family = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
    return FAMILIES.includes(family) && covers(rule.style.getPropertyValue('unicode-range'), points);
  });
  const css = await Promise.all(faces.map(async ({ rule, base }) => {
    const m = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(rule.style.getPropertyValue('src'));
    if (!m) return '';
    const url = new URL(m[1], base);
    if (url.origin !== location.origin) return '';
    if (!fontCache.has(url.href)) {
      fontCache.set(url.href, fetch(url, { credentials: 'same-origin' })
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
        .then((buf) => `data:font/woff2;base64,${base64(buf)}`)
        .catch((err) => { fontCache.delete(url.href); throw err; }));
    }
    const data = await fontCache.get(url.href);
    const s = rule.style;
    return `@font-face{font-family:${s.getPropertyValue('font-family')};font-style:${s.getPropertyValue('font-style') || 'normal'};font-weight:${s.getPropertyValue('font-weight') || '400'};font-display:block;src:url(${data}) format("woff2");${s.getPropertyValue('unicode-range') ? `unicode-range:${s.getPropertyValue('unicode-range')};` : ''}}`;
  }));
  return css.join('\n');
}

const load = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error('The card could not be drawn.'));
  img.src = src;
});

// Draws `node` (already laid out in the page, `width` x `height` CSS pixels) into a PNG blob,
// `scale` device pixels per CSS pixel. With `fit` ({ width, height, fill } in device pixels) the
// image is exactly that size: the node is scaled down if it would not fit, centred, and the rest
// filled with `fill` (the node's own background, so the seam doesn't show).
export async function nodeToPng(node, { width, height, scale = 3, fit = null }) {
  await document.fonts.ready;
  const fonts = await fontFaces(`${node.textContent} 0123456789`);
  const root = document.documentElement;
  const body = getComputedStyle(document.body);
  const wrap = document.createElement('div');
  wrap.setAttribute('style', `width:${width}px;height:${height}px;font-family:${body.fontFamily};font-size:${body.fontSize};font-weight:${body.fontWeight};line-height:${body.lineHeight};-webkit-font-smoothing:antialiased`);
  wrap.appendChild(node.cloneNode(true));
  const html = new XMLSerializer().serializeToString(wrap);
  const theme = ['data-theme', 'data-theme-choice']
    .filter((a) => root.hasAttribute(a))
    .map((a) => ` ${a}="${root.getAttribute(a).replace(/[^a-z-]/gi, '')}"`).join('');
  // Any "]]>" in the CSS is split across two CDATA sections, so it can't end the block early.
  const css = `${fonts}\n${cssText()}`.replace(/]]>/g, ']]]]><![CDATA[>');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"${theme}><style><![CDATA[${css}]]></style><foreignObject x="0" y="0" width="${width}" height="${height}">${html}</foreignObject></svg>`;
  const img = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  if (img.decode) await img.decode().catch(() => {});
  const canvas = document.createElement('canvas');
  const s = fit ? Math.min(scale, fit.width / width, fit.height / height) : scale;
  canvas.width = fit ? fit.width : Math.round(width * s);
  canvas.height = fit ? fit.height : Math.round(height * s);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  if (fit?.fill) { ctx.fillStyle = fit.fill; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  const w = Math.round(width * s);
  const h = Math.round(height * s);
  ctx.drawImage(img, Math.round((canvas.width - w) / 2), Math.round((canvas.height - h) / 2), w, h);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image.'))), 'image/png'));
}

// Saves a blob as a file on this device.
export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
