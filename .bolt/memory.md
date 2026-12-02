# Project memory

## Product intent & audience

- **UseFirst**: Korean-language web app for home ingredient management.
- Users track ingredient names and expiry/consumption dates to avoid forgetting refrigerator contents.
- Single-user, local-first tool; no accounts or sync.

## Brand personality & voice

- UI language: Korean (한국어) only.
- Practical, clear, safety-conscious tone.
- Persistent food-safety disclaimer at screen bottom: "이 앱은 식사 계획을 돕는 도구이며, 식품 안전 판단을 대신하지 않습니다. 식품 상태가 의심스러우면 관련 안내를 확인해 주세요."

## Visual design & UX direction

- Layout: title at top → input form center → ingredient list below → safety disclaimer footer (always visible).
- Responsive (mobile + desktop), no content clipping.
- Styling via Tailwind CSS; production-quality, non-cookie-cutter aesthetic per global instructions.
- Icons from lucide-react if needed.

## Decisions, constraints & rationale

- **Persistence**: browser localStorage only; no server, DB, login, or external API per spec.
- **Validation**: pure-function module (zod not installed; no extra packages). Reject empty/whitespace-only name or empty date; trim valid input; show "재료명과 소비기한을 모두 입력해 주세요." on invalid.
- **Date input**: past dates allowed; no min-date restriction.
- **Ingredient record shape**: `{ name: string, expiresOn: string (YYYY-MM-DD) }`.
- **Implemented**: input validation, localStorage persistence, expiry classification, sorting, `?today=YYYY-MM-DD` reference date, and ingredient edit/delete.
- **Out of scope**: 레시피 추천 구현 완료.
- Framework: Vite + React; `@/` path alias maps to `src/`.
- Build and type check verified passing.

## Open questions & assumptions

- Storage is per-device; no cross-device sync planned.
- Future phases may add sorting, categorization, edit/delete, and recipe improvements.
- No ingredient quantity, category, or storage-location fields yet.
