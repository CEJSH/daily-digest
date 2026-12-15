# 첫 화면 소개 블록 접기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 편집 원칙과 에디터 노트를 하나의 접이식 소개 블록으로 합쳐, 첫 방문에만 펼치고 재방문 시 접어서 01번 뉴스가 첫 화면에 보이게 한다.

**Architecture:** 열림 상태 결정 로직을 순수 함수(`src/lib/intro-state.ts`)로 분리해 테스트하고, `SelectionCriteria` 컴포넌트가 에디터 노트 문장을 품도록 확장한다. `Index`에서 `EditorNote`를 뺀다.

**Tech Stack:** React 18, TypeScript, Radix Collapsible, Vitest + Testing Library (jsdom)

**Spec:** `docs/superpowers/specs/2026-12-15-first-screen-intro-design.md`

## Global Constraints

- 첫 방문(저장된 상태 없음): 펼침. 기기 무관 (기존 `min-width: 640px` 분기 제거).
- 사용자가 직접 펼치기/접기를 하면 그 선택이 우선한다.
- 기존 키 `dd.v1.editorialPrinciples.collapsed`, 레거시 키 `dd.editorialPrinciples.collapsed` 값을 존중한다.
- 접힌 줄 문구: `편집 원칙 · 내일도 영향을 미칠 이슈만 골랐습니다`
- 에디터 노트 문구는 현재 `EditorNote.tsx`의 문장을 그대로 쓴다.
- 완료 기준: 재방문 상태, 390×844 뷰포트에서 01번 제목이 스크롤 없이 보인다.

## Review Focus

- localStorage 쓰기가 막힌 환경(사파리 사생활 보호 모드): 예외 없이 렌더되고 매번 펼쳐진다. → Task 1 테스트 `storage 쓰기 실패 시에도 펼친 상태로 동작`
- 레거시 키만 있는 기존 사용자: 그 값대로 열림/닫힘. → Task 1 테스트
- 첫 방문에 사용자가 접은 경우: 다음 방문에도 접힘 (seen 기록과 충돌 없음). → Task 1 테스트
- 재방문 사용자가 펼쳐 둔 경우: 다음 방문에도 펼침 유지 (seen보다 명시적 선택 우선). → Task 1 테스트
- 접힌 상태에서도 스크린리더가 블록 정체를 알 수 있다: 트리거 버튼 안에 "편집 원칙" 텍스트 유지. → Task 2 테스트

---

### Task 1: 열림 상태 결정 로직

**Files:**
- Create: `src/lib/intro-state.ts`
- Test: `src/test/intro-state.test.ts`

**Interfaces:**
- Produces:
  - `INTRO_COLLAPSED_KEY = "dd.v1.editorialPrinciples.collapsed"`, `INTRO_SEEN_KEY = "dd.v1.intro.seen"`
  - `readIntroOpen(storage: Storage | null): boolean`
  - `markIntroSeen(storage: Storage | null): void` — `INTRO_SEEN_KEY`에 `"1"` 기록, 예외 무시
  - `saveIntroOpen(storage: Storage | null, open: boolean): void` — `INTRO_COLLAPSED_KEY`에 `String(!open)`, 예외 무시

결정 순서: collapsed 키 `"true"`→false / `"false"`→true → 레거시 키 같은 규칙(값을 새 키로 옮기고 레거시 삭제) → seen 키 `"1"`이면 false → 그 외 true. `storage`가 null이면 true.

- [ ] **Step 1: 실패하는 테스트 작성** (`localStorage.clear()`를 `beforeEach`에서)
  - `처음 방문이면 펼친다`: `readIntroOpen(localStorage) === true`
  - `본 적 있으면 접는다`: `markIntroSeen(localStorage)` 후 `false`
  - `재방문자가 펼쳐 두면 펼친 채 유지`: seen + `saveIntroOpen(ls, true)` → `true`
  - `첫 방문에 접으면 다음에도 접힘`: `saveIntroOpen(ls, false)` → `false`
  - `레거시 키를 옮겨 존중`: `dd.editorialPrinciples.collapsed="false"` → `true`, 이후 레거시 키 `null`, 새 키 `"false"`
  - `storage 쓰기 실패 시에도 펼친 상태로 동작`: `setItem`이 throw하는 가짜 Storage로 `markIntroSeen`/`saveIntroOpen`이 throw하지 않고 `readIntroOpen`이 `true`
  - `storage가 null이면 펼친다`
- [ ] **Step 2:** `npx vitest run src/test/intro-state.test.ts` → 모듈 없음으로 FAIL
- [ ] **Step 3:** `src/lib/intro-state.ts` 구현
- [ ] **Step 4:** 같은 명령 → PASS
- [ ] **Step 5:** 커밋 `feat: 소개 블록 열림 상태 결정 로직`

### Task 2: 소개 블록 통합 및 Index 정리

**Files:**
- Modify: `src/components/news/SelectionCriteria.tsx` (상태 로직을 Task 1 함수로 교체, 에디터 노트 문장을 펼친 영역 맨 위에 추가, 접힌 줄 문구를 모든 화면 크기에서 표시)
- Modify: `src/pages/Index.tsx` (`<EditorNote />` 제거)
- Delete: `src/components/news/EditorNote.tsx`, `src/components/news/index.ts`의 해당 export
- Test: `src/test/selection-criteria.test.tsx`

**Interfaces:**
- Consumes: Task 1의 `readIntroOpen`, `markIntroSeen`, `saveIntroOpen`
- `SelectionCriteria`의 props는 그대로(없음). 마운트 시 `useEffect`로 `markIntroSeen(window.localStorage)` 1회. 토글 시 `saveIntroOpen`.

- [ ] **Step 1: 실패하는 테스트 작성**
  - `첫 방문에 에디터 노트와 원칙 카드가 보인다`: `getByText(/오늘 이후에도/)`, `getByText("내일도 영향을 미칠 이슈")`
  - `재방문이면 접힌 한 줄만 보인다`: seen 설정 후 렌더 → `getByText("편집 원칙 · 내일도 영향을 미칠 이슈만 골랐습니다")`, `queryByText(/오늘 이후에도/)`가 null
  - `트리거를 누르면 펼치고 선택을 저장한다`: 재방문 렌더 → 버튼 클릭 → 에디터 노트 보임, `localStorage.getItem(INTRO_COLLAPSED_KEY) === "false"`
  - `트리거에 "편집 원칙" 텍스트가 있다`: `getByRole("button", { name: /편집 원칙/ })`
- [ ] **Step 2:** `npx vitest run src/test/selection-criteria.test.tsx` → FAIL
- [ ] **Step 3:** 구현 (접힌 문구 상수 `COLLAPSED_PREVIEW`로 교체, `sm:hidden` 제거, `EditorNote` 삭제)
- [ ] **Step 4:** `npm test && npm run lint && npx tsc --noEmit -p tsconfig.app.json` → 모두 통과
- [ ] **Step 5:** 커밋 `feat: 편집 원칙과 에디터 노트를 첫 방문용 소개 블록으로 통합`

### Task 3: 첫 화면 실측

**Files:**
- Modify (필요할 때만): `src/components/news/Header.tsx` 상하 여백

- [ ] **Step 1:** `npm run build && npx vite preview --port 4173` 실행, 390×844 뷰포트에서 localStorage에 `dd.v1.intro.seen=1` 설정 후 새로고침
- [ ] **Step 2:** 01번 `h2` 아래쪽 경계 y값을 측정 (`document.querySelector("article h2").getBoundingClientRect().bottom`) → 844 이하면 통과
- [ ] **Step 3:** 초과 시 `Header`의 `pb-10 pt-12` 계열 여백을 줄이고 재측정
- [ ] **Step 4:** (변경 있었을 때만) 커밋 `style: 모바일 첫 화면에 01번 뉴스가 보이도록 헤더 여백 축소`
