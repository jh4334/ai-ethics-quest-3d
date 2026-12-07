# 하루와 사라진 이름

AI 도우미 ‘도트’가 갈림길에 설 때마다 학생이 대신 정해 주고, 그 선택이 친구 하루의 이름을 바꾸는 6주 이야기입니다. 초등 고학년이 짝과 함께 하는 AI 윤리 웹 게임입니다.

**해 보기: <https://jh4334.github.io/ai-ethics-quest-3d/>** (설치·로그인 없음, PC·태블릿·휴대폰)

| 화면 | 주소 |
|---|---|
| 학생 이야기 | [`#/`](https://jh4334.github.io/ai-ethics-quest-3d/#/) |
| 선생님: 우리 반 결과 모으기 | [`#/teacher`](https://jh4334.github.io/ai-ethics-quest-3d/#/teacher) |
| 선생님: 장면 골라 보기 | [`#/scenes`](https://jh4334.github.io/ai-ethics-quest-3d/#/scenes) |
| 분실물 표 퍼즐 | [`#/puzzle`](https://jh4334.github.io/ai-ethics-quest-3d/#/puzzle) |

## 6주 이야기

| 주 | 제목 | 주제 |
|---|---|---|
| 1 | 빈자리의 서랍 | 개인정보 |
| 2 | 저울나무가 기운 쪽 | 알고리즘 편향 |
| 3 | 이름을 삼킨 축제 | 생성형 AI와 저작권 |
| 4 | 목소리를 입은 종이새 | 딥페이크 |
| 5 | 손 없는 도장 | 자동화된 결정과 책임 |
| 6 | 하얀 방의 반딧불 | 당사자의 자기결정 |

앞에서 고른 길이 뒤의 장면과 대사를 바꿉니다. 결말은 도트 6가지, 하루 4가지입니다. 선택에 시간 제한은 없습니다.

## 수업에서 쓰기

1. 학생은 짝과 함께 끝까지 한 뒤 짝 번호를 고릅니다. 결과 QR이 나옵니다.
2. 선생님은 `#/teacher`에서 카메라로 QR을 찍습니다. 카메라가 안 되면 QR 옆의 결과 코드를 붙여 넣습니다.
3. 반의 결말과 주차별 선택이 한 화면에 모입니다. 토론 질문도 함께 나옵니다.

서버와 DB가 없습니다. QR에는 짝 번호·선택·결말만 들어가고, 모은 결과는 선생님 기기의 브라우저에만 저장됩니다.

## 개발

Node.js 22 이상에서 실행합니다.

```bash
npm ci
npm run dev        # 개발 서버
npm test           # 테스트
npm run typecheck  # 타입 검사
npm run build      # dist/ 에 빌드
```

`main`에 병합하면 테스트·타입 검사·빌드를 통과한 경우에만 GitHub Pages에 배포됩니다.

- 화면 구성과 연출 규칙: [DESIGN.md](DESIGN.md)
- 그림·글꼴·코드 출처: [ASSET_LICENSES.md](ASSET_LICENSES.md)

## 예전 3D 게임

같은 제목의 예전 3D판은 [`archive/haru-3d-20261207`](https://github.com/jh4334/ai-ethics-quest-3d/tree/archive/haru-3d-20261207) 태그에 보관했습니다. `docs/`, `design-qa.md`, `.omo/`, `.orchestration/`은 예전 게임의 기획·검증 기록이며 지금 게임의 설명이 아닙니다.
