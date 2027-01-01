// Cube model + human-style solvers. State: array of 54 sticker ids; s[position] = id, colour = id/9 (0 U white,1 R red,2 F green,3 D yellow,4 L orange,5 B blue)
(function (root) {
  const N = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
  const at = (f, r, c) => [[c-1,1,r-1],[1,1-r,1-c],[c-1,1-r,1],[c-1,-1,1-r],[-1,1-r,c-1],[1-c,1-r,-1]][f];
  const POS = [], KEY = {};
  for (let f = 0; f < 6; f++) for (let i = 0; i < 9; i++) {
    const p = at(f, i/3|0, i%3); POS.push({ p, n: N[f], f }); KEY[p + '|' + N[f]] = f*9 + i;
  }
  const rot = (v, a, q) => { // a quarter turns (q=+1/-1) about axis a
    let [x, y, z] = v;
    const r = a === 0 ? [x, -q*z, q*y] : a === 1 ? [q*z, y, -q*x] : [-q*y, q*x, z];
    return r.map(k => k + 0);
  };
  const A = [-1, 0, 1];
  const BASE = { U:[1,[1],-1], D:[1,[-1],1], R:[0,[1],-1], L:[0,[-1],1], F:[2,[1],-1], B:[2,[-1],1],
    M:[0,[0],1], E:[1,[0],1], S:[2,[0],-1], r:[0,[0,1],-1], l:[0,[-1,0],1], u:[1,[0,1],-1], d:[1,[-1,0],1],
    f:[2,[0,1],-1], b:[2,[-1,0],1], x:[0,A,-1], y:[1,A,-1], z:[2,A,-1] };
  const MV = {}; // name -> src array: new[i] = old[src[i]]
  for (const k in BASE) {
    const [a, ls, q] = BASE[k], src = [...Array(54).keys()];
    POS.forEach((o, i) => { if (ls.includes(o.p[a])) src[KEY[rot(o.p, a, q) + '|' + rot(o.n, a, q)]] = i; });
    const mul = (s, t) => t.map(i => s[i]);
    MV[k] = src; MV[k+'2'] = mul(src, src); MV[k+"'"] = mul(MV[k+'2'], src);
  }
  const turn = (s, m) => MV[m].map(i => s[i]);
  const parse = t => (Array.isArray(t) ? t : t.trim().split(/\s+/).filter(Boolean));
  const run = (s, t) => parse(t).reduce(turn, s);
  const inv1 = m => m.endsWith("'") ? m[0] : m.endsWith('2') ? m : m + "'";
  const inverse = t => parse(t).slice().reverse().map(inv1);
  const SOLVED = [...Array(54).keys()];
  const col = id => id/9|0;
  const pieces = {}; POS.forEach((o, i) => (pieces[o.p] = pieces[o.p] || []).push(i));
  const P = Object.values(pieces), CORNERS = P.filter(a => a.length === 3), EDGES = P.filter(a => a.length === 2);
  const pieceOf = []; P.forEach(a => a.forEach(i => pieceOf[i] = a));
  const ok = (s, i) => col(s[i]) === col(s[(i/9|0)*9 + 4]);
  const okP = (s, a) => a.every(i => ok(s, i));
  const on = (f, list) => list.filter(a => a.some(i => (i/9|0) === f));
  const DE = on(3, EDGES), DC = on(3, CORNERS), UE = on(0, EDGES), UC = on(0, CORNERS);
  const ME = EDGES.filter(a => !DE.includes(a) && !UE.includes(a));
  const find = (s, id) => s.indexOf(id);
  const all = (s, l) => l.every(a => okP(s, a)), cnt = (s, l) => l.filter(a => okP(s, a)).length;
  const is = {
    cross: s => all(s, DE), f1: s => all(s, DE) && all(s, DC), f2: s => is.f1(s) && all(s, ME),
    eo: s => [1,3,5,7].every(i => ok(s, i)), oll: s => [...Array(9).keys()].every(i => ok(s, i)),
    solved: s => s.every((_, i) => ok(s, i)),
    cpRel: s => [1,2,4,5].every(f => col(s[f*9]) === col(s[f*9+2]))
  };
  const placed = (s, a) => { const want = a.map(i => col(s[(i/9|0)*9+4])).sort().join(), have = a.map(i => col(s[i])).sort().join(); return want === have; };

  // --- colour entry -> id state ---
  function fromColors(c) { // c: 54 colour numbers (centres 0..5 in place). returns {s} or {err,...}
    const n = Array(6).fill(0); c.forEach(x => { if (x >= 0) n[x]++; });
    if (c.some(x => x < 0 || x == null)) return { err: 'missing' };
    const bad = n.findIndex(x => x !== 9); if (bad >= 0) return { err: 'count', n };
    const s = Array(54), used = new Set();
    for (let f = 0; f < 6; f++) s[f*9+4] = c[f*9+4]*9+4;
    let twist = 0, flip = 0;
    const cp = [], ep = [];
    for (const [list, perm] of [[CORNERS, cp], [EDGES, ep]]) for (const a of list) {
      const have = a.map(i => c[i]), k = have.slice().sort().join();
      const j = list.findIndex(b => b.map(col).sort().join() === k);
      if (j < 0) return { err: 'piece', at: a };
      const home = list[j];
      if (used.has(home)) return { err: 'twice', at: a };
      used.add(home); perm.push(j);
      a.forEach((i, q) => { s[i] = home.find(h => col(h) === have[q]); });
      if (list === CORNERS) { // chirality + twist
        const cw = clock(a), hw = clock(home);
        const o = cw.findIndex(i => [0,3].includes(col(s[i])));
        const h0 = hw.findIndex(i => [0,3].includes(col(i)));
        if (![0,1,2].every(q => s[cw[(o+q)%3]] === hw[(h0+q)%3])) return { err: 'piece', at: a };
        const ud = cw.findIndex(i => [0,3].includes(i/9|0));
        twist += (o - ud + 3) % 3;
      } else flip += eo(a) === eo(a.map(i => s[i])) ? 0 : 1;
    }
    if (twist % 3) return { err: 'twist' };
    if (flip % 2) return { err: 'flip' };
    const par = p => { let r = 0; for (let i = 0; i < p.length; i++) for (let j = i+1; j < p.length; j++) if (p[i] > p[j]) r ^= 1; return r; };
    if (par(cp) !== par(ep)) return { err: 'parity' };
    return { s };
  }
  function clock(a) { // stickers of a corner in clockwise order seen from outside
    const [p, q, r] = a.map(i => POS[i].n);
    const det = p[0]*(q[1]*r[2]-q[2]*r[1]) - p[1]*(q[0]*r[2]-q[2]*r[0]) + p[2]*(q[0]*r[1]-q[1]*r[0]);
    return det > 0 ? [a[0], a[2], a[1]] : a.slice();
  }
  function eo(a) { // index of the reference sticker: U/D first, otherwise F/B
    const f = a.map(i => i/9|0); let k = f.findIndex(x => x === 0 || x === 3); if (k < 0) k = f.findIndex(x => x === 2 || x === 5); return k;
  }

  // --- search helpers ---
  const FACE = ['U','R','F','D','L','B'].flatMap(f => [f, f+"'", f+'2']);
  const DST = {}; for (const m in MV) { DST[m] = []; MV[m].forEach((src, i) => DST[m][src] = i); }
  const T = k => k ? [["U"],["U2"],["U'"]][k-1] : [], Y = k => k ? [["y"],["y2"],["y'"]][k-1] : [];
  const ORD = [0, 1, 3, 2];
  const whiteEdges = s => EDGES.filter(a => a.some(i => col(s[i]) === 0)).map(a => ({ w: a.find(i => col(s[i]) === 0), o: a.find(i => col(s[i]) !== 0) }));
  const EF = EDGES.flat(), EI = {}; EF.forEach((p, i) => EI[p] = i); // 24 edge stickers
  const EM = FACE.map(m => Uint8Array.from(EF, p => EI[DST[m][p]]));
  const vis = new Uint8Array(331776), par = new Int32Array(331776), que = new Int32Array(200000);
  function crossBFS(s, goal) { // shortest face-turn sequence on the 4 white-edge stickers
    const st = whiteEdges(s).map(e => EI[e.w]);
    vis.fill(0);
    const dec = k => [k/13824|0, (k/576|0)%24, (k/24|0)%24, k%24], root = ((st[0]*24+st[1])*24+st[2])*24+st[3];
    let h = 0, n = 0; que[n++] = root; vis[root] = 255;
    while (h < n) {
      const k = que[h++], a = dec(k);
      if (goal(a.map(i => EF[i]))) { const out = []; for (let x = k; x !== root; x = par[x]) out.unshift(FACE[vis[x]-1]); return out; }
      for (let m = 0; m < 18; m++) { const e = EM[m], q = ((e[a[0]]*24+e[a[1]])*24+e[a[2]])*24+e[a[3]]; if (!vis[q]) { vis[q] = m+1; par[q] = k; que[n++] = q; } }
    }
  }
  function solve(s0, level) {
    let s = s0; const steps = [];
    const push = (stage, kase, setup, alg, target, arg) => {
      const moves = [...setup, ...alg]; if (!moves.length) return;
      steps.push({ stage, kase, setup, alg, moves, target: target || [], arg: arg || [], before: s });
      s = run(s, moves);
    };
    if (is.solved(s)) return steps;
    push('hold', 'hold', ['z2'], [], []);
    const idsAt = a => a.map(i => s[i]);
    // 1. cross
    if (!is.cross(s)) {
      if (level === 1) {
        const UP = new Set([1,3,5,7]);
        for (let k; (k = whiteEdges(s).filter(e => UP.has(e.w)).length) < 4;) {
          const mv = crossBFS(s, a => a.filter(i => UP.has(i)).length > k), ids = whiteEdges(s).map(e => [s[e.w], s[e.o]]);
          const e2 = run(s, mv), hit = ids.find(([w]) => UP.has(find(e2, w)) && !UP.has(find(s, w)));
          push('daisy', 'petal', [], mv, hit, [k+1]);
        }
        for (let n = 1; n <= 4; n++) {
          let best;
          for (const y of ORD) for (const u of ORD) {
            const t = run(s, [...T(u), ...Y(y)]);
            if (col(t[7]) === 0 && ok(t, 19) && (!best || (y?1:0)+(u?1:0) < best.c)) best = { c: (y?1:0)+(u?1:0), m: [...T(u), ...Y(y)], t };
          }
          push('cross', 'drop', best.m, ['F2'], [best.t[7], best.t[19]], [col(best.t[19])]);
        }
      } else {
        const es = whiteEdges(s), want = es.map(e => { const c = col(s[e.o]), f = [1,2,4,5].find(f => col(s[f*9+4]) === c); return DE.find(a => a.some(i => (i/9|0) === f)).find(i => (i/9|0) === 3); });
        push('xcross', 'direct', [], crossBFS(s, a => a.every((w, i) => w === want[i])), es.flatMap(e => [s[e.w], s[e.o]]));
      }
    }
    const setups = []; for (const y of ORD) for (const u of ORD) setups.push([...T(u), ...Y(y)]);
    setups.sort((a, b) => a.length - b.length);
    const FRC = pieceOf[29], FRE = pieceOf[23];
    if (level === 1) {
      // 2. white corners
      const C = [['right', "R U R'"], ['front', "F' U' F"], ['up', "R U2 R' U' R U R'"]];
      while (!is.f1(s)) {
        const n = cnt(s, DC); let hit;
        for (const m of setups) { const t = run(s, m); for (const [k, a] of C) { const r = run(t, a); if (is.cross(r) && cnt(r, DC) > n && !okP(t, FRC)) { hit = [k, m, a, FRC.map(i => r[i])]; break; } } if (hit) break; }
        if (hit) push('corners', hit[0], hit[1], parse(hit[2]), hit[3], hit[3].map(col));
        else { const y = ORD.map(Y).find(m => { const t = run(s, m); return !okP(t, FRC) && FRC.some(i => col(t[i]) === 0); }); const t = run(s, y); push('corners', 'eject', y, parse("R U R'"), FRC.map(i => t[i])); }
      }
      // 3. middle edges
      const E = [['right', "U R U' R' U' F' U F"], ['left', "U' L' U L U F U' F'"]];
      while (!is.f2(s)) {
        const n = cnt(s, ME); let hit;
        for (const m of setups) { const t = run(s, m); if (!ok(t, 19)) continue; for (const [k, a] of E) { const r = run(t, a); if (is.f1(r) && cnt(r, ME) > n) { hit = [k, m, a, pieceOf[19].map(i => t[i])]; break; } } if (hit) break; }
        if (hit) push('middle', hit[0], hit[1], parse(hit[2]), hit[3], hit[3].map(col));
        else { const y = ORD.map(Y).find(m => { const t = run(s, m); return !okP(t, FRE) && FRE.every(i => col(t[i]) !== 3); }); const t = run(s, y); push('middle', 'eject', y, parse(E[0][1]), FRE.map(i => t[i])); }
      }
    } else {
      // F2L pairs: Dijkstra over (corner, edge) with slot-safe triggers
      const SL = [[29,'FR',["R U R'","R U' R'","R U2 R'","F' U F","F' U' F","F' U2 F"]],[27,'FL',["L' U L","L' U' L","L' U2 L","F U F'","F U' F'","F U2 F'"]],
        [35,'BR',["R' U R","R' U' R","R' U2 R","B U B'","B U' B'","B U2 B'"]],[33,'BL',["L U L'","L U' L'","L U2 L'","B' U B","B' U' B","B' U2 B"]]];
      const SE = { 29: 23, 27: 21, 35: 48, 33: 50 };
      const slotOk = (t, c) => okP(t, pieceOf[c]) && okP(t, pieceOf[SE[c]]);
      while (!is.f2(s)) {
        let best;
        for (const y of ORD) {
          const t = run(s, Y(y)); if (slotOk(t, 29)) continue;
          const f = col(t[22]), r = col(t[13]);
          const cId = CORNERS.find(a => a.map(col).sort().join() === [0, f, r].sort().join()).find(i => col(i) === 0);
          const eId = EDGES.find(a => a.map(col).sort().join() === [f, r].sort().join()).find(i => col(i) === f);
          const acts = ['U', "U'", 'U2']; SL.forEach(([c, , l]) => { if (!slotOk(t, c)) acts.push(...l); });
          const A2 = acts.map(a => ({ a: parse(a), d: i => parse(a).reduce((p, m) => DST[m][p], i) }));
          const q = [{ c: find(t, cId), e: find(t, eId), g: y ? 1.2 : 0, p: [] }], done = new Set();
          while (q.length) {
            let bi = 0; for (let i = 1; i < q.length; i++) if (q[i].g < q[bi].g) bi = i;
            const nd = q.splice(bi, 1)[0], k = nd.c*54 + nd.e; if (done.has(k)) continue; done.add(k);
            if (best && nd.g >= best.g) break;
            if (nd.c === 29 && nd.e === 23) { best = { g: nd.g, y, p: nd.p, ids: [...pieceOf[cId], ...pieceOf[eId]], cols: [f, r], t }; break; }
            const lastU = nd.p.length && nd.p[nd.p.length-1].length === 1;
            for (const x of A2) { if (lastU && x.a.length === 1) continue; const c = x.d(nd.c), e = x.d(nd.e); if (!done.has(c*54+e)) q.push({ c, e, g: nd.g + x.a.length, p: [...nd.p, x.a] }); }
          }
        }
        push('f2l', 'pair', Y(best.y), best.p.flat(), best.ids, best.cols);
      }
    }
    // yellow cross
    if (level < 3) {
      const alg = "F R U R' U' F'"; let n = 0;
      while (!is.eo(s) && n++ < 4) {
        const ups = [1,3,5,7].filter(i => ok(s, i));
        const shape = !ups.length ? 'dot' : (ups.length === 2 && ups[0] + ups[1] === 8) ? 'line' : 'ell';
        const u = ORD.find(k => { const t = run(s, T(k)); return shape === 'dot' || (shape === 'line' ? ok(t, 3) && ok(t, 5) : ok(t, 1) && ok(t, 3)); });
        push('ycross', shape, T(u), parse(alg), UE.map(a => s[a.find(i => i < 9)]).filter(i => col(i) === 3));
      }
      // edge permutation
      const sune = parse("R U R' U R U2 R' U"); n = 0;
      const aufFix = () => ORD.find(k => all(run(s, T(k)), UE));
      while (aufFix() === undefined && n++ < 4) {
        let pick;
        for (const u of ORD) { const t = run(s, T(u)), m = [7,5,1,3].filter(i => okP(t, pieceOf[i])); if (m.length < 2) continue;
          const opp = m[0] + m[1] === 8;
          const y = ORD.find(k => { const r = run(t, Y(k)); return opp ? okP(r, pieceOf[1]) && okP(r, pieceOf[7]) : okP(r, pieceOf[1]) && okP(r, pieceOf[5]); });
          pick = { k: opp ? 'opp' : 'adj', m: [...T(u), ...Y(y)] }; break; }
        push('yedges', pick.k, pick.m, sune, UE.flatMap(a => a.map(i => s[i])));
      }
      push('yedges', 'auf', T(aufFix()), [], []);
      // corner positions
      n = 0;
      while (!UC.every(a => placed(s, a)) && n++ < 4) {
        const y = ORD.find(k => placed(run(s, Y(k)), pieceOf[8]));
        const t = run(s, Y(y || 0));
        push('ycorners', y === undefined ? 'none' : 'one', Y(y || 0), parse("U R U' L' U R' U' L"), y === undefined ? [] : pieceOf[8].map(i => t[i]));
      }
      // corner twist
      if (!is.solved(s)) {
        n = 0;
        while (!UC.every(a => a.some(i => i < 9 && col(s[i]) === 3)) && n++ < 5) {
          const u = [0,1,2,3].find(k => col(run(s, T(k))[8]) !== 3), t = run(s, T(u));
          let a = [], r = t; while (col(r[8]) !== 3) { a.push("R'", "D'", 'R', 'D', "R'", "D'", 'R', 'D'); r = run(t, a); }
          push('twist', a.length === 8 ? 'two' : 'four', T(u), a, pieceOf[8].map(i => t[i]));
        }
        push('twist', 'auf', T(ORD.find(k => is.solved(run(s, T(k))))), [], []);
      }
    } else {
      const one = (stage, goal, list) => {
        if (goal(s)) return;
        for (const u of ORD) for (const [k, a] of list) if (goal(run(run(s, T(u)), a)) && is.f2(run(run(s, T(u)), a))) return push(stage, k, T(u), parse(a), []);
        throw Error('no case ' + stage);
      };
      one('oll1', is.eo, ALG.oll1); one('oll2', is.oll, ALG.oll2);
      one('pll1', x => is.oll(x) && is.cpRel(x), ALG.pll1);
      one('pll2', x => is.oll(x) && ORD.some(k => is.solved(run(x, T(k)))), ALG.pll2);
      push('pll2', 'auf', T(ORD.find(k => is.solved(run(s, T(k))))), [], []);
    }
    if (!is.solved(s)) throw Error('unsolved');
    return steps;
  }
  const ALG = {
    oll1: [['line', "F R U R' U' F'"], ['ell', "f R U R' U' f'"], ['dot', "F R U R' U' F' f R U R' U' f'"]],
    oll2: [['sune', "R U R' U R U2 R'"], ['anti', "R U2 R' U' R U' R'"], ['h', "R U2 R' U' R U R' U' R U' R'"], ['pi', "R U2 R2 U' R2 U' R2 U2 R"],
      ['head', "R2 D R' U2 R D' R' U2 R'"], ['t', "r U R' U' r' F R F'"], ['bow', "F' r U R' U' r' F R"]],
    pll1: [['adj', "R U R' U' R' F R2 U' R' U' R U R' F'"], ['diag', "F R U' R' U' R U R' F' R U R' U' R' F R F'"]],
    pll2: [['ua', "R U' R U R U R U' R' U' R2"], ['ub', "R2 U R U R' U' R' U' R' U R'"], ['hh', "M2 U M2 U2 M2 U M2"], ['zz', "M' U M2 U M2 U M' U2 M2"]]
  };
  function scramble(n = 22) { const out = []; while (out.length < n) { const m = FACE[Math.random()*18|0], a = out[out.length-1], b = out[out.length-2];
      if (a && a[0] === m[0]) continue; if (b && b[0] === m[0] && BASE[a[0]][0] === BASE[m[0]][0]) continue; out.push(m); } return out; }
  root.Cube = { POS, BASE, MV, SOLVED, FACE, ALG, CORNERS, EDGES, pieceOf, turn, run, parse, inverse, inv1, col, ok, is, fromColors, solve, scramble };
})(typeof window === 'undefined' ? module.exports : window);
