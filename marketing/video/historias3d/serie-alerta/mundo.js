// Serie "LA ALERTA" (ficción, Safe Pixel) — mundos 3D compartidos por los capítulos.
// Requiere three.min.js, logo-data.js, capN-timeline.js y ../estilos/motor.js antes de este archivo.
const DANI = { skin: 0xd9a074, shirt: 0x2b2d42, pants: 0x3a4a6b, hair: 0x1a1a1a, glasses: true, sleeves: true, nose: 0xd48c63 };
const LUPITA = { skin: 0xe0a882, shirt: 0xe63946, pants: 0x222233, hair: 0x3b1f0f, ponytail: true, lashes: true, lips: 0xc2185b, apron: ['SÚPER', 'LA ESQUINA'], apronColor: '#c1121f' };
const CHUY = { skin: 0xc68a5a, shirt: 0xffffff, pants: 0x2c2c3a, mustache: 0x2a1a10, gray: 0x9a9a9a, sleeves: true, apron: ['GERENTE', 'DON CHUY'], apronColor: '#1d3557' };
const TONO = { skin: 0xb87a4e, shirt: 0x2d6a4f, pants: 0x1b1b1b, cap: 0x111111, sleeves: true };
const GC = [0xe74c3c, 0xf39c12, 0x27ae60, 0x2e86de, 0x8e44ad, 0xf1c40f, 0xff6fb5];
const fmt = s => { s = Math.max(0, s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// Pixel misterioso: cuadrito brillante con brillo
function drawPixel(c, x, y, s, t, col = '#00e5ff') {
  c.save(); c.shadowColor = col; c.shadowBlur = 40 + Math.sin(t * 6) * 15; c.fillStyle = col; c.fillRect(x - s / 2, y - s / 2, s, s);
  c.shadowBlur = 0; c.fillStyle = '#ffffffcc'; c.fillRect(x - s / 2 + s * .12, y - s / 2 + s * .12, s * .28, s * .28); c.restore();
}

// Teléfono que se puede poner en la mano derecha
function phoneIn(K, p) {
  const T = ctex(240, 420); const g = new THREE.Group(); g.position.set(0, -1.38, .28); g.rotation.x = 1.1; p.armR.add(g);
  K.add(new THREE.BoxGeometry(.34, .6, .05), 0x111111, 0, 0, 0, g, false);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(.3, .54), new THREE.MeshBasicMaterial({ map: T.t, toneMapped: false })); sc.position.z = .03; sc.userData.noOut = true; g.add(sc);
  return { g, draw(t, on) { const c = T.c; c.fillStyle = on ? (Math.floor(t * 4) % 2 ? '#c1121f' : '#2a0005') : '#1b263b'; c.fillRect(0, 0, 240, 420);
    if (on) { drawPixel(c, 120, 170, 70, t, '#00e5ff'); txt(c, 'ALERTA', 120, 300, '700 44px Inter', '#fff', 'center'); } else txt(c, '12:04', 120, 140, '700 50px Inter', '#fff', 'center');
    T.t.needsUpdate = true; } };
}

// MUNDO: el supermercado
function worldSuper() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xdfe9f3); scene.fog = new THREE.Fog(0xdfe9f3, 22, 50);
  const K = Object.assign(mk(scene, 'warm'), { scene }); const { add } = K;
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8899aa, .95); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, .65); sun.position.set(4, 10, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -4 }); scene.add(sun);
  const red = new THREE.PointLight(0xff1a1a, 0, 26); red.position.set(0, 7, 3); scene.add(red);
  // piso de mosaico
  const FT = ctex(512, 512); STATIC.push(() => { const c = FT.c; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#f2f2f2' : '#cfd8dc'; c.fillRect(x * 64, y * 64, 64, 64); } FT.t.needsUpdate = true; });
  FT.t.wrapS = FT.t.wrapT = THREE.RepeatWrapping; FT.t.repeat.set(10, 10);
  const fl = add(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: FT.t, roughness: .5 }), 0, 0, 0, scene, false); fl.rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(80, 30), 0xf7f3e8, 0, 12, -7, scene, false);
  // letrero
  const SG = ctex(1600, 360); STATIC.push(() => { const c = SG.c; c.clearRect(0, 0, 1600, 360); rr(c, 10, 10, 1580, 340, 60); c.fillStyle = '#c1121f'; c.fill(); c.lineWidth = 16; c.strokeStyle = '#ffd21f'; c.stroke(); txt(c, '🛒 SÚPER LA ESQUINA', 800, 185, '700 140px Fredoka', '#fff', 'center'); SG.t.needsUpdate = true; });
  const sign = add(new THREE.PlaneGeometry(6.4, 1.44), new THREE.MeshStandardMaterial({ map: SG.t, roughness: .6, emissive: 0x000000 }), 0, 8.6, -6.9, scene, false);
  // lámparas del techo
  const lamps = []; for (let i = -2; i <= 2; i++) for (let j = 0; j < 2; j++) lamps.push(add(new THREE.BoxGeometry(2.4, .12, .4), new THREE.MeshBasicMaterial({ color: 0xffffff }), i * 3.6, 10.5, -4 + j * 4, scene, false));
  // anaqueles
  const goods = [];
  [-5.5, 0, 5.5].forEach((x, a) => { add(new THREE.BoxGeometry(4.4, 5.2, 1.2), 0x90a4ae, x, 2.6, -5.6); for (let r = 0; r < 4; r++) { add(new THREE.BoxGeometry(4.5, .1, 1.3), 0x607d8b, x, .6 + r * 1.25, -5.0, scene, false);
    for (let k = 0; k < 8; k++) goods.push(add(k % 2 ? new THREE.BoxGeometry(.38, .6, .35) : new THREE.CylinderGeometry(.16, .16, .55, 12), GC[(k + r + a) % 7], x - 1.85 + k * .53, .95 + r * 1.25, -4.85, scene, false)); } });
  // caja registradora y mostrador
  add(new THREE.BoxGeometry(5.2, 1.3, 1.4), 0x37474f, .6, .65, 0); const belt = add(new THREE.BoxGeometry(4.2, .08, 1.1), 0x111111, 0, 1.34, 0, scene, false);
  const prods = []; for (let k = 0; k < 5; k++) prods.push(add(k % 2 ? new THREE.BoxGeometry(.4, .55, .34) : new THREE.CylinderGeometry(.16, .16, .5, 12), GC[k], -1.6 + k * .55, 1.66, 0, scene, false));
  add(new THREE.BoxGeometry(.9, .5, .7), 0x263238, 2.4, 1.55, .1);
  const RG = ctex(640, 400);
  const screen = add(new THREE.PlaneGeometry(1.3, .82), new THREE.MeshBasicMaterial({ map: RG.t, toneMapped: false }), 2.4, 2.35, .36, scene, false);
  add(new THREE.BoxGeometry(1.4, .92, .1), 0x111111, 2.4, 2.35, .24, scene, false);
  const NUM = ctex(200, 200); STATIC.push(() => { const c = NUM.c; c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(100, 100, 96, 0, 7); c.fill(); txt(c, '3', 100, 108, '700 140px Fredoka', '#111', 'center'); NUM.t.needsUpdate = true; });
  add(new THREE.CylinderGeometry(.05, .05, 2.2, 8), 0x888888, 3.4, 2.4, -.5, scene, false); add(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ map: NUM.t, transparent: true }), 3.4, 3.9, -.48, scene, false);
  // personajes
  const dani = person(K, DANI); dani.g.position.set(-1.1, 0, 2.3); dani.baseRotY = .35; scene.add(dani.g); const dph = phoneIn(K, dani);
  const lupita = person(K, LUPITA); lupita.g.position.set(1.6, 0, -1.4); lupita.baseRotY = -.25; scene.add(lupita.g); const lph = phoneIn(K, lupita);
  const chuy = person(K, CHUY); chuy.g.position.set(-4.4, 0, -1.6); chuy.baseRotY = .5; scene.add(chuy.g);
  const tono = person(K, TONO); tono.g.position.set(-3.6, 0, 3.0); tono.baseRotY = 1.0; tono.g.scale.setScalar(.92); scene.add(tono.g); tono.g.visible = false;
  const cr = crowd(K, 6); cr.forEach((p, i) => { p.g.position.set(-7 + i * 2.6, 0, -2.6 - (i % 2) * .8); p.baseRotY = (i % 2 ? -1 : 1) * .6; });
  const crPh = cr.map(p => phoneIn(K, p));
  // laptop de Dani
  const LP = ctex(640, 420); const lap = new THREE.Group(); scene.add(lap); lap.visible = false;
  add(new THREE.BoxGeometry(1.3, .06, .9), 0x9e9e9e, 0, 0, 0, lap, false); const lid = new THREE.Group(); lid.position.set(0, .03, -.45); lap.add(lid);
  add(new THREE.BoxGeometry(1.3, .85, .05), 0x9e9e9e, 0, .42, 0, lid, false); const lsc = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .76), new THREE.MeshBasicMaterial({ map: LP.t, toneMapped: false })); lsc.position.set(0, .42, .03); lid.add(lsc); lid.rotation.x = -.25;
  // tarjeta con el pixel (cap. 2)
  const CD = ctex(500, 300); STATIC.push(() => {});
  const card = add(new THREE.PlaneGeometry(1.0, .6), new THREE.MeshBasicMaterial({ map: CD.t, toneMapped: false, side: THREE.DoubleSide }), -2.2, .02, 3.2, scene, false); card.rotation.x = -Math.PI / 2; card.rotation.z = .4; card.visible = false;
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 120);
  const st = { alert: -1, dead: -1, msg: -1, clock: 47 * 60, clockAt: 0 };
  function screens(t) {
    if (st.custom) { st.custom(RG.c, LP.c, t); RG.t.needsUpdate = true; LP.t.needsUpdate = true; return; }
    let c = RG.c; const dead = st.dead >= 0 && t >= st.dead, msg = st.msg >= 0 && t >= st.msg;
    if (msg) { c.fillStyle = '#000'; c.fillRect(0, 0, 640, 400); drawPixel(c, 320, 120, 80, t); txt(c, 'RESPALDA LO', 320, 250, '700 56px Inter', '#00e5ff', 'center'); txt(c, 'QUE IMPORTA', 320, 320, '700 56px Inter', '#00e5ff', 'center'); }
    else if (dead) { c.fillStyle = '#050505'; c.fillRect(0, 0, 640, 400); for (let i = 0; i < 14; i++) { const r = rnd(Math.floor(t * 14) + i); c.fillStyle = r > .7 ? '#00e5ff55' : '#ffffff18'; c.fillRect(0, r * 400, 640, 4 + r * 18); } if (Math.floor(t * 3) % 2) txt(c, 'SIN SISTEMA', 320, 200, '700 60px Inter', '#ff3b3b', 'center'); }
    else { c.fillStyle = '#0b3d2e'; c.fillRect(0, 0, 640, 400); txt(c, 'CAJA 3', 30, 50, '700 40px Inter', '#9cffc9'); txt(c, 'Leche 1L      $28', 30, 140, '700 40px Inter', '#fff'); txt(c, 'Café 200g     $89', 30, 200, '700 40px Inter', '#fff'); txt(c, 'TOTAL  $117', 610, 320, '800 56px Inter', '#ffe600', 'right'); }
    RG.t.needsUpdate = true;
    c = LP.c; c.fillStyle = '#000'; c.fillRect(0, 0, 640, 420); if (msg) { drawPixel(c, 320, 130, 90, t); txt(c, 'RESPALDA LO QUE IMPORTA', 320, 280, '700 40px Inter', '#00e5ff', 'center'); txt(c, fmt(st.clock - (t - st.clockAt)), 320, 360, '700 44px Inter', '#ff3b3b', 'center'); }
    else { for (let i = 0; i < 10; i++) txt(c, '> ' + ['ping caja3', 'error 0x47', 'reintentando...', 'sin respuesta', 'escaneando red'][i % 5], 20, 30 + i * 38, '600 30px monospace', '#3dff8a'); } LP.t.needsUpdate = true;
    c = CD.c; c.fillStyle = '#f5f1e6'; c.fillRect(0, 0, 500, 300); drawPixel(c, 250, 130, 110, t); txt(c, '47', 250, 255, '700 40px Inter', '#333', 'center'); CD.t.needsUpdate = true;
  }
  function lights(t) {
    const on = st.alert >= 0 && t >= st.alert; const f = on ? (rnd(Math.floor(t * 9)) > .25 ? 1 : .25) : 1;
    const dead = st.dead >= 0 && t >= st.dead;
    hemi.intensity = on ? (dead ? .35 : .7) * f : .95; sun.intensity = on ? (dead ? .2 : .45) * f : .65;
    red.intensity = on ? (1.2 + Math.sin(t * 8) * .9) * (dead ? 2 : 1) : 0;
    scene.background.setHex(dead ? 0x2a0a0e : on ? 0xb9c4cf : 0xdfe9f3); scene.fog.color.copy(scene.background);
    lamps.forEach((l, i) => l.material.color.setHex(on && rnd(Math.floor(t * 9) + i) < .3 ? 0x222222 : dead ? 0xff6b6b : 0xffffff));
  }
  return { scene, cam, K, st, dani, lupita, chuy, tono, cr, crPh, dph, lph, lap, lid, card, prods, screen,
    base(t) { screens(t); lights(t); const on = st.alert >= 0 && t >= st.alert; dph.draw(t, on); lph.draw(t, on); crPh.forEach(p => p.draw(t, on)); } };
}

// MUNDO: primer plano del celular con la alerta
function worldPhone(o = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05010d); scene.fog = new THREE.Fog(0x05010d, 10, 40);
  const K = Object.assign(mk(scene, 'neon'), { scene }); const { add } = K;
  scene.add(new THREE.HemisphereLight(0x6a4cff, 0x110022, .5)); const pl = new THREE.PointLight(0xff1a1a, 2.5, 20); pl.position.set(0, 4, 6); scene.add(pl);
  const cy = new THREE.PointLight(0x00e5ff, 2, 18); cy.position.set(-3, 2, 4); scene.add(cy);
  const ph = new THREE.Group(); scene.add(ph); add(new THREE.BoxGeometry(3.4, 6.8, .3), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .3, metalness: .7 }), 0, 0, 0, ph, false);
  const S = ctex(720, 1440); const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 6.2), new THREE.MeshBasicMaterial({ map: S.t, toneMapped: false })); scr.position.z = .16; ph.add(scr);
  const px = []; for (let i = 0; i < 40; i++) { const m = add(new THREE.BoxGeometry(.18, .18, .18), new THREE.MeshBasicMaterial({ color: i % 3 ? 0x00e5ff : 0xff2e88 }), 0, 0, 0, scene, false); m.userData = { a: rnd(i) * 7, r: 3 + rnd(i + 9) * 5, y: rnd(i + 3) * 12 - 6, s: .3 + rnd(i + 5) }; px.push(m); }
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 100);
  const st = { start: 0, clock: 47 * 60, speed: 1, line: o.line || 'No apagues tu equipo.' };
  return { scene, cam, st, update(t) {
    const lt = t - st.start; ph.rotation.set(Math.sin(lt * .8) * .06, Math.sin(lt * .5) * .25, Math.sin(lt * 1.3) * .03); ph.position.y = 5.0 + Math.sin(lt * 1.5) * .1;
    cam.position.set(Math.sin(lt * .3) * 1.2, 3.4, 18 - lt * .45); cam.lookAt(0, 3.0, 0);
    px.forEach((m, i) => { const u = m.userData, a = u.a + lt * u.s; m.position.set(Math.cos(a) * u.r, 4.4 + u.y + Math.sin(lt + i) * .3, Math.sin(a) * u.r - 2); m.rotation.set(lt * u.s * 2, lt, 0); });
    const c = S.c; const blink = Math.floor(lt * 3) % 2; c.fillStyle = '#0a0a12'; c.fillRect(0, 0, 720, 1440);
    rr(c, 40, 120, 640, 180, 40); c.fillStyle = blink ? '#c1121f' : '#8a0a14'; c.fill(); txt(c, '⚠ ALERTA', 360, 212, '800 92px Inter', '#fff', 'center');
    drawPixel(c, 360, 600, 230 + Math.sin(lt * 4) * 10, lt);
    const k = prog(lt, .4, .3); if (k > 0) { c.globalAlpha = k; txt(c, fmt(st.clock - lt * st.speed), 360, 950, '800 190px Inter', '#ff3b3b', 'center'); c.globalAlpha = 1; }
    txt(c, st.line, 360, 1140, '700 46px Inter', '#ccd', 'center');
    for (let i = 0; i < 6; i++) { const r = rnd(Math.floor(lt * 10) + i * 7); if (r > .75) { c.fillStyle = '#00e5ff33'; c.fillRect(0, r * 1440, 720, 10 + r * 30); } }
    S.t.needsUpdate = true; pl.intensity = 2 + Math.sin(t * 8) * 1.2;
  } };
}

// Efecto de alerta sobre la imagen (viñeta roja, líneas, cortes de glitch)
function fxLayer() {
  const c = document.getElementById('fx').getContext('2d');
  return (t, k = 0, g = 0) => { c.clearRect(0, 0, 1080, 1920); if (k <= 0 && g <= 0) return;
    if (k > 0) { const gr = c.createRadialGradient(540, 960, 400, 540, 960, 1200); gr.addColorStop(0, 'rgba(255,0,0,0)'); gr.addColorStop(1, `rgba(190,0,20,${.55 * k * (.7 + .3 * Math.sin(t * 8))})`); c.fillStyle = gr; c.fillRect(0, 0, 1080, 1920);
      c.fillStyle = `rgba(0,0,0,${.12 * k})`; for (let y = 0; y < 1920; y += 6) c.fillRect(0, y, 1080, 2); }
    if (g > 0) for (let i = 0; i < 7; i++) { const r = rnd(Math.floor(t * 16) + i * 13); if (r < g * .8) { c.fillStyle = i % 2 ? 'rgba(0,229,255,.28)' : 'rgba(255,46,136,.25)'; c.fillRect(0, rnd(i + Math.floor(t * 16)) * 1920, 1080, 20 + r * 90); } }
  };
}

// MUNDO: estacionamiento del súper, de noche (cap. 3)
function worldParking() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a1026); scene.fog = new THREE.Fog(0x0a1026, 20, 55);
  const K = Object.assign(mk(scene, 'warm'), { scene }); const { add } = K;
  scene.add(new THREE.HemisphereLight(0x8fa6ff, 0x1a1420, .55));
  const moon = new THREE.DirectionalLight(0xaabbff, .45); moon.position.set(-6, 12, 10); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -14, right: 14, top: 12, bottom: -6 }); scene.add(moon);
  const red = new THREE.PointLight(0xff1a1a, 1.5, 30); red.position.set(0, 7, -4); scene.add(red);
  const ground = add(new THREE.PlaneGeometry(90, 90), 0x2e2e36, 0, 0, 0, scene, false); ground.rotation.x = -Math.PI / 2;
  for (let i = -5; i <= 5; i++) { const l = add(new THREE.BoxGeometry(.14, .02, 4.2), new THREE.MeshBasicMaterial({ color: 0xf2f2f2 }), i * 3.2, .02, 5.5, scene, false); }
  // fachada del súper con letrero encendido
  add(new THREE.BoxGeometry(26, 9, 1), 0x6f6a80, 0, 4.5, -7);
  add(new THREE.BoxGeometry(5, 3.6, .2), 0x0b1a2a, 0, 1.8, -6.45, scene, false);
  const SG = ctex(1600, 360); STATIC.push(() => { const c = SG.c; c.clearRect(0, 0, 1600, 360); rr(c, 10, 10, 1580, 340, 60); c.fillStyle = '#c1121f'; c.fill(); c.lineWidth = 16; c.strokeStyle = '#ffd21f'; c.stroke(); txt(c, '🛒 SÚPER LA ESQUINA', 800, 185, '700 150px Fredoka', '#fff', 'center'); SG.t.needsUpdate = true; });
  add(new THREE.PlaneGeometry(8, 1.8), new THREE.MeshStandardMaterial({ map: SG.t, emissive: 0xffffff, emissiveMap: SG.t, emissiveIntensity: .7 }), 0, 6.8, -6.45, scene, false);
  // coches
  const cols = [0x2e86de, 0xf1c40f, 0x8e44ad, 0x27ae60];
  [[-7, 6], [-3.6, 5.2], [6.4, 5.6], [9.8, 6.1]].forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    add(new THREE.BoxGeometry(2.2, 1.1, 4.2), cols[i], 0, .85, 0, g); add(new THREE.BoxGeometry(1.9, .8, 2.2), 0x9fb4c8, 0, 1.8, -.2, g);
    [[-1, 1.4], [1, 1.4], [-1, -1.4], [1, -1.4]].forEach(([a, b]) => { const w = add(new THREE.CylinderGeometry(.42, .42, .3, 14), 0x111111, a, .42, b, g); w.rotation.z = Math.PI / 2; }); });
  // postes de luz
  [-12, 12].forEach(x => { add(new THREE.CylinderGeometry(.1, .12, 8, 8), 0x333333, x, 4, 2, scene, false); add(new THREE.SphereGeometry(.3, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff1c1 }), x, 8, 2, scene, false);
    const l = new THREE.PointLight(0xffc27a, 1.4, 22); l.position.set(x, 7.6, 2.5); scene.add(l); });
  const dani = person(K, DANI); scene.add(dani.g); const tono = person(K, TONO); tono.g.scale.setScalar(.92); scene.add(tono.g);
  const tph = phoneIn(K, tono);
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 120);
  return { scene, cam, K, dani, tono, tph, red, update(t) { red.intensity = 1.2 + Math.sin(t * 6) * .8; this.u && this.u(t); } };
}
