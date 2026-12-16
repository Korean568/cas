# story.js + ../../블로그/opening/scene.js(작은 도구 ~ 여섯 친구 · 과학자 · 키 큰 베이컨 · 리모컨) → intro.js
import io, os
H = os.path.dirname(os.path.abspath(__file__))
src = io.open(os.path.join(H, "../../블로그/opening/scene.js"), encoding="utf-8").read().replace("\r\n", "\n")
a = src.index("  /* ── 작은 도구"); b = src.index("  /* ── 흙먼지")
part = src[a:b].replace("new T.WebGLRenderer({ antialias: true })", "new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })")
assert "preserveDrawingBuffer" in part and "var tall = tallDoll" in part
head = "/* C.A.S. 소개 영상 장면 — 손으로 고치지 말 것: video/build.py 가 story.js 와 ../../블로그/opening/scene.js(인형 · 무대)를 합쳐 만든다 */\n(function () {\n  var T = THREE;\n"
io.open(os.path.join(H, "intro.js"), "w", encoding="utf-8", newline="\n").write(head + part + "\n" + io.open(os.path.join(H, "story.js"), encoding="utf-8").read())
print("intro.js")
