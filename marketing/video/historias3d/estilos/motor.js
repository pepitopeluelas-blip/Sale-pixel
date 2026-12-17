const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), prog = (t, a, d = .5) => clamp((t - a) / d), lerp = (a, b, k) => a + (b - a) * k;
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = x => { x = clamp(x); const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function txt(c, s, x, y, f, col, al = 'left') { c.font = f; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function ctex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return { cv, c: cv.getContext('2d'), t, w, h }; }
const logo = new Image(); logo.src = window.LOGO_SP;
const STATIC = []; let staticDone = false; // texturas con letra Fredoka: se dibujan cuando ya cargó la fuente


// ---------- Subtítulos (window.SPK = {clave:[nombre,color]}, window.END = inicio del cierre) ----------
const CH = [];
TL.forEach((l, li) => { for (let i = 0; i < l.w.length; i += 3) { const g = l.w.slice(i, i + 3);
  if (g.length === 1 && i) { const p = CH[CH.length - 1]; p.w.push(g[0]); p.b = g[0][2]; continue; } CH.push({ s: l.s, a: g[0][1], b: g[g.length - 1][2], w: g, li }); } });
const kara = document.getElementById('kara'), who = document.getElementById('who'); let lastC = -1;
function karaoke(t) {
  const i = CH.findIndex((c, j) => t >= c.a - .08 && t < (CH[j + 1] ? Math.min(CH[j + 1].a - .08, c.b + .45) : c.b + .5));
  const hide = t > END - .05;
  const key = hide ? -2 : i;
  if (key !== lastC) { kara.innerHTML = i < 0 || hide ? '' : CH[i].w.map(x => `<span>${x[0]}</span>`).join('');
    who.innerHTML = i < 0 || hide ? '' : `<span style="background:${SPK[CH[i].s][1]}">${SPK[CH[i].s][0]}</span>`; lastC = key; }
  if (i >= 0 && !hide) [...kara.children].forEach((s, k) => { const on = t >= CH[i].w[k][1] && t < CH[i].w[k][2] + .06; s.classList.toggle('on', on); s.style.color = on ? SPK[CH[i].s][1] : ''; });
}
// window.CUT = [segundo, duración]: tramo recortado del audio; las escenas lo saltan (los mundos usan tiempo visual)
let RT = 0; const VT = t => window.CUT && t >= CUT[0] ? t + CUT[1] : t;
const talking = (t, s) => TL.some(l => l.s === s && l.w.some(w => RT >= w[1] && RT < w[2]));
// ---------- Render ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Estilos de material
const grad = (() => { const d = new Uint8Array([70, 160, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.LuminanceFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const STY = {
  warm: c => new THREE.MeshStandardMaterial({ color: c, roughness: .8 }),
  clay: c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 }),
  toon: c => new THREE.MeshToonMaterial({ color: c, gradientMap: grad }),
  neon: c => new THREE.MeshStandardMaterial({ color: c, roughness: .35, metalness: .2 }),
  holo: c => new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }),
};
function mk(scene, sty) {
  const M = STY[sty];
  const add = (geo, mat, x, y, z, p = scene, sh = true) => { const m = new THREE.Mesh(geo, typeof mat === 'number' ? M(mat) : mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; p.add(m); return m; };
  return { M, add };
}
// Contorno negro (casco invertido) para el estilo cómic
function outline(root, w = .045) { const list = []; root.traverse(o => { if (o.isMesh && !o.userData.noOut) list.push(o); });
  list.forEach(o => { const m = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.BackSide })); m.scale.setScalar(1 + w / Math.max(.15, o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere.radius))); m.userData.noOut = true; o.add(m); }); }

// ---------- Personajes ----------
function person(K, o) {
  const { M, add } = K; const g = new THREE.Group();
  const skin = M(o.skin), shirt = M(o.shirt), pants = M(o.pants), blk = M(0x161616), wht = M(0xffffff);
  [-1, 1].forEach(s => add(new THREE.CylinderGeometry(.26, .24, 1.3, 20), pants, s * .32, .65, 0, g));
  add(new THREE.CylinderGeometry(.72, .85, 1.7, 32), shirt, 0, 2.05, 0, g);
  add(new THREE.SphereGeometry(.72, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), shirt, 0, 2.9, 0, g);
  if (o.apron) { const A = ctex(800, 520), c = A.c; STATIC.push(() => { c.fillStyle = o.apronColor; c.fillRect(0, 0, 800, 520); txt(c, o.apron[0], 400, 130, '700 78px Fredoka', '#fff', 'center'); txt(c, o.apron[1], 400, 225, '700 92px Fredoka', '#ffd21f', 'center'); A.t.needsUpdate = true; });
    const am = o.flat ? new THREE.MeshToonMaterial({ map: A.t, gradientMap: grad, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ map: A.t, roughness: .8, side: THREE.DoubleSide });
    add(new THREE.CylinderGeometry(.74, .87, 1.45, 32, 1, true, -1.05, 2.1), am, 0, 2.0, 0, g).userData.noOut = true; }
  const arm = s => { const p = new THREE.Group(); p.position.set(s * .8, 2.72, 0); g.add(p);
    add(new THREE.SphereGeometry(.24, 16, 12), shirt, 0, 0, 0, p); add(new THREE.CylinderGeometry(.2, .18, 1.25, 16), o.sleeves ? shirt : skin, 0, -.62, 0, p);
    add(new THREE.SphereGeometry(.27, 16, 12), skin, 0, -1.3, 0, p); p.rotation.z = s * .18; return p; };
  const armL = arm(-1), armR = arm(1);
  const head = new THREE.Group(); head.position.set(0, 3.6, 0); g.add(head);
  add(new THREE.CylinderGeometry(.25, .3, .3, 16), skin, 0, -.55, 0, head);
  add(new THREE.SphereGeometry(.82, 40, 28), skin, 0, 0, 0, head).scale.set(1, 1.03, .95);
  [-1, 1].forEach(s => add(new THREE.SphereGeometry(.17, 16, 12), skin, s * .8, 0, 0, head));
  const eyes = new THREE.Group(); head.add(eyes);
  [-1, 1].forEach(s => { add(new THREE.SphereGeometry(.2, 24, 16), wht, s * .27, .16, .66, eyes, false).scale.set(1, 1.15, .55); add(new THREE.SphereGeometry(.095, 16, 12), blk, s * .27, .13, .77, eyes, false).userData.noOut = true; });
  const brows = [-1, 1].map(s => { const b = add(new THREE.BoxGeometry(.34, .09, .08), o.brow || 0x161616, s * .27, .47, .7, head, false); b.userData.s = s; b.userData.noOut = true; return b; });
  add(new THREE.SphereGeometry(.16, 20, 14), o.nose || 0xe0855a, 0, -.03, .8, head);
  [-1, 1].forEach(s => { const k = add(new THREE.SphereGeometry(.17, 16, 12), 0xf39b9b, s * .5, -.14, .6, head, false); k.scale.set(1, .7, .3); k.userData.noOut = true; });
  if (o.mustache) [-1, 1].forEach(s => { const m = add(new THREE.SphereGeometry(.2, 20, 14), o.mustache, s * .19, -.24, .74, head, false); m.scale.set(1.35, .55, .6); m.rotation.z = s * .35; });
  const mouth = add(new THREE.SphereGeometry(.16, 20, 14), o.lips || 0x5a1a1a, 0, -.42, .7, head, false); mouth.scale.set(1, .25, .5); mouth.userData.noOut = true;
  if (o.lashes) [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const l = add(new THREE.BoxGeometry(.03, .12, .03), blk, s * (.2 + k * .08), .38, .7, head, false); l.rotation.z = s * (-.5 + k * .35); l.userData.noOut = true; } });
  if (o.earrings) [-1, 1].forEach(s => add(new THREE.SphereGeometry(.08, 12, 8), 0xffc928, s * .82, -.22, .05, head, false));
  if (o.chef) { add(new THREE.CylinderGeometry(.6, .56, .7, 32), wht, 0, .85, -.05, head); [[-.32, 0], [.32, 0], [0, .1], [0, -.25]].forEach(([x, z]) => add(new THREE.SphereGeometry(.42, 20, 14), wht, x, 1.32, z - .05, head)); }
  if (o.hair) { add(new THREE.SphereGeometry(.88, 32, 20), o.hair, 0, .12, -.16, head);
    if (o.ponytail) { const p = add(new THREE.SphereGeometry(.3, 16, 12), o.hair, 0, .25, -.98, head); p.scale.set(1, 1.7, 1); }
    const b = add(new THREE.SphereGeometry(.84, 32, 16, 0, Math.PI * 2, 0, .9), o.hair, 0, .1, .05, head); b.rotation.x = -.25; }
  if (o.gray) [-1, 1].forEach(s => add(new THREE.SphereGeometry(.3, 16, 12), o.gray, s * .72, .25, -.2, head));
  if (o.bun) { const b = add(new THREE.SphereGeometry(.38, 20, 14), o.hair, 0, .78, -.35, head); }
  if (o.cap) { add(new THREE.SphereGeometry(.86, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), o.cap, 0, .22, 0, head); const br = add(new THREE.CylinderGeometry(.55, .55, .06, 24, 1, false, 0, Math.PI), o.cap, 0, .26, .55, head); br.rotation.y = Math.PI / 2 + Math.PI / 2; }
  if (o.glasses) [-1, 1].forEach(s => { const r = add(new THREE.TorusGeometry(.2, .035, 8, 24), 0x111111, s * .27, .15, .8, head, false); r.userData.noOut = true; });
  return { g, head, armL, armR, eyes, brows, mouth };
}
function pose(p, t, k, spk) {
  const { sad = 0, wave = 0, thumbs = 0, point = 0, look = 0, shock = 0, phone = 0, jump = 0, proud = 0, cross = 0, sleep = 0, scratch = 0 } = k;
  p.g.position.y = (p.baseY || 0) + Math.abs(Math.sin(t * 7)) * .35 * jump + Math.sin(t * 2.2) * .03;
  p.g.rotation.y = (p.baseRotY || 0) + Math.sin(t * .6) * .05;
  p.head.rotation.set(sad * .25 + Math.sin(t * 1.3) * .03 - phone * .35 - shock * .1 + sleep * .35, Math.sin(t * .9) * .12 + look, Math.sin(t * 1.1) * .03 + sleep * .35 + scratch * Math.sin(t * 3) * .12);
  p.eyes.scale.set(1 + shock * .35, (sleep > .5 ? .08 : ((t % 3.1) < .12 ? .1 : 1)) * (1 + shock * .5), 1);
  p.brows.forEach(b => { b.rotation.z = -b.userData.s * sad * .4 + b.userData.s * (proud * .2) + b.userData.s * scratch * .3; b.position.y = .48 + shock * .14 + proud * .05; });
  const open = spk ? .5 + .5 * Math.abs(Math.sin(t * 17)) : 0;
  p.mouth.scale.set(1 - sad * .3 + shock * .1, .22 + open * .7 + shock * 1.1, .5);
  p.armR.rotation.z = lerp(.18, 2.55 + Math.sin(t * 9) * .3, ease(wave)) + thumbs * 2.0 + proud * 2.4 + scratch * 2.7 - cross * .55; p.armR.rotation.x = -thumbs * .6 - phone * 1.25 - cross * 1.3 - scratch * .3;
  p.armL.rotation.z = -.18 - point * 1.4 - shock * 2.4 - jump * 2.2 + cross * .7; p.armL.rotation.x = -point * .9 - sad * .4 - phone * 1.1 - cross * 1.3;
}
// Burbuja / etiqueta de texto en un plano
function label(K, s, o = {}) { const w = o.w || 700, h = o.h || 180; const T = ctex(w, h);
  STATIC.push(() => { const c = T.c; c.clearRect(0, 0, w, h); rr(c, 8, 8, w - 16, h - 16, o.r || 50); c.fillStyle = o.bg || '#fff'; c.fill(); c.lineWidth = 12; c.strokeStyle = o.bd || '#111'; c.stroke(); txt(c, s, w / 2, h / 2 + 4, o.f || '700 70px Fredoka', o.col || '#111', 'center'); T.t.needsUpdate = true; });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 250 * (o.s || 1), h / 250 * (o.s || 1)), new THREE.MeshBasicMaterial({ map: T.t, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.userData.noOut = true; m.renderOrder = 5; K.scene.add(m); return m; }
const popIn = (m, t, a, d = .35, s = 1) => { const k = back(prog(t, a, d)); m.visible = k > .02; m.scale.setScalar(Math.max(.01, k) * s); return k; };
function confetti(K, n = 90) { const arr = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.14, .22), new THREE.MeshBasicMaterial({ color: [0xffd21f, 0xff6fb5, 0x2ee6a6, 0x3fa9ff][i % 4], side: THREE.DoubleSide })); K.scene.add(m); m.userData = { x: (Math.random() - .5) * 12, z: Math.random() * 3 - 1, sp: .8 + Math.random(), ph: Math.random() * 6 }; m.visible = false; arr.push(m); }
  return t0 => t => arr.forEach(m => { const u = m.userData, ct = t - t0; m.visible = ct > 0; if (ct > 0) { m.position.set(u.x, 9 - ((ct * u.sp * 2.2) % 9), u.z); m.rotation.set(ct * 3 + u.ph, ct * 2, u.ph); } }); }
// Fondo de rayos cómic en canvas
function rays(c, t, a, b) { c.fillStyle = a; c.fillRect(0, 0, 1080, 1920); c.save(); c.translate(540, 820); c.rotate(t * .25); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); c.fillStyle = i % 2 ? b : a; c.beginPath(); c.moveTo(0, 0); c.lineTo(1400, -120); c.lineTo(1400, 120); c.fill(); } c.restore();
  c.fillStyle = '#0003'; for (let y = 0; y < 1920; y += 26) for (let x = (y / 26 % 2) * 13; x < 1080; x += 26) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } }
function crowd(K, n = 6) { const cols = [0x2e86de, 0x27ae60, 0xf39c12, 0x8e44ad, 0x16a085, 0xe74c3c];
  return cols.slice(0, n).map((c, i) => { const p = person(K, { skin: [0xd99a6c, 0xc68a5a, 0xf0c09a][i % 3], shirt: c, pants: 0x333344, hair: i % 2 ? 0x1a1a1a : undefined, mustache: i % 3 === 0 ? 0x222222 : undefined }); p.g.scale.setScalar(.75); K.scene.add(p.g); return p; }); }
// Escenas: SCN = [[inicio, mundo], ..., [END, null]]
function motorRun(SCN, last) {
  const wipeC = document.getElementById('wipe').getContext('2d');
  const wipe = t => { wipeC.clearRect(0, 0, 1080, 1920); for (let i = 1; i < SCN.length - 1; i++) { const d = t - SCN[i][0]; if (d > -.22 && d < .22) { const k = 1 - Math.abs(d) / .22;
    wipeC.fillStyle = (window.WIPE || ['#ffd21f', '#ff2e88', '#2ee6a6', '#7b2cff', '#00e5ff', '#ff6b35', '#ffd21f'])[i % (window.WIPE || [0,0,0,0,0,0,0]).length]; wipeC.beginPath(); wipeC.arc(540, 960, k * 1300, 0, 7); wipeC.fill(); } } };
  window.seek = t => {
    if (!staticDone) { STATIC.forEach(f => f()); staticDone = document.fonts.check('700 40px Fredoka'); }
    RT = t; karaoke(t); const rt = t; t = VT(t); wipe(t);
    let i = 0; while (i < SCN.length - 1 && t >= SCN[i + 1][0]) i++;
    const w = SCN[i][1] || last; const tt = SCN[i][1] ? t : VT(END - .05); w.update(tt); renderer.render(w.scene, w.cam);
    const el = document.getElementById('end'); el.style.opacity = ease(prog(rt, END, .45)); el.style.transform = `scale(${.92 + .08 * back(prog(rt, END, .6))})`;
  };
  const go = () => window.seek(0); if (logo.complete) go(); else logo.onload = go;
}
