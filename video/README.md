# 🎬 C.A.S. 소개 영상 (intro.mp4 · 30초)

- **장면:** `story.js` — CLKKY STUDIO 오프닝의 인형 · 무대(`../../블로그/opening/scene.js`, 친구 여섯 + 과학자 + 키 큰 베이컨)를 빌려 쓴다.
  고친 뒤 `python video/build.py` → `intro.js`(손으로 고치지 말 것).
- **소리:** `sound.js` — 음악 · 효과음을 전부 코드로 만든다.
- **자막:** 영상 안에는 글자가 없다. `../index.html` 의 `C`(9개 말) · `CUES`(시각)가 고른 말로 띄운다. 장면 시각을 바꾸면 `CUES` 도 같이.
- **만들기:** `npm i` (mp4-muxer) → `node video/serve.mjs` → http://localhost:4810/video/make.html 에서 「⏺ mp4 만들기」
  → `../intro.mp4` 로 저장된다 (크롬 WebCodecs · H.264 2.2Mbps + AAC). 표지 `../intro-poster.png` 는 9.25초 장면.
