{
const C = window.Cube, S = window.Stage, V = window.Vision, X = window.TXT, $ = id => document.getElementById(id);
const KEY = 'cube-zero-v1', ORDER = [2, 1, 5, 4, 0, 3];
const blankEntry = () => Array.from({ length: 54 }, (_, i) => i%9 === 4 ? i/9|0 : -1);
let D = { lang: 0, view: 'start', basic: 0, lesson: 'daisy', lv: 1, done: {}, entry: blankEntry(), edited: {}, face: 2, brush: 0, rgb: {}, refs: null, guide: null, speed: 1, mine: false };
try { Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
const t = a => a ? a[D.lang] : '', u = k => t(X.ui[k]), L = (zh, en) => D.lang ? en : zh, cname = c => t(X.cols[c]);
const fill = (s, arg) => s.replace(/\{c(\d)\}/g, (_, i) => cname(arg[i]) + (D.lang && /^\{c/.test(_) ? '' : '')).replace(/\{(\d)\}/g, (_, i) => arg[i]);
const moveText = m => t(m.endsWith('2') ? X.two[m[0]] : X.moves[m]);
const btn = (act, label, o = {}) => `<button data-a="${act}"${o.v != null ? ` data-v="${o.v}"` : ''}${o.main ? ' class="main"' : o.cls ? ` class="${o.cls}"` : ''}${o.p != null ? ` aria-pressed="${!!o.p}"` : ''}${o.cur ? ' aria-current="true"' : ''}${o.dis ? ' disabled' : ''}>${label}</button>`;

// ---------- player: runs one sequence on the stage ----------
const P = { base: null, moves: [], i: 0, playing: false, tok: 0, half: null, opt: {} };
const stateAt = i => C.run(P.base, P.moves.slice(0, i));
function load(base, moves, opt = {}) { P.tok++; P.playing = false; P.base = base; P.moves = moves; P.opt = opt; P.half = null; P.i = Math.min(opt.i || 0, moves.length); S.set(stateAt(P.i), { mask: opt.mask || null, hi: opt.hi }); bar(); }
const showStep = () => S.set(stateAt(P.i), { mask: P.opt.mask || null, hi: P.opt.hi });
function jump(i) { P.tok++; P.playing = false; P.half = null; P.i = i; showStep(); moved(); }
function moved() { P.opt.onMove && P.opt.onMove(P.i); bar(); }
async function fwd() {
  const k = ++P.tok; P.half && showStep(); P.half = null;
  if (P.i >= P.moves.length) { P.playing = false; if (P.opt.onEnd) P.opt.onEnd(); else jump(0); return; }
  await S.turn(P.moves[P.i]); if (k !== P.tok) return; P.i++; moved();
}
async function play() {
  if (P.playing) { P.playing = false; P.tok++; S.finish(); showStep(); return bar(); }
  if (P.i >= P.moves.length) { P.i = 0; showStep(); }
  P.playing = true; const k = ++P.tok; bar();
  while (P.i < P.moves.length) {
    await new Promise(r => setTimeout(r, 420/D.speed)); if (k !== P.tok) return;
    await S.turn(P.moves[P.i]); if (k !== P.tok) return; P.i++; if (P.i === P.moves.length) P.playing = false; moved();
  }
}
async function back() {
  const k = ++P.tok; P.playing = false; if (P.half) { P.half = null; showStep(); return bar(); }
  if (!P.i) { if (P.opt.onBack) P.opt.onBack(); return; }
  const m = P.moves[P.i-1]; showStep(); await S.turn(C.inv1(m)); if (k !== P.tok) return; P.i--; moved();
}
let msg = null;
async function userMove(m) { // "my turn": judge the move
  if (S.busy()) return; msg = null;
  if (!P.moves.length) { await S.turn(m); return; }
  if (!D.mine) { msg = [L('现在是演示模式', 'Watch mode'), L('想自己转，请点“我来转”。', 'Press “My turn” to do the moves yourself.')]; return bar(); }
  const want = P.moves[P.i]; if (!want) return;
  const k = ++P.tok, same = m[0] === want[0];
  if (want.endsWith('2') && same && !m.endsWith('2')) {
    await S.turn(m); if (k !== P.tok) return;
    if (!P.half) { P.half = m; msg = [m, L('对，同方向再转一次', 'Good, once more the same way')]; }
    else if (P.half === m) { P.half = null; P.i++; msg = null; return moved(); }
    else { P.half = null; msg = [L('转回去了', 'Undone'), L('同一个方向连转两次', 'Turn the same way twice')]; }
    return bar();
  }
  if (m === want && !P.half) { await S.turn(m); if (k !== P.tok) return; P.i++; return moved(); }
  await S.turn(m); if (k !== P.tok) return;
  msg = [L('不对', 'Not quite'), same ? L(`你转了 ${m}，方向反了。应该是 ${want}：${moveText(want)}`, `You did ${m}, the wrong way round. It should be ${want}: ${moveText(want).toLowerCase()}`)
    : L(`你转了 ${m}，这里要转 ${want}：${moveText(want)}`, `You did ${m}. This step is ${want}: ${moveText(want).toLowerCase()}`)]; bar();
  await S.turn(C.inv1(m)); if (k === P.tok) { if (P.half) { P.half = null; showStep(); } S.arrow(want); }
}
function bar() {
  const n = P.moves.length, m = P.moves[P.i], cap = $('cap');
  $('bar').hidden = !n; $('stage').classList.remove('tall'); S.speed = D.speed; S.onDrag = userMove;
  $('hint').textContent = n ? '' : P.opt.hint || '';
  if (!n) return S.arrow(null);
  cap.className = msg && msg[0] === L('不对', 'Not quite') ? 'bad' : '';
  cap.innerHTML = msg ? `<b>${msg[0]}</b><span>${msg[1]}</span>` : m ? `<b>${m}</b><span>${moveText(m)}</span>` : `<span><strong>${P.opt.endText || u('done')}</strong></span>`;
  $('chips').innerHTML = P.moves.map((x, i) => btn('jump', x, { v: i, cls: i < P.i ? 'past' : i === P.i ? 'now' : '' })).join('');
  const now = $('chips').querySelector('.now') || $('chips').lastChild; if (now) $('chips').scrollLeft = now.offsetLeft - $('chips').offsetLeft - $('chips').clientWidth/2 + 20;
  const extra = [...new Set(P.moves.map(x => x[0]))].filter(x => !'URFDLB'.includes(x));
  $('keys').hidden = !D.mine; $('stage').classList.toggle('tall', D.mine); if (D.mine) $('keys').innerHTML = [...new Set(P.moves.map(x => x[0])), ...'RUFLDB'].filter((x, i, a) => a.indexOf(x) === i && (extra.includes(x) || 'URFDLB'.includes(x))).slice(0, 6).flatMap(x => [x, x+"'"]).map(x => btn('key', x, { v: x })).join('');
  const end = P.i >= n;
  $('ctl').innerHTML = btn('back', u('prev'), { dis: !P.i && !P.opt.onBack }) + (D.mine ? '' : btn('play', P.playing ? u('pause') : u('play'))) + (D.mine && !end ? '' : btn('fwd', end ? P.opt.endLabel || u('again') : u('next'), { main: 1 })) + btn('mode', D.mine ? u('watch') : u('mine'));
  S.arrow(P.playing || !m ? null : m);
}

// ---------- masks ----------
const idset = f => new Set(C.SOLVED.filter(f)), has = (i, c) => C.pieceOf[i].some(j => (j/9|0) === c), size = i => C.pieceOf[i].length;
const M = { full: null, ll: null, daisy: idset(i => i === 31 || (size(i) === 2 && (i/9|0) === 0)), cross: idset(i => size(i) === 1 || (size(i) === 2 && has(i, 0))), f1: idset(i => size(i) === 1 || has(i, 0)), f2: idset(i => size(i) === 1 || !has(i, 3)),
  centers: idset(i => size(i) === 1), edges: idset(i => size(i) === 2), corners: idset(i => size(i) === 3) };
M.eo = idset(i => M.f2.has(i) || ((i/9|0) === 3 && size(i) === 2)); M.oll = idset(i => M.f2.has(i) || (i/9|0) === 3);
const DOWN = C.run(C.SOLVED, 'z2'), DAISY = C.run(DOWN, 'F2 R2 B2 L2');

// ---------- pages ----------
let cap = null;
const panel = $('panel');
function frame(html) { panel.innerHTML = html; document.body.classList.toggle('shooting', !!cap); }
function start() {
  const b = X.basics[D.basic], n = X.basics.length;
  let h = `<div class="list">${X.basics.map((x, i) => btn('basic', t(x.t), { v: i, cur: i === D.basic, cls: D.done['b'+i] ? 'ok' : '' })).join('')}</div><h2>${t(b.t)}</h2>` + b.body.map(p => `<p>${t(p)}</p>`).join('');
  if (b.kinds) h += `<div class="opts">${b.kinds.map(([k, a, d]) => btn('kind', `${t(a)}<small>${t(d)}</small>`, { v: k, p: k === 'centers' })).join('')}</div>`;
  if (b.groups) h += b.groups.map(([a, l]) => `<h3>${t(a)}</h3><div class="mv">${l.map(x => btn('demo', x, { v: x })).join('')}</div>`).join('');
  if (b.plan) h += `<div class="opts">${b.plan.map(([k, a], i) => btn('plan', t(a), { v: k, p: !i })).join('')}</div>`;
  if (b.six) h += `<div class="row">${btn('six', L('连做 6 遍', 'Repeat six times'))}</div>`;
  h += `<div class="row">${btn('basicNext', D.basic < n-1 ? L('下一节：', 'Next: ') + t(X.basics[D.basic+1].t) : L('开始第一课', 'Start lesson one'), { main: 1 })}</div>`;
  frame(h); S.home();
  const hint = L('拖动魔方转层，拖动空白处换角度', 'Drag the cube to turn layers, drag beside it to look around');
  if (b.alg) load(C.SOLVED, C.parse(b.alg), { endText: L('转完一遍。白红绿角块正在搬家。', 'One pass done. The white-red-green corner is on its way.') });
  else if (b.show === 'pieces') load(C.SOLVED, [], { mask: M.centers, hint });
  else if (b.show === 'plan') load(DOWN, [], { mask: M.cross, hint });
  else load(C.SOLVED, [], { hint });
}
let caseNo = 0;
const nextLesson = l => X.lessons[X.lessons.indexOf(l)+1];
function learn() {
  const l = X.lessons.find(x => x.id === D.lesson) || X.lessons[0], lv = l.lv, list = X.lessons.filter(x => x.lv === lv), nx = nextLesson(l);
  const q = X.levels.map(v => btn('level', `${v.n}. ${t(v.t)}<small>${t(v.sub)}</small>`, { v: v.n, p: v.n === lv })).join('');
  frame(`<div class="lv">${q}</div><div class="list">${list.map(x => btn('lesson', t(x.t), { v: x.id, cur: x === l, cls: D.done[x.id] ? 'ok' : '' })).join('')}</div>
    <h2>${t(l.t)}</h2>${l.body.map(p => `<p>${t(p)}</p>`).join('')}<div class="opts">${l.cases.map(([a, g], i) => btn('case', `${t(a)}<code>${g}</code>`, { v: i, p: i === caseNo })).join('')}</div>
    ${l.mask !== 'll' && l.mask !== 'full' ? `<p class="mute">${L('灰色的格子这一步不用管。', 'Ignore the grey stickers for now.')}</p>` : ''}
    <div class="row">${btn('learned', nx ? u('lessonDone') : L('全部学完，去还原', 'All done, solve a cube'), { main: 1 })}${btn('go', u('nav_solve'), { v: 'solve' })}</div>
    <div class="row"><span class="mute">${u('speed')}</span>${[[.6, 'slow'], [1, 'mid'], [2, 'fast']].map(([v, k]) => btn('speed', u(k), { v, p: D.speed === v, cls: D.speed === v ? 'main' : '' })).join('')}</div>`);
  loadCase(l); S.home();
}
function loadCase(l) { const g = C.parse(l.cases[caseNo][1]), end = l.id === 'daisy' ? DAISY : l.id === 'cross' ? C.run(DAISY, 'L2 B2 R2 F2') : DOWN; load(C.run(end, C.inverse(g)), g, { mask: M[l.mask] }); }

// ---------- entry ----------
let check = null, notice = '', stream = null, timer = 0, badAt = [];
const camOff = () => { clearInterval(timer); timer = 0; if (stream) stream.getTracks().forEach(x => x.stop()); stream = null; };
const closeCap = () => { camOff(); if (cap && cap.url) URL.revokeObjectURL(cap.url); cap = null; };
let liveOk = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
const mini = (cs, cls = 'mini') => `<span class="${cls}">${cs.map(c => `<i style="background:${c < 0 ? '#a99aa2' : HEX[c]}"></i>`).join('')}</span>`;
const faceCols = (s, f) => s.slice(f*9, f*9+9).map(C.col);
function verdict() {
  badAt = []; const left = D.entry.filter(c => c < 0).length; if (left) return { text: u('nofill').replace('{n}', left) };
  const r = C.fromColors(D.entry); if (r.s) return { s: r.s, text: u('ready') };
  if (r.at) badAt = r.at;
  const e = t(X.err[r.err]); return { bad: 1, text: r.err === 'count' ? e + r.n.map((k, i) => k === 9 ? '' : `${cname(i)} ${k}`).filter(Boolean).join(L('，', ', ')) : e };
}
function capture() { // shared photo / live panel
  if (cap.clip) return `<div class="shot"><canvas id="pic" width="480" height="480"></canvas></div><p id="seek" role="status"></p><progress id="pg" max="1" value="0" style="width:100%;max-width:360px"></progress><div class="row">${btn('cancel', u('cancel'))}</div>`;
  return `<div class="shot" id="shot">${cap.live ? `<video id="vid" playsinline muted autoplay class="${cap.mirror ? 'mir' : ''}"></video>` : '<canvas id="pic" width="720" height="720"></canvas>'}<div class="grid ${cap.live && cap.mirror ? 'mir' : ''}" id="grid">${'<i></i>'.repeat(9)}</div></div>
    ${cap.live ? '' : `<label>${u('zoom')}<input type="range" id="zoom" min="0.5" max="5" step="0.01" value="${cap.z}"></label><p class="mute">${L('拖动照片、调整缩放，让九宫格正好套住魔方这一面。圆点是识别出的颜色。', 'Drag and zoom the photo until the grid fits the face. The dots show the colours being read.')}</p>`}
    ${cap.live ? '<p id="seek" role="status"></p>' : ''}<div class="row">${cap.live && check ? '' : btn('use', cap.live ? u('capture') : u('use'), { main: 1 })}${cap.live ? btn('mirror', u('flip')) : btn('photo', L('换一张', 'Another photo'))}${btn('cancel', cap.live ? u('stop') : u('cancel'))}</div>`;
}
const srcButtons = () => `<div class="row">${liveOk ? btn('live', u('live'), { main: 1 }) : ''}${btn('video', u('video'), { main: !liveOk })}${btn('photo', u('photo'))}</div>${check ? '' : `<p class="mute">${L('视频最省事：六个面依次正对镜头，每面停 1–2 秒，15–30 秒就够。顺序和方向都不限。光线均匀、避免反光，魔方尽量占满画面。', 'Video is easiest: show all six faces to the camera in any order and any direction, holding each for 1–2 seconds. 15–30 seconds is plenty. Use even light, avoid glare, and let the cube fill the picture.')}</p>`}`;
function entry() {
  const f = D.face, v = verdict();
  const nets = ORDER.map(k => btn('face', mini(D.entry.slice(k*9, k*9+9)) + t(X.faces[k]), { v: k, p: k === f })).join('');
  const grid = D.entry.slice(f*9, f*9+9).map((c, i) => `<button data-a="paint" data-v="${i}" ${i === 4 ? 'disabled' : ''} class="${badAt.includes(f*9+i) ? 'bad' : ''}" style="background:${c < 0 ? '#a99aa2' : HEX[c]}" aria-label="${i+1}: ${c < 0 ? '?' : cname(c)}"></button>`).join('');
  frame(`<h2>${L('把你的魔方录进来', 'Enter your cube')}</h2><p>${L('一共六面。每一面先按提示拿好，再涂色或拍照。全程不要转动任何一层。', 'There are six faces. Hold each one as shown, then paint it or take a photo. Do not turn any layer while you do this.')}</p>
    <div class="net">${nets}</div><h3>${t(X.faces[f])}${L('面：', ': ')}${t(X.hold[f])}</h3>${notice ? `<div class="note">${notice}</div>` : ''}
    ${cap ? capture() : srcButtons() + `<p class="mute">${L('或者先选颜色，再点格子：', 'Or pick a colour, then tap the squares:')}</p><div class="edit"><div class="face">${grid}</div><div class="pal">${[0,3,1,4,2,5].map(c => `<button data-a="brush" data-v="${c}" aria-pressed="${D.brush === c}" style="background:${HEX[c]};${[1,2,5].includes(c) ? 'color:#fff' : ''}">${cname(c)}</button>`).join('')}</div></div>
    <div class="row">${btn('nextFace', L('下一面', 'Next face'))}${btn('clear', u('clear'))}${btn('clearAll', u('clearAll'))}</div>`}
    <div class="note ${v.s ? 'good' : ''}" role="status"><strong>${v.text}</strong></div>
    <h3>${u('level')}</h3><div class="lv">${X.levels.map(x => btn('lv', `${x.n}. ${t(x.t)}<small>${t(x.sub)}</small>`, { v: x.n, p: D.lv === x.n })).join('')}</div>
    <div class="row">${btn('solve', u('startSolve'), { main: 1, dis: !v.s })}${btn('example', u('example'))}</div>`);
  P.tok++; P.moves = []; P.opt = { hint: t(X.hold[f]) }; bar(); S.onDrag = null; S.set(C.SOLVED, { colours: D.entry, mask: null, hi: badAt }); S.faceView(f);
  if (cap) openCap();
}
// ---------- guided solve ----------
let steps = [];
const remain = () => steps.slice(D.guide.k).reduce((a, x) => a + x.moves.length, 0) - D.guide.i;
function begin(s, i = 0, at = 0) { steps = C.solve(s, D.lv); D.guide = { s, k: i, i: at }; save(); }
function guide() {
  const g = D.guide; if (!steps.length) try { steps = C.solve(g.s, D.lv); } catch { D.guide = null; return entry(); }
  if (!steps.length) { frame(`<h2>${L('这个魔方已经还原了', 'This cube is already solved')}</h2><div class="row">${btn('edit', u('edit'), { main: 1 })}</div>`); return load(g.s, []); }
  g.k = Math.min(g.k, steps.length-1); const st = steps[g.k], last = g.k === steps.length-1, groups = [...new Set(steps.map(x => x.stage))];
  const go = d => { closeCap(); check = null; msg = null; const b = d < 0; D.guide.k += d; D.guide.i = b ? steps[D.guide.k].moves.length : 0; save(); guide(); };
  S.home(); load(st.before, st.moves, { i: g.i, hi: st.target, onMove: i => { g.i = i; if ($('left')) $('left').textContent = remain(); if (check) { check = null; closeCap(); notice = ''; guidePanel(); } if (last && i === st.moves.length) finale(); save(); }, onBack: g.k ? () => go(-1) : null, onEnd: last ? null : () => go(1),
    endLabel: last ? u('again') : L('下一组', 'Next step'), endText: last ? L('还原了！恭喜你。', 'Solved! Well done.') : L('这一组转完了，和图上一样就继续', 'Step done. If yours matches, carry on') });
  guidePanel();
}
function finale() { S.look(-.62 - Math.PI*2, .5); }
function guidePanel() {
  const g = D.guide, st = steps[g.k], groups = [...new Set(steps.map(x => x.stage))], gi = groups.indexOf(st.stage);
  const left = remain();
  frame(`<div><div class="prog">${groups.map((x, i) => `<button data-a="stage" data-v="${x}" class="${i < gi ? 'was' : i === gi ? 'now' : ''}" aria-label="${t(X.stages[x])}" title="${t(X.stages[x])}"></button>`).join('')}</div>
    <p class="mute">${L(`阶段 ${gi+1}/${groups.length} · 第 ${g.k+1} 组，共 ${steps.length} 组 · 还剩 <span id="left">${left}</span> 步`, `Stage ${gi+1} of ${groups.length} · step ${g.k+1} of ${steps.length} · <span id="left">${left}</span> moves left`)}</p></div>
    <h2>${t(X.stages[st.stage])}</h2><p>${fill(t(X.why[st.stage+':'+st.kase]), st.arg)}</p>
    ${st.setup.length && st.alg.length ? `<div class="note"><span>${L('先摆位置', 'Set up')}：<strong>${st.setup.join(' ')}</strong></span><span>${L('再做公式', 'Then')}：<strong>${st.alg.join(' ')}</strong></span></div>` : ''}
    ${check ? checkView() : `<div class="row">${btn('check', u('check'))}${X.lessons.some(x => x.id === st.stage) ? btn('toLesson', L('看这一步的讲解', 'Open the lesson'), { v: st.stage }) : ''}</div><p class="mute">${L('跟着转你手里的魔方。粉色框是这一步的主角，粉色箭头是下一个动作。', 'Follow along on your own cube. Pink outlines mark the pieces in play, and the pink arrow shows the next turn.')}</p>`}
    <div class="row">${btn('edit', u('edit'))}</div>`);
  if (check && cap) openCap();
}
// Which mistakes are plausible here, and which face tells them apart best
function startCheck() {
  const g = D.guide, st = steps[g.k], ms = st.moves.slice(0, g.i), e = C.run(st.before, ms), alts = [];
  const add = (seq, text) => { const s = C.run(st.before, seq); if (s.some((x, i) => C.col(x) !== C.col(e[i])) && !alts.some(a => a.s.every((x, i) => C.col(x) === C.col(s[i])))) alts.push({ s, text, seq }); };
  ms.slice().reverse().forEach((m, r) => { const j = ms.length-1-r, a = ms.slice(0, j), b = ms.slice(j+1), no = L(`第 ${j+1} 步 ${m}`, `Move ${j+1}, ${m}, `);
    add([...a, ...b], L(`${no} 好像漏转了。`, `${no}seems to be missing.`));
    if (m.endsWith('2')) add([...a, m[0], ...b], L(`${no} 只转了 90°，应该转半圈。`, `${no}was only a quarter turn. It should be half a turn.`));
    else { add([...a, C.inv1(m), ...b], L(`${no} 方向转反了。`, `${no}went the wrong way.`)); add([...a, m[0]+'2', ...b], L(`${no} 转多了，只要转 90°。`, `${no}went too far. It is only a quarter turn.`)); } });
  if (st.moves[g.i]) add([...ms, st.moves[g.i]], L(`你已经多转了下一步 ${st.moves[g.i]}。`, `You have already done the next move, ${st.moves[g.i]}.`));
  if (!ms.length && g.k) { const pv = steps[g.k-1], pm = pv.moves, l = pm[pm.length-1]; for (const [x, z] of [[null, L(`上一组的最后一步 ${l} 漏转了。`, `The last move of the previous step, ${l}, is missing.`)], [C.inv1(l), L(`上一组的最后一步 ${l} 方向转反了。`, `The last move of the previous step, ${l}, went the wrong way.`)]]) { const s = C.run(pv.before, [...pm.slice(0, -1), ...(x ? [x] : [])]); if (s.some((y, i) => C.col(y) !== C.col(e[i]))) alts.push({ s, text: z, seq: null, fix: x ? [l, l] : [l] }); } }
  let best = 2, bs = -1; [2, 0, 1, 4, 5, 3].forEach(f => { const n = alts.slice(0, 6).filter((a, i) => diff(faceCols(a.s, f), faceCols(e, f)) > 1).length + alts.filter(a => diff(faceCols(a.s, f), faceCols(e, f)) > 1).length*.1; if (n > bs+.05) { bs = n; best = f; } });
  check = { e, alts, face: best, res: null, run: {} }; notice = '';
}
const ROT = a => [6, 3, 0, 7, 4, 1, 8, 5, 2].map(i => a[i]), mism = (a, b) => a.reduce((n, x, i) => n + (x !== b[i]), 0);
const diff = (a, b) => { let m = 9; for (let r = 0; r < 4; r++) { m = Math.min(m, mism(a, b)); a = ROT(a); } return m; };
function judge(cols) {
  const f = check.face, d = diff(faceCols(check.e, f), cols); let b = null;
  for (const a of check.alts) { const q = diff(faceCols(a.s, f), cols); if (!b || q < b.q) b = { a, q }; }
  if (cols[4] !== C.col(check.e[f*9+4])) return { k: 'face' };
  if (d <= 1 && (!b || d <= b.q)) return { k: 'ok' };
  if (b && b.q <= 1) return { k: 'alt', a: b.a };
  return { k: 'no' };
}
const tidy = l => { const o = []; for (const m of l) { const p = o[o.length-1]; if (p && p[0] === m[0]) { const n = x => x.endsWith('2') ? 2 : x.endsWith("'") ? 3 : 1, k = (n(p)+n(m))%4; o.pop(); if (k) o.push(m[0]+['', '', '2', "'"][k]); } else o.push(m); } return o; };
function checkView() {
  const f = check.face, c = C.col(check.e[f*9+4]), nb = [2, 0, 0, 2, 0, 0][f], nc = C.col(check.e[nb*9+4]), r = check.res, g = D.guide, st = steps[g.k];
  const hold = f === 0 ? L(`${cname(c)}色中心朝向镜头，${cname(nc)}色面在下方`, `${cname(c)} centre towards the camera, ${cname(nc)} side below it`) : L(`${cname(c)}色中心朝向镜头，${cname(nc)}色面在上方`, `${cname(c)} centre towards the camera, ${cname(nc)} side above it`);
  let out = '';
  if (r) {
    if (r.k === 'ok') out = `<div class="note good" role="status"><strong>${L('转对了', 'Correct')}</strong><span>${L('这一面和应有的样子一致，继续下一步。', 'This face is as it should be. Carry on.')}</span><div class="row">${btn('checkDone', L('继续', 'Continue'))}</div></div>`;
    else if (r.k === 'alt') { const fix = r.a.fix || tidy([...C.inverse(r.a.seq), ...st.moves.slice(0, g.i)]); out = `<div class="note" role="status"><strong>${r.a.text}</strong><span>${L('这样补救：', 'To fix it: ')}<strong>${fix.join(' ')}</strong></span><div class="row">${btn('recheck', L('改好了，再检查', 'Fixed, check again'), { main: 1 })}</div></div>`; }
    else if (r.k === 'face') out = `<div class="note" role="status"><strong>${L('拍到的好像是另一面', 'That looks like a different face')}</strong><span>${hold}</span><div class="row">${btn('recheck', L('再检查', 'Check again'), { main: 1 })}</div></div>`;
    else out = `<div class="note" role="status"><strong>${L('和应有的样子不一致', 'This does not match')}</strong><span>${L('可能是光线影响了识别，先和左边的图对一下。如果真的不一样，重新录入现在的样子，我会从这里重新带你还原，不用从头来。', 'Lighting may have confused the reading, so compare it with the picture first. If it really differs, enter the cube as it is now and the steps will continue from there.')}</span><div class="row">${btn('recheck', L('再检查', 'Check again'), { main: 1 })}${btn('edit', u('edit'))}</div></div>`;
  }
  return `<div class="cmp"><div>${mini(faceCols(check.e, f), 'face')}</div><div><h3>${L('这一面应该是这样', 'This face should look like this')}</h3><p>${hold}</p></div></div>${notice ? `<div class="note">${notice}</div>` : ''}${out}${cap ? capture() : r ? '' : srcButtons()}<div class="row">${btn('checkDone', L('关闭检查', 'Close check'))}</div>`;
}
// ---------- camera and photo ----------
const work = document.createElement('canvas'); work.width = work.height = 360; const wx = work.getContext('2d', { willReadFrequently: true });
const dots = cs => cs.forEach((c, i) => $('grid') && $('grid').children[i].style.setProperty('--c', HEX[c]));
function readNow() {
  if (!cap) return null;
  if (cap.live) { const v = $('vid'); if (!v || !v.videoWidth) return null; const q = Math.min(v.videoWidth, v.videoHeight); wx.drawImage(v, (v.videoWidth-q)/2, (v.videoHeight-q)/2, q, q, 0, 0, 360, 360); }
  else { const p = $('pic'); if (!p || !cap.img) return null; wx.drawImage(p, 0, 0, 360, 360); }
  let b = { x: 360*.14, y: 360*.14, size: 360*.72 };
  if (cap.live) { const q = V.locate(work); cap.hit = !!q; if (q) b = q; const g = $('grid'); g.style.inset = `${b.y/3.6}% ${100-(b.x+b.size)/3.6}% ${100-(b.y+b.size)/3.6}% ${b.x/3.6}%`; if (cap.mirror) g.style.inset = `${b.y/3.6}% ${b.x/3.6}% ${100-(b.y+b.size)/3.6}% ${100-(b.x+b.size)/3.6}%`; }
  return V.sample(wx, b.x, b.y, b.size, b.tilt);
}
function drawPic() { const p = $('pic'); if (!p || !cap.img) return; const x = p.getContext('2d'), k = 720/Math.min(cap.img.width, cap.img.height)*cap.z; x.fillStyle = '#16060e'; x.fillRect(0, 0, 720, 720); x.drawImage(cap.img, 360+cap.x-cap.img.width*k/2, 360+cap.y-cap.img.height*k/2, cap.img.width*k, cap.img.height*k); dots(V.read(readNow(), D.refs)); }
function autoShot(r, cs) { // live entry: take each face by itself once it is steady
  let f = cs[4]; if ((f === 1 || f === 4) && (D.face === 1 || D.face === 4)) f = D.face;
  const id = cs.join(), n = Object.keys(D.rgb).length; cap.n = cap.hit && cap.last === id ? cap.n+1 : 0; cap.last = id;
  $('seek').textContent = L(`已录 ${n}/6 面。`, `${n} of 6 faces read. `) + (!cap.hit ? L('把魔方的一面正对镜头，会自动拍下。', 'Point a face straight at the camera. It is captured by itself.') : D.rgb[f] ? L(`${cname(f)}色面已经有了，换下一面。`, `The ${cname(f)} face is done. Show the next one.`) : L('看到了，别动', 'Got it, hold still'));
  if (cap.n >= 5 && !D.rgb[f]) { D.face = f; cap.n = 0; useShot(r); }
}
async function runClip(v) {
  const mine = cap, keep = check, got = await V.clip(v, (p, cv) => { const c = $('pic'); if (!c) return; const q = Math.min(cv.width, cv.height); c.getContext('2d').drawImage(cv, (cv.width-q)/2, (cv.height-q)/2, q, q, 0, 0, 480, 480); $('pg').value = p; $('seek').textContent = L(`正在看视频 ${Math.round(p*100)}%`, `Reading the video, ${Math.round(p*100)}%`); }, () => cap !== mine).catch(() => ({}));
  if (!got || cap !== mine) return; closeCap();
  if (keep) { const r = got[C.col(keep.e[keep.face*9+4])]; if (r) keep.res = judge(V.read(r, D.refs)); else notice = L('视频里没找到这一面。让它正对镜头停 1–2 秒再录一次。', 'That face was not found in the video. Hold it straight at the camera for 1–2 seconds and try again.'); return guidePanel(); }
  const ks = Object.keys(got).map(Number); for (const f of ks) { D.rgb[f] = got[f]; V.read(got[f]).forEach((c, i) => { if (i !== 4) { D.entry[f*9+i] = c; delete D.edited[f*9+i]; } }); }
  const miss = ORDER.filter(f => !D.rgb[f]); settle(true);
  if (miss.length) { D.face = miss[0]; notice = L(`认出了 ${6-miss.length} 面，还缺：${miss.map(cname).join('、')}色中心的面。可以再录一段只拍这几面的视频，或者拍照、手动涂色。`, `${6-miss.length} faces read. Still missing the ${miss.map(cname).join(', ')} centre. Record another clip with just those, or use a photo or paint them.`); }
  save(); entry();
}
function settle(anyRoll) { // all six faces read: balance the colours, then work out how each face was rolled
  if (![0,1,2,3,4,5].every(k => D.rgb[k])) return;
  const a = V.classifyAll([0,1,2,3,4,5].flatMap(k => D.rgb[k])); D.refs = a.refs; a.colours.forEach((c, i) => { if (!D.edited[i]) D.entry[i] = c; });
  if (C.fromColors(D.entry).s) return; const r = V.unroll(D.entry);
  if (r) { D.entry = r.colours; D.edited = {}; r.rolls.forEach((n, f) => { for (; n; n--) D.rgb[f] = [6, 3, 0, 7, 4, 1, 8, 5, 2].map(i => D.rgb[f][i]); }); notice = L('六面都认出来了，方向也自动摆正了。', 'All six faces are read, and their directions sorted out.'); }
  else if (anyRoll) notice = L('六面都看到了，但有几格颜色可能认错。对照手里的魔方检查，点格子可以改；也可以换个光线重录。', 'All six faces were seen, but some colours look misread. Compare with your cube and tap squares to fix them, or record again in different light.');
}
function openCap() {
  if (cap.clip) return;
  if (cap.live) {
    const v = $('vid'); v.srcObject = stream; v.play().catch(() => {}); clearInterval(timer);
    timer = setInterval(() => { const r = readNow(); if (!r) return; const cs = V.read(r, check ? D.refs : null); dots(cs); if (!check) return autoShot(r, cs);
      if (check && !check.res) { const j = judge(cs), id = j.k + (j.a ? j.a.text : ''); check.n = check.last === id ? (check.n || 0)+1 : 1; check.last = id; $('seek').textContent = j.k === 'face' ? L('中心颜色还不对，请换到提示的那一面', 'The centre does not match yet. Show the face described above') : j.k === 'no' ? L('正在看，让这一面填满九宫格，避开反光', 'Looking. Fill the grid with the face and avoid glare') : L('看到了，别动', 'Got it, hold still'); if ((j.k === 'ok' && check.n >= 5) || (j.k === 'alt' && check.n >= 10)) { check.res = j; closeCap(); guidePanel(); } } }, 180);
  } else {
    drawPic(); $('zoom').oninput = e => { cap.z = +e.target.value; drawPic(); };
    const s = $('shot'), pts = new Map(); let pd = 0;
    s.onpointerdown = e => { s.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; };
    s.onpointermove = e => { const o = pts.get(e.pointerId); if (!o) return; const k = 720/s.clientWidth;
      if (pts.size === 1) { cap.x += (e.clientX-o[0])*k; cap.y += (e.clientY-o[1])*k; } pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]); if (pd) { const z = Math.max(.5, Math.min(5, cap.z*d/pd)), q = z/cap.z; cap.z = z; cap.x *= q; cap.y *= q; $('zoom').value = z; } pd = d; } drawPic(); };
    s.onpointerup = s.onpointercancel = e => { pts.delete(e.pointerId); pd = 0; };
  }
}
async function live() {
  notice = ''; const ask = check;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }); }
  catch (e) { liveOk = false; notice = e.name === 'NotFoundError' ? L('没有找到摄像头，请改用拍照或手动涂色。', 'No camera found. Use a photo or paint the colours instead.') : L('这里用不了实时摄像头。请改用“录视频”，效果一样。如果刚刚允许了权限，刷新后会再出现摄像头按钮。', 'The live camera is not available here. Use “Record or pick a video” instead. If you just allowed access, the camera button returns after a reload.'); return refresh(); }
  if (D.view !== 'solve' || ask !== check) return camOff();
  const fm = stream.getVideoTracks()[0].getSettings().facingMode; cap = { live: 1, face: D.face, mirror: fm !== 'environment' }; refresh();
}
$('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => { closeCap(); notice = ''; cap = { img, url, x: 0, y: 0, z: 1, face: D.face };
    { const k = 480/Math.min(img.width, img.height), cv = document.createElement('canvas'); cv.width = img.width*k; cv.height = img.height*k; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); const b = V.locate(cv);
      if (b) { cap.z = Math.min(5, 480*.72/b.size); const q = 720/480*cap.z; cap.x = (cv.width/2-b.x-b.size/2)*q; cap.y = (cv.height/2-b.y-b.size/2)*q; } } if (check) check.res = null; refresh(); };
  img.onerror = () => { URL.revokeObjectURL(url); notice = L('这张图打不开，换一张 JPG 或 PNG 试试。', 'That image could not be opened. Try a JPG or PNG.'); refresh(); }; img.src = url; };
$('vfile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; closeCap(); notice = ''; if (check) check.res = null;
  const v = document.createElement('video'), url = URL.createObjectURL(f); v.muted = true; v.playsInline = true; v.preload = 'auto'; cap = { clip: 1, url, face: D.face }; const mine = cap; refresh();
  let on = false; v.onloadeddata = async () => { if (on || cap !== mine) return; on = true; await v.play().catch(() => {}); v.pause(); if (v.videoWidth) runClip(v); else v.onerror(); };
  v.onerror = () => { if (cap !== mine) return; closeCap(); notice = L('这段视频打不开。换成 MP4，或者改用拍照。', 'This video could not be opened. Try an MP4, or use photos.'); refresh(); }; v.src = url; v.load(); };
function useShot(given) {
  const r = Array.isArray(given) ? given : readNow(); if (!r) return;
  if (check) { check.res = judge(V.read(r, D.refs)); closeCap(); return guidePanel(); }
  const f = D.face; D.rgb[f] = r; const cs = V.read(r, null);
  notice = cs[4] !== f ? L(`中心看起来像${cname(cs[4])}色，这里应该拍${cname(f)}色中心的那一面。如果拍错了请重拍。`, `The centre looks ${cname(cs[4])}, but this should be the ${cname(f)} face. Retake it if that is wrong.`) : '';
  for (let i = 0; i < 9; i++) if (i !== 4) { D.entry[f*9+i] = cs[i]; delete D.edited[f*9+i]; }
  settle(cap.live);
  const wrong = cs[4] !== f; if (!wrong) { const n = nextEmpty(); if (n != null) { D.face = n; if (!cap.live) closeCap(); else cap.face = n; } else closeCap(); } else if (!cap.live) closeCap();
  save(); entry();
}
const nextEmpty = () => { const k = ORDER.indexOf(D.face); for (let i = 1; i <= 6; i++) { const f = ORDER[(k+i)%6]; if (D.entry.slice(f*9, f*9+9).some(c => c < 0)) return f; } return null; };

// ---------- actions ----------
const A = {
  go: v => { D.view = v; if (location.hash !== '#'+v) history.replaceState(null, '', '#'+v); closeCap(); check = null; notice = ''; msg = null; refresh(); top(); },
  basic: v => { D.basic = +v; msg = null; start(); top(); }, basicNext: () => { D.done['b'+D.basic] = 1; if (D.basic < X.basics.length-1) A.basic(D.basic+1); else { D.lesson = 'daisy'; caseNo = 0; A.go('learn'); } },
  kind: (v, b) => { press(b); S.set(C.SOLVED, { mask: M[v] }); }, demo: async v => { if (!S.busy()) { P.opt.hint = `${v}：${moveText(v)}`; bar(); await S.turn(v); } },
  plan: (v, b) => { press(b); const m = { cross: 'cross', f1: 'f1', f2: 'f2', oll: 'oll', solved: 'full' }[v]; S.set(DOWN, { mask: M[m] }); },
  six: () => { msg = null; load(C.SOLVED, C.parse("R U R' U' ".repeat(6)), { endText: L('6 遍，魔方回到原样！', 'Six passes, and it is solved again!') }); D.mine = false; D.speed = 2; play(); },
  level: v => { D.lv = +v; D.lesson = X.lessons.find(l => l.lv === +v).id; caseNo = 0; msg = null; learn(); }, lesson: v => { D.lesson = v; caseNo = 0; msg = null; learn(); top(); },
  case: (v, b) => { caseNo = +v; msg = null; press(b); loadCase(X.lessons.find(l => l.id === D.lesson)); },
  learned: () => { D.done[D.lesson] = 1; const n = nextLesson(X.lessons.find(l => l.id === D.lesson)); if (n) { D.lv = n.lv; A.lesson(n.id); } else A.go('solve'); },
  speed: v => { D.speed = +v; S.speed = D.speed; panel.querySelectorAll('[data-a=speed]').forEach(b => { const on = b.dataset.v === v; b.className = on ? 'main' : ''; b.setAttribute('aria-pressed', on); }); },
  jump: v => { msg = null; jump(+v); }, back: () => { msg = null; back(); }, play: () => { msg = null; play(); }, fwd: () => { msg = null; P.playing = false; fwd(); }, key: v => userMove(v),
  mode: () => { D.mine = !D.mine; msg = null; P.tok++; P.playing = false; S.finish(); showStep(); if (D.mine && P.i >= P.moves.length) jump(0); bar(); },
  face: v => { D.face = +v; notice = ''; if (cap) { if (cap.live) cap.face = D.face; else closeCap(); } entry(); }, brush: v => { D.brush = +v; panel.querySelectorAll('[data-a=brush]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  paint: v => { const i = D.face*9 + +v; D.entry[i] = D.brush; D.edited[i] = 1; entry(); }, nextFace: () => A.face(ORDER[(ORDER.indexOf(D.face)+1)%6]),
  clear: () => { const f = D.face; for (let i = 0; i < 9; i++) if (i !== 4) { D.entry[f*9+i] = -1; delete D.edited[f*9+i]; } delete D.rgb[f]; entry(); },
  clearAll: () => { D.entry = blankEntry(); D.edited = {}; D.rgb = {}; D.face = 2; notice = ''; entry(); },
  lv: v => { D.lv = +v; panel.querySelectorAll('[data-a=lv]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  solve: () => { const v = verdict(); if (!v.s) return; closeCap(); notice = ''; msg = null; D.mine = false; begin(v.s); guide(); top(); },
  example: () => { const s = C.run(C.SOLVED, C.scramble()); D.entry = s.map(C.col); D.edited = {}; D.rgb = {}; closeCap(); notice = ''; msg = null; begin(s); guide(); top(); },
  edit: () => { closeCap(); check = null; notice = ''; msg = null; D.guide = null; steps = []; A.clearAll(); top(); },
  stage: v => { closeCap(); check = null; msg = null; D.guide.k = steps.findIndex(s => s.stage === v); D.guide.i = 0; guide(); },
  toLesson: v => { D.lesson = v; D.lv = X.lessons.find(l => l.id === v).lv; caseNo = 0; A.go('learn'); },
  check: () => { P.playing = false; P.tok++; S.finish(); showStep(); bar(); startCheck(); S.faceView(check.face); guidePanel(); }, recheck: () => { check.res = null; check.n = 0; notice = ''; guidePanel(); },
  checkDone: () => { closeCap(); check = null; notice = ''; S.home(); guidePanel(); },
  live, photo: () => $('file').click(), video: () => $('vfile').click(), use: () => useShot(), mirror: () => { cap.mirror = !cap.mirror; refresh(); }, cancel: () => { closeCap(); refresh(); }
};
const press = b => b.parentNode.querySelectorAll('[aria-pressed]').forEach(x => x.setAttribute('aria-pressed', x === b));
const top = () => { panel.scrollTop = 0; if (innerWidth < 900) scrollTo(0, 0); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { A[b.dataset.a](b.dataset.v, b); save(); } });
$('lang').onclick = () => { D.lang ^= 1; msg = null; save(); refresh(); };
$('cam').onclick = () => { under = !under; under ? S.look(-.62, -.75) : S.home(); S.arrow(P.playing ? null : P.moves[P.i]); chrome(); };
let under = false;
function chrome() {
  document.documentElement.lang = D.lang ? 'en' : 'zh-CN'; $('lang').textContent = D.lang ? '中文' : 'English'; document.querySelector('[data-t=brand]').textContent = u('brand'); $('cam').textContent = under ? u('front') : u('under');
  $('nav').innerHTML = ['start', 'learn', 'solve'].map(k => `<button data-a="go" data-v="${k}"${D.view === k ? ' aria-current="page"' : ''}>${u('nav_'+k)}</button>`).join('');
}
function refresh() {
  under = false; chrome();
  if (D.view === 'solve') { if (D.guide) { if (check && steps.length) guidePanel(); else guide(); } else entry(); } else if (D.view === 'learn') learn(); else start();
  if (!S.ok) $('hint').textContent = L('这个浏览器没有开启 WebGL，3D 魔方无法显示。', 'WebGL is off in this browser, so the 3D cube cannot be shown.');
}
const route = () => { const h = location.hash.slice(1); if (['start', 'learn', 'solve'].includes(h) && h !== D.view) { D.view = h; closeCap(); check = null; } };
addEventListener('hashchange', () => { route(); refresh(); });
addEventListener('pagehide', camOff);
route(); refresh();
window.__app = { D, P, A, get steps() { return steps; }, get check() { return check; }, judge: c => judge(c) };
}
