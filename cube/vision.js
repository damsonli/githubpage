// Colour reading from a picture of one face.
window.Vision = (() => {
  const lin = v => (v /= 255) <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4;
  const lab = ([r, g, b]) => { r = lin(r); g = lin(g); b = lin(b); const f = t => t > .008856 ? Math.cbrt(t) : 7.787*t+16/116;
    const x = f((.4124*r+.3576*g+.1805*b)/.9505), y = f(.2126*r+.7152*g+.0722*b), z = f((.0193*r+.1192*g+.9505*b)/1.089); return [116*y-16, 500*(x-y), 200*(y-z)]; };
  const dist = (a, b) => Math.hypot((a[0]-b[0])*.35, a[1]-b[1], a[2]-b[2]);
  // without calibration: hue rules, which cope with brightness changes
  function guess([r, g, b]) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx-mn, s = mx ? d/mx : 0;
    if (s < .27) return 0;
    let h = mx === r ? ((g-b)/d+6)%6 : mx === g ? (b-r)/d+2 : (r-g)/d+4; h *= 60;
    return h < 11 || h > 325 ? 1 : h < 41 ? 4 : h < 75 ? 3 : h < 170 ? 2 : 5;
  }
  const near = (rgb, refs) => { const l = lab(rgb); let b = 0; refs.forEach((r, i) => { if (dist(l, r) < dist(l, refs[b])) b = i; }); return b; };
  // median colour of the middle of each of the nine cells inside box (x,y,size)
  function sample(ctx, x, y, size, tilt = 0) {
    const out = [], c = size/3, co = Math.cos(tilt), si = Math.sin(tilt);
    for (let i = 0; i < 9; i++) {
      const w = Math.max(4, c*.36|0), p = (i%3-1)*c, q = ((i/3|0)-1)*c, d = ctx.getImageData(x+size/2+p*co-q*si-w/2|0, y+size/2+p*si+q*co-w/2|0, w, w).data, ch = [[], [], []];
      for (let k = 0; k < d.length; k += 4) for (let j = 0; j < 3; j++) ch[j].push(d[k+j]);
      out.push(ch.map(a => a.sort((p, q) => p-q)[a.length >> 1]));
    }
    return out;
  }
  // all six faces at once: exactly nine stickers per colour, centres known
  function classifyAll(rgb54) {
    const L = rgb54.map(lab); let refs = [0,1,2,3,4,5].map(f => L[f*9+4]), as;
    for (let round = 0; round < 4; round++) {
      as = L.map((_, i) => i%9 === 4 ? i/9|0 : -1); const n = Array(6).fill(1), q = [];
      L.forEach((l, i) => { if (i%9 !== 4) refs.forEach((r, c) => q.push([dist(l, r), i, c])); });
      q.sort((a, b) => a[0]-b[0]); for (const [, i, c] of q) if (as[i] < 0 && n[c] < 9) { as[i] = c; n[c]++; }
      for (let again = true; again;) { again = false; for (let i = 0; i < 54; i++) for (let j = 0; j < i; j++) { if (i%9 === 4 || j%9 === 4 || as[i] === as[j]) continue;
        if (dist(L[i], refs[as[j]])+dist(L[j], refs[as[i]]) < dist(L[i], refs[as[i]])+dist(L[j], refs[as[j]])-1e-6) { [as[i], as[j]] = [as[j], as[i]]; again = true; } } }
      refs = refs.map((_, c) => [0, 1, 2].map(k => { const v = L.filter((_, i) => as[i] === c).map(l => l[k]); return v.reduce((a, b) => a+b)/v.length; }));
    }
    return { colours: as, refs };
  }
  // find the 3x3 face in a frame: nine even cells with darker lines around each. Returns {x,y,size,score} in canvas pixels, or null
  const sc = document.createElement('canvas'), sx = sc.getContext('2d', { willReadFrequently: true });
  function locate(cv) {
    const k = 170/Math.min(cv.width, cv.height), w = sc.width = Math.round(cv.width*k), h = sc.height = Math.round(cv.height*k); sx.drawImage(cv, 0, 0, w, h);
    const d = sx.getImageData(0, 0, w, h).data, W = w+1, A = new Float64Array(W*(h+1)), B = new Float64Array(W*(h+1));
    for (let y = 0; y < h; y++) { let a = 0, b = 0; for (let x = 0; x < w; x++) { const i = (y*w+x)*4, v = Math.max(d[i], d[i+1], d[i+2]); a += v; b += v*v; A[(y+1)*W+x+1] = A[y*W+x+1]+a; B[(y+1)*W+x+1] = B[y*W+x+1]+b; } }
    const box = (T, x, y, a, b) => { x = Math.round(x); y = Math.round(y); a = Math.max(1, Math.round(a)); b = Math.max(1, Math.round(b)); if (x < 0) x = 0; if (y < 0) y = 0; if (x+a > w) x = w-a; if (y+b > h) y = h-b; return (T[(y+b)*W+x+a]-T[y*W+x+a]-T[(y+b)*W+x]+T[y*W+x])/(a*b); };
    const score = (x, y, s, t, min) => { // t: tilt in radians; sample boxes stay upright but follow the tilt
      const c = s/3, e = Math.max(1.5, c*.07), co = Math.cos(t), si = Math.sin(t), mx = x+s/2, my = y+s/2;
      const at = (T, u, v, a, b) => { const p = (u-1.5)*c, q = (v-1.5)*c; return box(T, mx+p*co-q*si-a/2, my+p*si+q*co-b/2, a, b); };
      const mid = at(A, 1.5, 1.5, c*.45, c*.45); let near = 0;
      for (const [u, v] of [[1, 1.5], [2, 1.5]]) { if (mid-at(A, u, v, e, c*.4) > 12) near++; if (mid-at(A, v, u, c*.4, e) > 12) near++; }
      if (near < (min > 15 ? 3 : 2)) return -99;
      const m = []; let sd = 0, sum = 0, good = 0;
      for (let i = 0; i < 9; i++) { const u = i%3+.5, v = (i/3|0)+.5, a = at(A, u, v, c*.45, c*.45); m.push(a); sd += Math.sqrt(Math.max(0, at(B, u, v, c*.45, c*.45)-a*a)); }
      if (sd/9 > 30) return -99;
      for (let l = 0; l < 4; l++) for (let q = 0; q < 3; q++) {
        const v = at(A, l, q+.5, e, c*.4), u = at(A, q+.5, l, c*.4, e);
        const nv = Math.min(l ? m[q*3+l-1] : 255, l < 3 ? m[q*3+l] : 255), nu = Math.min(l ? m[(l-1)*3+q] : 255, l < 3 ? m[l*3+q] : 255);
        for (const g of [nv-v, nu-u]) { sum += Math.max(-40, Math.min(70, g)); if (g > 10) good++; }
      }
      return good < min ? -99 : sum/24 - sd/9;
    };
    const S = Math.min(w, h), top = []; // coarse pass keeps several candidates, each is then refined
    for (let s = S*.98; s > S*.3; s *= .95) { const st = Math.max(2, s*.028); for (let y = 0; y+s <= h; y += st) for (let x = 0; x+s <= w; x += st) for (const t of [0, -.08, .08]) { const v = score(x, y, s, t, 12); if (v > (top.length < 8 ? -20 : top[7].score)) { const o = top.findIndex(q => Math.abs(q.x-x)+Math.abs(q.y-y)+Math.abs(q.size-s) < s*.1); const c = { x, y, size: s, tilt: t, score: v }; if (o < 0) top.push(c); else if (top[o].score < v) top[o] = c; else continue; top.sort((a, b) => b.score-a.score); top.length = Math.min(top.length, 8); } } }
    let best = { score: 0 };
    for (let q of top) { for (const r of [1.5, .8]) { const b = { ...q }; for (let a = -2; a <= 2; a++) for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (const t of [-.04, 0, .04]) { const c = [b.x+x*r-a*r/2, b.y+y*r-a*r/2, b.size+a*r, b.tilt+t*r], v = score(...c, 12); if (v > q.score) q = { x: c[0], y: c[1], size: c[2], tilt: c[3], score: v }; } }
      if (q.score > best.score && score(q.x, q.y, q.size, q.tilt, 19) > 8) best = q; }
    if (!best.size) return null;
    return { x: best.x/k, y: best.y/k, size: best.size/k, tilt: best.tilt, score: best.score };
  }
  // faces may have been shown rolled: find the fewest quarter rolls that give a real cube
  const roll = a => [6, 3, 0, 7, 4, 1, 8, 5, 2].map(i => a[i]);
  function unroll(colours) {
    const F = [0,1,2,3,4,5].map(f => { const r = [colours.slice(f*9, f*9+9)]; for (let i = 0; i < 3; i++) r.push(roll(r[i])); return r; });
    const codes = Array.from({ length: 4096 }, (_, n) => [0,1,2,3,4,5].map(i => n >> i*2 & 3)).map(c => [c.filter(Boolean).length, c]).sort((a, b) => a[0]-b[0]);
    for (const [, c] of codes) { const t = c.flatMap((r, f) => F[f][r]); if (window.Cube.fromColors(t).s) return { colours: t, rolls: c }; }
    return null;
  }
  // read a clip: runs of steady frames become faces
  async function clip(v, onProgress, stopped) {
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }), k = Math.min(1, 480/Math.min(v.videoWidth, v.videoHeight)); cv.width = v.videoWidth*k; cv.height = v.videoHeight*k;
    const len = Math.min(90, isFinite(v.duration) ? v.duration : 30), step = Math.max(.15, len/240), runs = []; let run = null;
    for (let t = 0; t < len; t += step) {
      if (stopped()) return null;
      await new Promise(r => { const to = setTimeout(r, 1500); v.onseeked = () => { clearTimeout(to); r(); }; v.currentTime = Math.min(t+.01, len-.02); });
      cx.drawImage(v, 0, 0, cv.width, cv.height); onProgress(t/len, cv);
      const b = locate(cv); if (!b) { run = null; continue; }
      const rgb = sample(cx, b.x, b.y, b.size, b.tilt), cs = rgb.map(guess);
      if (run && cs.filter((c, i) => c !== run.cs[i]).length <= 1) run.all.push(rgb); else runs.push(run = { cs, all: [rgb] });
      await new Promise(r => setTimeout(r));
    }
    const avg = a => a[0].map((_, i) => [0, 1, 2].map(j => a.reduce((s, r) => s+r[i][j], 0)/a.length));
    const list = runs.filter(r => r.all.length >= 2).sort((a, b) => b.all.length-a.all.length).map(r => ({ rgb: avg(r.all), cs: r.cs, n: r.all.length })), out = {};
    const same = (a, b) => { for (let i = 0, x = a; i < 4; i++, x = roll(x)) if (x.filter((c, j) => c !== b[j]).length <= 1) return true; return false; };
    for (const r of list) { const c = r.cs[4]; if (!out[c]) out[c] = r; else if ((c === 1 || c === 4) && !out[5-c] && r.n >= 3 && !same(r.cs, out[c].cs)) { // red and orange centres look alike in some light
        const g = q => q.rgb[4][1]/q.rgb[4][0], [lo, hi] = g(r) < g(out[c]) ? [r, out[c]] : [out[c], r]; out[1] = lo; out[4] = hi; } }
    return Object.fromEntries(Object.entries(out).map(([c, r]) => [c, r.rgb]));
  }
  return { locate, unroll, clip, guess, near, sample, classifyAll, read: (rgb, refs) => rgb.map(c => refs ? near(c, refs) : guess(c)) };
})();
