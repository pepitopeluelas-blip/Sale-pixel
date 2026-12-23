// Videos de humor + promoción (Safe Pixel). Mundos 3D compartidos.
// Requiere three.min.js, logo-data.js, <video>-timeline.js y ../estilos/motor.js antes de este archivo.
const TEO = { skin: 0xc68a5a, shirt: 0xffffff, pants: 0x3a3a52, mustache: 0xdddddd, gray: 0xcfcfcf, glasses: true, sleeves: true, apron: ['ABARROTES', 'DON TEO'], apronColor: '#1e8449' };
const COMPA = { skin: 0xb87a4e, shirt: 0xe67e22, pants: 0x2c3e50, cap: 0xc0392b, mustache: 0x2a1a10, sleeves: true };
const PRIMO = { skin: 0xd99a6c, shirt: 0xffffff, pants: 0x2c2c3a, mustache: 0x2a1a10, hair: 0x1a1a1a, sleeves: true, apron: ['TACOS', 'EL PRIMO'], apronColor: '#c1121f' };
const CLIENTA = { skin: 0xe0a882, shirt: 0x00b4d8, pants: 0x1f3a93, hair: 0x1a0f0a, ponytail: true, lashes: true, lips: 0xc2185b, earrings: true };
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const camAt = (c, p, l) => { c.position.set(p[0], p[1], p[2]); c.lookAt(l[0], l[1], l[2]); };
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// Teléfono en la mano derecha con pantalla dibujable
function phoneIn(K, p, draw) {
  const T = ctex(240, 420); const g = new THREE.Group(); g.position.set(0, -1.38, .28); g.rotation.x = 1.1; p.armR.add(g);
  K.add(new THREE.BoxGeometry(.34, .6, .05), 0x111111, 0, 0, 0, g, false);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(.3, .54), new THREE.MeshBasicMaterial({ map: T.t, toneMapped: false })); sc.position.z = .03; sc.userData.noOut = true; g.add(sc);
  return { g, draw(t, s) { draw(T.c, t, s); T.t.needsUpdate = true; } };
}

// Libreta del fiado
function libreta(K, p, wet) {
  const T = ctex(600, 440); STATIC.push(() => { const c = T.c; c.fillStyle = '#fffbe6'; c.fillRect(0, 0, 600, 440); c.strokeStyle = '#9ec5ff'; c.lineWidth = 3; for (let y = 60; y < 440; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(600, y); c.stroke(); }
    c.strokeStyle = '#ff6b6b'; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, 440); c.stroke();
    ['Doña Mary  $ ??', 'El Compa  fiado', 'Lupe  ¿pagó?', 'refrescos  5̶ 3?', 'Don Pepe  …'].forEach((s, i) => txt(c, s, 90, 40 + i * 84, '700 44px "Comic Sans MS", Fredoka', ['#1a3c8f', '#c0392b', '#1a3c8f', '#c0392b', '#555'][i]));
    if (wet) { c.fillStyle = '#6fa8ff55'; [[420, 250, 120], [200, 330, 90], [480, 90, 70]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); }
    T.t.needsUpdate = true; });
  const g = new THREE.Group(); p.add(g); K.add(new THREE.BoxGeometry(1.62, 1.2, .06), 0x2b4a8f, 0, 0, -.04, g, false);
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshBasicMaterial({ map: T.t, toneMapped: false })); pg.userData.noOut = true; g.add(pg); return g;
}

// MUNDO: objeto brillando sobre un pedestal rojo (la presentación "épica")
function worldPedestal(kind) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0204);
  const K = Object.assign(mk(scene, 'neon'), { scene }); const { add } = K;
  scene.add(new THREE.HemisphereLight(0xffd7b0, 0x200008, .6));
  const top = new THREE.PointLight(0xffc27a, 2.2, 30); top.position.set(0, 9, 5); scene.add(top);
  const rim = new THREE.PointLight(0xff2a2a, 1.6, 20); rim.position.set(0, 2, -4); scene.add(rim);
  const R = ctex(1024, 1024); STATIC.push(() => { const c = R.c; const g = c.createRadialGradient(512, 512, 10, 512, 512, 512); g.addColorStop(0, '#ffb347'); g.addColorStop(.35, '#c1121f88'); g.addColorStop(1, '#00000000'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
    c.translate(512, 512); for (let i = 0; i < 18; i++) { c.rotate(Math.PI / 9); c.fillStyle = '#ffd27a22'; c.beginPath(); c.moveTo(0, 0); c.lineTo(600, -50); c.lineTo(600, 50); c.fill(); } R.t.needsUpdate = true; });
  const rays = add(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: R.t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 4.4, -5, scene, false);
  add(new THREE.CylinderGeometry(2.3, 2.5, 2.6, 48), 0xb3001b, 0, 1.3, 0); const rimG = add(new THREE.TorusGeometry(2.32, .1, 12, 64), 0xffc94d, 0, 2.62, 0); rimG.rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(2.0, 2.0, .06, 48), 0xff4d4d, 0, 2.65, 0, scene, false);
  const obj = new THREE.Group(); obj.position.set(0, 4.0, 0); scene.add(obj);
  let PH = null;
  if (kind === 'libreta') { const nb = libreta(K, obj); nb.scale.setScalar(1.9); nb.rotation.x = -.35; }
  else { add(new THREE.BoxGeometry(1.7, 3.2, .16), 0x111111, 0, 0, 0, obj); const T = ctex(480, 900); PH = T;
    const sc = add(new THREE.PlaneGeometry(1.5, 2.9), new THREE.MeshBasicMaterial({ map: T.t, toneMapped: false }), 0, 0, .09, obj, false); sc.userData.noOut = true; }
  const bok = []; for (let i = 0; i < 40; i++) { const m = add(new THREE.SphereGeometry(.06 + rnd(i) * .1, 8, 6), new THREE.MeshBasicMaterial({ color: i % 3 ? 0xffc27a : 0xff6b6b, transparent: true, opacity: .8 }), 0, 0, 0, scene, false); m.userData = { x: (rnd(i + 3) - .5) * 14, y: rnd(i + 7) * 9, z: (rnd(i + 11) - .5) * 6, s: .2 + rnd(i + 13) * .5 }; bok.push(m); }
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 100);
  const st = { start: 0 };
  return { scene, cam, st, PH, update(t) {
    const lt = t - st.start;
    camAt(cam, [Math.sin(lt * .25) * 1.2, lerp(5.2, 4.6, ease(lt / 8)), lerp(15.5, 11.5, ease(lt / 8))], [0, 3.7, 0]);
    obj.rotation.y = Math.sin(lt * 1.2) * .35; obj.position.y = 4.1 + Math.sin(lt * 2) * .12;
    rays.rotation.z = lt * .15; top.intensity = 2.2 + Math.sin(lt * 5) * .2;
    bok.forEach(m => { const u = m.userData; m.position.set(u.x, (u.y + lt * u.s) % 9, u.z); });
    if (PH && st.draw) { st.draw(PH.c, lt); PH.t.needsUpdate = true; }
  } };
}

// Fachada de negocio con letrero
function shop(K, x, o) {
  const { add } = K; const w = o.w || 4.6;
  add(new THREE.BoxGeometry(w, 5.8, .8), o.col, x, 2.9, -1.9);
  add(new THREE.BoxGeometry(w + .1, .3, 1.0), o.trim || 0xffffff, x, 5.85, -1.8);
  const S = ctex(1200, 280); STATIC.push(() => { const c = S.c; c.clearRect(0, 0, 1200, 280); rr(c, 8, 8, 1184, 264, 40); c.fillStyle = o.sbg; c.fill(); c.lineWidth = 14; c.strokeStyle = o.sbd || '#fff'; c.stroke(); txt(c, o.name, 600, 145, `700 ${o.fs || 120}px Fredoka`, o.sfg || '#fff', 'center'); S.t.needsUpdate = true; });
  add(new THREE.PlaneGeometry(w - .5, (w - .5) * 280 / 1200), new THREE.MeshStandardMaterial({ map: S.t, emissive: 0xffffff, emissiveMap: S.t, emissiveIntensity: .45 }), x, 4.55, -1.48, K.scene, false);
  if (o.open) { add(new THREE.BoxGeometry(w - 1.0, 3.0, .1), 0x2a1d14, x, 1.9, -1.47, K.scene, false);
    const l = new THREE.PointLight(0xffd59a, 1.1, 6); l.position.set(x, 3.2, -.6); K.scene.add(l);
    add(new THREE.BoxGeometry(w - .8, 1.3, .9), o.counter || 0x1e8449, x, .65, -.2); add(new THREE.BoxGeometry(w - .6, .12, 1.1), 0xfff6d8, x, 1.36, -.2); }
  else { const SH = ctex(400, 400); STATIC.push(() => { const c = SH.c; c.fillStyle = '#8d99ae'; c.fillRect(0, 0, 400, 400); c.fillStyle = '#6c7a91'; for (let y = 0; y < 400; y += 22) c.fillRect(0, y, 400, 5); if (o.shut) txt(c, o.shut, 200, 200, '700 46px Inter', '#c1121f', 'center'); SH.t.needsUpdate = true; });
    add(new THREE.PlaneGeometry(w - 1.0, 3.0), new THREE.MeshStandardMaterial({ map: SH.t }), x, 1.9, -1.48, K.scene, false); }
}

// MUNDO: la calle de noche (o de día)
function worldStreet(o) {
  const scene = new THREE.Scene(); const day = !!o.day; scene.background = new THREE.Color(day ? 0x9fd3ff : 0x0d1430); scene.fog = new THREE.Fog(day ? 0x9fd3ff : 0x0d1430, 26, 60);
  const K = Object.assign(mk(scene, 'warm'), { scene }); const { add } = K;
  scene.add(new THREE.HemisphereLight(day ? 0xffffff : 0x8fa6ff, day ? 0x6b5b4b : 0x221a2a, day ? .95 : .42));
  const moon = new THREE.DirectionalLight(day ? 0xffffff : 0x9fb4ff, day ? .75 : .35); moon.position.set(-5, 12, 9); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 12, bottom: -6 }); scene.add(moon);
  const road = add(new THREE.PlaneGeometry(90, 30), 0x2b2b33, 0, 0, 12, scene, false); road.rotation.x = -Math.PI / 2;
  add(new THREE.BoxGeometry(90, .25, 2.6), 0xb8b2a6, 0, .12, -.4, scene, false);
  add(new THREE.BoxGeometry(90, .25, 2.6), 0xb8b2a6, 0, .12, 12.4, scene, false);
  for (let i = -20; i <= 20; i++) add(new THREE.BoxGeometry(1.4, .02, .18), new THREE.MeshBasicMaterial({ color: 0xffe08a }), i * 2.6, .02, 6, scene, false);
  (o.shops || []).forEach(s => shop(K, s.x, s));
  // fachadas de enfrente (para cuando la cámara voltea)
  (o.front || []).forEach(s => { const g = new THREE.Group(); g.position.set(0, 0, 13.6); g.rotation.y = Math.PI; scene.add(g); const K2 = Object.assign({}, K, { scene: g, add: (geo, mat, x, y, z, p = g, sh = true) => add(geo, mat, x, y, z, p, sh) }); shop(K2, s.x, s); });
  [-7, 7].forEach(x => { add(new THREE.CylinderGeometry(.08, .1, 6, 8), 0x333333, x, 3, .6, scene, false); add(new THREE.BoxGeometry(1.2, .15, .3), 0x333333, x + .5, 6, .6, scene, false);
    add(new THREE.SphereGeometry(.22, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff1c1 }), x + 1, 5.85, .6, scene, false); if (!day) { const l = new THREE.PointLight(0xffc27a, 1.7, 16); l.position.set(x + 1, 5.6, 1.5); scene.add(l); } });
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 120);
  return { scene, cam, K, st: {}, update(t) { this.u && this.u(t); } };
}

// Capa HTML: etiquetas que aparecen y desaparecen (data-a, data-b en segundos)
function overlays(t) {
  document.querySelectorAll('[data-a]').forEach(el => { const a = +el.dataset.a, b = +(el.dataset.b || 999);
    const k = back(prog(t, a, .3)), out = prog(t, b, .2); const on = t >= a && t < b + .2;
    el.style.opacity = on ? Math.min(1, k * 1.5) * (1 - out) : 0; el.style.transform = (el.dataset.tr || '') + ` scale(${on ? Math.max(.01, k) * (1 - out * .3) : .01})`; });
}
