# Tasks for 005-mock-auth-and-seeds

Phase 1: Setup

- [ ] T001 Create `specs/005-mock-auth-and-seeds/tasks.md` (this file) with phases and checklist-format tasks

Phase 2: Foundational

- [ ] T002 [P] [Foundational] Ensure `mobile/src/services/mockAuth.js` exists and persists tokens to `donne:auth:token` (file: `mobile/src/services/mockAuth.js`)

Phase 3: User Story - US1 Test Mode UI (P1)

Story goal: Provide an in-app Test Mode toggle (dev-only) that behaves identically to `USE_MOCK_AUTH=true` and persists between reloads.

Independent test criteria:
- The toggle is visible only in development (`__DEV__ === true`).
- Turning the toggle ON sets the same token/profile state as `mockAuth.activateMockAuth` (token saved to `donne:auth:token`, profile to `donne:auth:profile`).
- Turning the toggle OFF reverts the app to unauthenticated state and clears the persisted test flag.
- "Reset mock data" clears local mock keys and deactivates mock auth.

Tasks for US1 (ordered):

- [ ] T003 [US1] Create service `mobile/src/services/testMode.js` implementing `isEnabled()`, `enable()`, `disable()`, `resetMockData()` and persisting to AsyncStorage key `donne:test:enabled`
- [ ] T004 [US1] Create screen `mobile/src/screens/TestModeScreen.js` (dev-only) showing a Switch to enable/disable, mock user info and a "Reset mock data" button
- [ ] T005 [US1] Update `mobile/src/App.js` to expose Test Mode via long-press on the app title (only in dev) and to check persisted Test Mode on startup (file: `mobile/src/App.js`)
- [ ] T006 [US1] Ensure `mockAuth.activateMockAuth` and `mockAuth.deactivateMockAuth` are used by `testMode` service and integrate with `mobile/src/services/tokenStore.async.js` (files: `mobile/src/services/mockAuth.js`, `mobile/src/services/tokenStore.async.js`)
- [ ] T007 [US1] Add doc note in `specs/005-mock-auth-and-seeds/README.md` explaining how to open Test Mode (long-press title) and safety notes

Phase 4: Polish & Cross-cutting

- [ ] T008 [P] Manual smoke test: run backend seed, start backend with `USE_MOCK_AUTH=true`, start Expo, enable Test Mode in-app and verify profile and receipt `/mock/receipts/don_001.pdf` are usable (commands in README)
- [ ] T009 [P] Small dev helper `mobile/scripts/testModeSanity.js` (optional) to print `testMode.isEnabled()` and current mock profile
- [ ] T010 Run linter / quick app smoke and fix minor issues introduced by Test Mode changes

Dependencies:
- T001 -> T002 -> T003 -> T004 -> T005 -> T006 -> T008

Parallel opportunities:
- T002 (ensuring mockAuth exists) can be done in parallel with T003 (testMode service implementation) because they touch different files.
- T009 and T010 are parallelizable after T005/T006.

MVP suggestion: implement T003-T006 so a developer can enable Test Mode in-app and see the mock profile; leave T009/T010 and extended seeding for follow-up.
