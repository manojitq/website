// The physics and the moving parts of the page. The words and pictures are in index.html, the look is in style.css.

// Keeps the page in step with the sliders. In index.html, data-text and data-bind show a value,
// data-on calls a function below, and data-ref hands an element to one.
class Page {
  setState(change) {
    const before = { ...this.state };
    Object.assign(this.state, change);
    paint();
    if (this.componentDidUpdate) this.componentDidUpdate({}, before);
  }
}

// Mean gap ratio x1000 of the uniform kicked top, exp(-i kappa Jz^2/2j) exp(-i B Jy), from exact diagonalization
// in both parity sectors, averaged over 2j = 1000 to 1140 spins. Rows: B/pi = 0.01, 0.03 ... 0.49; columns: kappa = 0.2, 0.4 ... 8.
const GAP = '379386389374383386384380395392380389389389383387387381387384391389380388390391394388383388390390393395385387390388382385380383390378392388385379390384389389385379383391382382384390390388388384387390392385390388384386385383388385389395395385384387389383385381383388384388384383384392389390386389387382385387384389388386382395381387390391392387385389394399396392391387383385384381387388380392386384387388387396397389390389386385391388387389388395388389393393403397399401399407409413385389385389395382387382389390391391393389385385391384386391389394388386400394397404407410405416430424432448447457455449383391386381389385388387384395392391387390389388389385388392394399398408406411417424432432440446444458459471472483484484384389386388388389396385390387387388385394391385395391404410415414424431428434438445452452467465482483478488487490504499387387383383387390384388386392392386387394390391399396410416431431439440441461458470472482504478467485494501500500505505387389389386387391390387386389392389396390394404404418427429441446459458464471479480483478481486497498496507512506510518383388384387383389389386394396385385394397409421418423447445466467470471478484499493488483473488499505519521519519522524385389389387394388388389385391387390394403415418426444452472480477477482482482494511511517515517519518519524519525529533384386388384386392389389391390389394401409423428439458461493495483481486487498485498510514519517519524528525527531527526382388389384379389383384390389390408399411423429449465480494501502496491490494496504511512520527529531530527532533529538385379393394382380389386388390394396404419433449457470477495499505505504508501502505504516523526527525533532532533533533383385390389386385385388388394401397415428445459469471485494506505515517527521517509511530532530530533530534529531528529380387381393387386389388393389397395423432449459471478486503506511518527530527526532520528529528533529529530529532529533380387382391389388388386388395392400417432464467470480490502519520523526532529530530529529526530535532533535533532529532386386388384381392389389386388392395424443463467480490499512524523529521529533536526531534525534532535537530529529534531385381384385386390387386385387392403415444455482485492511521518523524530530521528535533529531528536533535527531528532527390387387382383388383376386392387411428442454483489504507526524528531536528529528529531527527537529526525529530534538523387387382382382388384392388388393405429445469486501512517521525528532529530530531532528531531531529531529538529528530525388383389389382381386385385393391400420447471486513515526525528528526530532531527534529530524529535538533528531535531530385393389384392396389388383387395397424455482494515524523523531537530532528532530526529531530529537528534531531534529529382390386389392382390385392396389400419446476496507523518524528525529521532535530536534529534536536529530536532529533529381384386385382384384387390389390396409453476494513513532529526529532539530528529530534531534532534538535530528534540531';
// ---- Research figures. The first three are simulated live; the fourth plays back a calculation for 1,000 spins ----
const INK = '#4a0d1f', ROSE = '#f6bccb', SUN = '#ffd23f', RED = '#c4002f';
const KICK = 8 * Math.PI / 17, FACE = '"Familjen Grotesk", "Helvetica Neue", Arial, sans-serif';
const smooth = (p) => { p = Math.min(1, Math.max(0, p)); return p * p * (3 - 2 * p); };
const words = (g, t, x, y, px, color, align = 'left', weight = 600) => { g.font = weight + ' ' + px + 'px ' + FACE; g.fillStyle = color; g.textAlign = align; g.fillText(t, x, y); };
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// one kick of the classical top: turn by B about y, twist by k z about z
const kickPoint = (p, k, cb, sb) => {
  const X = p[0] * cb + p[2] * sb, Z = p[2] * cb - p[0] * sb, c = Math.cos(k * Z), s = Math.sin(k * Z);
  return [X * c - p[1] * s, X * s + p[1] * c, Z];
};
// a spin of length j: components run from m = j down to -j
const spin = (j) => {
  const d = 2 * j + 1, up = new Float64Array(d + 1), half = new Float64Array(d);
  for (let i = 1; i < d; i++) { up[i] = Math.sqrt(i * (d - i)) / 2; half[i] = half[i - 1] + Math.log((d - i) / i) / 2; }
  // exp(-i B Jy) is real, so real and imaginary parts turn separately
  const turn = (v, B) => {
    const n = Math.ceil(B * j / 1.5), h = B / n;
    let t = new Float64Array(d), u = new Float64Array(d);
    for (let q = 0; q < n; q++) {
      t.set(v);
      for (let o = 1; o <= 16; o++) {
        for (let i = 0; i < d; i++) u[i] = ((i ? up[i] * t[i - 1] : 0) - (i < d - 1 ? up[i + 1] * t[i + 1] : 0)) * h / o;
        for (let i = 0; i < d; i++) v[i] += u[i];
        [t, u] = [u, t];
      }
    }
    return v;
  };
  // size of the component m of the coherent state at polar angle th
  const size = (th, i) => Math.exp(half[i] + (d - 1 - i) * Math.log(Math.max(1e-300, Math.cos(th / 2))) + i * Math.log(Math.max(1e-300, Math.sin(th / 2))));
  return { j, d, up, turn, size };
};

// 1. Two quantum states of the kicked top at B = 8 pi/17, kappa = 2.5
const quantumChaos = () => {
  const S = spin(80), k = 2.5, G = 60, KICKS = 14, cb = Math.cos(KICK), sb = Math.sin(KICK), ce = Math.cos(0.28), se = Math.sin(0.28);
  const start = [[-0.54477, 0.58832, 0.59758], [0, 0.546, 0.83778]], tint = [[196, 0, 47], [255, 210, 63]];
  const cells = [], wave = [], film = [[], []], tangle = [[], []];
  for (let a = 0; a < G * G; a++) {
    let u = ((a % G) + 0.5) / G * 2 - 1, v = 1 - (Math.floor(a / G) + 0.5) / G * 2;
    const r = Math.hypot(u, v);
    if (r > 1.09) continue;
    if (r > 0.999) { u *= 0.999 / r; v *= 0.999 / r; }
    const near = Math.sqrt(1 - u * u - v * v);
    for (const w of [near, -near]) {   // near side, then the far side seen through the sphere
      const y = w * ce - v * se, th = Math.acos(v * ce + w * se), f = new Float32Array(S.d);
      for (let i = 0; i < S.d; i++) f[i] = S.size(th, i);
      cells.push([a, Math.atan2(y, -u), f]);
    }
  }
  for (const s of start) {
    const re = new Float64Array(S.d), im = new Float64Array(S.d), th = Math.acos(s[2]), ph = Math.atan2(s[1], s[0]);
    for (let i = 0; i < S.d; i++) { const m = S.j - i, q = S.size(th, i); re[i] = q * Math.cos(m * ph); im[i] = -q * Math.sin(m * ph); }
    wave.push([re, im]);
  }
  const shoot = (w) => {   // picture of |<coherent state|psi>|^2 over the visible side, and how entangled the spins are
    const [re, im] = wave[w], Q = new Float32Array(cells.length), c = sheet(G, G), g = c.getContext('2d'), px = g.createImageData(G, G);
    let top = 0;
    cells.forEach(([, ph, f], n) => {
      const cr = Math.cos(ph), ci = Math.sin(ph);
      let a = 0, b = 0, er = Math.cos(S.j * ph), ei = Math.sin(S.j * ph);
      for (let i = 0; i < S.d; i++) {
        a += f[i] * (er * re[i] - ei * im[i]); b += f[i] * (er * im[i] + ei * re[i]);
        const t = er * cr + ei * ci; ei = ei * cr - er * ci; er = t;
      }
      Q[n] = a * a + b * b; top = Math.max(top, Q[n]);
    });
    const gain = 0.6 + 0.4 * Math.pow(top, 0.25);
    for (let n = 0; n < cells.length; n += 2) px.data.set([...tint[w], 255 * gain * Math.max(Math.pow(Q[n] / top, 0.62), 0.38 * Math.pow(Q[n + 1] / top, 0.62))], cells[n][0] * 4);
    g.putImageData(px, 0, 0); film[w].push(c);
    let z = 0, x = 0, y = 0;
    for (let i = 0; i < S.d; i++) {
      z += (S.j - i) * (re[i] * re[i] + im[i] * im[i]);
      if (i) { x += 2 * S.up[i] * (re[i - 1] * re[i] + im[i - 1] * im[i]); y += 2 * S.up[i] * (re[i - 1] * im[i] - im[i - 1] * re[i]); }
    }
    tangle[w].push(1 - (x * x + y * y + z * z) / (S.j * S.j));
  };
  const advance = (w) => {
    const [re, im] = wave[w];
    S.turn(re, KICK); S.turn(im, KICK);
    for (let i = 0; i < S.d; i++) { const m = S.j - i, a = k * m * m / (2 * S.j), c = Math.cos(a), s = Math.sin(a), r = re[i]; re[i] = r * c + im[i] * s; im[i] = im[i] * c - r * s; }
  };
  const need = (n) => { for (const w of [0, 1]) while (film[w].length <= n) { if (film[w].length) advance(w); shoot(w); } };
  let back = null, key = '';
  const portrait = (R, dpr) => {   // the classical motion, faint, behind both states
    back = sheet(R * 2 * dpr, R * 2 * dpr); const g = back.getContext('2d'), s = 1.15 * dpr;
    g.fillStyle = '#000';
    const orbits = R < 85 ? 42 : 70;
    for (let i = 0; i < orbits; i++) {
      const z = 1 - (2 * i + 1) / orbits, r = Math.sqrt(1 - z * z);
      let p = [r * Math.cos(i * 2.399963), r * Math.sin(i * 2.399963), z];
      for (let n = 0; n < 260; n++) { if (p[1] * ce + p[2] * se > 0) g.fillRect((1 - p[0]) * R * dpr - s / 2, (1 - p[2] * ce + p[1] * se) * R * dpr - s / 2, s, s); p = kickPoint(p, k, cb, sb); }
    }
    return [ROSE, INK].map((_, w) => { const c = sheet(back.width, back.height), h = c.getContext('2d'); h.drawImage(back, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = w ? ROSE : INK; h.fillRect(0, 0, c.width, c.height); return c; });
  };
  let dots = [];
  return {
    loop: 0.9 + KICKS * 0.75 + 2.2, still: 0.9 + KICKS * 0.75, need, tangle,
    draw(g, W, H, dpr, t) {
      const n = Math.min(KICKS, Math.max(0, Math.floor((t - 0.9) / 0.75) + 1)), p = n ? smooth(((t - 0.9) / 0.75 - n + 1) / 0.45) : 1;
      const small = W < 420, R = Math.min(W * 0.205, H * 0.335), cy = R + (small ? 34 : 26);
      need(n);
      if (key !== R + '/' + dpr) { key = R + '/' + dpr; dots = portrait(R, dpr); }
      g.fillStyle = ROSE; g.fillRect(0, 0, W / 2, H); g.fillStyle = INK; g.fillRect(W / 2, 0, W / 2, H);
      for (const w of [0, 1]) {
        const cx = W * (w ? 0.75 : 0.25), ink = w ? ROSE : INK, y = cy + R + (small ? 20 : 25);
        g.globalAlpha = 0.42; g.drawImage(dots[w], cx - R, cy - R, 2 * R, 2 * R); g.globalAlpha = 1;
        g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.imageSmoothingQuality = 'high';
        if (p < 1) { g.globalAlpha = 1 - p; g.drawImage(film[w][n - 1], cx - R, cy - R, 2 * R, 2 * R); }
        g.globalAlpha = p; g.drawImage(film[w][n], cx - R, cy - R, 2 * R, 2 * R); g.restore();
        g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
        words(g, w ? (small ? 'From the chaotic sea' : 'Starts in the chaotic sea') : (small ? 'From an island' : 'Starts in a regular island'), cx, y, small ? 13 : 15, ink, 'center');
        const e = n ? tangle[w][n - 1] + (tangle[w][n] - tangle[w][n - 1]) * p : 0, bw = R * 1.7, x = cx - bw / 2;
        g.globalAlpha = 0.28; g.fillStyle = ink; g.fillRect(x, y + 11, bw, 6); g.globalAlpha = 1; g.fillStyle = w ? SUN : RED; g.fillRect(x, y + 11, bw * Math.max(0, e), 6);
        words(g, 'Entanglement', cx, y + 33, 13, ink, 'center', 400);
      }
      words(g, 'Kick ' + n, 14, 24, 15, INK);
    }
  };
};

// 2. The chaotic top with damping: classical points and the quantum state side by side
const dampedChaos = () => {
  const S = spin(40), k = 4, loss = 0.8, KICKS = 12, GX = 72, GY = 40, SEAM = 0.95, cb = Math.cos(KICK), sb = Math.sin(KICK), T = Math.tanh(loss), d = S.d, j = S.j;
  const film = [], cloud = [], wx = [], wy = [], plates = {};
  let pts = [];
  for (let i = 0; i < 7000; i++) { const z = 2 * Math.random() - 1, r = Math.sqrt(1 - z * z), f = 2 * Math.PI * Math.random(); pts.push([r * Math.cos(f), r * Math.sin(f), z]); }
  // density matrix, starting from complete ignorance
  let re = new Float64Array(d * d), im = new Float64Array(d * d);
  for (let i = 0; i < d; i++) re[i * d + i] = 1 / d;
  const D = [];
  for (let c = 0; c < d; c++) { const v = new Float64Array(d); v[c] = 1; D.push(S.turn(v, KICK)); }
  const sandwich = (A) => {   // D A D^T with D real
    const X = new Float64Array(d * d), Y = new Float64Array(d * d);
    for (let a = 0; a < d; a++) for (let c = 0; c < d; c++) { const q = A[a * d + c]; if (q) for (let b = 0; b < d; b++) X[a * d + b] += q * D[c][b]; }
    for (let a = 0; a < d; a++) for (let c = 0; c < d; c++) { const q = D[a][c]; for (let b = 0; b < d; b++) Y[c * d + b] += q * X[a * d + b]; }
    return Y;
  };
  const rate = Float64Array.from({ length: d }, (_, i) => { const m = j - i; return (j * (j + 1) - m * (m - 1)) / j; });
  const drain = (A, sign) => {   // collective decay J-: every diagonal of the matrix decays on its own
    const n = Math.ceil(loss * (j + 1) / 1.2), h = loss / n;
    for (let s = 0; s < d; s++) {
      const c = d - s, x = new Float64Array(c), t = new Float64Array(c), out = new Float64Array(c), feed = new Float64Array(c);
      for (let a = 0; a < c; a++) { x[a] = A[a * d + a + s]; out[a] = -(rate[a] + rate[a + s]) / 2 * h; feed[a] = a ? Math.sqrt(rate[a - 1] * rate[a - 1 + s]) * h : 0; }
      for (let q = 0; q < n; q++) {
        t.set(x);
        for (let o = 1; o <= 10; o++) for (let a = c - 1; a >= 0; a--) { t[a] = (out[a] * t[a] + (a ? feed[a] * t[a - 1] : 0)) / o; x[a] += t[a]; }
      }
      for (let a = 0; a < c; a++) { A[a * d + a + s] = x[a]; A[(a + s) * d + a] = sign * x[a]; }
    }
    return A;
  };
  const place = (p) => { const f = Math.atan2(p[1], p[0]); return [((f - SEAM) / (2 * Math.PI) + 2) % 1, (1 - p[2]) / 2]; };
  for (let x = 0; x < GX; x++) { const f = SEAM + (x + 0.5) / GX * 2 * Math.PI; wx.push(Float64Array.from({ length: 2 * d }, (_, s) => s < d ? Math.cos(s * f) : -Math.sin((s - d) * f))); }
  for (let y = 0; y < GY; y++) { const th = Math.acos(1 - 2 * (y + 0.5) / GY); wy.push(Float64Array.from({ length: d }, (_, i) => S.size(th, i))); }
  const shoot = () => {
    const c = sheet(GX, GY), g = c.getContext('2d'), px = g.createImageData(GX, GY);
    for (let y = 0; y < GY; y++) {
      const w = wy[y], ar = new Float64Array(d), ai = new Float64Array(d);
      for (let a = 0; a < d; a++) for (let b = a; b < d; b++) { const q = w[a] * w[b] * (a === b ? 1 : 2); ar[b - a] += q * re[a * d + b]; ai[b - a] += q * im[a * d + b]; }
      for (let x = 0; x < GX; x++) {
        const f = wx[x]; let q = 0;
        for (let s = 0; s < d; s++) q += ar[s] * f[s] + ai[s] * f[s + d];
        px.data.set([232, 92, 128, 255 * Math.min(0.8, 0.36 * Math.pow(Math.max(0, q * d) / 1.6, 0.8))], (y * GX + x) * 4);
      }
    }
    g.putImageData(px, 0, 0); film.push(c); cloud.push(pts.map(place));
  };
  const advance = () => {
    pts = pts.map((p) => { const q = kickPoint(p, k, cb, sb), z = (q[2] - T) / (1 - q[2] * T), r = Math.sqrt(Math.max(0, 1 - z * z) / Math.max(1e-12, 1 - q[2] * q[2])); return [q[0] * r, q[1] * r, z]; });
    re = sandwich(re); im = sandwich(im);
    for (let a = 0; a < d; a++) for (let b = 0; b < d; b++) { const ma = j - a, mb = j - b, w = k * (mb * mb - ma * ma) / (2 * j), c = Math.cos(w), s = Math.sin(w), i = a * d + b, r = re[i]; re[i] = r * c - im[i] * s; im[i] = im[i] * c + r * s; }
    re = drain(re, 1); im = drain(im, -1);
  };
  const need = (n) => { while (film.length <= n) { if (film.length) advance(); shoot(); } };
  return {
    loop: 1.2 + KICKS * 0.85 + 2.4, still: 1.2 + KICKS * 0.85, need, state: () => ({ re, im, pts, d, j }),
    draw(g, W, H, dpr, t) {
      const n = Math.min(KICKS, Math.max(0, Math.floor((t - 1.2) / 0.85) + 1)), p = n ? smooth(((t - 1.2) / 0.85 - n + 1) / 0.5) : 1, s = W < 420 ? 1.1 : 1.35;
      need(n);
      g.fillStyle = INK; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
      const layer = (q, a) => {   // each kick is drawn once, then only faded
        const id = q + '/' + W + '/' + H + '/' + dpr;
        if (!plates[id]) {
          for (const old in plates) if (Math.abs(parseInt(old) - q) > 1 || !old.endsWith(id.slice(id.indexOf('/')))) delete plates[old];
          const c = plates[id] = sheet(W * dpr, H * dpr), z = c.getContext('2d');
          z.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); z.imageSmoothingQuality = 'high'; z.drawImage(film[q], 0, 0, W, H); z.fillStyle = SUN;
          for (const [x, y] of cloud[q]) z.fillRect(x * W - s / 2, y * H - s / 2, s, s);
        }
        if (a > 0) { g.globalAlpha = a; g.drawImage(plates[id], 0, 0, W, H); g.globalAlpha = 1; }
      };
      if (p < 1) layer(n - 1, 1 - p);
      layer(n, p);
      const L = W - 14;
      g.fillStyle = INK; g.fillRect(8, 8, 62, 24); g.fillRect(W - 206, 8, 198, 24);
      words(g, 'Kick ' + n, 14, 25, 15, ROSE);
      words(g, 'quantum haze', L, 25, 13, '#f08aa5', 'right'); words(g, 'classical points', L - 92, 25, 13, SUN, 'right');
    }
  };
};

// 3. Heisenberg chains of twelve spins with random fields between -W and W, evolved exactly from an up-down pattern
const disorder = () => {
  const L = 12, STEPS = 80, DT = 0.25, states = [], at = new Int16Array(1 << L);
  for (let s = 0; s < 1 << L; s++) { let c = 0; for (let b = 0; b < L; b++) c += s >> b & 1; if (c === L / 2) { at[s] = states.length; states.push(s); } }
  const N = states.length, from = new Int32Array(N + 1), hop = [], bond = new Float64Array(N);
  states.forEach((s, n) => { for (let b = 0; b < L - 1; b++) { const same = (s >> b & 1) === (s >> b + 1 & 1); bond[n] += same ? 0.25 : -0.25; if (!same) hop.push(at[s ^ (3 << b)]); } from[n + 1] = hop.length; });
  const to = Int16Array.from(hop);
  const first = at[0b010101010101];
  const chain = (W, field) => {
    const h = field || Array.from({ length: L }, () => (Math.random() * 2 - 1) * W), diag = states.map((s, n) => bond[n] + h.reduce((a, x, b) => a + x * ((s >> b & 1) - 0.5), 0));
    const mid = diag.reduce((a, b) => a + b) / N; diag.forEach((x, n) => { diag[n] = x - mid; });
    let re = new Float64Array(N), im = new Float64Array(N); re[first] = 1;
    const H = (v, o) => { for (let n = 0; n < N; n++) { let a = diag[n] * v[n]; for (let b = from[n], e = from[n + 1]; b < e; b++) a += 0.5 * v[to[b]]; o[n] = a; } };
    const rows = [], look = () => { const m = new Float64Array(L); for (let n = 0; n < N; n++) { const q = re[n] * re[n] + im[n] * im[n]; for (let b = 0; b < L; b++) m[b] += states[n] >> b & 1 ? q : -q; } rows.push(m); };
    look();
    let tr = new Float64Array(N), ti = new Float64Array(N), ur = new Float64Array(N), ui = new Float64Array(N);
    const step = () => {
      const sub = W > 4 ? 3 : 1, terms = W > 4 ? 13 : 11, dt = DT / sub;
      for (let q = 0; q < sub; q++) {
        tr.set(re); ti.set(im);
        for (let o = 1; o <= terms; o++) { H(ti, ur); H(tr, ui); for (let n = 0; n < N; n++) { ur[n] *= dt / o; ui[n] *= -dt / o; re[n] += ur[n]; im[n] += ui[n]; } [tr, ur] = [ur, tr]; [ti, ui] = [ui, ti]; }
      }
      look();
    };
    return { rows, step, norm: () => re.reduce((a, x, n) => a + x * x + im[n] * im[n], 0), left: (n) => rows[n].reduce((a, x, b) => a + (b % 2 ? -x : x), 0) / L };
  };
  // four chains with their own random fields, averaged
  const group = (W) => {
    const all = [0, 1, 2, 3].map(() => chain(W));
    return { step: () => all.forEach((c) => c.step()), row: (n) => all[0].rows[n].map((_, b) => all.reduce((a, c) => a + c.rows[n][b], 0) / 4), left: (n) => all.reduce((a, c) => a + c.left(n), 0) / 4 };
  };
  const lo = [246, 188, 203], hi = [74, 13, 31];
  const cloth = [sheet(STEPS + 1, L * 8), sheet(STEPS + 1, L * 8)];
  let pair = null, run = -1, done = -1;
  return {
    loop: 0.6 + 8.4 + 2.4, still: 9, chain, group,
    draw(g, W, H, dpr, t, lap) {
      if (lap !== run) { run = lap; pair = [group(0.5), group(8)]; done = -1; }
      const f = Math.min(1, Math.max(0, (t - 0.6) / 8.4)) * STEPS, n = Math.floor(f), pad = 14, w = W - 2 * pad, small = W < 420, px = small ? 13 : 15, head = small ? 26 : 30, h = (H - 2 * head - 26) / 2;
      for (; done < Math.min(STEPS, n + 1); done++) pair.forEach((c, i) => {
        if (done >= 0) c.step();
        const z = cloth[i].getContext('2d'), px1 = z.createImageData(1, L * 8), row = c.row(done + 1);
        for (let b = 0; b < L * 8; b++) px1.data.set([...lo.map((x, q) => x + (hi[q] - x) * (row[b >> 3] + 1) / 2), 255], b * 4);
        z.putImageData(px1, done + 1, 0);
      });
      g.fillStyle = ROSE; g.fillRect(0, 0, W, H);
      pair.forEach((c, i) => {
        const y = i * (h + head) + head;
        g.save(); g.beginPath(); g.rect(pad, y, w * Math.max(0.012, f / STEPS), h); g.clip();
        g.drawImage(cloth[i], 0.5, 0, STEPS, L * 8, pad, y, w, h);
        g.restore();
        g.strokeStyle = INK; g.lineWidth = 1; g.globalAlpha = 0.45; g.strokeRect(pad + 0.5, y + 0.5, w - 1, h - 1); g.globalAlpha = 1;
        words(g, i ? 'Strong disorder' : 'Weak disorder', pad, y - 9, px, INK);
        if (!small) words(g, i ? 'W = 8' : 'W = 0.5', pad + 122, y - 9, 13, INK, 'left', 400);
        words(g, Math.round(100 * Math.max(0, c.left(n))) + '% of the pattern left', W - pad, y - 9, px, RED, 'right');
      });
      words(g, 'time', W - pad, H - 8, 13, INK, 'right', 400);
    }
  };
};

// 4. Smallest possible error in B for 1,000 spins, B = 8 pi/17: no twist against kappa = 4 (median over 60 random starting states)
const metrology = (gain) => ({
  loop: 0.8 + (gain.length - 1) * 0.8 + 2.4, still: 0.8 + (gain.length - 1) * 0.8,
  draw(g, W, H, dpr, t) {
    const last = gain.length, n = Math.min(last, Math.max(1, Math.floor((t - 0.8) / 0.8) + 2)), p = n > 1 ? smooth(((t - 0.8) / 0.8 - n + 2) / 0.6) : 1, a = n > 1 ? gain[n - 2] : 1, r = a + (gain[n - 1] - a) * p;
    const small = W < 420, px = small ? 13 : 15, y0 = H - 40, cx = W / 2, s = W * (small ? 0.15 : 0.145), top = H * 0.58, plain = 1 / (n * Math.sqrt(1000));
    const bell = (sd, h) => { g.beginPath(); for (let x = 0; x <= W; x += 1) { const y = y0 - h * Math.exp(-(((x - cx) / sd) ** 2) / 2); x ? g.lineTo(x, y) : g.moveTo(x, y); } };
    g.fillStyle = INK; g.fillRect(0, 0, W, H);
    bell(s, top); g.globalAlpha = 0.22; g.fillStyle = ROSE; g.fill(); g.globalAlpha = 1; g.strokeStyle = ROSE; g.lineWidth = 2; g.stroke();
    bell(s / r, top); g.fillStyle = SUN; g.globalAlpha = 0.9; g.fill(); g.globalAlpha = 1;
    g.strokeStyle = ROSE; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y0 + 0.5); g.lineTo(W, y0 + 0.5); g.moveTo(cx, y0); g.lineTo(cx, y0 + 7); g.stroke();
    words(g, 'true value of B', cx, y0 + 24, 13, ROSE, 'center', 400);
    words(g, 'Kick ' + n, 14, 25, 15, ROSE);
    words(g, 'Chaotic twist  \u00b1 ' + (plain / r).toFixed(4), cx, y0 - top - 13, px, SUN, 'center');
    const lx = cx - s * 1.25; words(g, 'No twist', lx, y0 - top * 0.62, px, ROSE, 'right'); words(g, '\u00b1 ' + plain.toFixed(4), lx, y0 - top * 0.62 + px + 5, px, ROSE, 'right', 400);
    if (r > 1.05) words(g, r.toFixed(1) + '\u00d7 sharper', W - 14, 25, 15, SUN, 'right');
  }
});

// curves of the paper, read from its figures. Chaotic share every 0.02: both parts coupled (from 0.02), part I alone (from 0), part II alone (from 0.02).
// Entropy in bits every 0.04, for 100 spins. Share of starts near the random-state QFI at the values of f in `at`, for 100 and 300 spins.
const PAPER = {
  both: [0.3865, 0.524, 0.633, 0.722, 0.776, 0.818, 0.8535, 0.8735, 0.8845, 0.9, 0.8925, 0.903, 0.921, 0.9185, 0.9275, 0.9355, 0.9415, 0.9535, 0.967, 0.9755, 0.98, 0.9835, 0.9895, 0.991, 0.9915, 0.9915, 0.9905, 0.991, 0.992, 0.9915, 0.9935, 0.993, 0.992, 0.9935, 0.992, 0.995, 0.9945, 0.993, 0.9925, 0.99, 0.9865, 0.987, 0.9885, 0.993, 0.9875, 0.9825, 0.9805, 0.9815, 0.9845],
  one: [0.0735, 0.0655, 0.0645, 0.0565, 0.053, 0.05, 0.0475, 0.0445, 0.0375, 0.039, 0.0345, 0.0345, 0.031, 0.0235, 0.0225, 0.019, 0.0125, 0.0135, 0.008, 0.01, 0.0055, 0.005, 0.0085, 0.006, 0.005, 0.0035, 0.003, 0.001, 0.0005, 0.0005, 0.0005, 0.0005, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  two: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.0005, 0.0055, 0.014, 0.019, 0.042, 0.0825, 0.156, 0.244, 0.317, 0.432, 0.5465, 0.607, 0.6805, 0.741, 0.805, 0.843, 0.8615, 0.87, 0.912, 0.912, 0.9175, 0.9265, 0.94, 0.949, 0.9705, 0.9695, 0.97, 0.969, 0.9675, 0.971, 0.9865, 0.983],
  bits: [2.795, 3.9053, 4.4579, 4.8367, 5.2954, 5.6566, 5.9471, 6.2789, 6.7658, 7.1136, 7.4436, 7.7583, 7.9896, 8.128, 8.1653, 8.2804, 8.377, 8.3535, 8.316, 8.1878, 8.0421, 7.7948, 7.5212, 7.0826, 6.4005, 4.8747],
  at: [0, 0.06, 0.1, 0.16, 0.2, 0.26, 0.3, 0.36, 0.4, 0.46, 0.5, 0.56, 0.6, 0.66, 0.7, 0.76, 0.8, 0.86, 0.9, 0.94, 1],
  q100: [0.2266, 0.1719, 0.168, 0.1523, 0.1758, 0.2188, 0.25, 0.2852, 0.2773, 0.2813, 0.3164, 0.4531, 0.6055, 0.7539, 0.8281, 0.9023, 0.9805, 0.9648, 0.9883, 0.957, 0.875],
  q300: [0.1953, 0.1406, 0.125, 0.1484, 0.1328, 0.2266, 0.3516, 0.5078, 0.7344, 0.8047, 0.7969, 0.8438, 0.875, 0.9141, 0.9688, 0.9844, 0.9844, 0.9922, 1, 1, 0.9063]
};
// two copies of the classical Janus top; part II of the second copy is nudged by 1e-4.
// each cell is one starting direction shared by both parts (phi across, theta down); value = decorrelator of part I (Eqs. 10-12)
function janusMap(f, W, H) {
  const S = new Float64Array(W * H * 12), k = 4, b1 = 16 * Math.PI / 17, b2 = 8 * Math.PI / 17;
  const c1 = Math.cos(b1), s1 = Math.sin(b1), c2 = Math.cos(b2), s2 = Math.sin(b2);
  for (let j = 0, p = 0; j < H; j++) for (let i = 0; i < W; i++, p += 12) {
    const t = (j + 0.5) / H * Math.PI, u = ((i + 0.5) / W * 2 - 1) * Math.PI;
    for (let q = 0; q < 12; q += 3) { const a = q === 9 ? t + 1e-4 : t; S[p + q] = Math.sin(a) * Math.cos(u); S[p + q + 1] = Math.sin(a) * Math.sin(u); S[p + q + 2] = Math.cos(a); }
  }
  return {
    n: 0,
    kick() {
      for (let p = 0; p < S.length; p += 6) {
        const X = S[p] * c1 + S[p + 2] * s1, Z = S[p + 2] * c1 - S[p] * s1, Y = S[p + 1], x = S[p + 3] * c2 + S[p + 5] * s2, z = S[p + 5] * c2 - S[p + 3] * s2, y = S[p + 4];
        const a = k * ((1 - f) * Z + f * z), c = Math.cos(a), s = Math.sin(a);
        S[p] = X * c - Y * s; S[p + 1] = X * s + Y * c; S[p + 2] = Z; S[p + 3] = x * c - y * s; S[p + 4] = x * s + y * c; S[p + 5] = z;
      }
      this.n++;
    },
    at(i, part) { const p = i * 12 + (part ? 3 : 0), a = S[p] - S[p + 6], b = S[p + 1] - S[p + 7], c = S[p + 2] - S[p + 8]; return (a * a + b * b + c * c) / 2; }
  };
}
class Site extends Page {
  constructor(props) {
    super(props);
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.state = { B: 0.9, K: 4, f: 0.2, paused: calm };
    this.hovers = !calm && typeof matchMedia === 'function' && matchMedia('(hover: hover)').matches;   // there is a cursor for the trajectories to give way to
    this.bending = 0; this.push = 0;
    this.start = [0.7, -0.7, 0.1414];   // a chaotic start, so the yellow dots wander
    this.turn = 0; this.tilt = 0.28;   // where the sphere is seen from: around z, and above the equator
    this.tags = {};
    [this.xTag, this.yTag, this.zTag] = ['x', 'y', 'z'].map((a) => (el) => { this.tags[a] = el; });
    this.canvasRef = (el) => { this.canvas = el; };
    this.bgRef = (el) => { this.bg = el; };
    this.endRef = (el) => { this.end = el; };
    this.tripRef = (el) => { this.trip = el; };
    // research figures: built when first seen, run only while on screen
    this.figs = [quantumChaos, dampedChaos, disorder, () => metrology([0.92, 1.02, 0.81, 1.63, 2.96, 3.79, 4.02, 4.23, 4.34, 4.67, 4.66, 4.74, 4.8, 4.82])]
      .map((make) => ({ make, el: null, fig: null, t: 0, lap: 0, seen: false, fresh: true }));
    this.simRefs = this.figs.map((f) => (el) => { f.el = el; });
    this.toggleSims = () => this.setState({ paused: !this.state.paused });
    this.setB = (e) => { this.stop(); this.setState({ B: Number(e.target.value) }); };
    this.setK = (e) => { this.stop(); this.setState({ K: Math.max(0.2, Number(e.target.value)) }); };
    this.topRef = (el) => { this.top = el; };
    this.pin = () => { if (this.top) this.top.toggleAttribute('data-stuck', window.scrollY > 8); };   // the row of links turns pink once the page moves under it
    this.jump = (e) => {   // the section starts right below the pinned row
      const id = e.currentTarget.getAttribute('href').slice(1), to = document.getElementById(id);
      if (!to || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      window.scrollTo(0, to.getBoundingClientRect().top + window.scrollY - (this.top ? this.top.offsetHeight : 0) + 1);
      to.tabIndex = -1; to.focus({ preventScroll: true });
      try { history.pushState(null, '', '#' + id); } catch (err) { /* no address bar here */ }
    };
    this.reads = {};   // texts and paintings that open over the page, by the name in their address (data-read)
    this.readRef = (el) => { if (el) this.reads[el.dataset.read] = el; };
    this.openRead = (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); this.showRead(e.currentTarget.getAttribute('href').slice(1), true); };
    this.closeRead = (e) => e.currentTarget.closest('dialog').close();
    this.setF = (e) => this.setState({ f: Math.min(0.98, Math.max(0.02, Number(e.target.value))) });
    this.mapRef = (el) => { this.map = el; };
    this.kickRef = (el) => { this.kicks = el; };
    this.goRegular = () => this.go(16 / 17, 4);
    this.goChaotic = () => this.go(8 / 17, 4);
    this.pick = (e) => {
      if (this.dragged) return;
      const b = this.canvas.getBoundingClientRect();
      const p = this.lift(((e.clientX - b.left) / b.width * 2 - 1) / 0.92, (1 - (e.clientY - b.top) / b.height * 2) / 0.92);
      if (p) { this.start = p; this.draw(); }
    };
  }
  componentDidMount() {
    this.draw();
    this.veil(); this.sea();
    if (this.bg && window.ResizeObserver) {
      this.bgBox = new ResizeObserver(() => { if (this.veil()) this.sea(); });
      this.bgBox.observe(this.bg);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { this.veil(true); this.sea(); });
    if (this.canvas && window.ResizeObserver) {
      this.ro = new ResizeObserver(() => this.draw());
      this.ro.observe(this.canvas);
    }
    this.watchSims();
    if (this.end && window.IntersectionObserver) {
      this.endEye = new IntersectionObserver((es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        this.endEye.disconnect();
        const go = () => { this.coda(); if (window.ResizeObserver) { this.endBox = new ResizeObserver(() => this.coda()); this.endBox.observe(this.end); } };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
      }, { rootMargin: '120px' });
      this.endEye.observe(this.end);
    }
    this.waitTrip();
    this.watchCursor();
    this.watchGlobe();
    window.addEventListener('scroll', this.pin, { passive: true });
    this.pin();
    const reads = Object.values(this.reads).filter(Boolean);
    if (reads.length) {
      reads.forEach((d) => d.addEventListener('close', () => {
        if (!reads.some((r) => r.open)) document.documentElement.style.overflow = '';
        if (this.reads[location.hash.slice(1)] === d) try { history.replaceState(null, '', '#outside'); } catch (err) { /* no address bar here */ }
      }));
      this.route = () => {
        const want = this.reads[location.hash.slice(1)];
        reads.forEach((d) => { if (d.open && d !== want) d.close(); });
        if (want) this.showRead(location.hash.slice(1));
      };
      window.addEventListener('hashchange', this.route);
      this.route();
    }
    if (this.map && window.IntersectionObserver) {
      this.mapEye = new IntersectionObserver((es) => { this.mapSeen = es[es.length - 1].isIntersecting; this.runMap(); });
      this.mapEye.observe(this.map);
    } else { this.mapSeen = true; this.runMap(); }
  }
  componentDidUpdate(_, before) {
    if (!before || before.B !== this.state.B || before.K !== this.state.K) { this.draw(); this.sea(); }
    if (before && before.f !== this.state.f) { clearTimeout(this.mapWait); this.mapWait = setTimeout(() => this.runMap(), 140); }
    if (before && before.paused !== this.state.paused) this.runSims();
  }
  componentWillUnmount() { this.stop(); cancelAnimationFrame(this.spin); if (this.globeEye) this.globeEye.disconnect(); if (this.point) { window.removeEventListener('pointermove', this.point); window.removeEventListener('scroll', this.point); document.documentElement.removeEventListener('pointerleave', this.point); } cancelAnimationFrame(this.bending); if (this.tail) cancelAnimationFrame(this.tail.bending); if (this.endEye) this.endEye.disconnect(); if (this.endBox) this.endBox.disconnect(); if (this.tail) cancelAnimationFrame(this.tail.seaRaf); if (this.tripEye) this.tripEye.disconnect(); cancelAnimationFrame(this.tripRaf); window.removeEventListener('scroll', this.pin); if (this.route) window.removeEventListener('hashchange', this.route); cancelAnimationFrame(this.seaRaf); if (this.bgBox) this.bgBox.disconnect(); cancelAnimationFrame(this.simRaf); cancelAnimationFrame(this.mapRaf); clearTimeout(this.mapWait); if (this.mapEye) this.mapEye.disconnect(); if (this.ro) this.ro.disconnect(); if (this.simEye) this.simEye.disconnect(); if (this.simBox) this.simBox.disconnect(); }
  watchSims() {
    const of = (el) => this.figs.find((f) => f.el === el), show = (f) => { if (f && f.seen && this.state.paused) this.paint(f); };
    if (window.IntersectionObserver) {
      this.simEye = new IntersectionObserver((es) => { es.forEach((e) => { const f = of(e.target); if (f) { f.seen = e.isIntersecting; show(f); } }); this.runSims(); }, { rootMargin: '80px' });
      this.figs.forEach((f) => f.el && this.simEye.observe(f.el));
    } else this.figs.forEach((f) => { f.seen = true; });
    if (window.ResizeObserver) { this.simBox = new ResizeObserver((es) => es.forEach((e) => show(of(e.target)))); this.figs.forEach((f) => f.el && this.simBox.observe(f.el)); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.figs.forEach(show));
    this.runSims();
  }
  runSims() {
    cancelAnimationFrame(this.simRaf);
    if (this.state.paused) return;
    let last = 0, drawn = 0;
    const tick = (now) => {
      const some = this.figs.filter((f) => f.seen && f.el);
      if (!some.length) return;   // the observer starts it again
      if (last) some.forEach((f) => { if (f.fig) { f.fresh = false; f.t += Math.min(0.1, (now - last) / 1000); if (f.t > f.fig.loop) { f.t = 0; f.lap++; } } });
      last = now;
      if (now - drawn > 30) { drawn = now; some.forEach((f) => this.paint(f)); }
      this.simRaf = requestAnimationFrame(tick);
    };
    this.simRaf = requestAnimationFrame(tick);
  }
  paint(f) {
    const c = f.el;
    if (!c || !c.clientWidth) return;
    if (!f.fig) f.fig = f.make();
    const W = c.clientWidth, H = c.clientHeight, dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)), w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d');
    g.setTransform(w / W, 0, 0, h / H, 0, 0);
    f.fig.draw(g, W, H, dpr, this.state.paused && f.fresh ? f.fig.still : f.t, f.lap);   // never played: show a finished frame
  }
  // the essay and the poem open over the page. Each has its own address, ending in #puja or #atahpar, so it can be shared, and Back closes it
  showRead(name, clicked) {
    const d = this.reads[name];
    if (!d || d.open) return;
    const last = Object.values(this.reads).find((r) => r.open);   // "Next" goes from one painting to another
    if (last) last.close();
    d.showModal();
    d.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    if (clicked) try { history[last ? 'replaceState' : 'pushState'](null, '', '#' + name); } catch (err) { /* no address bar here */ }
  }
  // the map in "Main results": 500 kicks from the start each time f settles on a new value
  runMap() {
    const f = this.state.f, el = this.map;
    if (!el || !this.mapSeen || this.mapOf === f) return;
    cancelAnimationFrame(this.mapRaf);
    this.mapOf = f;
    const W = el.width, H = el.height, m = janusMap(f, W, H), g = el.getContext('2d'), pic = g.createImageData(W, H);
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, stops = [[74, 13, 31], [196, 0, 47], [246, 188, 203], [255, 210, 63]];
    const show = () => {
      for (let i = 0, p = 0; i < W * H; i++, p += 4) {
        const u = Math.min(2.999, m.at(i) * 1.5), n = Math.floor(u), a = stops[n], b = stops[n + 1];
        for (let q = 0; q < 3; q++) pic.data[p + q] = a[q] + (b[q] - a[q]) * (u - n);
        pic.data[p + 3] = 255;
      }
      g.putImageData(pic, 0, 0);
      if (this.kicks) this.kicks.textContent = m.n;
    };
    const tick = () => {
      const t = performance.now();
      do m.kick(); while (m.n < 500 && performance.now() - t < 9);
      if (!calm || m.n === 500) show();
      if (m.n < 500) this.mapRaf = requestAnimationFrame(tick);
    };
    tick();
  }
  // everything in "Main results" that follows f
  results() {
    const f = this.state.f, i = Math.round(f * 50) - 1, y = (v, top) => ((172 - v / top * 160) / 1.97).toFixed(2) + '%', x = (40 + 312 * f) / 3.6, n = Math.round(100 * f);
    let k = 1;
    while (k < PAPER.at.length - 1 && PAPER.at[k] < f - 1e-9) k++;
    const u = (f - PAPER.at[k - 1]) / (PAPER.at[k] - PAPER.at[k - 1]), q = (t) => t[k - 1] + (t[k] - t[k - 1]) * u;
    const c = Math.min(24, Math.floor(f * 25 + 1e-9)), bits = PAPER.bits[c] + (PAPER.bits[c + 1] - PAPER.bits[c]) * (f * 25 - c), near = q(PAPER.q300), pct = (v) => (v < 1 ? Math.min(99, Math.round(v * 100)) : 100) + '%';
    return {
      f, setF: this.setF, mapRef: this.mapRef, kickRef: this.kickRef, fLabel: f.toFixed(2), fX: x.toFixed(2) + '%', tagX: Math.min(90, Math.max(12, x)).toFixed(2) + '%',
      inI: 100 - n, inII: n, states: ((101 - n) * (n + 1)).toLocaleString('en-US'),
      y1: y(PAPER.both[i], 1.12), y1a: y(PAPER.one[i + 1], 1.12), y1b: y(PAPER.two[i], 1.12), v1: pct(PAPER.both[i]),
      y2: y(bits, 11.5), v2: bits.toFixed(1) + ' bits', y3: y(near, 1.12), y3a: y(q(PAPER.q100), 1.12), v3: pct(near), off3: near > 0.8 ? '14px' : '-42px'
    };
  }
  // the intro's background fades out behind the text and around the sphere: measure where those are. Returns true if anything moved
  veil(force) {
    const cv = this.bg;
    if (!cv || !cv.clientWidth) return false;
    const o = cv.getBoundingClientRect(), W = o.width, H = o.height, id = W + 'x' + H;
    if (!force && this.sheet && this.sheet.id === id) return false;
    const q = Math.min(Math.max(1.25, Math.min(2, window.devicePixelRatio || 1)), Math.sqrt(4.2e6 / (W * H))), w = Math.round(W * q), h = Math.round(H * q);
    const C = 6, nx = Math.ceil(W / C) + 1, ny = Math.ceil(H / C) + 1, fade = new Float32Array(nx * ny).fill(1);
    const dim = (x0, y0, x1, y1, lo, r, soft) => {
      const R = r + soft;
      for (let j = Math.max(0, Math.floor((y0 - R) / C)); j < Math.min(ny, (y1 + R) / C); j++) for (let i = Math.max(0, Math.floor((x0 - R) / C)); i < Math.min(nx, (x1 + R) / C); i++) {
        const x = i * C, y = j * C, d = Math.max(0, Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)) - r), t = Math.min(1, d / soft);
        fade[j * nx + i] = Math.min(fade[j * nx + i], lo + (1 - lo) * t * t * (3 - 2 * t));
      }
    };
    const bar = this.top, moved = bar ? bar.getBoundingClientRect().y - o.y : 0;   // the row of links travels with the scroll: measure it where it rests
    [...cv.parentNode.querySelectorAll('[data-fade]'), ...(bar ? bar.querySelectorAll('[data-fade]') : [])].forEach((el) => {
      const b = el.getBoundingClientRect(), up = bar && bar.contains(el) ? moved : 0;
      if (el.dataset.fade === 'round') { const r = b.width / 2; dim(b.x - o.x + r, b.y - o.y + r, b.x - o.x + r, b.y - o.y + r, 0, r * 0.93, 34); return; }
      const lo = Number(el.dataset.fade), r = document.createRange();
      r.selectNodeContents(el);
      const lines = el.tagName === 'DIV' ? [b] : [...r.getClientRects()].filter((e) => e.width > 2);
      lines.forEach((e) => dim(e.x - o.x - 4, e.y - o.y - up, e.right - o.x + 4, e.bottom - o.y - up, lo, 4, 44));
    });
    const p = cv.parentNode.lastElementChild.lastElementChild.getBoundingClientRect();   // the dark panel with the sphere
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), pic = g.createImageData(w, h);
    this.sheet = { id, w, h, q, C, nx, fade, g, pic, px: new Uint32Array(pic.data.buffer), split: (p.x - o.x) * q, from: (p.y - o.y) * q };
    return true;
  }
  // phase space of the kicked top laid flat: phi runs across and repeats, z runs from the north pole at the top to the south pole at the bottom.
  // One color per orbit; it fills in over about a second
  sea() {
    cancelAnimationFrame(this.seaRaf);
    const s = this.sheet;
    if (!s) return;
    const { w, h, q, C, nx, fade, g, pic, px, split, from } = s, M = 170, tall = h > 1.25 * w, calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cb = Math.cos(this.state.B * Math.PI), sb = Math.sin(this.state.B * Math.PI), k = this.state.K, dot = Math.max(2, Math.round(1.6 * q));
    const rgb = (c) => parseInt(c.slice(5, 7) + c.slice(3, 5) + c.slice(1, 3), 16);
    const day = ['#4a0d1f', '#c4002f', '#ffffff', '#8a2442', '#e0567c', '#ffd23f', '#c4002f', '#8a2442', '#d9487a'].map(rgb), night = ['#f6bccb', '#ffd23f', '#ffffff', '#e0567c', '#c4002f', '#f6bccb', '#e0567c', '#f6bccb', '#c4002f'].map(rgb);
    // size of one full map on the page, and where its middle (phi = 0, z = 0) sits. A tall page shows several maps below each other:
    // past a pole the map goes on along the far side, half a turn around, just as it does on the sphere
    const across = s.across || (tall ? w * 1.3 : h * 1.3), along = s.along || (tall ? w * 1.7 : w * 1.15), mx = s.mx || w * 0.5, my = s.my || (tall ? across * 0.44 : h * 0.42), maps = Math.ceil((h - my) / across + 0.5);
    // points per orbit, so that small screens are not crowded and large ones not bare
    const size = across * along / (q * q) / 1.77e6, SEA = Math.round(420 * Math.min(1.6, Math.max(0.3, size))), ALL = Math.round(1100 * Math.min(1.4, Math.max(0.55, Math.sqrt(size))));
    const p = new Float64Array(M * 3);
    for (let i = 0; i < M; i++) { const z = 1 - (2 * i + 1) / M, r = Math.sqrt(1 - z * z), t = i * 2.399963; p[3 * i] = r * Math.cos(t); p[3 * i + 1] = r * Math.sin(t); p[3 * i + 2] = z; }
    // chaotic orbits are told apart by a twin that starts 1e-7 away: they get fewer points and quieter colors, so the loops stay in front
    const turn = (a, j) => {
      const X = a[j] * cb + a[j + 2] * sb, Z = a[j + 2] * cb - a[j] * sb, Y = a[j + 1], t = k * Z, c = Math.cos(t), d = Math.sin(t);
      a[j] = X * c - Y * d; a[j + 1] = X * d + Y * c; a[j + 2] = Z;
    };
    const wild = Array.from({ length: M }, (_, i) => {
      const a = [p[3 * i], p[3 * i + 1], p[3 * i + 2]], b = [a[0] - 1e-7 * a[1], a[1] + 1e-7 * a[0], a[2]];
      for (let m = 0; m < 160; m++) { turn(a, 0); turn(b, 0); }
      return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 1e-3;
    });
    px.fill(0);
    let n = 0;
    const dots = this.hovers ? s.dots || (s.dots = { size: dot, n: 0, x: new Int16Array(4e5), y: new Int16Array(4e5), c: new Uint32Array(4e5) }) : null;
    if (dots) dots.n = 0;
    const put = (x, y, i) => {
      if (x < 0 || y < 0 || x > w - dot || y > h - dot) return;
      const a = fade[Math.round(y / q / C) * nx + Math.round(x / q / C)], c = ((Math.round(a * 255) << 24) | (x > split && y > from ? night : day)[wild[i] ? 6 + i % 3 : i % 6]) >>> 0;
      x |= 0; y |= 0;
      if (dots && dots.n < 4e5) { dots.x[dots.n] = x; dots.y[dots.n] = y; dots.c[dots.n++] = c; }
      for (let e = 0; e < dot; e++) for (let f = 0, o = (y + e) * w + x; f < dot; f++) px[o + f] = c;
    };
    const grow = (steps) => {
      for (let q = 0; q < steps; q++, n++) for (let i = 0, j = 0; i < M; i++, j += 3) {
        if (wild[i] && n > SEA) continue;
        turn(p, j);
        const Z = p[j + 2], u = Math.atan2(p[j + 1], p[j]) / 6.283185307 * along;
        for (let m = 0; m < maps; m++) {
          const far = m % 2, y = my + m * across + (far ? Z : -Z) / 2 * across;
          for (let v = ((mx + u + far * along / 2) % along + along) % along; v < w; v += along) put(v, y, i);
        }
      }
      g.putImageData(pic, 0, 0);
    };
    const tick = () => { grow(calm ? ALL : n ? 40 : 110); if (this.push > 0) this.part(this.gx, this.gy, this.push, w / this.bg.clientWidth); if (n < ALL) this.seaRaf = requestAnimationFrame(tick); };
    tick();
  }
  // the page ends in the phase space it began with, at fixed settings: the big island on the right, chaos thinning out toward the name
  coda() {
    const t = this.tail || (this.tail = Object.assign(Object.create(this), { bg: this.end, bending: 0, push: 0, top: null, sheet: null, seaRaf: 0, state: { B: 0.9, K: 4 } }));
    if (!t.veil()) return;
    const s = t.sheet, W = this.end.clientWidth, H = this.end.clientHeight, u = s.w / W, big = Math.min(900, Math.max(520, W * 0.72)), wide = W > 760;   // u: canvas dots for one pixel of the page
    Object.assign(s, { split: Infinity, from: -1, across: big * u, along: big * 1.28 * u, mx: (W - (wide ? Math.max(350, W * 0.27) : big * 0.2)) * u, my: H * (wide ? 0.62 : 0.86) * u });
    for (let i = 0; i < s.fade.length; i++) {
      const x = Math.min(1, Math.max(0, ((i % s.nx) * s.C * s.q / s.w - (wide ? 0.42 : 0.1)) / 0.36));
      s.fade[i] *= x * x * (3 - 2 * x);
    }
    t.sea();
  }
  // the map of the trajectory draws itself once, when a visitor scrolls down to it. Where nothing scrolls, it simply stands there finished
  waitTrip() {
    const box = this.trip, calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!box || calm || !window.IntersectionObserver || document.documentElement.scrollHeight < 1.5 * window.innerHeight || box.getBoundingClientRect().top < window.innerHeight) return;
    const water = box.querySelector('.water'), dots = box.querySelector('.dots'), whole = [water.getAttribute('d'), dots.getAttribute('d')], [mumbai, bengaluru] = whole[1].split(/(?=M)/);
    const leg = (el, d, ms, to, before) => {   // a line as points, so it can grow
      el.setAttribute('d', d);
      const L = el.getTotalLength(), pts = Array.from({ length: 301 }, (_, i) => el.getPointAtLength(L * i / 300));
      el.setAttribute('d', '');
      return { el, ms, to, before, pts };
    };
    // the places in the order of the map's markers: Raniganj, Kolkata, Allahabad, Mumbai, Bengaluru
    const legs = [leg(water, whole[0], 3000, 2, ''), leg(dots, mumbai, 1100, 3, ''), leg(dots, bengaluru, 1100, 4, mumbai)];
    const pins = box.querySelectorAll('.pin'), towns = box.querySelectorAll('.town'), show = (i) => { pins[i].classList.add('here'); towns[i].classList.add('here'); };
    const near = (p) => Math.hypot(p.x - 1237, p.y - 390), past = legs[0].pts.reduce((a, p, i, all) => (near(p) < near(all[a]) ? i : a), 0);
    const done = () => { this.tripEye.disconnect(); cancelAnimationFrame(this.tripRaf); water.setAttribute('d', whole[0]); dots.setAttribute('d', whole[1]); delete box.dataset.trip; };
    box.dataset.trip = '';
    window.addEventListener('beforeprint', done, { once: true });
    this.tripEye = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      this.tripEye.disconnect();
      let k = 0, from = 0;
      const tick = (now) => {
        if (!from) { from = now + 350; show(0); }
        const g = legs[k], x = Math.min(1, Math.max(0, (now - from) / g.ms)), n = Math.round(300 * x * x * (3 - 2 * x));
        g.el.setAttribute('d', g.before + 'M' + g.pts.slice(0, n + 1).map((p) => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('L'));
        if (k === 0 && n >= past) show(1);
        if (x === 1) { show(g.to); from = now + 250; k++; }
        if (k < 3) { this.tripRaf = requestAnimationFrame(tick); return; }
        water.setAttribute('d', whole[0]); dots.setAttribute('d', whole[1]);
        setTimeout(done, 600);
      };
      this.tripRaf = requestAnimationFrame(tick);
    }, { threshold: 0.55 });
    this.tripEye.observe(box);
  }
  // the trajectories behind the intro and at the end of the page give way to the cursor, and close again behind it
  watchCursor() {
    if (!this.hovers) return;
    const at = { x: 0, y: 0, on: false };
    this.point = (e) => {
      if (e.pointerType === 'touch') return;
      if (e.type === 'pointermove') { at.x = e.clientX; at.y = e.clientY; at.on = true; } else if (e.type === 'pointerleave') at.on = false;
      this.bend(at);
      if (this.tail) this.tail.bend(at);
    };
    window.addEventListener('pointermove', this.point, { passive: true });
    window.addEventListener('scroll', this.point, { passive: true });
    document.documentElement.addEventListener('pointerleave', this.point);
  }
  // runs only while something moves: it follows the cursor a little behind it, and pushes the dots around it outward
  bend(at) {
    if (this.bending || !this.sheet || !this.sheet.dots) return;
    let last = 0;
    const step = (now) => {
      const s = this.sheet, b = this.bg.getBoundingClientRect(), u = s.w / b.width, X = (at.x - b.left) * u, Y = (at.y - b.top) * u, far = 260 * u;
      const near = at.on && X > -far && Y > -far && X < s.w + far && Y < s.h + far, dt = Math.min(50, last ? now - last : 16), was = this.push;
      last = now;
      if (near && was < 0.02) { this.gx = X; this.gy = Y; }
      const k = 1 - Math.exp(-dt / 55);
      if (near) { this.gx += (X - this.gx) * k; this.gy += (Y - this.gy) * k; }
      this.push += ((near ? 1 : 0) - this.push) * (1 - Math.exp(-dt / (near ? 130 : 220)));
      const rest = near ? this.push > 0.995 && Math.hypot(X - this.gx, Y - this.gy) < 0.3 * u : this.push < 0.006;
      if (rest) this.push = near ? 1 : 0;
      if (near || was > 0) this.part(this.gx, this.gy, this.push, u);
      this.bending = rest ? 0 : requestAnimationFrame(step);
    };
    this.bending = requestAnimationFrame(step);
  }
  // draw the dots around (X, Y) again, each moved away from it by up to 37 pixels
  part(X, Y, push, u) {
    const { w, h, q, C, nx, fade, g, pic, px, dots } = this.sheet, wide = 84 * u, R = 3.1 * wide, far = R + 4 * u, R2 = R * R, out = 37 * u * push, spin = 0.4 * push;
    const box = [Math.max(0, Math.floor(X - far)), Math.max(0, Math.floor(Y - far)), Math.min(w, Math.ceil(X + far)), Math.min(h, Math.ceil(Y + far))];
    const old = this.parted && this.parted.sheet === this.sheet ? this.parted.box : box, x0 = Math.min(box[0], old[0]), y0 = Math.min(box[1], old[1]), x1 = Math.max(box[2], old[2]), y1 = Math.max(box[3], old[3]);
    this.parted = push > 0 ? { sheet: this.sheet, box } : null;
    if (x1 <= x0 || y1 <= y0) return;
    for (let y = y0; y < y1; y++) px.fill(0, y * w + x0, y * w + x1);
    const { size, n, x: DX, y: DY, c: DC } = dots;
    for (let i = 0; i < n; i++) {
      let x = DX[i], y = DY[i], c = DC[i];
      if (x < x0 - size || y < y0 - size || x >= x1 || y >= y1) continue;
      const a = x - X, b = y - Y, r2 = a * a + b * b;
      if (r2 < R2 && push > 0) {
        const e = Math.exp(-r2 / (2 * wide * wide)), r = Math.sqrt(r2) || 1, f = 1 + out * e / r, t = spin * e, co = Math.cos(t), si = Math.sin(t);
        x = (X + (a * co - b * si) * f) | 0; y = (Y + (a * si + b * co) * f) | 0;
        if (x < 0 || y < 0 || x > w - size || y > h - size) continue;
        const o = Math.round(fade[Math.round(y / q / C) * nx + Math.round(x / q / C)] * 255);
        if (o < c >>> 24) c = ((o << 24) | (c & 0xffffff)) >>> 0;
      }
      for (let e = 0; e < size; e++) for (let f = 0, o = (y + e) * w + x; f < size; f++) px[o + f] = c;
    }
    g.putImageData(pic, 0, 0, Math.max(0, x0 - 2 * size), Math.max(0, y0 - 2 * size), x1 - x0 + 4 * size, y1 - y0 + 4 * size);
  }
  stop() { cancelAnimationFrame(this.raf); }
  // glide to a pair of values; jump there if the visitor prefers reduced motion
  go(B, K) {
    this.stop();
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this.setState({ B, K }); return; }
    const b = this.state.B, k = this.state.K, t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / 1200)), e = p * p * (3 - 2 * p);
      this.setState(p < 1 ? { B: b + (B - b) * e, K: k + (K - k) * e } : { B, K });
      if (p < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
  // the spectrum is the same at B, pi - B and 2 pi - B, so one quarter of the circle is enough
  gap(B, K) {
    const f = ((B % 1) + 1) % 1, u = Math.min(24, Math.max(0, (Math.min(f, 1 - f) - 0.01) / 0.02)), v = Math.min(39, Math.max(0, K / 0.2 - 1));
    const i = Math.min(23, Math.floor(u)), j = Math.min(38, Math.floor(v)), a = u - i, c = v - j;
    const at = (m, n) => Number(GAP.substr((m * 40 + n) * 3, 3)) / 1000;
    return (1 - a) * ((1 - c) * at(i, j) + c * at(i, j + 1)) + a * ((1 - c) * at(i + 1, j) + c * at(i + 1, j + 1));
  }
  // one kick after another: turn by B about y, then twist about z by kappa z. Writes n points into `out` from place j on
  orbit(x, y, z, n, out, j) {
    const k = this.state.K, cb = Math.cos(this.state.B * Math.PI), sb = Math.sin(this.state.B * Math.PI);
    for (let i = 0; i < n; i++, j += 3) {
      out[j] = x; out[j + 1] = y; out[j + 2] = z;
      const X = x * cb + z * sb, Z = z * cb - x * sb, co = Math.cos(k * Z), si = Math.sin(k * Z);
      x = X * co - y * si; y = X * si + y * co; z = Z;
    }
    return out;
  }
  // the view: z up, x to the left and y toward us at first; `turn` takes the sphere around z, `tilt` is how far above the equator we stand
  lift(u, v) {
    const w = 1 - u * u - v * v, c = Math.cos(this.tilt), s = Math.sin(this.tilt), ca = Math.cos(this.turn), sa = Math.sin(this.turn);
    if (w < 0.004) return null;
    const n = Math.sqrt(w), x = -u, y = n * c - v * s;
    return [x * ca + y * sa, y * ca - x * sa, v * c + n * s];
  }
  draw() {
    const cv = this.canvas;
    if (!cv || !cv.clientWidth) return;
    const W = Math.round(cv.clientWidth * Math.min(2, Math.max(1.5, window.devicePixelRatio || 1))), g = cv.getContext('2d');
    if (cv.width !== W || !this.pic) { cv.width = W; cv.height = W; this.pic = g.createImageData(W, W); this.ink = new Uint32Array(this.pic.data.buffer); }
    const R = W / 2 * 0.92, m = W / 2, dot = W / 590 * 1.15, id = this.state.B + ' ' + this.state.K;
    const ca = Math.cos(this.turn), sa = Math.sin(this.turn), ce = Math.cos(this.tilt), se = Math.sin(this.tilt);
    // a hundred trajectories: calculated again only when a setting changes, so that turning the sphere stays light
    if (!this.dots || this.dots.id !== id) {
      const N = 100, at = this.dots ? this.dots.at : new Float32Array(N * 1260);
      for (let i = 0; i < N; i++) {
        const z = 1 - (2 * i + 1) / N, r = Math.sqrt(1 - z * z), t = i * 2.399963;
        this.orbit(r * Math.cos(t), r * Math.sin(t), z, 420, at, i * 1260);
      }
      this.dots = { id, at };
    }
    const { at } = this.dots, ink = this.ink;
    ink.fill(0);
    for (let i = 0; i < at.length; i += 3) {
      const x = at[i], y = at[i + 1], z = at[i + 2], v = x * sa + y * ca;
      if (v * ce + z * se <= 0) continue;   // on the far side
      const l = m - (x * ca - y * sa) * R - dot / 2, t = m - (z * ce - v * se) * R - dot / 2, r = l + dot, b = t + dot;
      for (let q = Math.floor(t); q < b; q++) for (let p = Math.floor(l); p < r; p++) {   // a small square with soft edges
        const o = q * W + p, was = ink[o] >>> 24, cover = (Math.min(r, p + 1) - Math.max(l, p)) * (Math.min(b, q + 1) - Math.max(t, q));
        ink[o] = ((Math.round(was + (255 - was) * cover) << 24) | 0xcbbcf6) >>> 0;
      }
    }
    g.putImageData(this.pic, 0, 0);
    const sun = this.orbit(...this.start, 420, this.sun || (this.sun = new Float32Array(1260)), 0), S = dot * 3.4;
    g.fillStyle = '#ffd23f';
    for (let i = 0; i < 1260; i += 3) {
      const v = sun[i] * sa + sun[i + 1] * ca;
      if (v * ce + sun[i + 2] * se > 0) g.fillRect(m - (sun[i] * ca - sun[i + 1] * sa) * R - S / 2, m - (sun[i + 2] * ce - v * se) * R - S / 2, S, S);
    }
    g.lineWidth = W / 590 * 2;
    g.strokeStyle = '#f6bccb'; g.beginPath(); g.arc(m, m, R, 0, Math.PI * 2); g.stroke();
    // the names of the axes stay just outside the rim, and fade when their axis points toward us or away
    const w = cv.clientWidth, name = (a, x, y, z) => {
      const el = this.tags[a], v = x * sa + y * ca, u = y * sa - x * ca, d = v * se - z * ce, far = Math.hypot(u, d) || 1, f = Math.min(1, Math.max(0, (far - 0.72) / 0.2)), r = w * 0.46 + 11;
      if (el) { el.style.left = (w / 2 + u / far * r).toFixed(1) + 'px'; el.style.top = (w / 2 + d / far * r).toFixed(1) + 'px'; el.style.opacity = (f * f * (3 - 2 * f)).toFixed(2); }
    };
    name('x', 1, 0, 0); name('y', 0, 1, 0); name('z', 0, 0, 1);
  }
  // one slow turn the first time the sphere is seen, to show both its faces, the calm one and the chaotic one. After that a visitor turns it by dragging
  watchGlobe() {
    const cv = this.canvas, calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!cv) return;
    let from = null, pace = 0, seen = 0, wait = 0;
    const soon = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; this.draw(); }); };
    const halt = () => { cancelAnimationFrame(this.spin); if (this.globeEye) this.globeEye.disconnect(); };
    cv.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      halt();
      from = { x: e.clientX, y: e.clientY, turn: this.turn, tilt: this.tilt }; pace = 0; seen = e.timeStamp; this.dragged = false;
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!from) return;
      const x = e.clientX - from.x, y = e.clientY - from.y, r = cv.clientWidth * 0.46, was = this.turn;
      if (!this.dragged && Math.hypot(x, y) < 5) return;   // still a click
      this.dragged = true;
      this.turn = from.turn + x / r;
      if (e.pointerType !== 'touch') this.tilt = Math.min(1.3, Math.max(-1.3, from.tilt + y / r));   // up and down, a finger scrolls the page
      pace = 0.6 * pace + 0.4 * (this.turn - was) / Math.max(1, e.timeStamp - seen); seen = e.timeStamp;
      soon();
    });
    const drop = (e) => {
      if (!from) return;
      from = null;
      if (calm || !this.dragged || e.timeStamp - seen > 70) return;
      let last = 0;   // it runs on a little and comes to rest
      const roll = (now) => {
        const dt = Math.min(50, last ? now - last : 16); last = now;
        this.turn += pace * dt; pace *= Math.exp(-dt / 380);
        this.draw();
        if (Math.abs(pace) > 2e-5) this.spin = requestAnimationFrame(roll);
      };
      this.spin = requestAnimationFrame(roll);
    };
    cv.addEventListener('pointerup', drop);
    cv.addEventListener('pointercancel', drop);
    if (calm || !window.IntersectionObserver) return;
    this.globeEye = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      this.globeEye.disconnect();
      let t = -800, last = 0;
      const once = (now) => {   // eight seconds, with a soft start and a soft stop
        t += Math.min(50, last ? now - last : 16); last = now;
        const p = Math.min(1, Math.max(0, t / 8000)), a = 0.2, e = p < a ? p * p / (2 * a * (1 - a)) : p > 1 - a ? 1 - (1 - p) * (1 - p) / (2 * a * (1 - a)) : (p - a / 2) / (1 - a);
        this.turn = p < 1 ? 2 * Math.PI * e : 0;
        if (t > 0) this.draw();
        if (p < 1) this.spin = requestAnimationFrame(once);
      };
      this.spin = requestAnimationFrame(once);
    }, { threshold: 0.6 });
    this.globeEye.observe(cv);
  }
  renderVals() {
    const { B, K } = this.state, r = this.gap(B, K), x = (r - 0.386) / 0.145;
    const y = (q) => ((0.568 - q) / 0.22 * 100).toFixed(1);
    let curveB = '', curveK = '';
    for (let i = 0; i <= 100; i++) curveB += (i ? 'L' : 'M') + i + ' ' + y(this.gap(i / 50, K));
    for (let i = 1; i <= 40; i++) curveK += (i > 1 ? 'L' : 'M') + i * 2.5 + ' ' + y(this.gap(B, i / 5));
    return {
      ...this.results(), topRef: this.topRef, jump: this.jump, readRef: this.readRef, openRead: this.openRead, closeRead: this.closeRead,
      sim1: this.simRefs[0], sim2: this.simRefs[1], sim3: this.simRefs[2], sim4: this.simRefs[3], toggleSims: this.toggleSims, simLabel: this.state.paused ? 'Play simulations' : 'Pause simulations',
      canvasRef: this.canvasRef, xTag: this.xTag, yTag: this.yTag, zTag: this.zTag, bgRef: this.bgRef, endRef: this.endRef, tripRef: this.tripRef, pick: this.pick, setB: this.setB, setK: this.setK, goRegular: this.goRegular, goChaotic: this.goChaotic,
      B, K, BLabel: B.toFixed(2) + 'π', KLabel: K.toFixed(2), rLabel: r.toFixed(2), level: x < 0.13 ? 'near Poisson' : x > 0.87 ? 'near COE' : 'in between',
      curveB, curveK, tB: (B / 2).toFixed(4), tK: (K / 8).toFixed(4), dotTop: (y(r) * 0.96).toFixed(1) + 'px'
    };
  }
}

let site, values;
const texts = [...document.querySelectorAll('[data-text]')];
const bound = [...document.querySelectorAll('[data-bind]')].map((el) => [el, Object.entries(JSON.parse(el.dataset.bind))]);
function paint() {
  values = site.renderVals();
  texts.forEach((el) => { el.textContent = values[el.dataset.text]; });
  bound.forEach(([el, list]) => list.forEach(([name, text]) => {
    const now = text.replace(/\{\{ (\w+) \}\}/g, (_, key) => values[key]);
    if (name === 'value') el.value = now; else el.setAttribute(name, now);
  }));
}
site = new Site({});
paint();
document.querySelectorAll('[data-ref]').forEach((el) => values[el.dataset.ref](el));
document.querySelectorAll('[data-on]').forEach((el) => el.dataset.on.split(' ').forEach((pair) => {
  const [type, name] = pair.split(':');
  el.addEventListener(type, (event) => values[name](event));
}));
site.componentDidMount();
