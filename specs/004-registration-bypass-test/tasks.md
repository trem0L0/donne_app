# Tasks: Registration Bypass Test Mode

**Feature**: Registration Bypass Test Mode (`004-registration-bypass-test`)
**Input**: `spec.md`, `plan.md`

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Create a development env file enabling test mode at `mobile/.env.development` with `TEST_MODE_REGISTRATION_BYPASS=true`
- [ ] T002 [P] Create a feature-flag utility at `mobile/src/config/featureFlags.js` that reads `process.env.TEST_MODE_REGISTRATION_BYPASS` or Expo constants
- [ ] T003 [P] Update `mobile/package.json` dev script to set the env var for local runs (modify `start` script or add `start:dev` that runs with `TEST_MODE_REGISTRATION_BYPASS=true`)

---

## Phase 2: Foundational (Blocking Prerequisites)

- [ ] T004 Create `mobile/src/services/testProfile.js` — service that exposes `getMockDonor()`, `getMockAssociation()`, `persistTestProfile(profile)`, `clearTestProfile()` and stores to AsyncStorage key `@donne:test_profile`
- [ ] T005 [P] Create `mobile/src/services/storage.js` — small wrapper around `@react-native-async-storage/async-storage` for get/set/delete (used by testProfile and other services)

**Checkpoint**: Feature flag util and testProfile service exist and can persist mock profiles.

---

## Phase 3: User Story 1 - Temporary test-mode role selection (Priority: P1) 🎯 MVP

**Goal**: Provide a first-run screen with two buttons (Donor (Test), Association (Test)) that loads a mock profile and signs the app in as that test user.

**Independent Test**: Fresh app install (or cleared AsyncStorage) -> launch app with `TEST_MODE_REGISTRATION_BYPASS=true` -> tap "Donor (Test)" -> app navigates to donor home and displays a visible "TEST MODE" banner.

- [ ] T006 [US1] Create `mobile/src/screens/TestModeScreen.js` with two buttons: "Donor (Test)" and "Association (Test)" and clear explanatory copy
- [ ] T007 [US1] Modify `mobile/src/App.js` to detect the feature flag and, on first-run when enabled, show `TestModeScreen` instead of the normal onboarding flow
- [ ] T008 [US1] [P] Wire the `TestModeScreen` buttons to call `testProfile.persistTestProfile(...)` and then set the token in `mobile/src/services/tokenStore.async.js` (or token store used by app) to a mocked authenticated value
- [ ] T009 [US1] Create `mobile/src/components/TestModeBanner.js` and display it in top-level screens when a persisted test profile is active (banner must read "TEST MODE - NOT FOR PRODUCTION")
- [ ] T010 [US1] Create `mobile/src/screens/Settings/TestModeControls.js` with controls to "Exit Test Mode" (clears test profile and token) and "Convert to Real Account" (starts real registration flow)

**Checkpoint**: Selecting a test role signs user in with mock profile and navigates to the role-appropriate home; test banner visible; exit control works.

---

## Phase 4: User Story 2 - Mock legal information (Priority: P1)

**Goal**: Populate role-specific mock legal data so receipts, campaign creation, and payout-gating flows can be exercised without real registration.

**Independent Test**: Enter Donor (Test) -> make a donation -> download receipt and confirm receipt contains mock donor fields; Enter Association (Test) -> create campaign -> confirm campaign created and payout notice shown.

- [ ] T011 [US2] Implement mock donor data inside `mobile/src/services/testProfile.js` (fields: given_name, family_name, email, postal_address, tax_id, phone)
- [ ] T012 [US2] Implement mock association data inside `mobile/src/services/testProfile.js` (fields: name, legal_identifier, contact_name, contact_email, postal_address, description, mock_bank_info flagged)
- [ ] T013 [US2] [P] Modify `mobile/src/screens/DonationSheet.js` (or the file that posts donations) to automatically populate donation payload with mock donor details when a test profile is active
- [ ] T014 [US2] Modify `backend/src/server.js` receipt generation call path (or client-side receipt flow) to accept/display mock profile fields unchanged; ensure no real emails or payment provider calls are executed when `TEST_MODE_REGISTRATION_BYPASS` is active (search and stub calls in `mobile/src/services/paymentService.js` and `backend/src/payments/` if present)

**Checkpoint**: Donation flow and receipt generation work using mock data; campaign creation works in test mode and shows simulated payout notice.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [ ] T015 Update `specs/004-registration-bypass-test/README.md` with dev instructions: enabling test mode, clearing test data, and converting a test profile to a real account
- [ ] T016 [P] Add a CI/dev-only check (or lint rule) to ensure `TEST_MODE_REGISTRATION_BYPASS` isn't enabled accidentally in production builds (file: `mobile/app.config.js` or build scripts)
- [ ] T017 [P] Audit code paths to ensure no real external side effects (emails, payments) occur in test mode; mark any remaining external calls with TODOs (files: `mobile/src/services/*`, `backend/src/*`)

---

## Dependencies & Execution Order

- Phase 1 (T001..T003) must complete before Phase 2.
- Phase 2 (T004..T005) must complete before Phase 3 and Phase 4 (foundational services available).
- Phase 3 (US1) and Phase 4 (US2) can be worked on in parallel after Phase 2 completes (many tasks marked [P]).

## Parallel Opportunities

- Tasks marked `[P]` can run in parallel: T002, T003, T005, T008, T011 (data population part), T013 (client-side population), T016, T017.

## Independent test criteria (per user story)

- US1: Fresh install -> start with `TEST_MODE_REGISTRATION_BYPASS=true` -> Tap "Donor (Test)" -> App shows donor home and a visible test-banner. (Files: `mobile/src/screens/TestModeScreen.js`, `mobile/src/App.js`)
- US2: While in test mode, perform donation flow and download fiscal receipt (receipt contains mock donor fields). Create a campaign as association and confirm simulated payout notice (Files: `mobile/src/services/testProfile.js`, `backend/src/server.js`)

## Suggested MVP

- Implement Phase 1, Phase 2, and the minimal Phase 3 tasks (T006..T009) so testers can quickly enter test mode and exercise core flows. Defer Phase 4 (full mock payload wiring) to follow-up sprint if needed.

---

- Total tasks: 17
- Tasks for US1: 5 (T006..T010)
- Tasks for US2: 4 (T011..T014)
- Setup/Foundational/Polish: 8 (T001..T005, T015..T017)
