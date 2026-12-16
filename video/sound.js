/* C.A.S. 소개 영상의 음악 · 효과음 — 전부 코드로 만든다 (녹음 파일 없음). casSound() → AudioBuffer (30초 · 48kHz · 스테레오) */
window.casSound = function () {
  var SR = 48000, LEN = 30, ctx = new OfflineAudioContext(2, SR * LEN, SR);
  var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ctx.destination);
  var master = ctx.createGain(); master.gain.value = 0.85; master.connect(comp);
  master.gain.setValueAtTime(0.85, 29.0); master.gain.linearRampToValueAtTime(0, 30);
  var music = ctx.createGain(); music.gain.value = 0.55; music.connect(master);
  var sfx = ctx.createGain(); sfx.gain.value = 0.9; sfx.connect(master);
  var noiseBuf = ctx.createBuffer(1, SR, SR), nd = noiseBuf.getChannelData(0), seed = 3;
  for (var i = 0; i < SR; i++) { seed = (seed * 16807) % 2147483647; nd[i] = seed / 1073741823.5 - 1; }
  var N = function (n) { return 440 * Math.pow(2, (n - 69) / 12); }; // MIDI 번호 → Hz

  function tone(t, f, dur, o) {
    o = o || {};
    var osc = ctx.createOscillator(), g = ctx.createGain(), out = g;
    osc.type = o.type || "sine"; osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    var a = o.a || 0.01, r = o.r || dur * 0.6, v = o.g || 0.2;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.setValueAtTime(v, Math.max(t + a, t + dur - r)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (o.lp) { var f2 = ctx.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.value = o.lp; osc.connect(f2); f2.connect(g); } else osc.connect(g);
    if (o.pan !== undefined) { var p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); out = p; }
    out.connect(o.dest || sfx); osc.start(t); osc.stop(t + dur + 0.05);
  }
  function noise(t, dur, o) {
    o = o || {};
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = o.type || "bandpass"; f.frequency.setValueAtTime(o.f || 1200, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur); f.Q.value = o.q || 1;
    var v = o.g || 0.2; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(o.dest || sfx); s.start(t, (t * 7) % 0.9); s.stop(t + dur + 0.05);
  }

  /* ── 음악 ── */
  var BEAT = 0.5;
  var prog = [ // [시작, 끝, 화음(MIDI), 베이스]
    [0, 7.6, [57, 60, 64], 45],
    [7.6, 9.6, [57, 60, 64], 45], [9.6, 11.6, [53, 57, 60], 41], [11.6, 13.6, [55, 60, 64], 48], [13.6, 15.6, [55, 59, 62], 43],
    [15.6, 17.6, [57, 60, 64], 45], [17.6, 19.6, [53, 57, 60], 41], [19.6, 21.6, [55, 60, 64], 48], [21.6, 24.4, [55, 59, 62], 43],
    [24.4, 25.4, [60, 64, 67], 48], [25.4, 26.4, [53, 57, 60], 41], [26.4, 27.3, [55, 59, 62], 43],
  ];
  prog.forEach(function (c) {
    var dur = c[1] - c[0], calm = c[0] < 7.6;
    c[2].forEach(function (n, k) { tone(c[0], N(n), dur + 0.1, { type: "triangle", g: calm ? 0.045 : 0.06, a: calm ? 1.2 : 0.08, r: 0.4, dest: music, pan: (k - 1) * 0.4 }); });
    for (var t = c[0]; t < c[1] - 0.01; t += BEAT / 2) {
      var on = calm ? (Math.round((t - c[0]) / (BEAT / 2)) % 2 === 0) : true;
      if (on && t > 3.4) tone(t, N(c[3]), BEAT / 2 * 0.9, { type: "sawtooth", g: calm ? 0.07 : 0.09, lp: 700, r: 0.08, dest: music });
    }
    if (!calm) for (var a = c[0], k2 = 0; a < c[1] - 0.01; a += BEAT / 4, k2++) {
      var n2 = c[2][k2 % 3] + 12 * (k2 % 6 < 3 ? 1 : 2);
      tone(a, N(n2), BEAT / 4 * 0.9, { type: "square", g: 0.022, lp: 3000, r: 0.05, dest: music, pan: ((k2 % 4) - 1.5) * 0.3 });
    }
  });
  for (var b = 7.6; b < 27.3; b += BEAT) { // 북
    tone(b, 140, 0.25, { to: 45, g: 0.32, r: 0.2, dest: music });
    noise(b + BEAT / 2, 0.06, { type: "highpass", f: 7000, g: 0.06, dest: music });
    if (Math.round((b - 7.6) / BEAT) % 2 === 1) noise(b, 0.16, { f: 1800, q: 0.7, g: 0.12, dest: music });
  }
  [60, 64, 67, 72, 76].forEach(function (n, k) { tone(27.3, N(n), 2.7, { type: k < 3 ? "triangle" : "sine", g: 0.08, a: 0.02, r: 2.2, dest: music, pan: (k - 2) * 0.3 }); });
  tone(27.3, N(36), 2.7, { type: "sawtooth", g: 0.12, lp: 400, r: 2.4, dest: music });

  /* ── 효과음 ── */
  var thud = function (t, pan) { tone(t, 120, 0.35, { to: 40, g: 0.5, r: 0.3, pan: pan }); noise(t, 0.25, { type: "lowpass", f: 500, g: 0.3 }); };
  var whoosh = function (t, d, up) { noise(t, d, { f: up ? 400 : 3000, to: up ? 3500 : 300, q: 1.2, g: 0.25, a: d * 0.6 }); };
  noise(3.6, 0.9, { f: 1500, to: 600, q: 2, g: 0.15 }); tone(3.7, 880, 0.18, { type: "square", g: 0.05 }); tone(3.95, 660, 0.18, { type: "square", g: 0.05 }); // 경고음
  [4.5, 4.9, 5.3].forEach(function (t, i) { whoosh(t - 0.5, 0.5, false); thud(t, 0.5); });
  tone(7.5, 1600, 0.06, { type: "square", g: 0.06 }); // 리모컨 딸깍
  whoosh(7.65, 0.75, true); tone(8.4, 98, 1.6, { type: "sine", g: 0.35, r: 1.4 }); tone(8.4, 196, 1.2, { type: "triangle", g: 0.12, r: 1.0 }); // 방패 쿵 · 웅
  [8.3, 8.7, 9.0, 9.4, 9.75, 10.1].forEach(function (t) {
    tone(t, 900, 0.3, { type: "sawtooth", to: 300, g: 0.05, lp: 2500, pan: 0.6 }); // 공격 피융
    tone(t + 0.45, 1300, 0.4, { type: "triangle", to: 2600, g: 0.12, r: 0.35, pan: 0.4 }); noise(t + 0.45, 0.2, { f: 5000, q: 3, g: 0.14 }); // 팅!
  });
  [11.2, 11.5, 11.8, 12.1].forEach(function (t) { noise(t, 0.08, { type: "lowpass", f: 700, g: 0.12 }); }); // 발소리
  tone(12.4, 700, 0.12, { type: "sine", to: 1200, g: 0.12 }); // 판 뿅
  tone(13.0, 160, 0.45, { type: "square", g: 0.1, lp: 1200 }); tone(13.0, 166, 0.45, { type: "square", g: 0.1, lp: 1200 }); // 삐빅 (안 돼)
  tone(13.25, 300, 0.6, { type: "triangle", to: 900, g: 0.18 }); whoosh(13.3, 0.9, true); // 뿅~ 날아감
  whoosh(15.6, 0.6, true); thud(16.3, -0.4);
  [16.9, 18.1, 19.2].forEach(function (t) { tone(t, 1320, 1.1, { type: "sine", g: 0.13, r: 1.0 }); tone(t + 0.02, 1980, 0.6, { type: "sine", g: 0.04 }); }); // 소나 핑
  tone(17.7, 1046, 0.12, { type: "square", g: 0.05 }); tone(17.9, 1046, 0.12, { type: "square", g: 0.05 }); // 발견!
  for (var k = 0; k < 14; k++) noise(20.8 + k * 0.1, 0.04, { type: "highpass", f: 3500, g: 0.08 }); // 타닥타닥 (돋보기로 살핌)
  tone(21.9, 220, 0.3, { type: "square", g: 0.06, lp: 900 }); // 빨간 줄
  [1568, 2093, 2637].forEach(function (f, i) { tone(22.3 + i * 0.08, f, 0.5, { type: "sine", g: 0.12, r: 0.4 }); }); // 딩동댕 (고침)
  whoosh(24.2, 1.0, true); tone(24.25, 500, 0.9, { type: "triangle", to: 1500, g: 0.1 });
  [24.6, 24.95, 25.3, 25.65, 26.0].forEach(function (t, i) { tone(t, N(72 + [0, 4, 7, 12, 16][i]), 0.25, { type: "square", g: 0.05, lp: 4000 }); }); // 신나는 점프
  noise(27.25, 1.6, { f: 9000, to: 2000, q: 0.5, g: 0.1, a: 0.01 }); // 로고 반짝
  return ctx.startRendering();
};
