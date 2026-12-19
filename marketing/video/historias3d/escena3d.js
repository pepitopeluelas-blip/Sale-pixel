/* Motor 3D de las historias de Safe Pixel (Three.js r128).
   Escena: piso, pedestal, monitor con pantalla dibujada en canvas, celular opcional y tarjetas flotantes.
   Todo se calcula a partir del tiempo t, así render.js puede grabar cuadro por cuadro con window.seek(t). */
(function () {
  const W = 1080, H = 1920;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const back = x => { x = clamp(x); const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const prog = (t, a, d = .6) => clamp((t - a) / d);
  const lerp = (a, b, k) => a + (b - a) * k;

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(ctx, s, x, y, font, color, align = 'left') { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }

  function canvasTex(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
    return { c, ctx: c.getContext('2d'), tex };
  }

  window.Escena = function (cfg) {
    const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const bg = new THREE.Color(cfg.bg || 0x0b0b0b);
    scene.background = bg; scene.fog = new THREE.Fog(bg, 16, 34);
    const cam = new THREE.PerspectiveCamera(34, W / H, .1, 100);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x111111, .45); scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, .9); key.position.set(4, 8, 6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6; scene.add(key);
    const rim = new THREE.PointLight(cfg.rim || 0xe11d48, 1.4, 14); rim.position.set(-4, 3, -3); scene.add(rim);
    const glow = new THREE.PointLight(0xffffff, .7, 8); glow.position.set(0, 2.2, 2.4); scene.add(glow);

    // Piso y pedestal
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: .6, metalness: .4 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, .3, 64), new THREE.MeshStandardMaterial({ color: 0x0e0e0e, roughness: .35, metalness: .85 }));
    ped.position.y = .15; ped.receiveShadow = true; ped.castShadow = true; scene.add(ped);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.42, .025, 8, 128), new THREE.MeshBasicMaterial({ color: cfg.rim || 0xe11d48 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = .3; scene.add(ring);

    // Monitor
    const mon = new THREE.Group(); scene.add(mon);
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .35, metalness: .6 });
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, .16), dark); bezel.castShadow = true; mon.add(bezel);
    const backBox = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, .22), dark); backBox.position.z = -.16; mon.add(backBox);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(.32, 1.25, .14), dark); neck.position.set(0, -1.55, -.22); neck.castShadow = true; mon.add(neck);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.7, .07, 1.0), dark); foot.position.set(0, -2.18, -.05); foot.castShadow = true; mon.add(foot);
    const S = canvasTex(1600, 1000);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.24, 2.65), new THREE.MeshBasicMaterial({ map: S.tex, toneMapped: false }));
    screen.position.z = .081; mon.add(screen);
    mon.position.set(0, 2.55, 0);

    // Celular (opcional)
    const phone = new THREE.Group(); scene.add(phone);
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.1, .1), new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: .3, metalness: .7 }));
    pBody.castShadow = true; phone.add(pBody);
    const P = canvasTex(540, 1080);
    const pScreen = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.9), new THREE.MeshBasicMaterial({ map: P.tex, toneMapped: false }));
    pScreen.position.z = .051; phone.add(pScreen);
    phone.visible = false;

    // Tarjetas flotantes (planos con textura)
    function card(w, h, pw = 900) {
      const ph = Math.round(pw * h / w); const T = canvasTex(pw, ph);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T.tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
      scene.add(m); m.visible = false; return { m, ...T, w: pw, h: ph };
    }
    // Pin de ubicación 3D
    function pin(color = 0xe11d48) {
      const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color, roughness: .3, metalness: .2, emissive: color, emissiveIntensity: .25 });
      const s = new THREE.Mesh(new THREE.SphereGeometry(.32, 32, 16), mat); s.position.y = .55; g.add(s);
      const c = new THREE.Mesh(new THREE.ConeGeometry(.29, .6, 32), mat); c.rotation.x = Math.PI; c.position.y = .2; g.add(c);
      const d = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); d.position.set(0, .55, .26); g.add(d);
      g.traverse(o => o.castShadow = true); scene.add(g); g.visible = false; return g;
    }

    const logo = new Image(); logo.src = window.LOGO_SP;
    const api = { THREE, scene, cam, mon, screen, S, phone, P, card, pin, rr, txt, ease, back, prog, lerp, clamp, logo, bg, rim, ring, hemi, key, glow };
    cfg.setup && cfg.setup(api);

    function camAt(t) {
      const k = cfg.cam; let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
      const [t0, p0, l0] = k[i], [t1, p1, l1] = k[i + 1];
      const e = ease((t - t0) / (t1 - t0 || 1));
      cam.position.set(lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e));
      cam.lookAt(lerp(l0[0], l1[0], e), lerp(l0[1], l1[1], e), lerp(l0[2], l1[2], e));
    }

    window.seek = t => {
      document.getAnimations().forEach(a => { a.pause(); a.currentTime = t * 1000; });
      camAt(t);
      cfg.update(t, api);
      S.tex.needsUpdate = true; if (phone.visible) P.tex.needsUpdate = true;
      renderer.render(scene, cam);
    };
    const ready = () => window.seek(0);
    if (logo.complete) ready(); else logo.onload = ready;
  };
})();
