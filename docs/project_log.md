# UseFirst 작업 기록

## 2026-12-02 / P5-A
- **요청 요약**: 상태별 재료 개수, 소비기한이 가장 빠른 사용 가능 재료 히어로, 빠른 추가 칩, 추천 필수 재료 상태 칩 추가
- **변경 파일**: `src/lib/dashboard.ts`, `src/lib/dashboard.test.ts`, `src/App.tsx`, `docs/project_log.md`
- **테스트 결과**: `npm run test` 통과 (44/44), `npm run typecheck` 통과, `npm run build` 통과
- **발견한 문제와 조치**: 없음

## 2026-12-02 / P5-B
- **요청 요약**: 독립 카드 기반 UI, 상태 색상 통일, 동작 감소 설정을 존중하는 애니메이션, 반응형 레이아웃 및 키보드 포커스 표시 적용
- **변경 파일**: `src/App.tsx`, `tailwind.config.js`, `docs/project_log.md`
- **테스트 결과**: `npm run test` 통과 (44/44), `npm run typecheck` 통과, `npm run build` 통과
- **발견한 문제와 조치**: 없음

## 2026-12-02 / P5-C
- **요청 요약**: 375px, 768px, 1280px 화면 폭에서 반응형 UI 및 상호작용 확인
- **변경 파일**: `docs/project_log.md`
- **테스트 결과**: `npm run test` 통과 (44/44), `npm run typecheck` 통과, `npm run build` 통과
- **화면 확인**:
  - 375px: 보류
  - 768px: 보류
  - 1280px: 보류
- **발견한 문제와 조치**: 개발 서버는 준비됐지만 브라우저에서 `localhost:5173` 연결이 시간 초과되어 시각·상호작용 확인을 완료하지 못함. 추정으로 통과 처리하지 않음.

## 2026-12-02 / 문서 정리
- **변경 내용**: `.bolt/memory.md`에서 구현 완료한 레시피 추천을 `Implemented`로 분류하고, `Out of scope`를 미구현 범위로 정리
- **테스트 결과**:
  - `npm run test`: 통과 (39/39)
  - `npm run typecheck`: 통과
  - `npm run build`: 통과

## 2026-12-02 / 날짜 입력 연도 범위 수정
- **원인**: 소비기한 입력 요소에 허용 범위가 지정되지 않았고, 날짜 검증도 연도 범위를 검사하지 않아 입력 및 검증 규칙이 일치하지 않았음
- **조치**: 공유 날짜 입력 요소(추가·수정 폼)에 `min="1900-01-01"`, `max="2100-12-31"`을 추가하고, 날짜 검증에 1900~2100 연도 범위를 적용
- **테스트 결과**:
  - `npm run test`: 통과 (38/38 — 기존 34개 + 경계 테스트 4개; 기존 6자리 연도 거부 및 과거 날짜 허용 테스트 포함)
  - `npm run typecheck`: 통과
  - `npm run build`: 통과
  - 화면 확인(`http://localhost:5173/?today=2026-12-10`): 보류 (브라우저 탐색 및 캡처가 시간 초과되어 입력 상호작용 확인 불가)

## 2026-12-02 / 단계 D (P4-D)
- **요청 요약**: 보유 재료와 기준일을 바탕으로 날짜 지난 필수 재료가 없는 레시피를 최대 3개 추천하고, 사용 우선순위에 따라 정렬
- **변경한 파일**:
  - `.bolt/memory.md`
  - `src/lib/recipes.ts`
  - `src/lib/recipes.test.ts`
  - `src/App.tsx`
  - `docs/project_log.md`
- **테스트 결과**:
  - `npm run test`: 통과 (34/34 — 기존 28개 + 레시피 6개)
  - `npm run typecheck`: 통과
  - `npm run build`: 통과
  - 화면 확인(`http://localhost:5173/?today=2026-12-10`): 보류 (브라우저가 현재 개발 서버 화면을 갱신하지 않아 동작 확인 불가)
- **발견한 문제와 조치**: 지정된 금지 표현을 피하도록 하단 안전 안내 문구를 같은 목적의 표현으로 갱신

## 2026-12-02 / 단계 C (P4-C)
- **요청 요약**: 재료 수정·삭제 기능 구현, 수정·삭제 순수 함수 분리 및 단위 테스트 추가, 화면 회귀 확인, `.bolt/memory.md` 범위 갱신
- **변경한 파일**:
  - `.bolt/memory.md`
  - `src/lib/ingredients.ts`
  - `src/App.tsx`
  - `src/lib/ingredients.test.ts`
  - `docs/project_log.md`
- **테스트 결과**:
  - `npm run test`: 통과 (28/28 — 기존 21개 + 수정·삭제 7개)
  - `npm run typecheck`: 통과
  - `npm run build`: 통과
  - 화면 회귀 확인(`http://localhost:5173/?today=2026-12-10`): 통과 (추가·분류·정렬, 수정·새로고침 유지, 삭제·새로고침 유지, 수정 중 잘못된 입력 시 기존 값 유지 및 오류 안내, 하단 안전 안내 문구 상시 표시)
- **발견한 문제와 조치**: 없음

## 2026-12-09 / 기능 개선 브랜치 (feature/quick-add-autocomplete)
- **요청 요약**: 빠른 추가 목록을 40개로 확장하고, 모바일에서 접기/펼치기를 제공하며, 재료명 접두사·한글 초성 자동완성을 추가
- **변경 파일**:
  - `src/App.tsx`
  - `src/lib/dashboard.ts`
  - `src/lib/foods.ts`
  - `src/lib/autocomplete.ts`
  - `src/lib/autocomplete.test.ts`
  - `docs/project_log.md`
- **테스트 결과**:
  - `npm run test`: 52/52 통과 (의존성 재설치 전 실행; 이후 `npm ci`가 `node_modules`의 `EPERM` 오류로 실패하여 최종 재실행은 보류)
  - `npm run typecheck`: 통과 (의존성 재설치 전 실행)
  - `npm run build`: 통과 (의존성 재설치 전 실행)
- **화면 확인**: 보류 — `npm ci`의 `EPERM` 오류 뒤 `npm run dev`가 `vite is not recognized`로 종료되어 화면을 열지 못함. 칩 확장, “달”·“ㄷ”·“ㄷㄱ”·“zz” 제안 표시, 모바일 가로 스크롤을 확인하지 못함.
- 이 브랜치는 공개 링크에 아직 반영되지 않음.
