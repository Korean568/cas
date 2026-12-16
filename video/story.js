  /* ════════════════ C.A.S. 소개 영상 (30초) ════════════════
   * 대본: 저녁의 TRIBE 성 앞 친구 여섯 → 해커 셋 낙하 → 뉴비 리모컨 → 🛡 방패가 솟아 공격을 막음
   *     → 몰래 오던 해커를 김이 ☑ 체크박스로 막아 날려 보냄 → 닌자가 지붕에서 🔭 망원경 (초록 파동)
   *     → 돼지가 🔍 돋보기로 코드 판을 보고 빨간 줄을 고침 → 해커 도망 · 다 같이 점프 → C.A.S. 로고
   * 오프닝(블로그/opening/scene.js)의 인형 · 무대를 그대로 빌려 쓴다. frame(t) 는 t 만 보고 그린다. */
  var END = 30, LOGO_AT = 27.3;
  X.tall = -11.6; // 영상에서는 키 큰 베이컨이 왼쪽 끝 (오른쪽은 방패 · 해커 자리)
  function basic(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o || {})); }
  function canvasMat(w, h, draw, opt) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    var t = new T.CanvasTexture(c);
    return new T.MeshBasicMaterial(Object.assign({ map: t, transparent: true, fog: false, side: T.DoubleSide }, opt || {}));
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ── TRIBE 성 ── */
  var castle = pivot(0, 0, scene); castle.position.z = -7;
  var wallMat = mat(0x2d3a57), wallTop = mat(0x3a4a6e);
  var front = canvasMat(1024, 360, function (g, w, h) {
    g.fillStyle = "#2d3a57"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#26314a"; for (var y = 0; y < h; y += 40) for (var x = (y / 40) % 2 ? 0 : 60; x < w; x += 120) g.fillRect(x, y, 116, 36);
    g.fillStyle = "#7fe3ff"; [[90, 70], [250, 70], [774, 70], [934, 70]].forEach(function (p) { g.fillRect(p[0] - 30, p[1], 60, 80); });
    g.fillStyle = "#151b2a"; rr(g, 432, 170, 160, 190, 70); g.fill();
    g.fillStyle = "#eef3f8"; g.font = "900 120px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TRIBE", 512, 96);
  }, { transparent: false, side: T.FrontSide });
  box(14, 5, 3, [wallMat, wallMat, wallTop, wallMat, front, wallMat], 0, 2.5, 0, castle);
  [-7.6, 7.6].forEach(function (x) {
    box(2.6, 7, 2.6, wallMat, x, 3.5, 0, castle);
    for (var k = 0; k < 4; k++) box(0.6, 0.7, 0.6, wallTop, x - 0.95 + k * 0.63, 7.35, 1.0, castle);
    box(0.7, 0.9, 0.1, basic(0x7fe3ff), x, 4.8, 1.32, castle);
  });
  for (var cr = 0; cr < 11; cr++) box(0.7, 0.6, 0.7, wallTop, -6 + cr * 1.2, 5.3, 1.1, castle);
  var flagPole = box(0.12, 3, 0.12, mat(0xcfd6df), 0, 6.5, 0, castle);
  var flag = box(1.6, 0.9, 0.06, basic(0x3ad29f), 0.85, 7.5, 0, castle);

  /* ── 해커 셋 ── */
  var hackFace = tex(function (g, s) { fill(g, s, "#17171d"); g.fillStyle = "#0b0b0f"; g.fillRect(0, 0, s, 28); g.fillRect(0, 100, s, 28); });
  var hackShirt = tex(function (g, s) {
    fill(g, s, "#1b1c24"); g.fillStyle = "#2fdc6a"; g.font = "700 16px Consolas, monospace";
    for (var y = 18; y < s; y += 22) g.fillText(y % 44 ? "0101" : "1011", 30 + (y % 3) * 6, y);
  });
  var eyeMat = basic(0xff2a2a);
  function hacker() {
    var h = doll({ head: faces(hackFace, 0x17171d), torso: faces(hackShirt, 0x1b1c24), arm: 0x1b1c24, hand: 0x2a2b35, leg: 0x111116 });
    box(0.8, 0.34, 0.8, mat(0x0b0b0f), 0, 0.74, -0.02, h.head);
    box(0.8, 0.7, 0.12, mat(0x0b0b0f), 0, 0.36, -0.36, h.head);
    box(0.13, 0.08, 0.02, eyeMat, -0.15, 0.36, 0.34, h.head);
    box(0.13, 0.08, 0.02, eyeMat, 0.15, 0.36, 0.34, h.head);
    return h;
  }
  var HX = [11.2, 13.6, 16.0];
  var hk = [hacker(), hacker(), hacker()];

  /* ── 🛡 방패 (C.A.S. 로고 모양: 흰 방패에 검은 A) ── */
  function shieldShape(s) {
    var p = new T.Shape();
    p.moveTo(0, 1.15 * s); p.lineTo(1 * s, 0.84 * s); p.lineTo(1 * s, 0.05 * s);
    p.quadraticCurveTo(1 * s, -0.8 * s, 0, -1.2 * s); p.quadraticCurveTo(-1 * s, -0.8 * s, -1 * s, 0.05 * s);
    p.lineTo(-1 * s, 0.84 * s); p.closePath(); return p;
  }
  var shieldG = pivot(8.4, 0, scene); shieldG.rotation.y = 0.62;
  var shieldMat = new T.MeshLambertMaterial({ color: 0xf2f4f7, emissive: 0x9fb4c8, emissiveIntensity: 0.45 });
  var sh = new T.Mesh(new T.ExtrudeGeometry(shieldShape(2.1), { depth: 0.3, bevelEnabled: false }), shieldMat);
  sh.position.z = -0.15; shieldG.add(sh);
  var A = new T.Shape();
  A.moveTo(-0.95, -1.05); A.lineTo(-0.3, 1.05); A.lineTo(0.3, 1.05); A.lineTo(0.95, -1.05); A.lineTo(0.55, -1.05); A.lineTo(0.38, -0.5);
  A.lineTo(-0.38, -0.5); A.lineTo(-0.55, -1.05); A.closePath();
  var Ah = new T.Path(); Ah.moveTo(-0.24, -0.16); Ah.lineTo(0, 0.64); Ah.lineTo(0.24, -0.16); Ah.closePath(); A.holes.push(Ah);
  var aMesh = new T.Mesh(new T.ExtrudeGeometry(A, { depth: 0.06, bevelEnabled: false }), mat(0x0b0c13));
  aMesh.position.set(0, 0.05, 0.17); aMesh.scale.setScalar(0.95); shieldG.add(aMesh);
  var aBack = aMesh.clone(); aBack.position.z = -0.23; aBack.rotation.y = Math.PI; shieldG.add(aBack);
  var shieldGlow = (function () {
    var c = document.createElement("canvas"); c.width = c.height = 128;
    var g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, "rgba(200,240,255,.9)"); r.addColorStop(1, "rgba(120,200,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0, fog: false, depthWrite: false, blending: T.AdditiveBlending }));
  })();
  scene.add(shieldGlow);

  /* ── 불꽃 (공중 어디서나) ── */
  function spark(t0, x, y, z, n, power, color, life) {
    life = life || 0.7;
    var m = basic(color, { transparent: true, depthWrite: false });
    var parts = [];
    for (var i = 0; i < n; i++) {
      var a = rnd() * Math.PI * 2, b = rnd() * Math.PI - Math.PI / 2, sp = (0.5 + rnd()) * power;
      var mesh = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 0.14), m); mesh.visible = false; scene.add(mesh);
      parts.push({ m: mesh, vx: Math.cos(a) * Math.cos(b) * sp, vy: Math.sin(b) * sp + power * 0.4, vz: Math.sin(a) * Math.cos(b) * sp });
    }
    return function (t) {
      var d = t - t0, on = d >= 0 && d < life;
      m.opacity = on ? 1 - d / life : 0;
      parts.forEach(function (p) {
        p.m.visible = on; if (!on) return;
        p.m.position.set(x + p.vx * d, Math.max(0.08, y + p.vy * d - 4 * d * d), z + p.vz * d);
        p.m.scale.setScalar(1.2 - d / life);
      });
    };
  }

  /* ── 공격 구슬 (해커 → 성, 방패에 막혀 튕긴다) ── */
  var shotMat = basic(0xff3b2f);
  var SHOTS = [[8.3, 0], [8.7, 1], [9.0, 2], [9.4, 0], [9.75, 1], [10.1, 2]];
  var effects = [];
  var shots = SHOTS.map(function (s) {
    var m = new T.Mesh(new T.BoxGeometry(0.34, 0.34, 0.34), shotMat); m.visible = false; scene.add(m);
    var hit = s[0] + 0.45;
    effects.push(spark(hit, 8.9, 2.7 + (s[1] - 1) * 0.5, 0.6, 12, 3, 0xdff6ff, 0.6));
    return { t0: s[0], hit: hit, who: s[1], m: m };
  });

  /* ── ☑ 해커가 아닙니다 판 ── */
  function panelDraw(bad) {
    return function (g, w, h) {
      g.fillStyle = bad ? "#ffecec" : "#ffffff"; rr(g, 6, 6, w - 12, h - 12, 26); g.fill();
      g.lineWidth = 8; g.strokeStyle = bad ? "#ff4d4d" : "#c9d2dc"; rr(g, 6, 6, w - 12, h - 12, 26); g.stroke();
      g.lineWidth = 10; g.strokeStyle = bad ? "#ff4d4d" : "#5b6675"; rr(g, 48, 58, 104, 104, 14); g.stroke();
      g.fillStyle = "#c9d2dc"; g.fillRect(186, 86, 250, 22); g.fillRect(186, 124, 170, 22);
      g.fillStyle = "#3ad29f"; g.beginPath(); g.moveTo(452, 70); g.lineTo(492, 84); g.lineTo(492, 118); g.quadraticCurveTo(492, 150, 452, 166); g.quadraticCurveTo(412, 150, 412, 118); g.lineTo(412, 84); g.closePath(); g.fill();
      if (bad) { g.lineWidth = 16; g.strokeStyle = "#ff3030"; g.lineCap = "round"; g.beginPath(); g.moveTo(66, 76); g.lineTo(134, 144); g.moveTo(134, 76); g.lineTo(66, 144); g.stroke(); }
    };
  }
  var panelOk = canvasMat(520, 220, panelDraw(false)), panelBad = canvasMat(520, 220, panelDraw(true));
  var panel = new T.Mesh(new T.PlaneGeometry(2.6, 1.1), panelOk);
  panel.position.set(7.4, 2.6, 2.2); scene.add(panel);

  /* ── 🔭 망원경 · 초록 파동 ── */
  var scope = pivot(0, 0, ninja.head);
  var scopeTube = new T.Mesh(new T.CylinderGeometry(0.09, 0.13, 0.8, 12), mat(0x2a2a30));
  scopeTube.rotation.x = Math.PI / 2; scopeTube.position.set(0.16, 0.36, 0.72); scope.add(scopeTube);
  var lens = new T.Mesh(new T.CylinderGeometry(0.135, 0.135, 0.04, 12), basic(0x9fe8ff));
  lens.rotation.x = Math.PI / 2; lens.position.set(0.16, 0.36, 1.12); scope.add(lens);
  var rings = [16.9, 18.1, 19.2].map(function (t0) {
    var m = new T.Mesh(new T.RingGeometry(0.94, 1, 64), basic(0x3ad29f, { transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return { t0: t0, m: m };
  });
  var bang = (function () {
    var c = document.createElement("canvas"); c.width = c.height = 128;
    var g = c.getContext("2d"); g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill();
    g.fillStyle = "#1a1200"; g.font = "900 96px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("!", 64, 70);
    return new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false, fog: false });
  })();
  var bangs = [0, 1].map(function () { var s = new T.Sprite(bang); s.scale.set(0.7, 0.7, 1); s.visible = false; scene.add(s); return s; });

  /* ── 🔍 코드 판 · 돋보기 ── */
  function codeDraw(fixed) {
    return function (g, w, h) {
      g.fillStyle = "#0d1420"; rr(g, 4, 4, w - 8, h - 8, 22); g.fill();
      g.strokeStyle = "#2a3a52"; g.lineWidth = 6; rr(g, 4, 4, w - 8, h - 8, 22); g.stroke();
      ["#ff6b6b", "#ffd23a", "#3ad29f"].forEach(function (c, i) { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 26, 30, 8, 0, 7); g.fill(); });
      var seedK = 5; function rk() { seedK = (seedK * 16807) % 2147483647; return seedK / 2147483647; }
      for (var i = 0; i < 9; i++) {
        var y = 62 + i * 34, bad = i === 5;
        if (bad) { g.fillStyle = fixed ? "rgba(58,210,159,.22)" : "rgba(255,70,70,.25)"; g.fillRect(14, y - 6, w - 28, 30); }
        var x = 30 + (i % 3) * 22;
        for (var k = 0; k < 3; k++) {
          var ww = 40 + rk() * 110;
          g.fillStyle = bad ? (fixed ? "#3ad29f" : "#ff5a5a") : ["#7fb4ff", "#c79bff", "#9ad1a8", "#e7c27b"][(i + k) % 4];
          g.fillRect(x, y, ww, 16); x += ww + 14;
        }
      }
      if (fixed) { g.strokeStyle = "#3ad29f"; g.lineWidth = 22; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(w - 150, h - 110); g.lineTo(w - 110, h - 70); g.lineTo(w - 40, h - 150); g.stroke(); }
    };
  }
  var codeBad = canvasMat(512, 384, codeDraw(false)), codeGood = canvasMat(512, 384, codeDraw(true));
  var code = new T.Mesh(new T.PlaneGeometry(3.4, 2.55), codeBad);
  code.position.set(-6.6, 2.9, 2.4); code.rotation.y = 0.55; scene.add(code);
  var mag = pivot(0, -0.96, pig.armP);
  var magRing = new T.Mesh(new T.TorusGeometry(0.3, 0.06, 8, 24), mat(0x3a3a42)); magRing.position.set(0, -0.55, 0); mag.add(magRing);
  var magGlass = new T.Mesh(new T.CircleGeometry(0.28, 24), basic(0xbfefff, { transparent: true, opacity: 0.45, side: T.DoubleSide })); magGlass.position.set(0, -0.55, 0); mag.add(magGlass);
  box(0.09, 0.32, 0.09, mat(0x6b4a2a), 0, -0.12, 0, mag);
  effects.push(spark(22.3, -6.0, 3.0, 2.8, 16, 2.6, 0x3ad29f, 0.8), spark(22.35, -8.5, 2.4, 3.9, 10, 1.8, 0xb6ffcf, 0.7));

  /* ── 흙먼지 (해커 착지 · 닌자 착지) ── */
  var DUST = 0xcbb08a;
  effects.push(spark(4.5, HX[0], 0.2, 0, 12, 2.2, DUST), spark(4.9, HX[1], 0.2, 0, 12, 2.2, DUST), spark(5.3, HX[2], 0.2, 0, 12, 2.2, DUST));
  effects.push(spark(16.3, -3.6, 5.6, -6.2, 12, 2, DUST));
  effects.push(spark(13.25, 9.4, 2.2, 2.2, 18, 3.5, 0xff5a5a));

  /* ── 카메라 길 [시각, 위치, 바라보는 곳] ── */
  var ROUTE = [
    [0, [1, 15, 31], [1, 6, -4]],
    [3.0, [0, 4.6, 22], [0, 2.8, -2]],
    [3.9, [5.5, 4.4, 23], [7, 3, 0]],
    [6.8, [5.5, 4.4, 23], [7, 2.8, 0]],
    [7.7, [3.6, 3.1, 14.5], [6, 2.7, 0]],
    [10.9, [4.2, 3.1, 15.5], [6.4, 2.9, 0]],
    [11.7, [7.2, 2.7, 11.5], [7.8, 2.3, 1.6]],
    [14.7, [8.6, 3.6, 13], [10.5, 3.6, 0]],
    [15.5, [-0.8, 6.8, 3.2], [-3.6, 6.4, -6.2]],
    [17.3, [-0.6, 7.0, 2.6], [-3.4, 6.6, -6.2]],
    [18.3, [3, 9.5, 23], [5, 3, -2]],
    [19.9, [3, 9.5, 23], [5, 3, -2]],
    [20.7, [-1.2, 3.6, 12.5], [-5.4, 2.4, 1.6]],
    [23.9, [-1.6, 3.4, 11.5], [-5.6, 2.4, 1.6]],
    [24.5, [2, 4.6, 21.5], [3, 3, 0]],
    [26.6, [2, 4.6, 21.5], [3, 3, 0]],
    [28.4, [2, 2.6, 21.5], [2, 22, -20]],
    [END, [2, 2.6, 21.5], [2, 24, -20]],
  ];
  function moveCamera(t) {
    var i = 0;
    while (i < ROUTE.length - 2 && t >= ROUTE[i + 1][0]) i++;
    var P = ROUTE[i], Q = ROUTE[i + 1], u = ss(P[0], Q[0], t);
    cam.position.set(lerp(P[1][0], Q[1][0], u), lerp(P[1][1], Q[1][1], u), lerp(P[1][2], Q[1][2], u));
    cam.lookAt(lerp(P[2][0], Q[2][0], u), lerp(P[2][1], Q[2][1], u), lerp(P[2][2], Q[2][2], u));
  }
  function walk(c, u, speed) { var s = Math.sin(u * speed) * 0.7; c.legN.rotation.x = s; c.legP.rotation.x = -s; c.armN.rotation.x = -s * 0.8; c.armP.rotation.x = s * 0.8; }
  function idle(c, t, k) { c.body.position.y = c.by + Math.sin(t * 2.2 + k) * 0.025; c.head.rotation.y = Math.sin(t * 0.9 + k) * 0.12; }
  function cheer(c, t, k) {
    var j = Math.abs(Math.sin((t - 24.6) * 6.2 + k));
    c.root.position.y += j * 0.65 * ss(24.6, 24.9, t) * (1 - ss(26.6, 27.2, t));
    var up = ss(24.6, 24.85, t) * (1 - ss(26.6, 27.2, t));
    c.armN.rotation.z = lerp(c.armN.rotation.z, -2.7, up); c.armP.rotation.z = lerp(c.armP.rotation.z, 2.7, up);
  }
  var cNight = new T.Color(0x070a1c), cDay = new T.Color(0xcfeaff);
  var friends = [noob, bacon, pig, kim, jam, ninja, sci, tall];
  var NAMES = ["noob", "bacon", "pig", "kim", "jam", "ninja", "sci", "tall"];
  katana.visible = false;

  /* ── 시각 t 의 화면 ── */
  function frame(t) {
    var night = lerp(0.5, 0.93, ss(26.6, 28.4, t));
    skyU.n.value = night; starMat.opacity = ss(0.35, 0.8, night); cloudMat.opacity = 1 - ss(0.5, 0.85, night) * 0.85;
    hemi.intensity = lerp(0.62, 0.16, night); sun.intensity = lerp(0.6, 0.1, night);
    scene.fog.color.copy(cDay).lerp(cNight, night);
    flag.rotation.y = Math.sin(t * 3) * 0.25;

    friends.forEach(function (c, k) { pose(c, X[NAMES[k]]); idle(c, t, k); });
    // 해커가 나타나면 다 같이 오른쪽을 본다
    var look = ss(4.3, 4.8, t) * (1 - ss(24.4, 24.8, t));
    friends.forEach(function (c) { c.head.rotation.y += 0.7 * look; });

    /* 해커 */
    hk.forEach(function (h, i) {
      pose(h, HX[i]); h.root.rotation.y = -0.5;
      var t0 = 3.9 + i * 0.4, a = drop(h, t, t0, t0 + 0.6, 12);
      if (t < t0) h.root.visible = false;
      if (a >= 0) { h.armN.rotation.z = -2.4; h.armP.rotation.z = 2.4; }
      idle(h, t, i + 3);
      // 공격: 팔을 앞으로 내민다
      var atk = ss(8.0, 8.2, t) * (1 - ss(10.6, 10.9, t));
      h.armP.rotation.x = -1.4 * atk; h.armN.rotation.x = -1.4 * atk * (i === 1 ? 1 : 0.4);
      if (i < 2) {
        // 바깥 검사에 걸림 → 도망
        var flee = ss(24.2, 25.7, t);
        if (flee > 0) { h.root.position.x += flee * 14; h.root.position.y += Math.sin(flee * Math.PI) * 6 + flee * 4; h.root.rotation.z = -flee * 6; }
        if (t > 25.7) h.root.visible = false;
      }
    });
    /* 셋째 해커: 방패 옆으로 몰래 → 체크박스에 걸려 날아감 */
    var h3 = hk[2];
    if (t > 10.9) {
      var sneak = ss(11.0, 12.8, t);
      h3.root.position.set(lerp(HX[2], 9.6, sneak), h3.root.position.y, lerp(0, 2.2, sneak));
      h3.root.rotation.y = -Math.PI / 2 * (1 - ss(12.8, 13.0, t) * 0.4);
      if (t < 12.8) walk(h3, t, 11);
      var fly = ss(13.25, 14.6, t);
      if (fly > 0) {
        h3.root.position.x += fly * 13; h3.root.position.y += Math.sin(fly * Math.PI * 0.8) * 7; h3.root.position.z -= fly * 4;
        h3.root.rotation.z = -fly * 8; h3.root.rotation.x = fly * 3;
      }
      if (t > 14.6) h3.root.visible = false;
    }

    /* 뉴비 리모컨 → 방패 */
    var raise = ss(7.0, 7.4, t) * (1 - ss(10.6, 11.0, t));
    noob.armP.rotation.x = -1.5 * raise; noob.head.rotation.y = 0.5 * raise;
    lidHinge.rotation.x = -2.1 * ss(7.2, 7.4, t);
    var press = ss(7.5, 7.58, t) * (1 - ss(7.7, 7.85, t));
    remote.visible = t < 11.2;
    btn.position.z = 0.095 - 0.03 * press;
    var hit = ss(7.5, 7.62, t) * (1 - ss(7.9, 8.5, t));
    glow.position.setFromMatrixPosition(btn.matrixWorld); glow.material.opacity = hit; glow.scale.setScalar(0.4 + hit * 3);
    redLight.position.copy(glow.position); redLight.intensity = 3 * hit;
    var up = ss(7.7, 8.4, t);
    shieldG.visible = up > 0.001;
    shieldG.position.y = lerp(-4.5, 2.6, up) + Math.sin(t * 2) * 0.06 * up;
    shieldG.scale.setScalar(lerp(0.4, 1, up));
    var pulse = 0;
    shots.forEach(function (s) { var d = t - s.hit; if (d >= 0 && d < 0.35) pulse = Math.max(pulse, 1 - d / 0.35); });
    shieldMat.emissiveIntensity = 0.45 + pulse * 0.9 + (up > 0 && up < 1 ? 0.8 : 0);
    shieldGlow.position.set(8.4, shieldG.position.y + 0.2, 0.3);
    shieldGlow.material.opacity = (0.35 + pulse * 0.6) * up * (1 - ss(24.4, 25.2, t) * 0.6);
    shieldGlow.scale.setScalar(6 + pulse * 2);

    /* 공격 구슬 */
    shots.forEach(function (s) {
      var d = t - s.t0, from = HX[s.who], y0 = 2.5;
      s.m.visible = d >= 0 && d < 1.1;
      if (!s.m.visible) return;
      var ty = 2.7 + (s.who - 1) * 0.5;
      if (t < s.hit) { var u = d / (s.hit - s.t0); s.m.position.set(lerp(from - 0.6, 8.9, u), lerp(y0, ty, u) + Math.sin(u * Math.PI) * 0.6, lerp(0, 0.6, u)); }
      else { var b = t - s.hit; s.m.position.set(8.9 + b * 9, ty + b * 7 - b * b * 6, 0.6 + b * 3); }
      s.m.rotation.set(t * 9, t * 7, 0);
    });

    /* 김 + 체크박스 판 */
    var kimGo = ss(11.2, 12.2, t) * (1 - ss(14.8, 15.6, t));
    kim.root.position.set(lerp(X.kim, 5.7, kimGo), kim.root.position.y, lerp(0, 2.0, kimGo));
    kim.root.rotation.y = Math.PI / 2 * kimGo;
    if (t > 11.2 && t < 12.2) walk(kim, t, 12);
    kim.armP.rotation.x = -1.55 * ss(12.3, 12.6, t) * (1 - ss(14.4, 14.8, t));
    var pIn = ss(12.3, 12.7, t) * (1 - ss(14.6, 15.0, t));
    panel.visible = pIn > 0.01;
    panel.scale.setScalar(Math.max(0.01, pIn) * (1 + 0.12 * Math.exp(-Math.max(0, t - 13.0) * 8) * (t > 13 ? 1 : 0)));
    panel.material = t > 13.0 ? panelBad : panelOk;
    panel.lookAt(cam.position);

    /* 닌자: 지붕으로 → 망원경 */
    var jump = ss(15.6, 16.3, t);
    if (t > 15.6) {
      ninja.root.position.set(lerp(X.ninja, -3.6, jump), Math.max(0, lerp(0, 5.6, jump) + Math.sin(jump * Math.PI) * 3), lerp(0, -6.2, jump));
      if (t < 16.3) { ninja.body.rotation.x = -jump * Math.PI * 2; ninja.legN.rotation.x = -0.8; ninja.legP.rotation.x = 0.6; }
      ninja.root.rotation.y = Math.PI / 2 * ss(16.3, 16.6, t);
      if (t > 16.3) drop(ninja, t, 16.0, 16.3, 0.01), ninja.root.position.y = 5.6;
    }
    scope.visible = t > 16.5;
    ninja.armP.rotation.x = -1.9 * ss(16.4, 16.7, t);
    rings.forEach(function (r) {
      var d = t - r.t0; r.m.visible = d >= 0 && d < 1.6 && t < 24.4;
      if (!r.m.visible) return;
      var s = 1 + d * 16; r.m.scale.set(s, s, s); r.m.position.set(-3.6, 5.7 - d * 2.6, -6.2);
      r.m.material.opacity = (1 - d / 1.6) * 0.9;
    });
    bangs.forEach(function (b, i) {
      var on = t > 17.7 + i * 0.2 && t < 24.3;
      b.visible = on && hk[i].root.visible;
      if (!b.visible) return;
      b.position.set(hk[i].root.position.x, hk[i].root.position.y + 3.4 + Math.sin(t * 6 + i) * 0.08, hk[i].root.position.z);
      var pop = ss(17.7 + i * 0.2, 17.95 + i * 0.2, t); b.scale.set(0.8 * pop, 0.8 * pop, 1);
    });

    /* 돼지 · 잼민이 · 베이컨: 코드 판으로 */
    var go = ss(20.0, 20.9, t) * (1 - ss(24.0, 24.6, t));
    pig.root.position.set(lerp(X.pig, -4.6, go), pig.root.position.y, lerp(0, 2.2, go));
    bacon.root.position.set(lerp(X.bacon, -3.2, go), bacon.root.position.y, lerp(0, 0.9, go));
    jam.root.position.set(lerp(X.jam, -2.2, go), jam.root.position.y, lerp(0, 1.9, go));
    [pig, bacon, jam].forEach(function (c, k) {
      c.root.rotation.y = -1.9 * go; if (t > 20.0 && t < 20.9) walk(c, t, 12 + k);
    });
    mag.visible = t > 20.4 && t < 24.4;
    pig.armP.rotation.x = -1.35 * ss(20.8, 21.1, t) * (1 - ss(24.0, 24.4, t)) + Math.sin(t * 3) * 0.08 * go;
    jam.armP.rotation.x = -1.2 * ss(21.0, 21.3, t) * (1 - ss(22.2, 22.5, t));
    code.visible = t > 20.3 && t < 24.6;
    code.scale.setScalar(Math.max(0.01, ss(20.3, 20.7, t) * (1 - ss(24.2, 24.6, t))));
    code.material = t > 22.3 ? codeGood : codeBad;
    // 과학자: 코드 판 옆에서 플라스크를 들고, 고쳐지면 플라스크가 반짝
    var sg = ss(20.0, 21.0, t) * (1 - ss(24.0, 24.6, t));
    sci.root.position.set(lerp(X.sci, -8.9, sg), sci.root.position.y, lerp(0, 3.6, sg));
    sci.root.rotation.y = 0.5 * sg; if (t > 20.0 && t < 21.0) walk(sci, t, 11);
    sci.armP.rotation.x = -1.2 * ss(21.2, 21.5, t) * (1 - ss(23.6, 24.0, t));
    flaskJuice.color.setHex(t > 22.3 && t < 23.6 ? 0xb6ffcf : 0x5dff8a);
    // 키 큰 베이컨: 해커를 보고 깜짝 (팔을 든다)
    tall.armN.rotation.z = -0.5 * ss(4.4, 4.7, t) * (1 - ss(6.5, 7.0, t)); tall.armP.rotation.z = 0.5 * ss(4.4, 4.7, t) * (1 - ss(6.5, 7.0, t));

    /* 다 같이 점프 */
    friends.forEach(function (c, k) { cheer(c, t, k * 0.7); });

    effects.forEach(function (fx) { fx(t); });
    moveCamera(t);
    R.render(scene, cam);
    return { logo: ss(LOGO_AT, LOGO_AT + 0.9, t), dark: ss(26.8, 28.4, t) * 0.55, fade: ss(0, 0.4, t) * (1 - ss(END - 0.35, END, t)) };
  }

  var W = 1280, H = 720;
  R.setPixelRatio(1); R.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix();
  window.CAS_INTRO = { END: END, frame: frame, canvas: R.domElement, W: W, H: H };
})();
