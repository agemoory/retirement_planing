# 인생 질주 그래픽 시험 (Blender + three.js)
- char.py 주인공, town.py 마을·괴물·카메라, export.py 폰용 GLB, render.py 고화질 렌더, post.py 색 보정
- 뼈대와 달리기·점프 동작: Quaternius Universal Animation Library (CC0 1.0, 상업 이용 가능) https://quaternius.com/packs/universalanimationlibrary.html
- 간판 글씨: Jua (SIL Open Font License 1.1)
- 그 밖의 모델은 모두 이 코드로 직접 만든 것이다.

## 달리는 판(run.html)에 쓰는 모델
- `people.py <폴더>`: 늘 어린 주인공(child.glb)과 거울 속 본모습(adult.glb). `trim.mjs`로 쓰지 않는 동작을 뺀다.
- `kit.py <폴더>`: 괴물 여섯, 길 위의 물건, 문, 탈것, 먼 마을(kit.glb).
- `tiles.py <동네 0~3> <폴더> [크기] [표본] [GPU]`: 동네 네 곳과 구운 빛.
- 글꼴 Jua(OFL), 뼈대와 동작 Quaternius Universal Animation Library(CC0), 나머지 모양은 모두 이 폴더의 코드로 만들었다.
- `../vendor`의 GLTFLoader, BufferGeometryUtils, meshopt_decoder는 three.js 0.180(MIT)과 meshoptimizer(MIT)에서 가져왔다.
