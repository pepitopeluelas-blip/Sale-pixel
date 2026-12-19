/* Motor de las historias en caricatura 3D de Safe Pixel (Three.js r128).
   Cada historia llama Caricatura({...}) con su guion (FR), escenas (SC), cámara (CAM), colores,
   personaje principal, objetos (setup) y lo que cambia cuadro a cuadro (update / screen / phone).
   window.seek(t) dibuja el cuadro del segundo t (lo usa render.js). */
(function () {
  const W = 1080, H = 1920;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const back = x => { x = clamp(x); const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const prog = (t, a, d = .5) => clamp((t - a) / d);
  const lerp = (a, b, k) => a + (b - a) * k;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function txt(c, s, x, y, f, col, al = 'left') { c.font = f; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); }
  function ctex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return { cv, c: cv.getContext('2d'), t, w, h }; }
  const M = (col, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: .8, metalness: 0 }, o));

  window.Caricatura = function (cfg) {
    const { SC, FR } = cfg;
    // ---------- Subtítulos palabra por palabra ----------
    const CH = [];
    FR.forEach(([a, b, s]) => {
      const w = s.split(' ').map(x => { const [t, p] = x.split('|'); return { t, p: p ? +p : t.length + 2 }; });
      const tot = w.reduce((k, x) => k + x.p, 0); let c = a;
      w.forEach(x => { x.a = c; c += (b - a) * x.p / tot; x.b = c; });
      for (let i = 0; i < w.length; i += 3) { const g = w.slice(i, i + 3); if (g.length === 1 && i) { CH[CH.length - 1].w.push(g[0]); CH[CH.length - 1].b = g[0].b; continue; } CH.push({ a: g[0].a, b: g[g.length - 1].b, w: g }); }
    });
    const kara = document.getElementById('kara'); let lastChunk = -1;
    function karaoke(t) {
      const i = CH.findIndex((c, j) => t >= c.a - .05 && t < (CH[j + 1] ? Math.min(CH[j + 1].a - .05, c.b + .5) : c.b + .6));
      if (i !== lastChunk) { kara.innerHTML = i < 0 ? '' : CH[i].w.map(x => `<span>${x.t}</span>`).join(''); lastChunk = i; }
      if (i >= 0) [...kara.children].forEach((s, k) => s.classList.toggle('on', t >= CH[i].w[k].a && t < CH[i].w[k].b + .05));
    }

    // ---------- Render, luces ----------
    const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(cfg.wall);
    const cam = new THREE.PerspectiveCamera(35, W / H, .1, 100);
    const hemi = new THREE.HemisphereLight(0xfff4e6, 0x8a7a6a, .95); scene.add(hemi);
    const sunL = new THREE.DirectionalLight(0xffffff, .75); sunL.position.set(4, 9, 7); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048);
    Object.assign(sunL.shadow.camera, { left: -7, right: 7, top: 8, bottom: -3 }); scene.add(sunL);
    const add = (geo, mat, x, y, z, p = scene, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; p.add(m); return m; };

    // ---------- Cuarto base ----------
    const wallM = M(cfg.wall), floorM = M(cfg.floor);
    add(new THREE.PlaneGeometry(60, 30), wallM, 0, 10, -2.2, scene, false);
    const fl = add(new THREE.PlaneGeometry(90, 90), floorM, 0, 0, 0, scene, false); fl.rotation.x = -Math.PI / 2;
    add(new THREE.BoxGeometry(30, .5, .1), M(cfg.baseboard || 0xffffff), 0, .25, -2.14, scene, false);
    const SIGN = ctex(1200, 360);
    const signM = add(new THREE.PlaneGeometry(3.3, 1), new THREE.MeshStandardMaterial({ map: SIGN.t, roughness: .7 }), 0, 5.55, -2.15, scene, false);
    add(new THREE.BoxGeometry(5.6, 1.6, 1.3), M(cfg.counterFront), 0, .8, .7);
    add(new THREE.BoxGeometry(5.9, .16, 1.7), M(cfg.counterTop), 0, 1.68, .7);
    for (let i = -2; i <= 2; i++) add(new THREE.BoxGeometry(.06, 1.4, .02), M(cfg.counterLines), i * 1.1, .8, 1.36, scene, false);
    // Celular y monitor sobre el mostrador
    const phone = new THREE.Group(); phone.position.set(.55, 1.78, 1.0); phone.rotation.x = -.45; scene.add(phone);
    add(new THREE.BoxGeometry(.5, .92, .05), M(0x1a1a1a, { roughness: .3 }), 0, .46, 0, phone);
    const PH = ctex(300, 560); add(new THREE.PlaneGeometry(.44, .84), new THREE.MeshBasicMaterial({ map: PH.t, toneMapped: false }), 0, .46, .03, phone, false);
    const mon = new THREE.Group(); mon.position.set(1.85, 1.76, .4); mon.rotation.y = -.35; scene.add(mon);
    add(new THREE.BoxGeometry(1.7, 1.12, .08), M(0x222222, { roughness: .4 }), 0, .95, 0, mon);
    add(new THREE.BoxGeometry(.12, .4, .08), M(0x333333), 0, .2, -.05, mon); add(new THREE.BoxGeometry(.7, .04, .4), M(0x333333), 0, .02, 0, mon);
    const SCR = ctex(960, 600); add(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshBasicMaterial({ map: SCR.t, toneMapped: false }), 0, .95, .045, mon, false);

    // ---------- Personajes ----------
    function guy(o) {
      const g = new THREE.Group(); scene.add(g);
      const skin = M(o.skin), shirt = M(o.shirt), pants = M(o.pants), blk = M(0x161616), wht = M(0xffffff);
      add(new THREE.CylinderGeometry(.26, .24, 1.3, 20), pants, -.32, .65, 0, g); add(new THREE.CylinderGeometry(.26, .24, 1.3, 20), pants, .32, .65, 0, g);
      add(new THREE.CylinderGeometry(.72, .85, 1.7, 32), shirt, 0, 2.05, 0, g);
      add(new THREE.SphereGeometry(.72, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), shirt, 0, 2.9, 0, g);
      let apronDraw = () => {};
      if (o.apron) { const A = ctex(800, 520); const c = A.c;
        apronDraw = () => { c.fillStyle = o.apronColor || '#151515'; c.fillRect(0, 0, 800, 520); txt(c, o.apron[0], 400, 120, '700 82px Fredoka', '#fff', 'center'); txt(c, o.apron[1], 400, 215, '700 82px Fredoka', '#fff', 'center'); A.t.needsUpdate = true; };
        add(new THREE.CylinderGeometry(.74, .87, 1.45, 32, 1, true, -1.05, 2.1), new THREE.MeshStandardMaterial({ map: A.t, roughness: .8, side: THREE.DoubleSide }), 0, 2.0, 0, g); }
      const arm = s => { const p = new THREE.Group(); p.position.set(s * .8, 2.72, 0); g.add(p);
        add(new THREE.SphereGeometry(.24, 16, 12), shirt, 0, 0, 0, p); add(new THREE.CylinderGeometry(.2, .18, 1.25, 16), o.sleeves ? shirt : skin, 0, -.62, 0, p);
        add(new THREE.SphereGeometry(.27, 16, 12), o.glove ? M(o.glove) : skin, 0, -1.3, 0, p); p.rotation.z = s * .18; return p; };
      const armL = arm(-1), armR = arm(1);
      const head = new THREE.Group(); head.position.set(0, 3.6, 0); g.add(head);
      add(new THREE.CylinderGeometry(.25, .3, .3, 16), skin, 0, -.55, 0, head);
      add(new THREE.SphereGeometry(.82, 40, 28), skin, 0, 0, 0, head).scale.set(1, 1.03, .95);
      add(new THREE.SphereGeometry(.17, 16, 12), skin, -.8, 0, 0, head); add(new THREE.SphereGeometry(.17, 16, 12), skin, .8, 0, 0, head);
      const eyes = new THREE.Group(); head.add(eyes);
      [-1, 1].forEach(s => { add(new THREE.SphereGeometry(.2, 24, 16), wht, s * .27, .16, .66, eyes, false).scale.set(1, 1.15, .55); add(new THREE.SphereGeometry(.095, 16, 12), blk, s * .27, .13, .77, eyes, false); });
      if (o.glasses) [-1, 1].forEach(s => { const r = add(new THREE.TorusGeometry(.24, .03, 8, 24), M(o.glasses), s * .27, .15, .78, head, false); });
      const brows = [-1, 1].map(s => { const b = add(new THREE.BoxGeometry(.34, .09, .08), M(o.browColor || 0x161616), s * .27, .47, .7, head, false); b.userData.s = s; return b; });
      add(new THREE.SphereGeometry(.16, 20, 14), M(o.nose || 0xe0855a), 0, -.03, .8, head);
      [-1, 1].forEach(s => add(new THREE.SphereGeometry(.17, 16, 12), M(0xf39b9b), s * .5, -.14, .6, head, false).scale.set(1, .7, .3));
      if (o.mustache) [-1, 1].forEach(s => { const m = add(new THREE.SphereGeometry(.2, 20, 14), M(o.mustache), s * .19, -.24, .74, head, false); m.scale.set(1.35, .55, .6); m.rotation.z = s * .35; });
      const mouth = add(new THREE.TorusGeometry(o.lips ? .13 : .15, o.lips ? .038 : .035, 8, 20, Math.PI), o.lips ? M(o.lips) : blk, 0, -.42, .73, head, false);
      if (o.lashes) [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const l = add(new THREE.BoxGeometry(.03, .12, .03), blk, s * (.2 + k * .08), .38, .7, head, false); l.rotation.z = s * (-.5 + k * .35); } });
      if (o.earrings) [-1, 1].forEach(s => add(new THREE.SphereGeometry(.07, 12, 8), M(0xf5c542, { metalness: .6, roughness: .3 }), s * .82, -.2, .05, head, false));
      if (o.hat === 'taquero') { add(new THREE.CylinderGeometry(.62, .58, .55, 32), wht, 0, .78, -.05, head); add(new THREE.TorusGeometry(.6, .06, 8, 32), M(0xd63031), 0, .55, -.05, head).rotation.x = Math.PI / 2; }
      if (o.hat === 'gorra') { add(new THREE.SphereGeometry(.86, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(o.hatColor), 0, .18, 0, head); const v = add(new THREE.CylinderGeometry(.55, .55, .06, 32, 1, false, -1.2, 2.4), M(o.hatColor), 0, .2, .45, head); }
      if (o.hair) { add(new THREE.SphereGeometry(.88, 32, 20), M(o.hair), 0, .12, -.16, head);
        if (o.bun) add(new THREE.SphereGeometry(.42, 16, 12), M(o.hair), 0, .85, -.35, head);
        if (o.ponytail) { const p = add(new THREE.SphereGeometry(.3, 16, 12), M(o.hair), 0, .1, -.95, head); p.scale.set(1, 1.6, 1); }
        if (o.bangs) { const b = add(new THREE.SphereGeometry(.84, 32, 16, 0, Math.PI * 2, 0, .9), M(o.hair), 0, .1, .05, head); b.rotation.x = -.25; } }
      if (o.gray) { add(new THREE.SphereGeometry(.3, 16, 12), M(o.gray), -.72, .25, -.2, head); add(new THREE.SphereGeometry(.3, 16, 12), M(o.gray), .72, .25, -.2, head); }
      return { g, head, armL, armR, eyes, brows, mouth, apronDraw };
    }
    // Pose y gesto: valores 0..1
    function pose(p, t, k) {
      const { sad = 0, sleep = 0, wave = 0, thumbs = 0, point = 0, look = 0, stress = 0 } = k;
      const happy = 1 - Math.max(sad, sleep);
      p.g.position.y = (p.baseY || 0) + Math.sin(t * 2.2) * .03 * (1 - sleep) - sleep * .25;
      p.g.rotation.y = (p.baseRotY || 0) + Math.sin(t * .6) * .06;
      p.head.rotation.set(sleep * .25 + Math.sin(t * 1.3) * .03 + stress * Math.sin(t * 14) * .04, Math.sin(t * .9) * .15 * (1 - sleep) + look * .35, sleep * .3 + Math.sin(t * 1.1) * .03);
      p.eyes.scale.y = lerp((t % 3.2) < .12 ? .1 : 1, .1, sleep);
      p.brows.forEach(b => { b.rotation.z = -b.userData.s * Math.max(sad, stress) * .4 + b.userData.s * happy * .06; b.position.y = .5; });
      const down = Math.max(sad, stress) > .5; p.mouth.rotation.z = down ? 0 : Math.PI; p.mouth.position.y = down ? -.47 : -.42;
      p.armR.rotation.z = lerp(.18, 2.55 + Math.sin(t * 9) * .3, ease(wave)) + thumbs * 2.0; p.armR.rotation.x = thumbs * -.6;
      p.armL.rotation.z = -.18 - point * 1.4 - stress * Math.abs(Math.sin(t * 7)) * .8; p.armL.rotation.x = -point * .9 - sad * .4;
    }

    // ---------- Tarjetas y burbujas ----------
    const card = (w, h, pw) => { const ph = Math.round(pw * h / w); const B = ctex(pw, ph); const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: B.t, transparent: true, toneMapped: false, side: THREE.DoubleSide }), 0, 0, 0, scene, false); m.visible = false; return { B, m }; };
    function bub(o, text, sub, bg, fg, tail) { const c = o.B.c, w = o.B.w, h = o.B.h; c.clearRect(0, 0, w, h); c.fillStyle = bg; rr(c, 8, 8, w - 16, h - 40, 44); c.fill();
      if (tail) { c.beginPath(); c.moveTo(tail > 0 ? w - 120 : 80, h - 34); c.lineTo(tail > 0 ? w - 80 : 60, h - 2); c.lineTo(tail > 0 ? w - 170 : 140, h - 34); c.fill(); }
      c.lineWidth = 7; c.strokeStyle = '#111'; rr(c, 8, 8, w - 16, h - 40, 44); c.stroke();
      if (sub) { txt(c, text, 44, (h - 32) * .33, '700 40px Fredoka', fg); txt(c, sub, 44, (h - 32) * .72, '600 42px Fredoka', fg); } else txt(c, text, w / 2, (h - 32) / 2 + 4, '700 56px Fredoka', fg, 'center');
      o.B.t.needsUpdate = true; }
    // Muestra una tarjeta con rebote entre a y b
    function show(o, t, a, b, pos, s = 1, rz = 0) { const k = back(prog(t, a, .45)) * (1 - prog(t, b, .3)); o.m.visible = k > .02; o.m.scale.setScalar(Math.max(.01, k) * s); o.m.position.set(pos[0], pos[1] + Math.sin(t * 2 + pos[0]) * .04, pos[2]); o.m.rotation.z = rz; return k; }

    // ---------- Cámara ----------
    function camAt(t) { const C = cfg.CAM; let i = 0; while (i < C.length - 2 && t > C[i + 1][0]) i++; const [t0, p0, l0] = C[i], [t1, p1, l1] = C[i + 1]; const e = ease((t - t0) / (t1 - t0));
      cam.position.set(lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e)); cam.lookAt(lerp(l0[0], l1[0], e), lerp(l0[1], l1[1], e), lerp(l0[2], l1[2], e)); }

    const logo = new Image(); logo.src = window.LOGO_SP;
    const hero = guy(cfg.hero); hero.g.position.set(0, 0, -.55);
    const api = { THREE, scene, add, M, ctex, card, bub, show, guy, pose, rr, txt, prog, ease, back, lerp, clamp, hero, mon, phone, SCR, PH, logo, signM, hemi, sunL, wallM, floorM, SC };
    cfg.setup && cfg.setup(api);

    window.seek = t => {
      camAt(t); karaoke(t); hero.apronDraw();
      { const k = 1 - ease(prog(t, SC[5] + .1, .5)); signM.scale.setScalar(Math.max(.01, k)); signM.visible = k > .02;
        const c = SIGN.c; c.clearRect(0, 0, 1200, 360); rr(c, 10, 10, 1180, 340, 60); c.fillStyle = cfg.sign[1]; c.fill(); c.lineWidth = 16; c.strokeStyle = '#fff'; c.stroke();
        txt(c, cfg.sign[0], 600, 185, `700 ${cfg.sign[2] || 124}px Fredoka`, '#fff', 'center'); SIGN.t.needsUpdate = true; }
      cfg.update(t, api);
      { const c = SCR.c; c.fillStyle = '#0d0d0d'; c.fillRect(0, 0, 960, 600);
        if (t >= SC[5]) { c.drawImage(logo, 330, 110, 300, 235); txt(c, 'safepixels.com.mx', 480, 440, '700 56px Fredoka', '#fff', 'center'); }
        else if (!cfg.screen || cfg.screen(t, c, api) === false) { c.drawImage(logo, 330, 130, 300, 235); txt(c, 'Safe Pixel', 480, 450, '700 60px Fredoka', '#fff', 'center'); }
        SCR.t.needsUpdate = true; }
      { const c = PH.c; c.fillStyle = '#111b21'; c.fillRect(0, 0, 300, 560); if (cfg.phoneScreen) cfg.phoneScreen(t, c, api); else txt(c, 'WhatsApp', 150, 70, '700 40px Inter', '#e9edef', 'center'); PH.t.needsUpdate = true; }
      { const k = ease(prog(t, SC[5] + 1.6, .6)); const el = document.getElementById('cta'); el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * 60}px) scale(${.9 + .1 * back(prog(t, SC[5] + 1.6, .6))})`; }
      renderer.render(scene, cam);
    };
    const go = () => window.seek(0); if (logo.complete) go(); else logo.onload = go;
  };
})();
