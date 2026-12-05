// The cast: 天宇布袋戲's heroes and villains (plus the original skeleton soldier), all built on Moonshadow's hero sheet.
// Each one is a palette remap of the hero's exact sprite colours, pixel accessories drawn in code that follow the head
// in every frame (the eye pixel is the anchor: x, y below are offsets from it, facing right), a blade of his own and,
// for the heroes, a colour of sword-qi. The figures are mirrored by the caller when they face left.

// ---- pixel helpers
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const px = (g, x, y, c) => R(g, x, y, 1, 1, c);
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// rows of [dy, dx0, dx1] filled relative to (x, y)
function rows(g, x, y, list, c) { for (const [dy, a, b] of list) R(g, x + a, y + dy, b - a + 1, 1, c); }
function dots(g, x, y, list, c) { for (const [dx, dy] of list) px(g, x + dx, y + dy, c); }

// ---- the head geometry, per frame (from the sheet: the red eye pixel next to the cheek)
export const HEADO = [[0, 0], [1, -1], [0, 0], [1, 1]];                // shoulder / idle frames: the head bobs with his breathing
export const IDLE_EYE = HEADO.map(([x, y]) => [16 + x, 9 + y]);
export const ATK_EYE = [[39, 8], [28, 13, 1], [39, 8], [39, 8], [39, 8], [39, 8]];   // attack row (frame 1: mid-spin, face hidden)
export const RUN_EYE = [[36, 11], [36, 13], [36, 11], [36, 10], [36, 8], [35, 8], [36, 11], [36, 13], [36, 11], [36, 10], [36, 8], [35, 8]];
export const RUN = { y: 43, w: 48, h: 45, n: 12, ax: 24.8, ay: [44, 45, 45, 45, 44, 36, 44, 45, 45, 45, 44, 38] };
// the head in a shoulder frame (frame 0 coordinates; shifted by HEADO): what flies off when it is cut
export const HEAD_ROWS = [[0, 11, 21], [1, 11, 21], [2, 11, 21], [3, 11, 21], [4, 11, 21], [5, 11, 21], [6, 11, 21], [7, 11, 19], [8, 11, 18], [9, 11, 18], [10, 12, 18], [11, 13, 18], [12, 14, 18]];

// ---- the blades. len: blade length; w: 1-3 pixels broad; curve: how far the tip bends (刀); wave: a snaking blade;
// shaft/hilt: pole forward / grip behind the fist; gw: guard half-width; glow: a soft light round it
const STEEL = { len: 34, w: 2, curve: 0, edge: '#e2eaf6', body: '#76839e', guard: '#ffcc61', gw: 2, hilt: 4, grip: '#3a1410', pommel: '#ffcc61' };
export function drawBlade(g, fx, fy, ang, B, alpha = 1, shine = -1, flat = null, o = {}) {
  if (B.fan) return drawFan(g, fx, fy, ang, B, o.open ?? (o.noHilt ? 1 : 0), alpha, flat, o);         // a folding fan
  if (B.scroll) return drawScroll(g, fx, fy, ang, B, o.open ?? (o.noHilt ? 1 : 0), alpha, flat, o);   // a book scroll
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, sh = B.shaft || 0, L = B.len + sh, s0 = 3 + sh;
  const off = (s) => { const u = clamp((s - s0) / Math.max(1, L - s0)); return (B.curve || 0) * u * u + (B.wave ? Math.sin(s * 0.75) * B.wave : 0); };
  g.globalAlpha = alpha;
  if (B.glow && !flat && alpha > 0.5) { // a soft glow round the blade
    g.globalCompositeOperation = 'lighter';
    for (let s = s0; s <= L; s += 1) {
      const c = off(s), x = fx + dx * s + nx * c, y = fy + dy * s + ny * c, f = 0.35 * (o.glowK ?? 1);
      for (let k = -2; k <= B.w + 1; k++) { g.globalAlpha = alpha * f * (k < 0 || k >= B.w ? 0.55 : 0.25); px(g, x + nx * k, y + ny * k, B.glow); }
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = alpha;
  }
  if (sh) for (let s = 2; s < s0; s += 0.5) px(g, fx + dx * s, fy + dy * s, flat || B.grip);       // the pole up to the blade
  for (let s = s0; s <= L; s += 0.5) {
    const c = off(s), x = fx + dx * s + nx * c, y = fy + dy * s + ny * c, lit = shine >= 0 && Math.abs(s - lerp(s0, L, shine)) < 2.5;
    px(g, x, y, flat || (lit ? '#ffffff' : B.edge));
    for (let k = 1; k < B.w; k++) if (B.square || s < L - 2 - 2 * k) px(g, x + nx * k, y + ny * k, flat || (lit ? '#dff0ff' : k === 1 ? B.body : B.back || B.body));
    if (B.rings && k3(s - s0) && s < L - 6) px(g, x + nx * B.w, y + ny * B.w, flat || B.rings);
  }
  const gs = sh ? s0 - 1 : 2;
  for (let k = -B.gw; k <= B.gw; k += 0.5) px(g, fx + dx * gs + nx * k, fy + dy * gs + ny * k, flat || B.guard);
  if (!o.noHilt) {
    const H = B.hilt || 4;
    for (let s = -H; s <= 1; s += 0.5) px(g, fx + dx * s, fy + dy * s, flat || (s < -H + 1 ? B.pommel || B.guard : B.wrap && Math.round(s) % 2 ? B.wrap : B.grip));
    if (B.tassel && !flat) { // a tassel hanging from the pommel
      const tx = fx - dx * (H + 0.5), ty = fy - dy * (H + 0.5);
      for (let i = 1; i <= 5; i++) px(g, tx + Math.sin((o.a || 0) * 3 + i * 0.7) * i * 0.18, ty + i, i < 2 ? B.guard : B.tassel);
    }
  }
  if (B.spark && !flat && alpha > 0.5) { // crackling lightning along the blade
    const ph = Math.floor((o.a || 0) * 14);
    for (let i = 0; i < 4; i++) {
      const r = rr(ph * 7 + i), s = lerp(s0, L, r), c = off(s), side = rr(ph * 3 + i * 5) < 0.5 ? -2 : B.w + 1;
      g.globalCompositeOperation = 'lighter'; px(g, fx + dx * s + nx * (c + side), fy + dy * s + ny * (c + side), B.spark); px(g, fx + dx * (s + 1) + nx * (c + side * 0.5), fy + dy * (s + 1) + ny * (c + side * 0.5), B.spark);
      g.globalCompositeOperation = 'source-over';
    }
  }
  g.globalAlpha = 1;
}
// ---- a folding fan (摺扇) in place of a blade: B.fan, len (rib length), spread (radians when fully open), rib / ribL
// (bamboo sticks), silk [two pleat shades], rim, motif (the painted clouds), pin. open 0 = shut (a stick along ang),
// 1 = a full arc centred on ang. Whole pixels, like the blades.
export function drawFan(g, fx, fy, ang, F, open = 0, alpha = 1, flat = null, o = {}) {
  const L = F.len || 13, k = clamp(open), c = (x) => flat || x;
  g.globalAlpha = alpha;
  if (F.glow && !flat && alpha > 0.5 && k > 0.5) { // a faint light round the open face
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha * 0.18 * (o.glowK ?? 1);
    const sp = k * (F.spread || 2.7);
    for (let r = L * 0.4; r <= L + 2; r += 1) for (let j = 0, n = Math.ceil(sp * r * 1.4); j <= n; j++) { const an = ang - sp / 2 - 0.12 + (sp + 0.24) * j / n; px(g, fx + Math.cos(an) * r, fy + Math.sin(an) * r, F.glow); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = alpha;
  }
  if (k < 0.1) { // shut: a slim stick of folded silk between two outer guards
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    for (let s = -2; s <= L; s += 0.5) {
      const x = fx + Math.cos(ang) * s, y = fy + Math.sin(ang) * s;
      px(g, x, y, c(s < 0.5 ? F.rib : s > L - 1.2 ? F.rim : F.silk[1]));
      if (s > 0.5 && s < L - 0.5) px(g, x + nx, y + ny, c(s > L * 0.4 ? F.silk[0] : F.rib));
      if (L > 15 && s > L * 0.3 && s < L - 1) px(g, x - nx, y - ny, c(F.rib));
    }
    px(g, fx - Math.cos(ang) * 2, fy - Math.sin(ang) * 2, c(F.pin || F.rim));
    g.globalAlpha = 1; return;
  }
  const sp = k * (F.spread || 2.7), a0 = ang - sp / 2, n = Math.max(3, Math.round(k * 11)), rIn = L * 0.4;
  for (let i = 0; i <= n; i++) { const an = a0 + sp * i / n; for (let s = 1; s < rIn + 0.6; s += 0.5) px(g, fx + Math.cos(an) * s, fy + Math.sin(an) * s, c(i % 2 ? F.rib : F.ribL || F.rib)); }
  const mid = (rIn + L) / 2;
  for (let r = rIn; r <= L; r += 0.5) {
    const m = Math.ceil(sp * r * 1.7);
    for (let j = 0; j <= m; j++) {
      const u = j / m, an = a0 + sp * u, seg = Math.min(n - 1, Math.floor(u * n));
      let col = r > L - 1 ? F.rim : seg % 2 ? F.silk[0] : F.silk[1];
      if (F.motif && k > 0.6) { // a band of cloud scrolls across the middle of the face, a few drops of light near the rim
        const d = r - mid, wave = Math.sin(u * 18) * 1.1;
        if (Math.abs(d - wave) < 0.5 && u > 0.12 && u < 0.88) col = F.motif;
        else if (r > L - 2.2 && r <= L - 1 && (Math.round(u * 40) % 9 === 0)) col = F.motif;
      }
      px(g, fx + Math.cos(an) * r, fy + Math.sin(an) * r, c(col));
    }
  }
  for (const an of [a0, a0 + sp]) for (let s = 1; s <= L; s += 0.5) px(g, fx + Math.cos(an) * s, fy + Math.sin(an) * s, c(F.rib));   // the two guard sticks
  px(g, fx, fy, c(F.pin || F.rim));
  g.globalAlpha = 1;
}
// ---- a book scroll (書捲) in place of a blade: B.scroll. Shut: a rolled scroll held like a baton (paper wound on a
// rod, two knobs). Open (0..1): the paper unrolls along ang into a long strip with red borders and columns of ink,
// the far roller at its tip. len: the strip when fully open; w: its breadth; rod: the rolled length.
export function drawScroll(g, fx, fy, ang, B, open = 0, alpha = 1, flat = null, o = {}) {
  const k = clamp(open), c = (x) => flat || x, dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  g.globalAlpha = alpha;
  if (k < 0.1) { // shut: the roll across the fist, knobs at both ends
    const L = B.rod || 9;
    for (let s = -3; s <= L; s += 0.5) {
      const x = fx + dx * s, y = fy + dy * s, end = s < -2 || s > L - 1, band = Math.abs(s - L * 0.5) < 1;
      for (let w = -1; w <= 2; w++) px(g, x + nx * w, y + ny * w, c(end ? B.knob : band ? B.edge : w === -1 ? B.paperL : w === 2 ? B.edge : B.paper));
    }
    px(g, fx - dx * 4, fy - dy * 4, c(B.knob)); px(g, fx + dx * (L + 1), fy + dy * (L + 1), c(B.knob));
    g.globalAlpha = 1; return;
  }
  const L = (B.len || 30) * k, W = B.w || 5, h0 = -Math.floor(W / 2);
  if (B.glow && !flat && alpha > 0.5) { // a faint light round the open paper
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha * 0.22 * (o.glowK ?? 1);
    for (let s = 0; s <= L + 2; s += 1) for (let w = h0 - 2; w <= h0 + W + 1; w++) px(g, fx + dx * s + nx * w, fy + dy * s + ny * w, B.glow);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = alpha;
  }
  for (let s = 0; s <= L; s += 0.5) {
    const wave = Math.sin(s * 0.35 + (o.a || 0) * 8) * 0.6 * (s / Math.max(1, L));
    for (let w = h0; w < h0 + W; w++) {
      const edge = w === h0 || w === h0 + W - 1;
      let col = edge ? B.edge : B.paper;
      // columns of ink: a short stroke every few pixels along the strip
      const cs = Math.round(s);
      if (!edge && s > 3 && s < L - 2 && cs % 3 !== 0 && rr(Math.floor(cs / 3) * 13 + w * 5 + (cs % 3) * 3) > 0.45) col = B.ink;
      px(g, fx + dx * s + nx * (w + wave), fy + dy * s + ny * (w + wave), c(col));
    }
  }
  // the roll still in his hand and the far roller at the tip
  for (const s of [0, L]) for (let w = h0 - 1; w <= h0 + W; w++) { px(g, fx + dx * s + nx * w, fy + dy * s + ny * w, c(w === h0 - 1 || w === h0 + W ? B.knob : B.roll || B.paperL)); px(g, fx + dx * (s + (s ? 1 : -1)) + nx * w, fy + dy * (s + (s ? 1 : -1)) + ny * w, c(B.knob)); }
  g.globalAlpha = 1;
}
const k3 = (s) => Math.abs(s % 5) < 0.25;
const rr = (i) => { const s = Math.sin(i * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };

// ---- the front arm and fist (the shoulder sprite has its forearm erased): colours through the character's palette
export function drawArm(g, C, bx, by, fx, fy, sil) {
  const p = (c) => (sil ? '#000' : C.pc(c));
  const D = p('#130a1b'), B = p('#983e1d'), S = p('#671915'), O = p('#bc6c17'), E = p('#3b2a4e');
  const sx = bx + 21, sy = by + 15, bend = clamp((by + 18 - fy) / 6);
  const ex = lerp((sx + fx) / 2 + 1, bx + 25 + (fx - bx - 24) * 0.5, bend), ey = lerp((sy + fy) / 2 + 1, Math.min(by + 21, fy + 8), bend);
  for (let k = 0; k <= 1; k += 0.1) { const x = lerp(sx, ex, k), y = lerp(sy, ey, k); px(g, x, y, D); px(g, x + 1, y, D); px(g, x - 1, y + 1, D); px(g, x + 2, y, E); }
  for (let k = 0; k <= 1; k += 0.1) { const x = lerp(ex, fx + 1, k), y = lerp(ey, fy + 2, k); px(g, x, y, S); px(g, x + 1, y, B); px(g, x + 2, y, S); }
  px(g, ex + 1, ey - 1, O);
}
export function drawFist(g, C, fx, fy, sil) {
  const p = (c) => (sil ? '#000' : C.pc(c)), x = Math.round(fx), y = Math.round(fy);
  R(g, x - 2, y - 2, 5, 5, p('#671915')); R(g, x - 1, y - 1, 3, 3, p('#983e1d')); R(g, x - 1, y - 1, 3, 1, p('#e1924d')); R(g, x - 1, y, 1, 1, p('#bc6c17'));
}

// ---- accessories. layer: 'back' (behind the head, flies with it), 'head', 'body' (stays with the body when cut).
// noface: the face is hidden in this frame (mid-spin) so masks, beards and patches are skipped.
const ACC = {
  cap: { layer: 'head', draw(g, x, y, o) { // a neat dome of hair over the hero's spiky crown
    const [L, M, D] = o.c;
    rows(g, x, y, [[-8, -1, 2], [-7, -3, 3], [-6, -5, 4], [-5, -6, 4], [-4, -6, 4], [-3, -6, 3]], M);
    rows(g, x, y, [[-7, -2, 0], [-6, -4, -2], [-5, -5, -4]], L);
    dots(g, x, y, [[3, -7], [4, -6], [4, -5], [4, -4], [3, -3], [-6, -3], [-6, -4]], D);
  } },
  topknot: { layer: 'head', draw(g, x, y, o) {
    const [L, M] = o.c;
    rows(g, x, y, [[-11, -2, 0], [-10, -3, 1], [-9, -3, 1]], M); dots(g, x, y, [[-2, -11], [-3, -10]], L);
    if (o.pin) { R(g, x - 6, y - 10, 10, 1, o.pin); px(g, x + 4, y - 10, o.pin2 || o.pin); px(g, x - 7, y - 10, o.pin2 || o.pin); }
  } },
  crown: { layer: 'head', draw(g, x, y, o) { // a small gold guan on the crown of the head, a pin through it
    const [L, M, D] = o.c;
    rows(g, x, y, [[-10, -2, 0], [-9, -3, 1]], M); dots(g, x, y, [[-3, -10], [1, -10], [-1, -11]], L); px(g, x - 2, y - 10, L);
    R(g, x - 6, y - 9, 10, 1, L); px(g, x + 4, y - 9, D); px(g, x - 7, y - 9, D);
  } },
  ponytail: { layer: 'back', draw(g, x, y, o, a) {
    const [L, M, D] = o.c, N = o.len || 12;
    // tied high at the back of the crown, streaming back in the wind
    for (let i = 0; i < N; i++) { const k = i / N, sx = -6 - i * 0.85, sy = -8 + i * 0.5 + Math.sin(a * 3 + i * 0.55) * k * 1.6; R(g, x + sx, y + sy, 1, k < 0.65 ? 2 : 1, i % 3 === 0 ? L : i % 3 === 2 ? D : M); }
    if (o.ribbon) { R(g, x - 7, y - 9, 2, 2, o.ribbon); for (let k = 0; k < 2; k++) for (let i = 1; i <= 5; i++) px(g, x - 7 - i * 0.9, y - 8 + k * 1.5 + i * 0.7 + Math.sin(a * 5 + i * 0.8 + k) * 0.6, o.ribbon); }
  } },
  longhair: { layer: 'back', draw(g, x, y, o, a) {
    const [L, M, D] = o.c, N = o.len || 13;
    for (let i = 0; i < N; i++) { const k = i / N, sx = -7 - i * 0.12 + Math.sin(a * 2 + i * 0.4) * k * 1.2; R(g, x + sx, y - 4 + i, k < 0.75 ? 3 : 2, 1, M); px(g, x + sx, y - 4 + i, D); if (i % 3 === 0) px(g, x + sx + 1, y - 4 + i, L); }
  } },
  sidelock: { layer: 'head', draw(g, x, y, o) { const [L, M] = o.c; R(g, x - 3, y - 2, 1, 7, M); px(g, x - 3, y - 2, L); } },
  spiky: { layer: 'head', draw(g, x, y, o) {
    const [L, M, D] = o.c;
    dots(g, x, y, [[-5, -7], [-6, -6], [-7, -5], [-8, -4], [-3, -9], [-4, -8], [-2, -9], [0, -9], [1, -10], [1, -9], [3, -9], [4, -8], [5, -7], [5, -6], [-6, -4]], M);
    dots(g, x, y, [[-3, -10], [1, -11], [4, -9], [6, -7], [-8, -5], [-9, -4]], L);
    dots(g, x, y, [[-7, -4], [-5, -6], [2, -9], [5, -5]], D);
  } },
  strands: { layer: 'head', draw(g, x, y, o, a) { // messy loose strands
    const [L, M] = o.c, w = Math.round(Math.sin(a * 3) * 0.6);
    dots(g, x, y, [[-7, -5], [-8, -4 + w], [-6, -8], [-7, -9], [5, -6], [6, -5 + w], [1, -9], [2, -10], [-3, -9], [-9, -3 + w]], M);
    dots(g, x, y, [[-7, -8], [2, -11], [-2, -10]], L);
  } },
  bald: { layer: 'head', draw(g, x, y, o) { // a shaved head (the hair is already remapped to skin)
    const [L, M, D] = o.c;
    rows(g, x, y, [[-8, -2, 1], [-7, -4, 2], [-6, -5, 3], [-5, -6, 3], [-4, -6, 3], [-3, -6, 3]], M);
    rows(g, x, y, [[-7, -3, -1], [-6, -4, -3]], L); dots(g, x, y, [[3, -5], [3, -4], [2, -7], [-6, -3]], D);
  } },
  monkdots: { layer: 'head', draw(g, x, y, o) { dots(g, x, y, [[-3, -6], [-1, -6], [1, -6]], o.c); } },
  headband: { layer: 'head', draw(g, x, y, o, a) {
    const [c0, c1] = o.c, N = o.len || 7;
    R(g, x - 6, y - 3, 10, 1, c0); R(g, x - 7, y - 3, 1, 2, c1);
    for (let k = 0; k < 2; k++) for (let i = 1; i <= N - k * 2; i++) px(g, x - 7 - i, y - 3 + k * 1.2 + i * 0.35 + Math.sin(a * 6 + i * 0.8 + k * 1.7) * Math.min(i, 5) * 0.3, i % 2 ? c0 : c1);
  } },
  circlet: { layer: 'head', draw(g, x, y, o, a, sil) {
    const [c0, gem] = o.c; R(g, x - 5, y - 3, 9, 1, c0); R(g, x + 1, y - 4, 1, 2, gem);
    if (!sil) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 + 0.3 * Math.sin(a * 5); px(g, x, y - 4, gem); px(g, x + 2, y - 4, gem); px(g, x + 1, y - 5, gem); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  } },
  strawhat: { layer: 'head', draw(g, x, y, o) { // 斗笠: a wide cone of woven straw
    const [L, M, D] = o.c, hw = [0.5, 1.5, 2.5, 4, 5.5, 7, 8.5];
    for (let i = 0; i < hw.length; i++) {
      const y0 = y - 12 + i, a0 = Math.round(x - 1 - hw[i]), a1 = Math.round(x - 1 + hw[i]);
      R(g, a0, y0, a1 - a0 + 1, 1, i % 2 ? M : L);
      px(g, a1, y0, D); if (i > 2) px(g, a1 - 1, y0, i % 2 ? D : M);
      if (i > 1 && i % 2 === 0) for (let xx = a0 + 1; xx < a1 - 1; xx += 3) px(g, xx, y0, M);
    }
    R(g, x - 11, y - 5, 21, 1, D); R(g, x - 10, y - 5, 8, 1, M);
    px(g, x - 1, y - 13, D);
  } },
  helmet: { layer: 'head', draw(g, x, y, o, a) {
    const [L, M, D] = o.c;
    rows(g, x, y, [[-9, -2, 1], [-8, -4, 2], [-7, -5, 3], [-6, -6, 3], [-5, -6, 4], [-4, -6, 4]], M);
    rows(g, x, y, [[-8, -3, -1], [-7, -4, -3], [-6, -5, -5]], L); dots(g, x, y, [[3, -7], [3, -6], [4, -5]], D);
    R(g, x - 7, y - 3, 12, 1, D); px(g, x - 4, y - 3, L); px(g, x, y - 3, L);
    rows(g, x, y, [[-2, -6, -4], [-1, -6, -4], [0, -6, -4], [1, -5, -4]], M); dots(g, x, y, [[-4, -2], [-4, 0]], L);
    if (o.plume) { // 紅纓: a tassel blowing back off the crown
      px(g, x - 1, y - 10, L);
      for (let i = 0; i < 9; i++) { const sx = -1 - i * 0.85, sy = -11 - (i < 3 ? i * 0.7 : 2.1 - (i - 3) * 0.55) + Math.sin(a * 4 + i * 0.6) * i * 0.12; R(g, x + sx, y + sy, 2, i < 6 ? 2 : 1, i % 3 === 2 ? o.plume[1] : o.plume[0]); }
    }
    if (o.horns) {
      const [h0, h1] = o.horns;
      dots(g, x, y, [[-7, -6], [-8, -7], [-9, -8], [-9, -9], [-9, -10], [3, -8], [4, -9], [5, -10], [5, -11]], h0);
      dots(g, x, y, [[-8, -11], [-9, -11], [4, -12], [5, -12], [-7, -5], [2, -8]], h1);
    }
  } },
  eunuchhat: { layer: 'head', draw(g, x, y, o, a) {
    const [K, band, orn] = o.c;
    rows(g, x, y, [[-11, -3, 0], [-10, -4, 1], [-9, -5, 2], [-8, -5, 3], [-7, -5, 3], [-6, -6, 3], [-5, -6, 3], [-4, -6, 4]], K);
    rows(g, x, y, [[-10, -3, -2], [-9, -4, -4]], '#3a3448');
    R(g, x - 7, y - 3, 12, 1, band); px(g, x + 3, y - 7, orn); px(g, x + 3, y - 6, orn); px(g, x - 2, y - 12, orn);
    for (let i = 0; i < 7; i++) px(g, x - 8 - Math.sin(a * 2.4 + i * 0.6) * i * 0.15, y - 3 + i, K); // the hat's ribbon down his back
  } },
  hood: { layer: 'head', draw(g, x, y, o) {
    const [L, M, D] = o.c;
    rows(g, x, y, [[-10, -3, 1], [-9, -5, 2], [-8, -6, 3], [-7, -7, 4], [-6, -7, 4], [-5, -7, 4], [-4, -7, 4], [-3, -7, 4]], M);
    for (let r = -2; r <= 4; r++) R(g, x - 7, y + r, 5, 1, M);
    rows(g, x, y, [[5, -8, -3], [6, -8, -4], [7, -7, -5]], D);
    R(g, x - 3, y - 3, 8, 1, L); R(g, x - 3, y - 2, 1, 6, L); dots(g, x, y, [[-7, -6], [-7, -5], [-7, -4], [-8, 5]], D);
  } },
  mask: { layer: 'head', face: true, draw(g, x, y, o, a) { // a cloth over the lower face, tied at the back
    const [M, L] = o.c;
    rows(g, x, y, [[1, -2, 3], [2, -2, 3], [3, -2, 3], [4, -1, 2]], M); R(g, x - 2, y + 1, 5, 1, L);
    R(g, x - 5, y + 1, 3, 1, M);
    if (o.tails !== false) for (let i = 1; i <= 3; i++) px(g, x - 5 - i, y + 1 + i * 0.5 + Math.sin(a * 6 + i) * 0.4, M);
  } },
  eyepatch: { layer: 'head', face: true, draw(g, x, y, o) {
    R(g, x - 1, y - 1, 3, 2, o.c); px(g, x, y - 1, '#3a3438');
    dots(g, x, y, [[-2, -2], [-3, -2], [-4, -3], [-5, -3], [2, -2]], o.c);
  } },
  beard: { layer: 'head', face: true, draw(g, x, y, o) {
    const [M, D] = o.c;
    rows(g, x, y, [[1, 1, 2], [2, -2, 2], [3, -2, 2], [4, -1, 2], [5, 0, 2], [6, 1, 1]], M);
    dots(g, x, y, [[-2, 3], [-1, 4], [0, 5], [1, 6], [2, 4]], D);
  } },
  stubble: { layer: 'head', face: true, draw(g, x, y, o) { g.globalAlpha = 0.85; dots(g, x, y, [[-1, 2], [1, 2], [2, 2], [-2, 3], [0, 3], [2, 3], [1, 1]], o.c); g.globalAlpha = 1; } },
  goatee: { layer: 'head', face: true, draw(g, x, y, o) {
    const [M, D] = o.c; rows(g, x, y, [[1, 1, 2], [3, -1, 2], [4, 0, 2], [5, 1, 2], [6, 1, 2], [7, 1, 1], [8, 1, 1]], M); dots(g, x, y, [[0, 4], [1, 6], [1, 8]], D);
  } },
  lips: { layer: 'head', face: true, draw(g, x, y, o) { px(g, x + 2, y + 2, o.c); } },
  blush: { layer: 'head', face: true, draw(g, x, y, o) { g.globalAlpha = 0.7; px(g, x + 1, y + 1, o.c); px(g, x - 1, y + 1, o.c); g.globalAlpha = 1; } },
  warpaint: { layer: 'head', face: true, draw(g, x, y, o) { R(g, x - 2, y + 1, 4, 1, o.c); px(g, x - 3, y, o.c); } },
  glow: { layer: 'head', face: true, draw(g, x, y, o, a, sil) { // eyes burning in the dark
    if (sil) return;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.25 * Math.sin(a * 4);
    R(g, x - 1, y, 3, 1, o.c); R(g, x, y - 1, 1, 3, o.c); g.globalAlpha *= 0.5; R(g, x - 3, y, 7, 1, o.c);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  } },
  oni: { layer: 'head', draw(g, x, y, o, a, sil, noface) { // 鬼面: a white demon mask with red lines and horns
    const [W, S, Rd, H] = o.c;
    dots(g, x, y, [[-2, -9], [-2, -10], [-1, -11], [2, -9], [3, -10], [3, -11]], H); dots(g, x, y, [[-1, -12], [4, -12]], Rd);
    if (noface) return;
    rows(g, x, y, [[-3, -2, 2], [-2, -2, 3], [-1, -2, 3], [0, -2, 3], [1, -2, 3], [2, -2, 3], [3, -1, 3], [4, 0, 2]], W);
    R(g, x - 2, y - 3, 1, 7, S);
    R(g, x - 1, y - 2, 4, 1, Rd); px(g, x + 3, y - 3, Rd); dots(g, x, y, [[1, 1], [2, 2], [-1, 1]], Rd);
    R(g, x, y, 1, 1, '#000'); R(g, x + 2, y, 1, 1, '#000');
    R(g, x, y + 3, 4, 1, '#100608'); dots(g, x, y, [[1, 3], [3, 3]], W);
    if (!sil) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; px(g, x, y, '#ff3020'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  } },
  wolf: { layer: 'head', draw(g, x, y, o) { // a wolf's pelt worn as a hood, the snout over his brow
    const [L, M, D] = o.c;
    rows(g, x, y, [[-10, -5, 2], [-9, -6, 3], [-8, -7, 4], [-7, -7, 5], [-6, -7, 6], [-5, -7, 7], [-4, -7, 7], [-3, -7, 3]], M);
    rows(g, x, y, [[-10, -4, 0], [-9, -5, -2], [-6, 5, 6]], L);
    dots(g, x, y, [[-5, -12], [-5, -11], [-4, -11], [0, -12], [0, -11], [1, -11]], D); px(g, x - 4, y - 12, D);
    px(g, x + 8, y - 5, '#0a0808'); dots(g, x, y, [[5, -3], [7, -3]], '#f4f0e4'); px(g, x + 3, y - 7, '#ffd040');
    for (let r = -2; r <= 6; r++) R(g, x - 8, y + r, r > 4 ? 2 : 3, 1, r % 2 ? D : M);
  } },
  turban: { layer: 'head', draw(g, x, y, o, a) {
    const [L, M, D, gem] = o.c;
    rows(g, x, y, [[-9, -3, 1], [-8, -5, 3], [-7, -6, 4], [-6, -6, 4], [-5, -6, 4], [-4, -6, 4], [-3, -6, 3]], M);
    rows(g, x, y, [[-8, -4, 0], [-6, -5, 2], [-4, -4, 3]], L); dots(g, x, y, [[4, -7], [4, -5], [-6, -6], [3, -3]], D);
    px(g, x + 1, y - 6, gem); px(g, x + 1, y - 5, '#ffd060');
    for (let i = 0; i < 8; i++) R(g, x - 7 - i * 0.25 - Math.sin(a * 2.8 + i * 0.6) * i * 0.15, y - 4 + i, 2, 1, i % 3 ? M : D);
  } },
  furcollar: { layer: 'body', draw(g, x, y, o) {
    const [L, M, D] = o.c;
    rows(g, x, y, [[4, -7, 3], [5, -8, 4], [6, -9, 4], [7, -9, 3], [8, -8, 1]], M);
    dots(g, x, y, [[-6, 4], [-3, 4], [0, 4], [2, 5], [-7, 5], [-5, 6], [-1, 6]], L); dots(g, x, y, [[-9, 7], [-4, 8], [-1, 8], [3, 7], [4, 6], [-8, 8]], D);
  } },
  beads: { layer: 'body', draw(g, x, y, o) {
    const [b0, b1, big] = o.c;
    for (let i = 0; i <= 10; i++) { const u = i / 10; px(g, x - 5 + u * 8, y + 4 + Math.sin(u * Math.PI) * 6, i % 2 ? b1 : b0); }
    R(g, x - 2, y + 10, 2, 2, big);
  } },
  scarf: { layer: 'body', draw(g, x, y, o, a) { // wrapped round the neck, the tail streaming back
    const [M, L] = o.c;
    R(g, x - 3, y + 4, 6, 2, M); R(g, x - 3, y + 4, 6, 1, L);
    for (let i = 1; i <= (o.len || 8); i++) R(g, x - 3 - i, y + 5 + i * 0.4 + Math.sin(a * 5 + i * 0.7) * Math.min(i, 5) * 0.3, 1, i < 6 ? 2 : 1, i % 3 ? M : L);
  } },
  gourd: { layer: 'back', draw(g, x, y, o) { // a wine gourd slung at his hip
    const [L, M, D, cord] = o.c;
    R(g, x - 10, y + 13, 2, 2, M); px(g, x - 10, y + 13, L);
    rows(g, x, y, [[15, -10, -9], [16, -11, -8], [17, -12, -7], [18, -12, -7], [19, -11, -8]], M);
    dots(g, x, y, [[-11, 16], [-12, 17], [-11, 17]], L); dots(g, x, y, [[-7, 17], [-7, 18], [-8, 19]], D);
    R(g, x - 11, y + 15, 4, 1, cord); px(g, x - 8, y + 12, cord); px(g, x - 7, y + 11, cord);
  } },
  blindfold: { layer: 'head', face: true, draw(g, x, y, o, a) { // a band of cloth over the eyes, its ends lifting in the wind
    const [M, L] = o.c;
    R(g, x - 6, y - 1, 10, 2, M); R(g, x - 2, y - 1, 6, 1, L);
    for (let k = 0; k < 2; k++) for (let i = 1; i <= 6; i++) px(g, x - 6 - i, y - 1 + k + i * 0.3 + Math.sin(a * 4 + i * 0.7 + k * 1.3) * Math.min(i, 4) * 0.3, k ? M : L);
  } },
  longbeard: { layer: 'head', face: true, draw(g, x, y, o, a) { // an old man's long beard, stirring
    const [M, D] = o.c, s = Math.round(Math.sin(a * 1.5) * 0.6);
    rows(g, x, y, [[1, 0, 2], [2, -2, 3], [3, -2, 3], [4, -1, 3], [5, -1, 2], [6, 0, 2], [7, 0, 2]], M);
    R(g, x + s, y + 8, 2, 1, M); R(g, x + s, y + 9, 1, 1, M); dots(g, x, y, [[-1, 4], [0, 6], [1, 7], [3, 2], [1, 3]], D);
    rows(g, x, y, [[-1, 3, 4]], M);   // the white brow
  } },
  sleepy: { layer: 'head', face: true, draw(g, x, y, o) { R(g, x - 1, y, 3, 1, o.c); } },   // eyes half shut
  pipe: { layer: 'head', face: true, draw(g, x, y, o, a, sil) { // a long pipe, flower smoke curling up
    const [wood, smoke] = o.c; for (let i = 0; i < 6; i++) px(g, x + 2 + i, y + 3 + Math.floor(i / 3), wood); R(g, x + 7, y + 2, 2, 2, wood);
    if (!sil) for (let i = 0; i < 4; i++) { const k = ((a * 0.8 + i / 4) % 1); g.globalAlpha = 0.7 * (1 - k); px(g, x + 8 + Math.sin(a * 2 + i) * 2, y + 1 - k * 10, i % 2 ? smoke : '#ffffff'); } g.globalAlpha = 1;
  } },
  zhouhelm: { layer: 'head', draw(g, x, y, o, a) { // 兜鍪: a Chinese helmet, a spike with a red tassel, a flap over the neck
    const [L, M, D, T] = o.c;
    rows(g, x, y, [[-9, -3, 1], [-8, -5, 3], [-7, -6, 3], [-6, -6, 4], [-5, -6, 4], [-4, -7, 4]], M); R(g, x - 4, y - 8, 4, 1, L); R(g, x - 7, y - 4, 12, 1, D);
    R(g, x - 1, y - 12, 1, 3, L); for (let i = 0; i < 5; i++) px(g, x - 1 - i * 0.6 + Math.sin(a * 4 + i) * 0.4, y - 12 + i * 0.6, T); px(g, x, y - 12, T);
    for (let r = -3; r <= 2; r++) R(g, x - 8, y + r, 3, 1, r % 2 ? M : D);
  } },
  // ---- townsfolk of the 天宇 edition: hats, hair, robes and things they carry
  wusha: { layer: 'head', draw(g, x, y, o) { // 烏紗帽: the official's black gauze hat, its two wings sticking out behind
    const [K, L] = o.c; rows(g, x, y, [[-11, -4, 2], [-10, -5, 3], [-9, -5, 3], [-8, -6, 3], [-7, -6, 4], [-6, -6, 4], [-5, -6, 4], [-4, -6, 4]], K);
    R(g, x - 13, y - 8, 8, 2, K); R(g, x - 13, y - 8, 8, 1, L); R(g, x - 6, y - 4, 11, 1, L);
  } },
  butou: { layer: 'head', draw(g, x, y, o) { // a constable's black hat with a red tassel on top
    const [K, Rd] = o.c; rows(g, x, y, [[-9, -4, 2], [-8, -5, 3], [-7, -6, 3], [-6, -6, 4], [-5, -6, 4], [-4, -6, 4]], K);
    R(g, x - 7, y - 4, 12, 1, Rd); dots(g, x, y, [[-1, -10], [-2, -11], [0, -11], [-1, -12], [-3, -12], [1, -12]], Rd);
  } },
  kerchief: { layer: 'head', draw(g, x, y, o, a) { // 頭巾: a cloth wrapped over the head, its knot hanging behind
    const [M, D] = o.c; rows(g, x, y, [[-9, -3, 2], [-8, -5, 3], [-7, -6, 4], [-6, -6, 4], [-5, -6, 4], [-4, -6, 3]], M);
    dots(g, x, y, [[-6, -5], [-6, -4], [3, -8], [4, -6]], D);
    for (let i = 1; i <= 5; i++) px(g, x - 7 - i * 0.6, y - 5 + i + Math.sin(a * 4 + i) * 0.5, i % 2 ? M : D);
  } },
  twinbuns: { layer: 'head', draw(g, x, y, o) { // 雙丫髻: a child's two knots of hair
    const [L, M] = o.c; for (const bx of [-6, 1]) { rows(g, x + bx, y, [[-11, 0, 2], [-10, -1, 3], [-9, -1, 3]], M); px(g, x + bx, y - 11, L); }
    if (o.ribbon) { px(g, x - 5, y - 8, o.ribbon); px(g, x + 2, y - 8, o.ribbon); }
  } },
  flower: { layer: 'head', draw(g, x, y, o) { const [P, C] = o.c; dots(g, x, y, [[-6, -8], [-5, -9], [-4, -8], [-5, -7]], P); px(g, x - 5, y - 8, C); } },
  collar: { layer: 'body', draw(g, x, y, o) { // 交領: the crossed collar of a robe, left over right, a sash at the waist
    const [L, S] = o.c; for (let i = 0; i < 6; i++) { px(g, x - 4 + i, y + 6 + i, L); px(g, x - 3 + i, y + 6 + i, L); }
    for (let i = 0; i < 3; i++) px(g, x + 2 - i, y + 6 + i, L);
    if (S) { R(g, x - 6, y + 17, 11, 2, S); px(g, x - 6, y + 19, S); px(g, x - 6, y + 20, S); }
  } },
  apron: { layer: 'body', draw(g, x, y, o) { const [M, D] = o.c; R(g, x - 3, y + 13, 7, 11, M); R(g, x - 3, y + 13, 7, 1, D); R(g, x - 5, y + 13, 11, 1, D); } },
  abacus: { layer: 'body', draw(g, x, y, o) { // an abacus held at the waist
    const [F, B] = o.c; R(g, x + 2, y + 13, 9, 6, F); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) px(g, x + 3 + k * 2, y + 14 + r * 2 - (r === 0 ? 0 : 0), B); R(g, x + 3, y + 15, 7, 1, F);
  } },
  basket: { layer: 'back', draw(g, x, y, o) { // a bamboo basket (or a medicine box) on the back
    const [M, D, L] = o.c; if (o.box) { R(g, x - 13, y + 3, 6, 10, M); R(g, x - 13, y + 3, 6, 1, L); R(g, x - 13, y + 7, 6, 1, D); px(g, x - 10, y + 5, o.box); return; }
    rows(g, x, y, [[4, -13, -7], [5, -13, -7], [6, -13, -7], [7, -12, -7], [8, -12, -7], [9, -12, -8], [10, -11, -8]], M);
    for (let r = 4; r <= 10; r += 2) R(g, x - 13, y + r, 6, 1, D); R(g, x - 14, y + 3, 8, 1, L);
  } },
  veil: { layer: 'head', face: true, draw(g, x, y, o, a) { // a gauze veil hanging from the hood over the face
    g.globalAlpha = 0.75; for (let c = -2; c <= 4; c += 2) for (let r = -2; r <= 5; r++) px(g, x + c + (r > 2 ? Math.round(Math.sin(a * 2 + c) * 0.5) : 0), y + r, o.c); g.globalAlpha = 1;
  } },
  taoguan: { layer: 'head', draw(g, x, y, o) { // 道冠: a small Daoist crown on the topknot, a pin through it
    const [L, M] = o.c; rows(g, x, y, [[-12, -3, 0], [-11, -3, 0], [-10, -4, 1]], M); px(g, x - 2, y - 13, L); R(g, x - 6, y - 11, 9, 1, L);
  } },
  // ---- for the 天宇 cast
  scrollback: { layer: 'back', draw(g, x, y, o) { // 天地二書卷: two scrolls crossed on his back, their knobs over the shoulders
    const [P, E, K, L] = o.c;
    for (const [sx, sy, dx2] of [[-9, -2, 0.55], [-11, 1, 0.3]]) for (let i = 0; i < 14; i++) { const xx = x + sx + i * dx2, yy = y + sy + i; px(g, xx, yy, i < 1 || i > 12 ? K : P); px(g, xx + 1, yy, i < 1 || i > 12 ? K : i % 4 ? L : E); }
  } },
  fivetail: { layer: 'back', draw(g, x, y, o, a) { // 束髮五彩: hair tied high, falling in five coloured locks
    const C5 = ['#ff4a4a', '#ffd040', '#4ad86a', '#4a8aff', '#f4f4f4'];
    R(g, x - 4, y - 11, 4, 2, '#2a2a3a'); px(g, x - 3, y - 12, '#ffd040');
    for (let k = 0; k < 5; k++) for (let i = 0; i < 11; i++) { const kk = i / 11; px(g, x - 5 - i * 0.8 + (k - 2) * 0.3, y - 10 + i * 0.75 + k * 0.6 + Math.sin(a * 3 + i * 0.5 + k) * kk * 1.4, C5[k]); }
  } },
  dial: { layer: 'body', draw(g, x, y, o, a, sil) { // 梵天命盤: a bronze dial floating at his side, its rings turning
    const [L, D, glow] = o.c, cx = x - 12, cy = y + 8 + Math.round(Math.sin(a * 2) * 1.2);
    for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2; px(g, cx + Math.cos(an) * 5, cy + Math.sin(an) * 5, i % 3 ? L : D); }
    for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + a * 1.5; px(g, cx + Math.cos(an) * 3, cy + Math.sin(an) * 3, D); }
    if (!sil) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.3 * Math.sin(a * 4); px(g, cx, cy, glow); px(g, cx + Math.round(Math.cos(a * 3) * 4), cy + Math.round(Math.sin(a * 3) * 4), glow); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  } },
  // ---- from Sword Qi (masks, beards, caps for the masters)
  hairpin: { layer: 'head', draw(g, x, y, o, a) { // a slender pin through the knot, a bead swinging from it
    const [pin, bead] = o.c; R(g, x - 7, y - 10, 7, 1, pin); px(g, x - 8, y - 11, pin);
    const s = Math.round(Math.sin(a * 3) * 0.6); px(g, x - 7 + s, y - 9, pin); px(g, x - 7 + s, y - 8, bead); px(g, x - 7 + s, y - 7, bead);
  } },
  bun: { layer: 'head', draw(g, x, y, o) { // a high knot of hair at the back of the crown
    const [L, M, D] = o.c; rows(g, x, y, [[-12, -5, -2], [-11, -6, -1], [-10, -6, -1], [-9, -5, -2]], M); dots(g, x, y, [[-5, -12], [-6, -11]], L); dots(g, x, y, [[-2, -10], [-3, -9]], D);
  } },
  fringe: { layer: 'head', face: true, draw(g, x, y, o) { const [L, M] = o.c; rows(g, x, y, [[-3, -1, 3], [-2, 2, 3]], M); px(g, x, y - 3, L); px(g, x + 3, y - 1, M); } },
  silvermask: { layer: 'head', face: true, draw(g, x, y, o, a, sil) { // a smooth silver mask over the whole face, two dark slits
    const [L, M, D] = o.c;
    rows(g, x, y, [[-4, -1, 3], [-3, -2, 4], [-2, -2, 4], [-1, -2, 4], [0, -2, 4], [1, -2, 4], [2, -1, 4], [3, -1, 3], [4, 0, 2]], M);
    rows(g, x, y, [[-4, 0, 2], [-3, 0, 1]], L); dots(g, x, y, [[4, -1], [4, 0], [4, 1], [3, 2], [2, 4]], D);
    R(g, x - 1, y, 2, 1, '#0a0a12'); R(g, x + 2, y, 2, 1, '#0a0a12'); R(g, x, y + 3, 2, 1, D);
    if (!sil) { g.globalAlpha = 0.6 + 0.3 * Math.sin(a * 3); px(g, x + 1, y - 3, '#ffffff'); g.globalAlpha = 1; }
  } },
  oddeye: { layer: 'head', face: true, draw(g, x, y, o, a, sil) { // one eye sunk and hollow, the other pale and staring
    R(g, x - 1, y - 1, 3, 3, o.c[0]); px(g, x, y, o.c[1]);
    if (!sil) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.3 * Math.sin(a * 2); px(g, x, y, o.c[1]); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    px(g, x + 3, y, o.c[2] || '#e8f0e0');
  } },
  sabreback: { layer: 'back', draw(g, x, y, o) { // a sabre slung across the back, its hilt over the shoulder
    const [hilt, guard, sheath] = o.c;
    for (let i = 0; i < 9; i++) px(g, x - 10 + i * 0.5, y + 10 - i * 1.2, sheath);
    R(g, x - 7, y - 1, 3, 1, guard); for (let i = 1; i <= 4; i++) px(g, x - 5 + i * 0.4, y - 1 - i, hilt);
  } },
  scholarcap: { layer: 'head', draw(g, x, y, o, a) { // 方巾: a soft square scholar's cap, its two ribbons down the back
    const [L, M, D] = o.c;
    rows(g, x, y, [[-11, -4, 2], [-10, -5, 3], [-9, -5, 3], [-8, -6, 3], [-7, -6, 4], [-6, -6, 4], [-5, -6, 4], [-4, -6, 3]], M);
    R(g, x - 4, y - 11, 7, 1, L); R(g, x - 6, y - 4, 10, 1, D); px(g, x - 1, y - 8, D); px(g, x - 1, y - 7, D);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) px(g, x - 7 - k - Math.sin(a * 2 + i * 0.6 + k) * i * 0.12, y - 6 + i * 1.1, k ? D : M);
  } },
  greybeard: { layer: 'head', face: true, draw(g, x, y, o) { // a thin scholar's beard and moustache
    const [M, D] = o.c; rows(g, x, y, [[2, 1, 3], [3, 1, 2], [4, 1, 2], [5, 1, 1], [6, 1, 1], [7, 1, 1]], M); px(g, x + 3, y + 3, D); px(g, x, y + 2, D);
  } },
  hump: { layer: 'body', draw(g, x, y, o) { // the hunched back: a hump high between the shoulders, the head pushed forward
    const [L, M, D] = o.c;
    rows(g, x, y, [[-2, -9, -6], [-1, -11, -5], [0, -12, -5], [1, -13, -5], [2, -14, -5], [3, -14, -5], [4, -14, -6], [5, -13, -6], [6, -12, -7], [7, -11, -8]], M);
    dots(g, x, y, [[-9, -2], [-8, -2], [-10, -1], [-11, 0], [-12, 1], [-13, 2]], L); dots(g, x, y, [[-14, 4], [-13, 5], [-12, 6], [-11, 7], [-8, 7], [-7, 6]], D);
  } },
  fangs: { layer: 'head', face: true, draw(g, x, y, o) { R(g, x, y + 3, 4, 1, '#140808'); px(g, x + 1, y + 3, o.c); px(g, x + 3, y + 3, o.c); px(g, x + 1, y + 4, o.c); } },
  wisps: { layer: 'head', draw(g, x, y, o, a) { // thin lank hair hanging from a bald crown
    const [M, D] = o.c; for (let k = 0; k < 4; k++) for (let i = 0; i < 5 + k; i++) px(g, x - 7 + k * 0.6 + Math.sin(a * 2 + i * 0.5 + k) * 0.4, y - 5 + i, k % 2 ? D : M);
  } },
  snakecrest: { layer: 'head', draw(g, x, y, o, a, sil) { // a silver circlet that rises into a coiled snake's head at the brow
    const [c0, c1, eye] = o.c;
    R(g, x - 6, y - 4, 10, 1, c0); dots(g, x, y, [[3, -5], [4, -6], [3, -7], [2, -7], [1, -6], [2, -8], [3, -9]], c0); dots(g, x, y, [[4, -9], [4, -8], [-5, -5]], c1);
    if (!sil) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.3 * Math.sin(a * 4); px(g, x + 4, y - 9, eye); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  } },
};
export const ACCS = ACC;
export function drawAcc(g, C, layer, x, y, a, sil = false, noface = false) {
  for (const [id, o] of C.acc || []) {
    const A = ACC[id]; if (!A || A.layer !== layer) continue;
    if (noface && A.face) continue;
    A.draw(g, Math.round(x), Math.round(y), o, a, sil, noface);
  }
}

// ---- the roster
// palettes: hair [light, mid, dark], skin [light, mid, dark], cloak [edge, mid, dark], metal [light, mid, dark, deep],
// leather [2], cloth [dark, mid, light] (his body suit), eye
const H = (o) => ({ side: 'hero', ...o });
const V = (o) => ({ side: 'villain', ...o });
const RED_HAIR = ['#ffffff', '#e8323a', '#7a1018'];
export const HEROES = [
  H({ id: 'hong', name: '兩卷書', title: '紅雲驕子', look: '紅白相參的長髮，一身紅衣（春夏秋冬一色衣），背負真佛所賜天地二書卷，手執書捲；紅雲書氣',
    pal: { hair: RED_HAIR, skin: ['#ffe2cc', '#ebb496', '#b07c64'], cloak: ['#ff6a4a', '#d0141e', '#a00e16'], metal: ['#ffb8a0', '#e8343a', '#b01a22', '#801018'], leather: ['#5a0a10', '#5a0a10'], cloth: ['#3a0608', '#9a1418', '#e84a3a'], eye: '#ffe0a0' },
    acc: [['longhair', { c: RED_HAIR, len: 16 }], ['cap', { c: RED_HAIR }], ['sidelock', { c: ['#ffffff', '#e8323a'] }], ['topknot', { c: ['#ffffff', '#e8323a'] }], ['scrollback', { c: ['#f4e8c8', '#c8141e', '#ffcc40', '#e8d8b0'] }]],
    blade: { scroll: true, len: 32, w: 7, rod: 12, paper: '#f4e8c8', paperL: '#fff8e4', edge: '#c8141e', ink: '#2a1410', knob: '#ffcc40', roll: '#e8d8b0', glow: '#ff6a3a' },
    qi: { dark: '#6a0010', mid: '#ff3a2a', outer: '#e0141e', light: '#ffd0a0', spark: '#fff0c8', smear: '#ff4a30', smearL: '#ffe0b0', flash: '#ff5030', style: 'script', ink: '#1a0a08' },
    glyphs: '談文論武道玄機春夏秋冬一色衣遨遊江湖千萬里身藏天地兩卷書', seal: '紅雲', noseFix: true,
    moves: { qi: ['紅雲一氣', '展卷一抖，紅雲裹著書頁上的字飛出。'], spin: ['紅雲風暴', '書捲舒展，紅雲旋成風暴，捲盡四周之敵。'], lunge: ['空體移形', '閃身之間移形換位，書捲直點敵身。'],
      triple: ['萬道紅雲', '紅雲一化為三，三道書氣齊發。'], heal: ['反璞歸真', '收卷歸元，以真氣回復氣血。'], a3: ['金鴒舞翼'] } }),
  H({ id: 'bi', name: '造天筆', title: '一揮長虹', look: '溫文儒雅的儒俠，方巾白衫墨邊，手執七孔鳳凰筆；墨色字氣（衣色為本作所配）',
    pal: { hair: ['#5a5a6a', '#2e2e3a', '#1a1a22'], skin: ['#ffe4cc', '#e8b490', '#b07c5c'], cloak: ['#f4f2ea', '#c8c4b4', '#a8a290'], metal: ['#f0ecd8', '#b8b098', '#7a745e', '#5a5444'], leather: ['#24201a', '#24201a'], cloth: ['#141418', '#3a3a46', '#d8d4c8'], eye: '#9ad0ff' },
    acc: [['longhair', { c: ['#5a5a6a', '#2e2e3a', '#1a1a22'], len: 12 }], ['scholarcap', { c: ['#3a3a4a', '#1a1a24', '#0a0a10'] }]],
    blade: { len: 6, shaft: 12, w: 2, curve: 0, square: true, edge: '#1a1414', body: '#2a2020', guard: '#e8c040', gw: 1.5, hilt: 3, grip: '#c89a5a', pommel: '#e04030', glow: '#a8c8ff' },
    qi: { dark: '#10101a', mid: '#3a4aa0', outer: '#1a2a7a', light: '#c8d8ff', spark: '#ffffff', flash: '#8ab0ff', style: 'glyph', ink: '#e8f0ff' },
    glyphs: '執筆論古觀古今一揮長虹造天筆', seal: '筆', noseFix: true,
    moves: { qi: ['生風筆指', '筆鋒一點，風生字出。'], spin: ['文思潮湧', '揮筆如潮，墨字旋身護體。'], lunge: ['一筆勾消', '閃身一劃，一筆勾消。'], triple: ['滿天神字', '筆下神字滿天，三路齊飛。'], heal: ['孔孟儒光', '儒門正氣化光，回復氣血。'], a3: ['聖筆批閱'] } }),
  H({ id: 'qiu', name: '秋八月', title: '應天風', look: '細長鳳眼，銀白衣甲（戲偶有黃、青、黑、白、紫、灰、紅、銀數版），手持葬日劍；秋陽金氣',
    pal: { hair: ['#d8dce8', '#9ea4b8', '#646a80'], skin: ['#ffe4cc', '#e8b490', '#b07c5c'], cloak: ['#f0f2f8', '#b8c0d0', '#8e98ac'], metal: ['#fff4c8', '#d8c070', '#a08a40', '#6e5e2a'], leather: ['#3a3424', '#3a3424'], cloth: ['#1a1c24', '#4a5060', '#c8ccd8'], eye: '#ffd860' },
    acc: [['longhair', { c: ['#e8ecf4', '#9ea4b8', '#646a80'], len: 15 }], ['cap', { c: ['#e8ecf4', '#9ea4b8', '#646a80'] }], ['crown', { c: ['#fff4c8', '#d8c070', '#7a6420'] }]],
    blade: { len: 36, w: 2, curve: 0, edge: '#fff8e0', body: '#3a2a1a', back: '#5a4020', guard: '#d8c070', gw: 2.5, hilt: 5, grip: '#3a3424', pommel: '#ffd860', glow: '#ffb040', tassel: '#e8a030' },
    qi: { dark: '#6a3a00', mid: '#ffb02a', outer: '#e08000', light: '#fff0b8', spark: '#fffbe0', flash: '#ffc040' }, seal: '秋', noseFix: true,
    moves: { qi: ['葬日之光', '葬日劍出，一道日光斬落。'], spin: ['秋波搖月', '劍光如秋波，旋身搖月。'], lunge: ['八月秋陽', '閃身之中，劍如秋陽直刺。'], triple: ['一氣破十方', '一氣化三，破盡十方。'], a3: ['寂寞秋江一夜霜'] } }),
  H({ id: 'dongfang', name: '東方孤行', title: '靜海仙龍', look: '龍族劍客，屠百節養大；海青長衫，銀劍（衣色為本作所配）；冷蛇飛鳳',
    pal: { hair: ['#4a5a6a', '#2a3440', '#18202a'], skin: ['#ffd8b4', '#e0a27a', '#a86a48'], cloak: ['#3ab0c8', '#1a6a88', '#12546e'], metal: ['#e8f8ff', '#9ac8d8', '#5a8a9c', '#3e6474'], leather: ['#1a2a34', '#1a2a34'], cloth: ['#0c1a22', '#2a4a5a', '#7aa8b8'], eye: '#8affff' },
    acc: [['ponytail', { c: ['#4a5a6a', '#2a3440', '#18202a'], len: 13, ribbon: '#5ae0f0' }], ['cap', { c: ['#4a5a6a', '#2a3440', '#18202a'] }]],
    blade: { len: 35, w: 2, curve: 0, edge: '#f0ffff', body: '#8ad8e8', guard: '#3ab0c8', gw: 2, hilt: 5, grip: '#1a2a34', pommel: '#5ae0f0', glow: '#4ae0ff', tassel: '#3ab0c8' },
    qi: { dark: '#0a4a5a', mid: '#4ae8ff', outer: '#10a8d0', light: '#c8faff', spark: '#e8ffff', flash: '#60f0ff' }, seal: '龍', noseFix: true,
    moves: { a3: ['冷蛇飛鳳'] } }),
  H({ id: 'pi', name: '披雪飛', title: '天下一劍', look: '十大快劍之首、北圍天寒劍山莊莊主，白衣霜甲，手持渡霜劍（衣色為本作所配）；霜雪劍氣',
    pal: { hair: ['#e8eef8', '#aab4c8', '#6a748a'], skin: ['#fff0e4', '#e8c4b0', '#a88a7a'], cloak: ['#ffffff', '#d0dcec', '#a8b8cc'], metal: ['#ffffff', '#c8e8f8', '#8ab0c8', '#5a7a94'], leather: ['#3a4a5e', '#3a4a5e'], cloth: ['#1a2230', '#4a5a72', '#d8e4f0'], eye: '#bff0ff' },
    acc: [['longhair', { c: ['#ffffff', '#c8d4e4', '#8a96aa'], len: 15 }], ['cap', { c: ['#ffffff', '#c8d4e4', '#8a96aa'] }], ['headband', { c: ['#c8e8f8', '#ffffff'], len: 8 }]],
    blade: { len: 38, w: 1, curve: 0, edge: '#ffffff', body: '#c8f0ff', guard: '#c8e8f8', gw: 2, hilt: 5, grip: '#3a4a5e', pommel: '#bff0ff', glow: '#9ae8ff', spark: '#e8ffff' },
    qi: { dark: '#2a5a7a', mid: '#9ae8ff', outer: '#5ac0e8', light: '#f0ffff', spark: '#ffffff', flash: '#bff0ff', style: 'ice' }, seal: '雪', noseFix: true,
    moves: { spin: ['霜雪紛劍', '劍落如霜雪紛飛，旋身斬盡四周。'], a3: ['密合劍式'] } }),
  H({ id: 'wudao', name: '悟刀生', title: '一生一愛一字刀', look: '藍天為帳、大地為床、利刃為枕的刀客；灰褐布衣，厚背長刀（外觀為本作所配）',
    pal: { hair: ['#665c5c', '#3c3434', '#241f1f'], skin: ['#e8a878', '#b87048', '#7a4228'], cloak: ['#7a8a9a', '#4a5866', '#3a4652'], metal: ['#c8c0b0', '#8a8272', '#5e584c', '#423e36'], leather: ['#3a2214', '#3a2214'], cloth: ['#1a140e', '#4a3a2a', '#7a6448'], eye: '#ffd890' },
    acc: [['strands', { c: ['#8a7c7c', '#3c3434'] }], ['cap', { c: ['#665c5c', '#3c3434', '#241f1f'] }], ['stubble', { c: '#2a2020' }]],
    blade: { len: 33, w: 3, curve: 2, edge: '#f4ece0', body: '#a09890', back: '#5e5852', guard: '#8a8272', gw: 2, hilt: 6, grip: '#3a2214', wrap: '#7a6448' },
    qi: { dark: '#3a3a4a', mid: '#c8c8e0', outer: '#8a8aa8', light: '#f0f0ff', spark: '#ffffff', flash: '#d8d8ff' }, seal: '刀', noseFix: true, moves: {} }),
];
// villains: pose is how he holds his weapon while he waits (fist position on the sprite, blade angle)
export const POSES = {
  shoulder: { fist: [24, 11], ang: -Math.PI + 0.3 }, point: { fist: [27, 14], ang: -0.18 }, low: { fist: [25, 20], ang: 0.55 },
  drag: { fist: [23, 21], ang: 2.3 }, pole: { fist: [26, 17], ang: -Math.PI / 2 }, guard: { fist: [26, 13], ang: -1.0 },
  high: { fist: [22, 5], ang: -2.45 }, reverse: { fist: [26, 17], ang: Math.PI / 2 + 0.35 }, down: { fist: [24, 21], ang: Math.PI / 2 - 0.22 },
  side: { fist: [22, 20], ang: Math.PI - 0.3 },
};
export const VILLAINS = [
  // 時空長城's men on the road (names from the sources; their looks are this game's)
  V({ id: 'guijian', name: '鬼劍齘', title: '時空長城', look: '長城爪牙：灰白亂髮、慘白鬼面，黑衣鐵甲，青光鬼劍高舉（外觀為本作所配）',
    pal: { hair: ['#c0c4c8', '#80848a', '#4a4e54'], skin: ['#e8e4dc', '#c0b8b0', '#8a827a'], cloak: ['#34343c', '#1a1a20', '#121216'], metal: ['#8affc0', '#3aa070', '#1e6a48', '#144a32'], leather: ['#1a1a20', '#1a1a20'], cloth: ['#0c0c10', '#2a2a34', '#4a4a58'], eye: '#7affb0' },
    acc: [['spiky', { c: ['#d8dce0', '#80848a', '#4a4e54'] }], ['oni', { c: ['#f2f0ea', '#b8b4a8', '#2a8a5a', '#f2f0ea'] }]],
    pose: 'high', blade: { len: 40, w: 2, curve: 1, edge: '#e8fff0', body: '#4a7a64', guard: '#2a8a5a', gw: 2.5, hilt: 7, grip: '#1a1a20', wrap: '#2a8a5a', glow: '#40ff90' }, noseFix: true }),
  V({ id: 'kaiyan', name: '開眼不停刀', title: '時空長城', look: '長城最凶險的一把刀：黑頭帶、赤目，暗紅皮甲，彎長刀低垂（外觀為本作所配）',
    pal: { hair: ['#3a3028', '#241e18', '#16120e'], skin: ['#e8b48c', '#b87c54', '#7a4a2e'], cloak: ['#7a1a1a', '#4a0e0e', '#3a0a0a'], metal: ['#b8b0a0', '#7a7466', '#4e4a40', '#36332c'], leather: ['#2a2016', '#2a2016'], cloth: ['#1a1612', '#3e362c', '#6a5e4c'], eye: '#ff3020' },
    acc: [['spiky', { c: ['#5a4a3a', '#241e18', '#16120e'] }], ['headband', { c: ['#18181c', '#a01818'], len: 9 }], ['glow', { c: '#ff2a1a' }], ['stubble', { c: '#1a1410' }]],
    pose: 'low', blade: { len: 34, w: 3, curve: 6, edge: '#fff0e0', body: '#9a948a', back: '#5e5852', guard: '#a01818', gw: 2, hilt: 5, grip: '#2a2016' } }),
  V({ id: 'tubaijie', name: '屠百節', title: '魔蛇至尊', look: '毒蛇門門主：銀蛇額環、綠瞳，紫袍毒綠甲，蛇形波紋劍（外觀為本作所配）',
    pal: { hair: ['#5a6a5a', '#344034', '#1e261e'], skin: ['#e8dcc8', '#c0ac94', '#866e5c'], cloak: ['#5a2a7a', '#341448', '#280e38'], metal: ['#baff9e', '#6ac04a', '#3e8a2e', '#2a5e1e'], leather: ['#20102a', '#20102a'], cloth: ['#140a1a', '#3a1e44', '#6a3a7a'], eye: '#a0ff40' },
    acc: [['longhair', { c: ['#5a6a5a', '#344034', '#1e261e'], len: 12 }], ['cap', { c: ['#5a6a5a', '#344034', '#1e261e'] }], ['snakecrest', { c: ['#d8e8d0', '#6a8a60', '#80ff40'] }], ['goatee', { c: ['#4a5a4a', '#2a342a'] }], ['glow', { c: '#80ff30' }]],
    pose: 'guard', blade: { len: 32, w: 2, wave: 1, edge: '#e0ffc8', body: '#4ac040', guard: '#5a2a7a', gw: 2, hilt: 4, grip: '#20102a', glow: '#70ff30' }, noseFix: true }),
  V({ id: 'zuidao', name: '醉刀', title: '黓門殺手', look: '黓門刺客：黑兜帽蒙面、血紅雙眼，腰懸酒葫蘆，反握短刀（外觀為本作所配）',
    pal: { hair: ['#2a1a22', '#140a10', '#0e070b'], skin: ['#e0b090', '#b07a5a', '#7a4a34'], cloak: ['#2a2a3e', '#141420', '#0e0e18'], metal: ['#c83048', '#8a1a2a', '#5a0e1a', '#3e0a12'], leather: ['#1a0a10', '#1a0a10'], cloth: ['#0a0608', '#2a141c', '#4a2430'], eye: '#ff2a3a' },
    acc: [['hood', { c: ['#3a3a52', '#1c1c2a', '#0e0e16'] }], ['mask', { c: ['#18090e', '#2e1219'], tails: false }], ['glow', { c: '#ff1a2a' }], ['gourd', { c: ['#f0b860', '#c47c26', '#7a4a14', '#c0203a'] }]],
    pose: 'reverse', blade: { len: 18, w: 2, curve: 3, edge: '#ff7080', body: '#2a1418', guard: '#5a0e1a', gw: 1.5, hilt: 3, grip: '#1a0a10' } }),
  // 南嶽: the murdered lord's face (太陰地皇 萬里疆) worn by the impostor (獠面青公 伏駝, a spy of 時空長城): green face, fangs, a hunched back
  V({ id: 'wanlijiang', name: '萬里疆', title: '南嶽太陰地皇', look: '陰界之主的模樣：黑銀錦袍、玄冠長髮，面白如紙，陰鐵短杖；幽綠真氣',
    pal: { hair: ['#4a4a5a', '#24242e', '#121218'], skin: ['#f4f0ec', '#cec8c4', '#8e8a88'], cloak: ['#2a2a3a', '#14141e', '#0e0e16'], metal: ['#d8dce8', '#8a90a4', '#5a6074', '#40465a'], leather: ['#101018', '#101018'], cloth: ['#08080e', '#1e1e2a', '#4a4a5e'], eye: '#9affb0' },
    acc: [['longhair', { c: ['#4a4a5a', '#24242e', '#121218'], len: 15 }], ['cap', { c: ['#4a4a5a', '#24242e', '#121218'] }], ['crown', { c: ['#c8ccd8', '#5a6074', '#2a2e3a'] }]],
    pose: 'low', blade: { len: 22, w: 2, curve: 0, square: true, edge: '#9affb0', body: '#2a3a34', guard: '#5a6074', gw: 2, hilt: 5, grip: '#101018', glow: '#30ff80' },
    qi: { dark: '#0a3a1a', mid: '#5aff8a', outer: '#1aa84a', light: '#c8ffd8', spark: '#e8ffe8' }, noseFix: true }),
  V({ id: 'fuduo', name: '伏駝', title: '獠面青公', look: '青面獠牙、身形駝背的怪老頭（時空長城間諜，剝皮偽裝成地皇），指間散元線',
    pal: { hair: ['#6a8a6a', '#3a5a3a', '#223a22'], skin: ['#8ac87a', '#5a9a4e', '#346a2e'], cloak: ['#2a2a3a', '#14141e', '#0e0e16'], metal: ['#8a9a7a', '#5a6a4e', '#3a4a32', '#2a3624'], leather: ['#101018', '#101018'], cloth: ['#08080e', '#1e2a1e', '#3e4e3a'], eye: '#ffe040' },
    acc: [['bald', { c: ['#9ad88a', '#5a9a4e', '#346a2e'] }], ['wisps', { c: ['#6a8a6a', '#3a5a3a'] }], ['hump', { c: ['#7a8a6a', '#3e4a38', '#1a2218'] }], ['fangs', { c: '#f8f4e0' }], ['glow', { c: '#ffe040' }]],
    pose: 'low', blade: { len: 22, w: 2, curve: 0, square: true, edge: '#9affb0', body: '#2a3a34', guard: '#5a6074', gw: 2, hilt: 5, grip: '#101018', glow: '#30ff80' },
    qi: { dark: '#0a3a1a', mid: '#5aff8a', outer: '#1aa84a', light: '#c8ffd8', spark: '#e8ffe8' }, noseFix: true }),
  // 北嶽鱗皇 孤獨毒: lord of the silver polar waste, founder of 毒蛇門 — white furs, a silver snake circlet, an ice sword
  V({ id: 'gududu', name: '孤獨毒', title: '北嶽鱗皇', look: '銀色極地的雪地霸主、毒蛇門創始人：白狐裘、銀蛇額環，霜藍長髮，冰晶長劍；寒青真氣',
    pal: { hair: ['#d8ecff', '#9ab8d8', '#5a7898'], skin: ['#f4f4fa', '#d0d4e0', '#9096a8'], cloak: ['#ffffff', '#cfdcec', '#a8b8cc'], metal: ['#e8faff', '#9ad8f0', '#5aa0c8', '#3a7498'], leather: ['#2a3a4e', '#2a3a4e'], cloth: ['#142030', '#3a5a78', '#9ac0e0'], eye: '#6affff' },
    acc: [['longhair', { c: ['#d8ecff', '#9ab8d8', '#5a7898'], len: 17 }], ['cap', { c: ['#d8ecff', '#9ab8d8', '#5a7898'] }], ['snakecrest', { c: ['#e8f0ff', '#8aa0c0', '#40ff80'] }], ['furcollar', { c: ['#ffffff', '#e0e8f4', '#a8b8cc'] }]],
    pose: 'high', blade: { len: 38, w: 2, curve: 0, edge: '#ffffff', body: '#bff0ff', back: '#7ad0f0', guard: '#9ad8f0', gw: 2.5, hilt: 5, grip: '#2a3a4e', pommel: '#40ff80', glow: '#7ae8ff', spark: '#e0ffff' },
    qi: { dark: '#0a4a6a', mid: '#7ae8ff', outer: '#2aa8e0', light: '#e0fbff', spark: '#ffffff' }, seal: '鱗皇', noseFix: true }),
  // 中嶽天皇: no name; long white hair over the shoulders, a jade crown, moon-white robes
  V({ id: 'tianhuang', name: '天皇', title: '中嶽', look: '尊貴絕傲的先天高人：白髮披肩、氣宇軒昂，玉冠，月白金紋長袍；淡金梅白真氣',
    pal: { hair: ['#ffffff', '#dcdce6', '#a4a4b4'], skin: ['#fbe8da', '#d8b8a4', '#9a7a6a'], cloak: ['#f4f2ea', '#cfc8b4', '#a8a08a'], metal: ['#fff4c8', '#e0c070', '#a88a3a', '#7a6428'], leather: ['#3a3020', '#3a3020'], cloth: ['#24222e', '#5a566e', '#c8c4d8'], eye: '#fff0b0' },
    acc: [['longhair', { c: ['#ffffff', '#dcdce6', '#a4a4b4'], len: 19 }], ['cap', { c: ['#ffffff', '#dcdce6', '#a4a4b4'] }], ['sidelock', { c: ['#ffffff', '#c8c8d4'] }], ['crown', { c: ['#e8fff4', '#9ad8b8', '#4a8a6a'] }]],
    pose: 'down', unarmed: true, blade: { len: 0, w: 1, edge: '#fff', body: '#fff', guard: '#fff', gw: 0, hilt: 0, grip: '#fff' },
    qi: { dark: '#6a5a2a', mid: '#ffe6a0', outer: '#e8c060', light: '#fffaf0', spark: '#ffffff', flash: '#fff0b0' }, seal: '天皇', noseFix: true }),
  // 西嶽數理命皇 香九齡: a scholar-judge with the 梵天命盤 turning beside him; he fights with his palms
  V({ id: 'xiangjiuling', name: '香九齡', title: '西嶽數理命皇', look: '儒雅精明的文士高人：方巾儒袍、細鬚，身旁懸著推演天機的梵天命盤，以掌對敵；青金真氣',
    pal: { hair: ['#5a5a66', '#30303a', '#1c1c24'], skin: ['#f8dcc4', '#d4a88c', '#94705a'], cloak: ['#3a7a8a', '#1a4a5a', '#143c4a'], metal: ['#e8f0e0', '#a8b8a8', '#6a7a6a', '#4a5a4a'], leather: ['#1a2a2a', '#1a2a2a'], cloth: ['#0e1a20', '#2a4450', '#6a8a94'], eye: '#c8fff0' },
    acc: [['scholarcap', { c: ['#3a4a5a', '#1c2630', '#0c1218'] }], ['greybeard', { c: ['#5a5a66', '#30303a'] }], ['dial', { c: ['#e8d080', '#8a6a20', '#5af0d0'] }]],
    pose: 'point', unarmed: true, blade: { len: 0, w: 1, edge: '#fff', body: '#fff', guard: '#fff', gw: 0, hilt: 0, grip: '#fff' },
    qi: { dark: '#0a4a4a', mid: '#5af0d0', outer: '#1ab8a0', light: '#d0fff4', spark: '#fff6c8', flash: '#5af0d0' }, seal: '命皇', noseFix: true }),
  // 魔空: acting lord of 時空長城 — hair tied up in five colours, the ageless face of a boy (from eating the phoenix); 萬幻魔體
  V({ id: 'mokong', name: '魔空', title: '時空長城', look: '束髮五彩、童顏不老之軀，長城代主；玄紫錦袍，赤手施展萬幻魔體',
    pal: { hair: ['#ff5a5a', '#5a8aff', '#2a2a3a'], skin: ['#fff0e4', '#f0c8b0', '#b8907a'], cloak: ['#6a2a9a', '#3a1462', '#2a0e4a'], metal: ['#ffd860', '#c09030', '#8a6018', '#5e4010'], leather: ['#1a0a24', '#1a0a24'], cloth: ['#10061a', '#32184a', '#6a3a8a'], eye: '#ff60ff' },
    acc: [['cap', { c: ['#3a3a4a', '#24242e', '#121218'] }], ['fivetail', {}], ['blush', { c: '#ff8a9a' }]],
    pose: 'guard', unarmed: true, blade: { len: 0, w: 1, edge: '#fff', body: '#fff', guard: '#fff', gw: 0, hilt: 0, grip: '#fff' },
    qi: { dark: '#3a0a5a', mid: '#e070ff', outer: '#9a30e0', light: '#ffd8ff', spark: '#ffffff', flash: '#ff60ff' }, noseFix: true }),
  // 東嶽八世古皇 殷無邪: first in the silver mask (銀面劍帝), then bare — bald, one hollow eye, a beard; sword in hand, sabre on the back
  V({ id: 'yin_m', name: '銀面劍帝', title: '時空長城', look: '銀色面具覆面、光頂灰鬚，玄紫錦袍金甲，手持長劍、背負彎刀（刀劍雙修）；紫金真氣',
    pal: { hair: ['#ecc0a0', '#c08a6a', '#8a5a44'], skin: ['#ecc0a0', '#c08a6a', '#8a5a44'], cloak: ['#7a3aa0', '#46186a', '#381456'], metal: ['#ffe08a', '#c8962e', '#8e6418', '#644410'], leather: ['#2a1a10', '#2a1a10'], cloth: ['#1a1020', '#3e2a4a', '#7a5a8a'], eye: '#ffd060' },
    acc: [['bald', { c: ['#ffd8b8', '#c08a6a', '#8a5a44'] }], ['wisps', { c: ['#9a9aa4', '#6a6a74'] }], ['sabreback', { c: ['#2a1a10', '#ffd060', '#5a3a2a'] }], ['silvermask', { c: ['#ffffff', '#c8ccd8', '#7a8090'] }]],
    pose: 'guard', blade: { len: 34, w: 2, curve: 0, edge: '#fff8e8', body: '#b8a888', guard: '#ffd060', gw: 2.5, hilt: 5, grip: '#2a1a10', pommel: '#ffd060', glow: '#c070ff' },
    qi: { dark: '#3a0a5a', mid: '#c880ff', outer: '#8a3ad0', light: '#f0d8ff', spark: '#ffe8a0', flash: '#c880ff' }, seal: '古皇', noseFix: true }),
  V({ id: 'yin', name: '殷無邪', title: '東嶽八世古皇', look: '禿眼蓄鬍的中年老者：光頂灰鬚、一眼空洞，玄紫錦袍金甲，手持長劍、背負彎刀；紫金真氣',
    pal: { hair: ['#ecc0a0', '#c08a6a', '#8a5a44'], skin: ['#ecc0a0', '#c08a6a', '#8a5a44'], cloak: ['#7a3aa0', '#46186a', '#381456'], metal: ['#ffe08a', '#c8962e', '#8e6418', '#644410'], leather: ['#2a1a10', '#2a1a10'], cloth: ['#1a1020', '#3e2a4a', '#7a5a8a'], eye: '#ffd060' },
    acc: [['bald', { c: ['#ffd8b8', '#c08a6a', '#8a5a44'] }], ['wisps', { c: ['#9a9aa4', '#6a6a74'] }], ['sabreback', { c: ['#2a1a10', '#ffd060', '#5a3a2a'] }], ['beard', { c: ['#9a9aa4', '#5a5a64'] }], ['oddeye', { c: ['#2a1418', '#d0ff60', '#f4f0e0'] }]],
    pose: 'guard', blade: { len: 34, w: 2, curve: 0, edge: '#fff8e8', body: '#b8a888', guard: '#ffd060', gw: 2.5, hilt: 5, grip: '#2a1a10', pommel: '#ffd060', glow: '#c070ff' },
    qi: { dark: '#3a0a5a', mid: '#c880ff', outer: '#8a3ad0', light: '#f0d8ff', spark: '#ffe8a0', flash: '#c880ff' }, seal: '古皇', noseFix: true }),
  // 藍霞卜萬年: strategist of 時空長城, 紅雲's senior in 長生學府; a fan in his hand (羽扇 / 藍光扇). Blue robes are this game's
  V({ id: 'lanxia', name: '藍霞卜萬年', title: '時空長城軍師', look: '長生學府出身、甲魚十八智之首：藍衣藍氅、黑長髮銀冠，手執藍色大扇（藍光扇）；霞藍扇氣',
    pal: { hair: ['#4a4a6a', '#24243a', '#141424'], skin: ['#ffe2cc', '#ebb496', '#b07c64'], cloak: ['#4a8aff', '#1e4ab8', '#183c98'], metal: ['#9ac4ff', '#3a70d8', '#2452b0', '#1c3c88'], leather: ['#16285a', '#16285a'], cloth: ['#0e1636', '#3a5aa8', '#a8ccff'], eye: '#bfe0ff' },
    acc: [['longhair', { c: ['#4a4a6a', '#24243a', '#141424'], len: 15 }], ['cap', { c: ['#4a4a6a', '#24243a', '#141424'] }], ['sidelock', { c: ['#4a4a6a', '#24243a'] }],
      ['topknot', { c: ['#4a4a6a', '#24243a'], pin: '#d8ecff', pin2: '#5ac8ff' }], ['crown', { c: ['#e8f4ff', '#9ac4ff', '#3a5a9a'] }], ['ponytail', { c: ['#4a4a6a', '#24243a', '#141424'], len: 8, ribbon: '#8ec4ff' }]],
    pose: 'guard', blade: { fan: true, len: 20, spread: 2.7, rib: '#122a66', ribL: '#2a4a9a', silk: ['#2e64e0', '#5a90ff'], rim: '#d8ecff', motif: '#ffffff', pin: '#e8f4ff', glow: '#5aa0ff' },
    qi: { dark: '#0e2a8a', mid: '#3a8aff', outer: '#1a5aff', light: '#a8d4ff', spark: '#d8f0ff', flash: '#5ac8ff' }, seal: '藍霞', noseFix: true }),
  V({ id: 'skel', name: '無名枯骨', title: '荒塚骷髏兵', look: '月影城的骷髏兵（原版）', skel: true }),
];

// ---- building a character's sheets: the hero sheet and the shoulder sheet, palette-remapped, the eye repainted,
// and the shoulder frames split into body (head cut away) and head
const ORIG = { hair: ['#ffd9b9', '#c69985', '#af9785'], skin: ['#ffc98b', '#e1924d', '#a86032'], cloak: ['#ed053e', '#810936', '#800735'],
  metal: ['#ffcc61', '#bc6c17', '#983e1d', '#8d470f'], leather: ['#671915', '#691a17'], cloth: ['#130a1b', '#573b60', '#966495'] };
const hexN = (c) => parseInt(c.slice(1), 16);
function paletteMap(pal) {
  const m = new Map();
  if (pal) for (const role in ORIG) if (pal[role]) ORIG[role].forEach((c, i) => m.set(hexN(c), hexN(pal[role][Math.min(i, pal[role].length - 1)])));
  if (pal && pal.hair) m.set(hexN('#ffdbb9'), hexN(pal.hair[0]));
  if (pal && pal.cloth) m.set(hexN('#3b2a4e'), hexN(pal.cloth[1]));
  return m;
}
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function remap(src, m, eye) {
  const c = canvas(src.width, src.height), x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  if (!m.size && !eye) return c;
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, W = c.width;
  const at = (i) => (p[i + 3] ? (p[i] << 16) | (p[i + 1] << 8) | p[i + 2] : -1);
  const EYE = 0xed053e, G = 0x130a1b, SKL = 0xffc98b, SKD = 0x983e1d;
  const eyes = [];
  if (eye) for (let i = 4; i < p.length - 4; i += 4) if (at(i) === EYE && at(i - 4) === G && (at(i + 4) === SKL || at(i + 4) === SKD) && (i / 4) % W > 0) eyes.push(i);
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const v = m.get((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]);
    if (v !== undefined) { p[i] = v >> 16; p[i + 1] = (v >> 8) & 255; p[i + 2] = v & 255; }
  }
  if (eye) { const e = hexN(eye); for (const i of eyes) { p[i] = e >> 16; p[i + 1] = (e >> 8) & 255; p[i + 2] = e & 255; } }
  x.putImageData(d, 0, 0);
  return c;
}
function splitHead(sh) { // shoulder sheet -> { body, head } with the head rows cut out of each frame
  const body = canvas(sh.width, sh.height), head = canvas(sh.width, sh.height), b = body.getContext('2d'), h = head.getContext('2d');
  b.drawImage(sh, 0, 0);
  for (let f = 0; f < 4; f++) {
    const [ox, oy] = HEADO[f];
    for (const [y, x0, x1] of HEAD_ROWS) {
      const X = f * 30 + x0 + ox, Y = y + oy, w = x1 - x0 + 1;
      if (Y < 0) continue;
      h.drawImage(sh, X, Y, w, 1, X, Y, w, 1); b.clearRect(X, Y, w, 1);
    }
  }
  return { body, head };
}
// The sheet shades the face with one of the armour's colours (#983e1d, the dark metal): under a palette where the
// armour is blue, silver or gold the nose and cheek would turn that colour. spec.noseFix repaints those face pixels in
// the character's own skin shadow (the shoulder frames, the attack row and the run row, around the eye).
function fixNose(c, src, boxes, col) {
  const x = c.getContext('2d'), s = src.getContext ? src.getContext('2d') : (() => { const t = canvas(src.width, src.height); t.getContext('2d').drawImage(src, 0, 0); return t.getContext('2d'); })();
  const v = hexN(col), r = v >> 16, g = (v >> 8) & 255, b = v & 255;
  for (const [x0, y0, w, h] of boxes) {
    const sd = s.getImageData(x0, y0, w, h).data, d = x.getImageData(x0, y0, w, h);
    for (let i = 0; i < sd.length; i += 4) if (sd[i + 3] && ((sd[i] << 16) | (sd[i + 1] << 8) | sd[i + 2]) === 0x983e1d) { d.data[i] = r; d.data[i + 1] = g; d.data[i + 2] = b; }
    x.putImageData(d, x0, y0);
  }
}
export function buildChar(spec, IMG, heroClean) {
  if (spec.skel) return { ...spec, pc: (c) => c };
  const m = paletteMap(spec.pal), eye = spec.pal ? spec.pal.eye : null;
  const shoulder = remap(IMG.shoulder, m, eye);
  const nose = spec.noseFix && spec.pal && spec.pal.skin ? spec.pal.skin[2] : null;
  if (nose) fixNose(shoulder, IMG.shoulder, IDLE_EYE.map(([ex, ey], f) => [f * 30 + ex - 3, ey - 1, 6, 5]), nose);
  const C = { ...spec, shoulder, ...splitHead(shoulder), pc: (c) => { const v = m.get(hexN(c)); return v === undefined ? c : '#' + v.toString(16).padStart(6, '0'); } };
  if (heroClean) {
    C.sheet = spec.original ? IMG.hero : remap(heroClean, m, eye);
    if (nose && !spec.original) fixNose(C.sheet, heroClean, [...ATK_EYE.map((e, i) => (e[2] ? null : [i * 81 + e[0] - 3, 162 + e[1] - 1, 6, 5])).filter(Boolean), ...RUN_EYE.map(([ex, ey], f) => [f * RUN.w + ex - 3, RUN.y + ey - 1, 6, 5])], nose);
    // the crouch-slash and jump-attack rows keep their smear: painted in the character's own sword-qi colours
    const sm = spec.qi ? [spec.qi.light, spec.qi.mid, spec.qi.spark || '#ffffff'] : (spec.smear || ['#c8d0dc', '#8a94a6', '#eef2f8']);
    if (!spec.original) paintSmear(C.sheet, IMG.hero, sm);
  }
  return C;
}
// the pale blade and smear pixels of the crouch-slash (y 242, 68 wide) and jump-attack (y 312, 72 wide) rows, away from
// the head, repainted from the original sheet into the given colours [light, mid, edge]
const PALE_ALL = new Set([0xffd9b9, 0xaf9785, 0xffdbb9, 0xc69985]);
function paintSmear(sheet, orig, [L, M, E]) {
  const x = sheet.getContext('2d'), o = document.createElement('canvas'); o.width = orig.width; o.height = orig.height;
  const ox = o.getContext('2d'); ox.drawImage(orig, 0, 0);
  const rows = [{ y: 242, h: 29, w: 68, n: 4 }, { y: 312, h: 81, w: 72, n: 6, hair: [40, 29, 19, 18, 18, 18] }];
  const cl = [hexN(L), hexN(M), hexN(E)];
  for (const r of rows) {
    const src = ox.getImageData(0, r.y, r.w * r.n, r.h).data, d = x.getImageData(0, r.y, r.w * r.n, r.h), p = d.data, W = r.w * r.n;
    for (let f = 0; f < r.n; f++) {
      // the eye of this frame (the red pixel between the dark outline and the skin)
      let ex = -1, ey = -1;
      for (let y = 0; y < r.h && ex < 0; y++) for (let X = f * r.w + 1; X < (f + 1) * r.w - 1; X++) {
        const i = (y * W + X) * 4, c = (src[i] << 16) | (src[i + 1] << 8) | src[i + 2];
        if (src[i + 3] && c === 0xed053e) { const l = ((src[i - 4] << 16) | (src[i - 3] << 8) | src[i - 2]), rr = ((src[i + 4] << 16) | (src[i + 5] << 8) | src[i + 6]); if (l === 0x130a1b && (rr === 0xffc98b || rr === 0x983e1d)) { ex = X; ey = y; break; } }
      }
      for (let y = 0; y < r.h; y++) for (let X = f * r.w; X < (f + 1) * r.w; X++) {
        const i = (y * W + X) * 4; if (!src[i + 3]) continue;
        const c = (src[i] << 16) | (src[i + 1] << 8) | src[i + 2];
        if (!PALE_ALL.has(c)) continue;
        const fx = X - f * r.w;
        if (r.hair) { if (fx >= 31 && fx <= 42 && y >= r.hair[f] && y <= r.hair[f] + 11) continue; }   // his hair
        else if (ex >= 0 && Math.abs(X - ex) <= 9 && y >= ey - 12 && y <= ey + 4) continue;
        const v = c === 0xffd9b9 || c === 0xffdbb9 ? cl[0] : c === 0xc69985 ? cl[1] : cl[1];
        p[i] = v >> 16; p[i + 1] = (v >> 8) & 255; p[i + 2] = v & 255; p[i + 3] = 255;
      }
    }
    x.putImageData(d, 0, r.y);
  }
}
// the hero sheet with the attack row's blade and smear taken out (they are drawn in code, in each hero's colours)
export function cleanHeroSheet(img) {
  const c = canvas(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 162, img.width, 41), p = d.data, W = img.width;
  const PALE = new Set([0xffd9b9, 0xaf9785, 0xffdbb9, 0xc69985]);
  const cut = [null, null, (fx) => fx >= 45, (fx) => fx >= 46, (fx, y) => fx >= 42 && y >= 7, null];
  for (let y = 0; y < 41; y++) for (let X = 0; X < W; X++) {
    const f = Math.floor(X / 81), fx = X % 81, i = (y * W + X) * 4;
    if (f > 5 || !cut[f] || !p[i + 3]) continue;
    if (PALE.has((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]) && cut[f](fx, y)) p[i + 3] = 0;
  }
  x.putImageData(d, 0, 162);
  return c;
}

// ---- the figure in the shoulder sheet: body part (sprite without the head, arm, blade, fist) and head part
// (accessories behind, the head pixels, accessories in front). bx, by: the frame's top-left. Facing right.
export function drawFigure(g, C, f, bx, by, fist, ang, o = {}) {
  const part = o.part || 'all', sil = !!o.sil, a = o.a || 0;
  const [fx0, fy0] = [[0, 0], [1, -1], [0, 0], [0, 0]][f], [ex, ey] = IDLE_EYE[f];
  const fx = bx + fist[0] + fx0, fy = by + fist[1] + fy0;
  if (part !== 'head') {
    g.drawImage(o.wholeFace ? C.shoulder : C.body, f * 30, 0, 30, 43, bx, by, 30, 43);
    drawAcc(g, C, 'body', bx + ex, by + ey, a, sil);
    drawArm(g, C, bx + fx0, by + fy0, fx, fy, sil);
    if (o.preBlade) o.preBlade(fx, fy);
    if (o.blade !== false) {
      g.save(); g.beginPath(); g.rect(-1000, -1000, 4000, 1000 + (o.ground ?? 1e4) + 1); g.clip();
      drawBlade(g, fx, fy, ang, C.blade, 1, o.shine ?? -1, sil ? '#000' : null, { a, open: o.open });
      g.restore();
    }
    drawFist(g, C, fx, fy, sil);
  }
  if (part !== 'body') {
    drawAcc(g, C, 'back', bx + ex, by + ey, a, sil);
    if (o.wholeFace) { const hy = HEADO[f][1]; g.drawImage(C.shoulder, f * 30 + 11, 0, 10, 12 + hy, bx + 11, by, 10, 12 + hy); }  // the swordsman's face over the blade, as the scene always drew it
    else g.drawImage(C.head, f * 30, 0, 30, 43, bx, by, 30, 43);
    drawAcc(g, C, 'head', bx + ex, by + ey, a, sil);
  }
  return { fx, fy, ex: bx + ex, ey: by + ey };
}
