/* C.A.S. 소개 영상 장면 — 손으로 고치지 말 것: video/build.py 가 story.js 와 ../../블로그/opening/scene.js(인형 · 무대)를 합쳐 만든다 */
(function () {
  var T = THREE;
  /* ── 작은 도구 ───────────────────────────────── */
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, t) { var u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; } // 매번 같은 장면이 되도록

  var mats = {};
  function mat(c) { return mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c })); }
  function tex(draw, pixel) {
    var c = document.createElement("canvas");
    c.width = c.height = 128;
    draw(c.getContext("2d"), 128);
    var t = new T.CanvasTexture(c);
    if (pixel) t.magFilter = t.minFilter = T.NearestFilter;
    return new T.MeshLambertMaterial({ map: t });
  }
  /* 상자 면 순서: +x -x +y -y +z(앞) -z(뒤) */
  function faces(front, side, top, back) {
    var s = mat(side);
    return [s, s, mat(top === undefined ? side : top), s, front, mat(back === undefined ? side : back)];
  }
  function box(w, h, d, m, x, y, z, parent) {
    var b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    b.castShadow = true;
    parent.add(b);
    return b;
  }
  function pivot(x, y, parent) {
    var g = new T.Group();
    g.position.set(x, y, 0);
    parent.add(g);
    return g;
  }

  /* ── 네모 인형 ───────────────────────────────── */
  /* 발이 y=0, 키 약 2.7. 몸통 회전은 허리(body)를 중심으로 한다.
     armP 는 화면 오른쪽(+x) 팔, armN 은 왼쪽(-x) 팔이다. */
  function doll(o) {
    var root = new T.Group();
    var body = pivot(0, 1.3, root);
    var legN = pivot(-0.25, -0.3, body), legP = pivot(0.25, -0.3, body);
    box(0.48, 1, 0.48, mat(o.leg), 0, -0.5, 0, legN);
    box(0.48, 1, 0.48, mat(o.leg), 0, -0.5, 0, legP);
    box(1, 1, 0.5, o.torso, 0, 0.2, 0, body);
    var head = pivot(0, 0.7, body);
    box(0.66, 0.66, 0.66, o.head, 0, 0.33, 0, head);
    var armN = pivot(-0.75, 0.66, body), armP = pivot(0.75, 0.66, body);
    [armN, armP].forEach(function (a) {
      box(0.46, 0.8, 0.46, mat(o.arm), 0, -0.38, 0, a);
      box(0.46, 0.2, 0.46, mat(o.hand), 0, -0.88, 0, a);
    });
    scene.add(root);
    root.visible = false;
    return { root: root, body: body, head: head, armN: armN, armP: armP, legN: legN, legP: legP, by: 1.3 };
  }
  /* 키 큰 인형 (로블록스 키 큰 몸): 다리 · 몸통 · 팔이 길쭉하다. 발이 y=0, 키 약 3.5. by = 허리 높이 */
  function tallDoll(o) {
    var root = new T.Group();
    var body = pivot(0, 1.75, root);
    var legN = pivot(-0.22, -0.35, body), legP = pivot(0.22, -0.35, body);
    box(0.42, 1.4, 0.42, mat(o.leg), 0, -0.7, 0, legN);
    box(0.42, 1.4, 0.42, mat(o.leg), 0, -0.7, 0, legP);
    box(0.92, 1.3, 0.46, o.torso, 0, 0.3, 0, body);
    var head = pivot(0, 0.95, body);
    box(0.66, 0.66, 0.66, o.head, 0, 0.33, 0, head);
    var armN = pivot(-0.67, 0.88, body), armP = pivot(0.67, 0.88, body);
    [armN, armP].forEach(function (a) {
      box(0.4, 1.05, 0.4, mat(o.arm), 0, -0.5, 0, a);
      box(0.4, 0.2, 0.4, mat(o.hand), 0, -1.12, 0, a);
    });
    scene.add(root);
    root.visible = false;
    return { root: root, body: body, head: head, armN: armN, armP: armP, legN: legN, legP: legP, by: 1.75 };
  }
  function pose(c, x) {
    c.root.position.set(x, 0, 0);
    c.root.rotation.set(0, 0, 0);
    c.root.scale.set(1, 1, 1);
    c.body.position.y = c.by;
    c.body.rotation.set(0, 0, 0);
    c.body.scale.set(1, 1, 1);
    c.head.rotation.set(0, 0, 0);
    [c.armN, c.armP, c.legN, c.legP].forEach(function (p) { p.rotation.set(0, 0, 0); });
    c.root.visible = true;
  }
  /* 하늘에서 떨어진다. 공중이면 0~1(진행도), 땅에 닿은 뒤면 -1 을 돌려준다. */
  function drop(c, t, t0, t1, high) {
    var h = high || 9;
    if (t < t1) {
      var u = clamp((t - t0) / (t1 - t0));
      c.root.position.y = h * (1 - u * u);
      return u;
    }
    var k = Math.exp(-(t - t1) * 9); // 쿵 하고 눌렸다가 펴진다
    c.body.scale.set(1 + 0.18 * k, 1 - 0.28 * k, 1 + 0.18 * k);
    c.body.position.y = c.by * (1 - 0.28 * k);
    c.legN.rotation.z = -0.25 * k;
    c.legP.rotation.z = 0.25 * k;
    return -1;
  }

  /* ── 무대 ────────────────────────────────────── */
  var R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  document.body.appendChild(R.domElement);

  var scene = new T.Scene();
  var cam = new T.PerspectiveCamera(40, 1, 0.1, 600);
  scene.fog = new T.Fog(0xcfeaff, 40, 130);

  var hemi = new T.HemisphereLight(0xffffff, 0x7a9a68, 0.62);
  var sun = new T.DirectionalLight(0xffffff, 0.6);
  sun.position.set(9, 22, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  var sc = sun.shadow.camera;
  sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.far = 70;
  scene.add(hemi, sun);

  var skyU = { n: { value: 0 } };
  var sky = new T.Mesh(
    new T.SphereGeometry(300, 24, 16),
    new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
      vertexShader: "varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying float h;uniform float n;void main(){float u=clamp(h*1.8,0.,1.);" +
        "vec3 d=mix(vec3(.81,.92,1.),vec3(.33,.66,.98),u);vec3 k=mix(vec3(.05,.07,.17),vec3(.01,.01,.04),u);" +
        "gl_FragColor=vec4(mix(d,k,n),1.);}",
    })
  );
  scene.add(sky);

  var starGeo = new T.BufferGeometry(), starXYZ = [];
  for (var i = 0; i < 1100; i++) {
    var a = rnd() * Math.PI * 2, el = rnd() * 1.45 + 0.08;
    starXYZ.push(Math.cos(a) * Math.cos(el) * 280, Math.sin(el) * 280, Math.sin(a) * Math.cos(el) * 280);
  }
  starGeo.setAttribute("position", new T.Float32BufferAttribute(starXYZ, 3));
  var starMat = new T.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  scene.add(new T.Points(starGeo, starMat));

  var ground = (function () {
    var c = document.createElement("canvas");
    c.width = c.height = 2;
    var g = c.getContext("2d");
    g.fillStyle = "#6ab547"; g.fillRect(0, 0, 2, 2);
    g.fillStyle = "#64ad42"; g.fillRect(0, 0, 1, 1); g.fillRect(1, 1, 1, 1);
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(200, 200);
    t.magFilter = T.NearestFilter;
    t.anisotropy = R.capabilities.getMaxAnisotropy();
    var m = new T.Mesh(new T.PlaneGeometry(500, 500), new T.MeshLambertMaterial({ map: t }));
    m.rotation.x = -Math.PI / 2;
    m.receiveShadow = true;
    return m;
  })();
  scene.add(ground);

  for (i = 0; i < 16; i++) { // 멀리 있는 네모 나무
    var tx = (rnd() - 0.5) * 80, tz = -16 - rnd() * 30, th = 2.4 + rnd() * 2;
    var tree = pivot(tx, 0, scene);
    tree.position.z = tz;
    box(0.9, th, 0.9, mat(0x7a5230), 0, th / 2, 0, tree).castShadow = false;
    box(3.6, 2.8, 3.6, mat(0x3f8f3a), 0, th + 1.1, 0, tree).castShadow = false;
  }
  var cloudMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, fog: false });
  for (i = 0; i < 12; i++) {
    var cl = pivot((rnd() - 0.5) * 120, 24 + rnd() * 22, scene);
    cl.position.z = -28 - rnd() * 40;
    box(9 + rnd() * 8, 1.6, 5, cloudMat, 0, 0, 0, cl).castShadow = false;
    box(5, 1.5, 4, cloudMat, 1.5, 1.1, 0, cl).castShadow = false;
  }

  /* ── 얼굴 · 옷 그림 ──────────────────────────── */
  function dotEyes(g, x1, x2, y, r) {
    g.fillStyle = "#111";
    [x1, x2].forEach(function (x) { g.beginPath(); g.ellipse(x, y, r * 0.8, r * 1.1, 0, 0, 7); g.fill(); });
  }
  function fill(g, s, c) { g.fillStyle = c; g.fillRect(0, 0, s, s); }
  function word(g, text, y, px, c) {
    g.fillStyle = c;
    g.font = "900 " + px + "px Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 64, y);
  }

  var noobFace = tex(function (g, s) { // 뉴비: 노란 얼굴에 웃는 입
    fill(g, s, "#f2cd37");
    dotEyes(g, 44, 84, 52, 8);
    g.strokeStyle = "#111"; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath(); g.arc(64, 66, 28, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
  });
  var baconFace = tex(function (g, s) { // 베이컨: 흰 얼굴, 한쪽만 올라간 입
    fill(g, s, "#f4efe6");
    g.fillStyle = "#6b3f1e"; g.fillRect(0, 0, s, 26);
    dotEyes(g, 46, 84, 56, 6);
    g.strokeStyle = "#111"; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath(); g.moveTo(44, 90); g.quadraticCurveTo(66, 100, 88, 74); g.stroke();
  });
  var pigFace = tex(function (g, s) { // 돼지: 분홍 얼굴, 코
    fill(g, s, "#f0a88f");
    g.fillStyle = "#fff"; g.fillRect(26, 34, 26, 22); g.fillRect(76, 34, 26, 22);
    g.fillStyle = "#111"; g.fillRect(38, 40, 12, 14); g.fillRect(78, 40, 12, 14);
    g.fillStyle = "#dd8373"; g.fillRect(38, 66, 52, 34);
    g.fillStyle = "#5a2a22"; g.fillRect(50, 76, 9, 14); g.fillRect(69, 76, 9, 14);
  });
  var jamFace = tex(function (g, s) { // 잼민이: 입을 크게 벌리고 웃는다
    fill(g, s, "#f1b793");
    g.fillStyle = "#111"; g.fillRect(44, 34, 7, 26); g.fillRect(78, 34, 7, 26);
    g.fillStyle = "#7a1d1d"; g.beginPath(); g.arc(64, 72, 26, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = "#fff"; g.fillRect(44, 72, 40, 7);
  });
  var ninjaFace = tex(function (g, s) { // 닌자: 보라 두건, 눈만 보이고 화난 눈썹
    fill(g, s, "#5b3a86");
    g.fillStyle = "#eac4a3"; g.fillRect(10, 40, 108, 32);
    g.fillStyle = "#26262e"; g.fillRect(0, 72, s, 56);
    g.fillStyle = "#111";
    g.beginPath(); g.moveTo(24, 40); g.lineTo(58, 56); g.lineTo(58, 48); g.lineTo(24, 34); g.fill();
    g.beginPath(); g.moveTo(104, 40); g.lineTo(70, 56); g.lineTo(70, 48); g.lineTo(104, 34); g.fill();
    g.fillRect(40, 54, 12, 10); g.fillRect(76, 54, 12, 10);
  });
  var kimFace = tex(function (g, s) { // 케이브빌드 기본 캐릭터 얼굴 (DEFAULT_SKIN 의 8x8 그대로)
    var H = "#714200", K = "#ffe1b9", B = "#000000";
    var px = [[H,H,H,H,H,H,H,H],[H,H,H,K,K,H,H,H],[H,K,K,K,K,K,K,H],[K,K,B,K,K,B,K,K],
              [K,K,K,K,K,K,K,K],[K,B,K,K,K,K,B,K],[K,K,B,B,B,B,K,K],[K,K,K,K,K,K,K,K]];
    var u = s / 8;
    px.forEach(function (row, y) { row.forEach(function (c, x) { g.fillStyle = c; g.fillRect(x * u, y * u, u, u); }); });
  }, true);

  var camoDraw = function (g, s) {
    fill(g, s, "#55663a");
    var seedC = 11;
    function r() { seedC = (seedC * 16807) % 2147483647; return seedC / 2147483647; }
    ["#47512f", "#6f7a48", "#3b3f26"].forEach(function (c) {
      g.fillStyle = c;
      for (var i = 0; i < 9; i++) { g.beginPath(); g.ellipse(r() * s, r() * s, 8 + r() * 13, 5 + r() * 9, r() * 3, 0, 7); g.fill(); }
    });
  };
  var camo = tex(camoDraw);
  var kimTorso = tex(function (g, s) {
    camoDraw(g, s);
    g.fillStyle = "#fbbf24"; // 군사경찰 배지
    g.beginPath(); g.moveTo(88, 26); g.lineTo(108, 26); g.lineTo(108, 44); g.lineTo(98, 54); g.lineTo(88, 44); g.fill();
  });
  var pigShirt = tex(function (g, s) {
    fill(g, s, "#c8342c");
    word(g, "CAVE", 46, 32, "#3a0d0d");
    word(g, "BUILD", 84, 30, "#3a0d0d");
  });
  var baconShirt = tex(function (g, s) {
    fill(g, s, "#1d1f27");
    g.fillStyle = "#2f63d0"; g.fillRect(44, 0, 40, s);
  });
  var ninjaShirt = tex(function (g, s) {
    fill(g, s, "#3a3a42");
    g.fillStyle = "#2c2c33";
    for (var y = 8; y < s; y += 22) g.fillRect(0, y, s, 8);
    g.fillStyle = "#17171b"; g.fillRect(0, 104, s, 12);
  });

  /* ── 여섯 친구 (자리는 형이 그린 순서대로) ─────── */
  var X = { sci: -9.1, ninja: -6.5, pig: -3.9, bacon: -1.3, noob: 1.3, kim: 3.9, jam: 6.5, tall: 9.1 };

  var noob = doll({ head: faces(noobFace, 0xf2cd37), torso: mat(0x4a90d9), arm: 0xf2cd37, hand: 0xf2cd37, leg: 0x7fb94a });

  var bacon = doll({ head: faces(baconFace, 0xf4efe6, 0x6b3f1e, 0x6b3f1e), torso: faces(baconShirt, 0x1d1f27), arm: 0x1d1f27, hand: 0xf4efe6, leg: 0x2d6b3a });
  box(0.74, 0.24, 0.74, mat(0x6b3f1e), 0, 0.72, 0, bacon.head);
  var dagger = pivot(0, -0.96, bacon.armP);
  box(0.1, 0.28, 0.12, mat(0x5a3a1c), 0, -0.1, 0, dagger);
  box(0.3, 0.06, 0.14, mat(0x8a8a90), 0, -0.26, 0, dagger);
  box(0.13, 0.7, 0.05, mat(0xc9ced6), 0, -0.62, 0, dagger);

  var pig = doll({ head: faces(pigFace, 0xf0a88f), torso: faces(pigShirt, 0xc8342c), arm: 0xc8342c, hand: 0xf0a88f, leg: 0x222226 });
  var pigCapF = tex(function (g, s) { fill(g, s, "#c7b96a"); word(g, "C", 66, 96, "#5e5426"); });
  box(0.72, 0.28, 0.72, faces(pigCapF, 0xc7b96a), 0, 0.76, 0, pig.head);
  box(0.6, 0.06, 0.34, mat(0xb1a35a), 0, 0.64, 0.48, pig.head);

  var kim = doll({ head: faces(kimFace, 0x714200, 0x714200, 0x714200), torso: faces(kimTorso, 0x55663a), arm: 0x55663a, hand: 0xffe1b9, leg: 0x47512f });
  var mpF = tex(function (g, s) { fill(g, s, "#1a1a1a"); word(g, "MP", 74, 58, "#ffffff"); });
  box(0.76, 0.34, 0.76, faces(mpF, 0x1a1a1a), 0, 0.78, 0, kim.head);
  box(0.84, 0.06, 0.84, mat(0x111111), 0, 0.62, 0, kim.head);

  var jam = doll({ head: faces(jamFace, 0xf1b793), torso: mat(0x8c8c90), arm: 0x8c8c90, hand: 0xf1b793, leg: 0x222226 });
  box(0.72, 0.28, 0.72, mat(0xb3202a), 0, 0.76, 0, jam.head);
  box(0.42, 0.06, 0.5, mat(0x9a1a23), 0.5, 0.64, 0, jam.head); // 챙이 옆으로

  var ninja = doll({ head: faces(ninjaFace, 0x5b3a86), torso: faces(ninjaShirt, 0x3a3a42), arm: 0x3a3a42, hand: 0x26262e, leg: 0x222226 });
  box(0.74, 0.14, 0.74, mat(0x26262e), 0, 0.03, 0, ninja.head);
  var sheath = box(0.14, 1.5, 0.1, mat(0x17171b), 0.1, 0.2, -0.33, ninja.body);
  sheath.rotation.z = 0.72;
  var hilt = box(0.12, 0.42, 0.12, mat(0xb9a15a), -0.5, 0.93, -0.33, ninja.body); // 칼을 넣으면 등에 손잡이가 보인다
  hilt.rotation.z = 0.72;
  var katana = pivot(0, -0.96, ninja.armN);
  box(0.11, 0.34, 0.13, mat(0xb9a15a), 0, -0.12, 0, katana);
  box(0.3, 0.05, 0.16, mat(0x2a2a30), 0, -0.3, 0, katana);
  box(0.11, 1.5, 0.05, mat(0xdde2ea), 0, -1.05, 0, katana);

  /* 과학자: 흰 가운 · 둥근 안경 · 옆으로 뻗친 흰 머리 · 초록 플라스크 */
  var sciFace = tex(function (g, s) {
    fill(g, s, "#f1c9a5");
    g.fillStyle = "#e9eef2"; g.fillRect(0, 0, s, 16); g.fillRect(28, 30, 26, 7); g.fillRect(74, 30, 26, 7); // 흰 앞머리 · 흰 눈썹
    g.fillStyle = "#111"; g.fillRect(40, 53, 8, 10); g.fillRect(80, 53, 8, 10);
    g.strokeStyle = "#1a1a1a"; g.lineWidth = 6;
    g.beginPath(); g.arc(44, 58, 17, 0, 7); g.stroke(); g.beginPath(); g.arc(84, 58, 17, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(61, 56); g.lineTo(67, 56); g.stroke();
    g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.arc(64, 86, 14, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  });
  var sciCoat = tex(function (g, s) {
    fill(g, s, "#f4f6f8");
    g.fillStyle = "#5aa0d8"; g.beginPath(); g.moveTo(48, 0); g.lineTo(80, 0); g.lineTo(64, 42); g.fill(); // 안의 파란 셔츠
    g.strokeStyle = "#c3cad3"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(64, 42); g.lineTo(64, 128); g.moveTo(48, 0); g.lineTo(40, 52); g.moveTo(80, 0); g.lineTo(88, 52); g.stroke();
    g.fillStyle = "#c3cad3"; g.fillRect(84, 66, 22, 24); // 가슴 주머니 · 펜
    g.fillStyle = "#e05050"; g.fillRect(88, 56, 4, 14); g.fillStyle = "#3a7bd5"; g.fillRect(96, 56, 4, 14);
  });
  var sci = doll({ head: faces(sciFace, 0xf1c9a5, 0xe9eef2), torso: faces(sciCoat, 0xf4f6f8), arm: 0xf4f6f8, hand: 0xf1c9a5, leg: 0x3d4450 });
  box(0.7, 0.14, 0.56, mat(0xe9eef2), 0, 0.69, -0.08, sci.head);
  box(0.18, 0.36, 0.52, mat(0xe9eef2), -0.4, 0.42, -0.06, sci.head);
  box(0.18, 0.36, 0.52, mat(0xe9eef2), 0.4, 0.42, -0.06, sci.head);
  box(1.04, 0.42, 0.54, mat(0xf4f6f8), 0, -0.45, 0, sci.body); // 가운 자락
  var flask = pivot(0, -0.96, sci.armP);
  var flaskGlass = new T.MeshLambertMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.55 });
  var flaskJuice = new T.MeshBasicMaterial({ color: 0x5dff8a });
  var fNeck = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.2, 12), flaskGlass); fNeck.position.y = -0.06; flask.add(fNeck);
  var fBody = new T.Mesh(new T.CylinderGeometry(0.08, 0.26, 0.36, 14), flaskJuice); fBody.position.y = -0.33; flask.add(fBody);

  /* 키 큰 로블록스 베이컨: 베이컨 머리 그대로, 몸만 길쭉하다 */
  var tallShirt = tex(function (g, s) { fill(g, s, "#4aa3df"); g.fillStyle = "#3b8cc4"; g.fillRect(0, 0, s, 14); g.fillStyle = "#f4efe6"; g.beginPath(); g.moveTo(48, 0); g.lineTo(80, 0); g.lineTo(64, 18); g.fill(); });
  var tall = tallDoll({ head: faces(baconFace, 0xf4efe6, 0x6b3f1e, 0x6b3f1e), torso: faces(tallShirt, 0x4aa3df), arm: 0x4aa3df, hand: 0xf4efe6, leg: 0x2b3a67 });
  box(0.74, 0.24, 0.74, mat(0x6b3f1e), 0, 0.72, 0, tall.head);

  /* 스텔라 리모컨: 게임의 모양을 그대로 (검은 몸통 · 열린 빨간 뚜껑 · 빨간 버튼 · 안테나) */
  var remote = pivot(0, -0.96, noob.armP);
  remote.rotation.z = Math.PI;
  remote.position.z = 0.02;
  var R_SIZE = 1.5;
  remote.scale.setScalar(R_SIZE);
  box(0.34, 0.62, 0.15, mat(0x22222a), 0, 0.3, 0, remote);
  box(0.04, 0.34, 0.04, mat(0x18181c), 0.12, 0.76, 0, remote);
  box(0.08, 0.08, 0.08, new T.MeshBasicMaterial({ color: 0xff3030 }), 0.12, 0.95, 0, remote);
  var btnMat = new T.MeshLambertMaterial({ color: 0xff2a2a, emissive: 0xff1010, emissiveIntensity: 0.25 });
  var btn = box(0.17, 0.17, 0.05, btnMat, 0, 0.38, 0.095, remote);
  var lidHinge = pivot(0, 0.58, remote);
  lidHinge.position.z = 0.09;
  box(0.28, 0.32, 0.03, mat(0xd82020), 0, -0.16, 0.02, lidHinge);
  var glow = (function () { // 버튼에서 번지는 빨간 빛
    var c = document.createElement("canvas");
    c.width = c.height = 128;
    var g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    r.addColorStop(0, "rgba(255,120,90,1)");
    r.addColorStop(0.35, "rgba(255,50,30,.55)");
    r.addColorStop(1, "rgba(255,30,20,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0, fog: false, depthTest: false, blending: T.AdditiveBlending }));
  })();
  scene.add(glow);
  var redLight = new T.PointLight(0xff3020, 0, 26);
  scene.add(redLight);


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
