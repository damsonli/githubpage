// 3D cube. Stickers are recoloured from the state after each turn, so any state can be shown directly.
window.HEX = ['#fdfdfb','#d5121e','#009b48','#ffd500','#ff6a00','#0a4fc4'];
window.Stage = (() => {
  const C = window.Cube, el = document.getElementById('view'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const api = { ok: false, onDrag: null, speed: 1 };
  let state = C.SOLVED.slice(), colours = null, mask = null, hi = new Set(), dirty = true, anim = null, busy = false, arrow = null;
  const view = { yaw: -.62, pitch: .5 }, aim = { yaw: -.62, pitch: .5 };
  let R, scene, cam, root, cubies = [], stickers = [], rings = [], mats, grey, blank;
  const T = window.THREE;
  const rr = (s, r) => { const h = s/2, p = new T.Shape(); p.moveTo(-h+r,-h); p.lineTo(h-r,-h); p.quadraticCurveTo(h,-h,h,-h+r); p.lineTo(h,h-r); p.quadraticCurveTo(h,h,h-r,h); p.lineTo(-h+r,h); p.quadraticCurveTo(-h,h,-h,h-r); p.lineTo(-h,-h+r); p.quadraticCurveTo(-h,-h,-h+r,-h); return p; };
  try {
    R = new T.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T.sRGBEncoding;
    el.prepend(R.domElement);
    scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, .1, 50); root = new T.Group(); root.rotation.order = 'XYZ'; scene.add(root);
    scene.add(new T.HemisphereLight(0xffffff, 0xffb3c6, .78)); const d = new T.DirectionalLight(0xffffff, .55); d.position.set(-3, 6, 7); scene.add(d);
    const lin = h => new T.Color(h).convertSRGBToLinear(), M = h => new T.MeshStandardMaterial({ color: lin(h), roughness: .38 });
    mats = HEX.map(M); grey = M('#6d6268'); blank = M('#a99aa2');
    const body = new T.ExtrudeGeometry(rr(.84, .1), { depth: .84, bevelEnabled: true, bevelThickness: .07, bevelSize: .07, bevelSegments: 3, curveSegments: 4 }); body.translate(0, 0, -.42);
    const black = M('#170a11'), st = new T.ExtrudeGeometry(rr(.8, .14), { depth: .02, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 2, curveSegments: 5 });
    const ring = new T.ShapeGeometry(rr(.97, .16)), rm = new T.MeshBasicMaterial({ color: lin('#ff2e88') });
    const map = {};
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) { const g = new T.Group(); g.userData.p = [x, y, z]; const b = new T.Mesh(body, black); b.position.set(x, y, z); g.add(b); root.add(g); cubies.push(g); map[[x, y, z]] = g; }
    C.POS.forEach((o, i) => {
      const n = new T.Vector3(...o.n), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n);
      const put = (g, m, k) => { const a = new T.Mesh(g, m); a.quaternion.copy(q); a.position.set(...o.p).addScaledVector(n, k); a.userData.i = i; map[o.p].add(a); return a; };
      stickers.push(put(st, mats[0], .49)); const r = put(ring, rm, .5); r.visible = false; rings.push(r);
    });
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 10, 64, 64, 62); gr.addColorStop(0, 'rgba(60,0,30,.5)'); gr.addColorStop(1, 'rgba(60,0,30,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const sh = new T.Mesh(new T.PlaneGeometry(6.4, 1.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); sh.position.set(0, -2.2, -1.5); scene.add(sh);
    arrow = new T.Group(); root.add(arrow); arrow.visible = false;
    const am = new T.MeshBasicMaterial({ color: lin('#ff2e88') }), arc = 1.15, rad = 2.38;
    const tor = new T.Mesh(new T.TorusGeometry(rad, .07, 10, 36, arc), am), cone = new T.Mesh(new T.ConeGeometry(.2, .42, 18), am);
    cone.position.set(Math.cos(arc)*rad, Math.sin(arc)*rad, 0); cone.rotation.z = arc; cone.position.add(new T.Vector3(-Math.sin(arc), Math.cos(arc), 0).multiplyScalar(.16));
    const inner = new T.Group(); inner.add(tor, cone); inner.rotation.z = -arc/2; arrow.add(inner); arrow.userData.inner = inner;
    const fit = () => { const w = el.clientWidth || 300, h = el.clientHeight || 300; R.setSize(w, h, false); cam.aspect = w/h; cam.position.z = Math.max(11.2, 10.4/Math.min(1, cam.aspect)); cam.updateProjectionMatrix(); dirty = true; };
    const ro = new ResizeObserver(fit); ro.observe(el); fit();
    api.ok = true;
  } catch (e) { api.error = e; }

  function paint() {
    if (!api.ok) return;
    stickers.forEach((m, i) => { const id = state[i], c = colours ? colours[i] : id/9|0; m.material = c == null || c < 0 ? blank : mask && !mask.has(id) ? grey : mats[c]; rings[i].visible = colours ? hi.has(i) : hi.has(id); });
    dirty = true;
  }
  const axisV = [0, 1, 2].map(i => api.ok ? new T.Vector3(+(i === 0), +(i === 1), +(i === 2)) : 0);
  const spec = m => { const [a, ls, q] = C.BASE[m[0]], k = m.endsWith("'") ? -1 : m.endsWith('2') ? 2 : 1; return { a, ls, ang: q*k*Math.PI/2 }; };
  api.arrow = m => {
    if (!api.ok) return; arrow.visible = !!m; dirty = true; if (!m) return;
    const { a, ls, ang } = spec(m), mid = ls.reduce((x, y) => x+y, 0)/ls.length, s = Math.sign(ang);
    // local z = rotation axis (flipped for negative turns); local x points towards the camera
    const z = axisV[a].clone().multiplyScalar(s), e = new T.Euler(aim.pitch, aim.yaw, 0), q = new T.Quaternion().setFromEuler(e).invert();
    const c = new T.Vector3(.1, .25, 1).applyQuaternion(q); c.addScaledVector(z, -c.dot(z)).normalize();
    arrow.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(c, z.clone().cross(c), z)); arrow.position.copy(axisV[a]).multiplyScalar(mid*1.02);
    arrow.scale.setScalar(ls.length === 3 ? 1.06 : 1);
  };
  api.set = (s, o = {}) => { finish(); state = s.slice(); colours = o.colours || null; if ('mask' in o) mask = o.mask; hi = new Set(o.hi || []); paint(); };
  api.get = () => state;
  function finish() { if (anim) { const a = anim; anim = null; cubies.forEach(g => g.quaternion.identity()); state = C.turn(state, a.m); paint(); busy = false; a.done(); } }
  api.finish = finish;
  api.turn = m => new Promise(done => {
    finish(); busy = true; api.arrow(null);
    const s = spec(m); anim = { m, ...s, t: 0, dur: (calm.matches ? .01 : .42*Math.sqrt(Math.abs(s.ang)/(Math.PI/2)))/api.speed, done, set: cubies.filter(g => s.ls.includes(g.userData.p[s.a])) };
    if (!api.ok || document.hidden) finish();
  });
  api.look = (yaw, pitch) => { aim.yaw = yaw; aim.pitch = pitch; while (aim.yaw - view.yaw > Math.PI) view.yaw += Math.PI*2; while (view.yaw - aim.yaw > Math.PI) view.yaw -= Math.PI*2; dirty = true; };
  api.home = () => api.look(-.62, .5);
  api.faceView = f => api.look(...[[-.35, 1.05], [-1.2, .4], [-.35, .4], [-.35, -1.05], [1.2, .4], [Math.PI-.35, .4]][f]);
  let last = 0;
  (function loop(now = 0) {
    requestAnimationFrame(loop); if (!api.ok) return;
    const dt = Math.min(.05, (now-last)/1000); last = now;
    const dy = aim.yaw-view.yaw, dp = aim.pitch-view.pitch;
    if (Math.abs(dy)+Math.abs(dp) > .002) { const k = calm.matches ? 1 : 1-Math.exp(-dt*9); view.yaw += dy*k; view.pitch += dp*k; dirty = true; }
    if (anim) { anim.t += dt/anim.dur; const t = Math.min(1, anim.t), e = t < .5 ? 2*t*t : 1-(2-2*t)**2/2; anim.set.forEach(g => g.quaternion.setFromAxisAngle(axisV[anim.a], anim.ang*e)); dirty = true; if (t >= 1) finish(); }
    if (dirty) { root.rotation.set(view.pitch, view.yaw, 0); R.render(scene, cam); dirty = false; }
  })();
  // drag: on a sticker turns a layer, elsewhere orbits
  if (api.ok) {
    const ray = new T.Raycaster(); let g = null; const cv = R.domElement;
    el.addEventListener('pointerdown', e => {
      if (e.target !== cv) return; el.setPointerCapture(e.pointerId);
      const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1, 1-(e.clientY-b.top)/b.height*2), cam);
      const h = api.onDrag && !busy ? ray.intersectObjects(stickers)[0] : null;
      g = { x: e.clientX, y: e.clientY, i: h ? h.object.userData.i : -1 };
    });
    el.addEventListener('pointermove', e => {
      if (!g) return; const dx = e.clientX-g.x, dy = e.clientY-g.y;
      if (g.i < 0) { view.yaw += dx*.009; view.pitch = Math.max(-1.35, Math.min(1.35, view.pitch+dy*.009)); aim.yaw = view.yaw; aim.pitch = view.pitch; g.x = e.clientX; g.y = e.clientY; dirty = true; return; }
      if (Math.hypot(dx, dy) < 18) return;
      const o = C.POS[g.i], n = new T.Vector3(...o.n), p = new T.Vector3(...o.p); let best = null;
      for (let a = 0; a < 3; a++) { if (o.n[a]) continue;
        const v = axisV[a].clone().cross(p.clone().addScaledVector(n, .5)); // screen motion of this sticker for a positive turn
        const t = axisV[a].clone().cross(n), q = root.quaternion, s = t.applyQuaternion(q), dot = (dx*s.x - dy*s.y)/Math.hypot(s.x, s.y);
        if (v && (!best || Math.abs(dot) > Math.abs(best.dot))) best = { a, dot }; }
      const lay = o.p[best.a], name = { 0: { 1: 'R', 0: 'M', '-1': 'L' }, 1: { 1: 'U', 0: 'E', '-1': 'D' }, 2: { 1: 'F', 0: 'S', '-1': 'B' } }[best.a][lay];
      g = null; api.onDrag(Math.sign(best.dot) === C.BASE[name][2] ? name : name + "'");
    });
    for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => g = null);
  }
  api.busy = () => busy;
  return api;
})();
