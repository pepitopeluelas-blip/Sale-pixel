// Serie "¿TÚ QUÉ HACES?" (ficción, Safe Pixel) — historias cortas con elección al final.
// Requiere three.min.js, logo-data.js, hN-timeline.js y ../estilos/motor.js antes de este archivo.
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const sh = (t, a) => a * (rnd(Math.floor(t * 30)) - .5);
const camAt = (c, t, p, l, a = 0) => { c.position.set(p[0] + sh(t, a), p[1] + sh(t + 1, a), p[2]); c.lookAt(...l); };
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

const YO = { skin: 0xc68a5a, shirt: 0x3d405b, pants: 0x22223b, hair: 0x1a1a1a, sleeves: true, nose: 0xb87a4e };
const SOMBRA = { skin: 0x050508, shirt: 0x050508, pants: 0x050508, cap: 0x050508, brow: 0x050508, nose: 0x050508, lips: 0x050508, sleeves: true };
const ROSA = { skin: 0xe0a882, shirt: 0xf4acb7, pants: 0x333344, hair: 0x2b1a10, bun: true, lashes: true, lips: 0xc2185b, sleeves: true, apron: ['PASTELERÍA', 'DULCE ROSA'], apronColor: '#d63384' };
const ROSAN = Object.assign({}, ROSA, { shirt: 0x5e548e, apron: null });
const SENOR = { skin: 0xc68a5a, shirt: 0x6c757d, pants: 0x2c2c3a, mustache: 0x2a1a10, gray: 0x9a9a9a, sleeves: true, brow: 0x2a1a10 };

// teléfono en la mano derecha con pantalla dibujable y luz opcional (lámpara)
function phoneR(K, p, torch) {
  const T = ctex(240, 420); const g = new THREE.Group(); g.position.set(0, -1.38, .28); g.rotation.x = 1.1; p.armR.add(g);
  K.add(new THREE.BoxGeometry(.34, .6, .05), 0x111111, 0, 0, 0, g, false);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(.3, .54), new THREE.MeshBasicMaterial({ map: T.t, toneMapped: false })); sc.position.z = .03; sc.userData.noOut = true; g.add(sc);
  let spot = null;
  if (torch) { spot = new THREE.SpotLight(0xfff4d6, 0, 16, .42, .5, 1.2); spot.position.set(0, .1, -.05); const tg = new THREE.Object3D(); tg.position.set(0, 3, -6); g.add(tg); spot.target = tg; g.add(spot); }
  return { g, T, spot, draw(f) { f(T.c); T.t.needsUpdate = true; } };
}
// Pantalla plana con canvas
function screenPlane(K, w, h, cw, ch, x, y, z, ry = 0, frame = 0x111111) {
  const C = ctex(cw, ch); const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; K.scene.add(g);
  K.add(new THREE.BoxGeometry(w + .12, h + .12, .08), frame, 0, 0, -.05, g, false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: C.t, toneMapped: false })); m.position.z = .001; g.add(m);
  return { g, C, draw(f) { f(C.c, C.cv.width, C.cv.height); C.t.needsUpdate = true; } };
}
function fxDark() { // viñeta oscura + grano + glitch
  const c = document.getElementById('fx').getContext('2d');
  return (t, k = .6, g = 0, red = 0) => { c.clearRect(0, 0, 1080, 1920);
    const gr = c.createRadialGradient(540, 900, 300, 540, 900, 1250); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${.85 * k})`); c.fillStyle = gr; c.fillRect(0, 0, 1080, 1920);
    if (red > 0) { c.fillStyle = `rgba(160,0,10,${.25 * red * (.6 + .4 * Math.sin(t * 7))})`; c.fillRect(0, 0, 1080, 1920); }
    for (let i = 0; i < 90; i++) { const r = rnd(Math.floor(t * 24) * 91 + i); c.fillStyle = `rgba(255,255,255,${.05 * k})`; c.fillRect(rnd(i * 7 + Math.floor(t * 24)) * 1080, r * 1920, 3, 3); }
    if (g > 0) for (let i = 0; i < 7; i++) { const r = rnd(Math.floor(t * 16) + i * 13); if (r < g * .8) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.18)' : 'rgba(255,0,40,.2)'; c.fillRect(0, rnd(i + Math.floor(t * 16)) * 1920, 1080, 14 + r * 70); } }
  };
}

function creepy(K, p) { const bk = new THREE.MeshStandardMaterial({ color: 0x050508, roughness: 1 }); p.head.traverse(o => { if (o.isMesh && !o.userData.noOut) o.material = bk; else if (o.isMesh && o.material.color && o.material.color.getHex() !== 0x111111) o.material = bk; }); p.eyes.visible = false; [-1, 1].forEach(s => { const e = K.add(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe8fff4 }), s * .27, .15, .79, p.head, false); e.userData.noOut = true; }); }
// HISTORIA 1: la tiendita de noche
function worldTienda() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x020308); scene.fog = new THREE.Fog(0x020308, 12, 34);
  const K = Object.assign(mk(scene, 'warm'), { scene }); const { add } = K;
  const hemi = new THREE.HemisphereLight(0x9fb0ff, 0x101018, .9); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0x6f86ff, .5); moon.position.set(2, 8, 16); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -4 }); scene.add(moon);
  add(new THREE.PlaneGeometry(40, 40), 0x3a3a44, 0, 0, 0, scene, false).rotation.x = -Math.PI / 2;
  const ceil = add(new THREE.PlaneGeometry(14, 14), 0x22222a, 0, 6.5, 2, scene, false); ceil.rotation.x = Math.PI / 2;
  add(new THREE.BoxGeometry(12.4, 6.5, .3), 0x5a5048, 0, 3.25, -3.5); [-6.1, 6.1].forEach(x => add(new THREE.BoxGeometry(.3, 6.5, 11), 0x5a5048, x, 3.25, 2));
  // pared frontal con puerta de vidrio
  add(new THREE.BoxGeometry(4.9, 6.5, .3), 0x5a5048, -3.65, 3.25, 7.2); add(new THREE.BoxGeometry(4.9, 6.5, .3), 0x5a5048, 3.65, 3.25, 7.2); add(new THREE.BoxGeometry(2.4, 1.9, .3), 0x5a5048, 0, 5.55, 7.2);
  [-1.2, 1.2].forEach(x => add(new THREE.BoxGeometry(.14, 4.6, .36), 0x222222, x, 2.3, 7.2)); add(new THREE.BoxGeometry(2.4, .14, .36), 0x222222, 0, 4.6, 7.2);
  const glass = add(new THREE.PlaneGeometry(2.3, 4.5), new THREE.MeshStandardMaterial({ color: 0x8fb6ff, transparent: true, opacity: .14, roughness: .1, metalness: .6, side: THREE.DoubleSide }), 0, 2.3, 7.2, scene, false);
  const back = add(new THREE.BoxGeometry(1.6, 4.2, .1), 0x3b2a1e, -4.4, 2.1, -3.33); // puerta trasera
  // afuera: banqueta, poste
  add(new THREE.PlaneGeometry(30, 12), 0x1a1a22, 0, .01, 13, scene, false).rotation.x = -Math.PI / 2;
  add(new THREE.CylinderGeometry(.1, .12, 7, 8), 0x333333, 3.2, 3.5, 11.5, scene, false); add(new THREE.SphereGeometry(.3, 12, 8), new THREE.MeshBasicMaterial({ color: 0xcfe0ff }), 3.2, 7, 11.5, scene, false);
  const street = new THREE.PointLight(0xbcd0ff, 1.6, 16); street.position.set(2.6, 6.6, 11); scene.add(street);
  // anaqueles
  [-4.6, 4.6].forEach((x, a) => { add(new THREE.BoxGeometry(1.1, 4.2, 5), 0x6d7a80, x, 2.1, 3.4); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) add(k % 2 ? new THREE.BoxGeometry(.3, .5, .5) : new THREE.CylinderGeometry(.15, .15, .5, 10), [0xe74c3c, 0xf39c12, 0x27ae60, 0x2e86de, 0x8e44ad][(k + r + a) % 5], x - Math.sign(x) * .6, 1.1 + r * 1.2, 1.3 + k * .62, scene, false); });
  // mostrador, caja, impresora
  add(new THREE.BoxGeometry(6, 1.3, 1.4), 0x2f3a40, .4, .65, 0);
  const pos = screenPlane(K, 1.3, .82, 640, 400, 1.0, 2.25, .15, 0); add(new THREE.BoxGeometry(.12, .7, .12), 0x111111, 1.0, 1.6, .05, scene, false);
  const posL = new THREE.PointLight(0x4fd8ff, 0, 7); posL.position.set(1.0, 2.4, 1.2); scene.add(posL);
  add(new THREE.BoxGeometry(.6, .34, .5), 0xdddddd, 2.6, 1.47, .55); const led = add(new THREE.SphereGeometry(.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2020 }), 2.85, 1.6, .81, scene, false);
  const ticket = (x, z) => { const C = ctex(200, 640); const geo = new THREE.PlaneGeometry(.36, 1.15); geo.translate(0, -.575, 0); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: C.t, roughness: .9, emissive: 0xffffff, emissiveMap: C.t, emissiveIntensity: .45, side: THREE.DoubleSide })); m.position.set(x, 1.6, z); m.rotation.x = .08; scene.add(m); m.scale.y = .001; return { m, C }; };
  const tk1 = ticket(2.55, .82), tk2 = ticket(2.66, .845);
  const lamps = []; for (let i = -1; i <= 1; i++) lamps.push(add(new THREE.BoxGeometry(2.2, .1, .35), new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), i * 3.6, 6.4, 2, scene, false));
  const cctv = screenPlane(K, 1.7, 1.06, 480, 300, -2.0, 5.0, -3.3, 0); add(new THREE.BoxGeometry(.1, .6, .1), 0x111111, -2.0, 5.8, -3.3, scene, false);
  const yo = person(K, YO); scene.add(yo.g); yo.g.position.set(-4.4, 0, -2.4); const ph = phoneR(K, yo, true);
  const sombra = person(K, SOMBRA); scene.add(sombra.g); sombra.g.position.set(.2, 0, 9.0); sombra.baseRotY = Math.PI; const sph = phoneR(K, sombra, false);
  creepy(K, sombra); const sL = new THREE.PointLight(0xaaffcc, 0, 3); sL.position.set(.6, 2.8, 8.4); scene.add(sL);
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 100);
  return { scene, cam, K, hemi, moon, lamps, pos, posL, led, tk1, tk2, cctv, yo, ph, sombra, sph, sL, glass, street,
    light(on) { hemi.intensity = on ? .95 : .06; lamps.forEach(l => l.material.color.setHex(on ? 0xfff6e0 : 0x18181c)); moon.intensity = on ? .2 : .35; } };
}

// HISTORIA 2a: pastelería de día
function worldPasteleria() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xffe3ea); scene.fog = new THREE.Fog(0xffe3ea, 22, 45);
  const K = Object.assign(mk(scene, 'warm'), { scene }); const { add } = K;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb08890, .95)); const sun = new THREE.DirectionalLight(0xffffff, .6); sun.position.set(5, 10, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -3 }); scene.add(sun);
  add(new THREE.PlaneGeometry(40, 40), 0xd9c2b0, 0, 0, 0, scene, false).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(30, 14), 0xf7c6d0, 0, 7, -4, scene, false);
  const SG = ctex(1400, 320); STATIC.push(() => { const c = SG.c; c.clearRect(0, 0, 1400, 320); rr(c, 10, 10, 1380, 300, 150); c.fillStyle = '#d63384'; c.fill(); txt(c, '🧁 Pastelería Dulce Rosa', 700, 165, '700 120px Fredoka', '#fff', 'center'); SG.t.needsUpdate = true; });
  add(new THREE.PlaneGeometry(6.4, 1.46), new THREE.MeshStandardMaterial({ map: SG.t, transparent: true }), 0, 7.6, -3.9, scene, false);
  add(new THREE.BoxGeometry(7, 1.6, 1.4), 0xffffff, 0, .8, 0); add(new THREE.BoxGeometry(7, 1.0, 1.4), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .35 }), 0, 2.1, 0, scene, false);
  const cols = [0xff6fb5, 0x8d5524, 0xfff1c1, 0xe63946, 0x9b5de5];
  for (let i = 0; i < 5; i++) { add(new THREE.CylinderGeometry(.5, .5, .5, 24), cols[i], -2.6 + i * 1.3, 1.85, 0); add(new THREE.SphereGeometry(.12, 10, 8), 0xe63946, -2.6 + i * 1.3, 2.2, 0); }
  [-4, 0, 4].forEach(x => { add(new THREE.BoxGeometry(3, .12, 1), 0xffffff, x, 4.4, -3.6); for (let k = 0; k < 3; k++) add(new THREE.CylinderGeometry(.35, .35, .45, 20), cols[(k + x) & 3], x - .9 + k * .9, 4.75, -3.6); });
  // puerta a la derecha
  const door = new THREE.Group(); door.position.set(6.5, 0, 1); scene.add(door); add(new THREE.BoxGeometry(.2, 4.6, 2.2), 0x9c6644, 0, 2.3, 0, door);
  const rosa = person(K, ROSA); rosa.g.position.set(-.6, 0, -1.6); scene.add(rosa.g);
  const senor = person(K, SENOR); senor.g.position.set(8, 0, 2.4); scene.add(senor.g);
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 100);
  return { scene, cam, K, rosa, senor, door };
}
// HISTORIA 2b: cocina de noche con laptop
function worldCuarto() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x03040a); scene.fog = new THREE.Fog(0x03040a, 10, 30);
  const K = Object.assign(mk(scene, 'warm'), { scene }); const { add } = K;
  scene.add(new THREE.HemisphereLight(0x5a6aa8, 0x0a0a12, .35)); const moon = new THREE.DirectionalLight(0x5f78ff, .5); moon.position.set(-6, 8, -6); scene.add(moon);
  add(new THREE.PlaneGeometry(30, 30), 0x2c2a30, 0, 0, 0, scene, false).rotation.x = -Math.PI / 2;
  add(new THREE.BoxGeometry(14, 7, .3), 0x34303c, 0, 3.5, -3); const win = add(new THREE.PlaneGeometry(2.6, 2.2), new THREE.MeshBasicMaterial({ color: 0x1a2a55 }), -3, 4, -2.84, scene, false);
  add(new THREE.BoxGeometry(.1, 2.3, .1), 0x111111, -3, 4, -2.8, scene, false); add(new THREE.BoxGeometry(2.7, .1, .1), 0x111111, -3, 4, -2.8, scene, false);
  add(new THREE.BoxGeometry(3.6, .12, 2), 0x6b4f3a, 0, 2.2, 0); [-1.6, 1.6].forEach(x => add(new THREE.BoxGeometry(.12, 2.2, 1.8), 0x4a3728, x, 1.1, 0));
  const LP = ctex(800, 520); const lap = new THREE.Group(); lap.position.set(0, 2.28, .1); scene.add(lap);
  add(new THREE.BoxGeometry(1.6, .06, 1.1), 0x9e9e9e, 0, 0, 0, lap, false); const lid = new THREE.Group(); lid.position.set(0, .03, -.55); lap.add(lid);
  add(new THREE.BoxGeometry(1.6, 1.05, .05), 0x9e9e9e, 0, .52, 0, lid, false); const lsc = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .96), new THREE.MeshBasicMaterial({ map: LP.t, toneMapped: false })); lsc.position.set(0, .52, .03); lid.add(lsc); lid.rotation.x = -.2;
  const glow = new THREE.PointLight(0xa8c8ff, 1.4, 6); glow.position.set(0, 3.0, .6); scene.add(glow);
  const rosa = person(K, ROSAN); rosa.g.position.set(0, 0, 1.75); rosa.baseRotY = Math.PI; scene.add(rosa.g);
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 100);
  return { scene, cam, K, rosa, LP, lap, glow, draw(f) { f(LP.c); LP.t.needsUpdate = true; } };
}
// Primer plano de un celular (chat)
function worldCel() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05050c);
  const K = Object.assign(mk(scene, 'neon'), { scene }); const { add } = K;
  scene.add(new THREE.HemisphereLight(0x6a7cff, 0x110022, .5)); const pl = new THREE.PointLight(0xffffff, 1.2, 20); pl.position.set(2, 3, 6); scene.add(pl);
  const ph = new THREE.Group(); scene.add(ph); add(new THREE.BoxGeometry(3.4, 6.8, .3), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .3, metalness: .7 }), 0, 0, 0, ph, false);
  const S = ctex(720, 1440); const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 6.2), new THREE.MeshBasicMaterial({ map: S.t, toneMapped: false })); scr.position.z = .16; ph.add(scr);
  const hand = add(new THREE.SphereGeometry(1.4, 24, 16), 0xe0a882, 1.6, -2.8, -.2, ph); hand.scale.set(1, 1.4, .6);
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 100); ph.position.y = 4;
  return { scene, cam, ph, S, draw(f) { f(S.c); S.t.needsUpdate = true; } };
}
// HISTORIA 2c: la calle y la bodega abandonada
function worldCalle() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x04060f); scene.fog = new THREE.Fog(0x04060f, 18, 70);
  const K = Object.assign(mk(scene, 'warm'), { scene }); const { add } = K;
  scene.add(new THREE.HemisphereLight(0x6070b0, 0x0a0a14, .35)); const moon = new THREE.DirectionalLight(0x7f95ff, .45); moon.position.set(-8, 14, 6); scene.add(moon);
  add(new THREE.PlaneGeometry(10, 120), 0x1c1c22, 0, 0, -30, scene, false).rotation.x = -Math.PI / 2;
  [-6.5, 6.5].forEach(x => add(new THREE.PlaneGeometry(3, 120), 0x3a3a40, x, .02, -30, scene, false).rotation.x = -Math.PI / 2);
  for (let i = 0; i < 9; i++) { const z = 6 - i * 6.4; [-1, 1].forEach(s => { if (i === 1 && s === 1) return; const hc = [0x7a6a5a, 0x5a6a7a, 0x6a5a6a, 0x5a5a4a][(i + (s > 0 ? 1 : 0)) % 4]; add(new THREE.BoxGeometry(5, 4.5 + rnd(i * 3 + s) * 2, 5.6), hc, s * 10.5, 2.6, z);
    add(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ color: rnd(i * 7 + s) > .6 ? 0xffc97a : 0x0b1020 }), s * 7.99, 2.8, z, scene, false).rotation.y = -s * Math.PI / 2; }); }
  for (let i = 0; i < 4; i++) { const z = 2 - i * 13; add(new THREE.CylinderGeometry(.1, .12, 6, 8), 0x333333, 5.4, 3, z, scene, false); const l = new THREE.PointLight(0xffb86b, 1.1, 14); l.position.set(4.8, 5.8, z); scene.add(l); add(new THREE.SphereGeometry(.25, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), 4.8, 5.9, z, scene, false); }
  // casa de Rosa (derecha, cerca) con ventana y ella asomada
  add(new THREE.BoxGeometry(3.6, 7, 5.6), 0x4a3c46, 11.2, 3.5, -.4);
  [[-2.15, 1.3], [1.35, 1.3]].forEach(([dz, w]) => add(new THREE.BoxGeometry(.3, 7, w + 1.3), 0x6e5a66, 8.1, 3.5, -.4 + dz));
  add(new THREE.BoxGeometry(.3, 2.8, 2.6), 0x6e5a66, 8.1, 1.4, -.4); add(new THREE.BoxGeometry(.3, 1.6, 2.6), 0x6e5a66, 8.1, 6.2, -.4);
  add(new THREE.BoxGeometry(.32, .1, 2.6), 0x222222, 8.1, 4.1, -.4, scene, false); add(new THREE.BoxGeometry(.32, 2.6, .1), 0x222222, 8.1, 4.1, -.4, scene, false);
  const rosa = person(K, ROSAN); rosa.g.position.set(9.2, 0, -.4); rosa.g.scale.setScalar(1.1); rosa.baseRotY = -Math.PI / 2; scene.add(rosa.g);
  const rl = new THREE.PointLight(0xa8c8ff, 1.6, 6); rl.position.set(8.5, 4.6, -.4); scene.add(rl);
  // bodega
  const bz = -54; add(new THREE.BoxGeometry(20, 9, 8), 0x3b3f45, 0, 4.5, bz); add(new THREE.BoxGeometry(20.4, .6, 8.4), 0x2a2d31, 0, 9.1, bz);
  for (let i = -9; i <= 9; i += .8) add(new THREE.BoxGeometry(.08, 8.8, .08), 0x2a2d31, i, 4.4, bz + 4.03, scene, false);
  add(new THREE.BoxGeometry(5, 4.5, .2), 0x24272b, -4.5, 2.25, bz + 4.05, scene, false);
  const bw = add(new THREE.PlaneGeometry(3, 3.2), new THREE.MeshBasicMaterial({ color: 0x05070a }), 4, 5.6, bz + 4.12, scene, false);
  const sil = person(K, SOMBRA); sil.g.position.set(4, 4.0, bz + 4.25); sil.g.scale.setScalar(.7); creepy(K, sil); scene.add(sil.g); sil.g.visible = false;
  const bl = new THREE.PointLight(0xffe2a0, 0, 16); bl.position.set(4, 6, bz + 6); scene.add(bl);
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 160);
  return { scene, cam, K, rosa, bw, sil, bl, bz };
}
