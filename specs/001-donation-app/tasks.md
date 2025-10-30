# Tasks: Donation App — Mobile Donation Flows

**Input**: Design docs in `specs/001-donation-app/` (plan.md, spec.md, data-model.md, contracts/openapi.yaml)

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Create repository directories and README files: `mobile/`, `backend/`, `infra/`, `specs/001-donation-app/` (README.md files in each)
- [ ] T002 Initialize mobile project (Expo) with `mobile/package.json` and basic `mobile/src/App.js` (use Expo managed workflow)
- [ ] T003 Initialize backend Node.js project: create `backend/package.json`, `backend/src/server.js`, and basic express app
- [ ] T004 Add infra files: `infra/docker-compose.yml` with Postgres service and `backend/.env.example` (DATABASE_URL placeholder)
- [ ] T005 Add top-level `.gitignore` and `mobile/.gitignore`, `backend/.gitignore`
- [ ] T006 Add `specs/001-donation-app/quickstart.md` (already created) and link from root README (`README.md`)

---

## Phase 2: Foundational (Blocking Prerequisites)

- [ ] T007 Setup database schema & migration tooling: add `backend/prisma/schema.prisma` (or `backend/migrations/`) and `backend/src/db/index.js` (DB connection)
- [ ] T008 [P] Create core models in backend: `backend/src/models/user.js`, `backend/src/models/association.js`, `backend/src/models/campaign.js`, `backend/src/models/donation.js`, `backend/src/models/receipt.js`
- [ ] T009 [P] Implement authentication scaffolding: `backend/src/api/auth.js`, `backend/src/middleware/auth.js`, `backend/src/services/authService.js`, `backend/.env.example` entries for JWT_SECRET
- [ ] T010 [P] Setup API routing and middleware: `backend/src/api/index.js`, `backend/src/middleware/errorHandler.js`, `backend/src/middleware/validate.js`
- [ ] T011 Implement environment/config management: `backend/src/config/index.js` and instructions in `backend/.env.example`
- [ ] T012 Configure logging and basic error tracking: `backend/src/lib/logger.js` and integrate into `backend/src/server.js`
- [ ] T013 Add OpenAPI generation task: ensure `specs/001-donation-app/contracts/openapi.yaml` is discoverable and add script `backend/scripts/generate-openapi.sh`

**Checkpoint**: After these tasks complete, user-story implementation may begin.

---

## Phase 3: User Story 1 - Fast donor flow (Priority: P1) 🎯 MVP

**Goal**: Camera-first donor UX: open app → scan QR → donation sheet → complete payment → receive downloadable PDF receipt.

**Independent Test**: On a device run the Expo app, open Donor mode, scan a sample QR (or use simulate), complete mocked payment, then confirm the donation appears in Donation History and receipt URL downloads a PDF.

- [ ] T014 [P] [US1] Create Donation model in `backend/src/models/donation.js` (fields per `data-model.md`)
- [ ] T015 [P] [US1] Create Receipt model in `backend/src/models/receipt.js` and storage path convention `backend/receipts/receipt_<id>.pdf`
- [ ] T016 [US1] Implement donation service: `backend/src/services/donationService.js` (create donation, persist, trigger receipt generation)
- [ ] T017 [US1] Implement receipt generation service: `backend/src/services/receiptService.js` (use pdfkit; output to `backend/receipts/`)
- [ ] T018 [US1] Implement POST `/api/donations` endpoint in `backend/src/api/donations.js` following `contracts/openapi.yaml`
- [ ] T019 [US1] Ensure GET `/api/donations/:id` returns donation + `receipt_url` when available in `backend/src/api/donations.js`
- [ ] T020 [US1] Implement GET `/api/receipts/:donationId.pdf` static handler or secure sendFile in `backend/src/api/receipts.js`
- [ ] T021 [US1] Update mobile API client: `mobile/src/services/apiClient.js` with `postDonation()` to call `/api/donations`
- [ ] T022 [US1] Implement Donation Sheet UI: `mobile/src/screens/DonationSheet.js` (amount selection, donor name/email, confirm button)
- [ ] T023 [US1] Implement camera-first donor screen using Expo barcode scanner: `mobile/src/screens/DonorCameraScreen.js` (replace placeholder with scanner and QR payload parsing)
- [ ] T024 [US1] Wire donation flow in mobile: on confirm, call `apiClient.postDonation()` and show success with `Linking.openURL(receipt_url)` or save to Donation History
- [ ] T025 [US1] Add basic client-side validation & error handling in `mobile/src/screens/DonationSheet.js`

---

## Phase 4: User Story 2 - Association campaign management & QR generation (Priority: P2)

**Goal**: Allow association admins to create campaigns and generate shareable QR codes that encode campaign id and optional amount.

**Independent Test**: From Association mode in the mobile app, create a campaign, request QR, get PNG or data URL, scan it with donor app to verify Donation Sheet context.

- [ ] T026 [P] [US2] Create Campaign model in `backend/src/models/campaign.js` (fields per `data-model.md`)
- [ ] T027 [US2] Implement POST `/api/campaigns` and GET `/api/campaigns/:id` in `backend/src/api/campaigns.js`
- [ ] T028 [US2] Implement POST `/api/campaigns/:id/qr` in `backend/src/api/campaigns.js` to return PNG data or data URL (use server-side QR library or client-side generation guidance)
- [ ] T029 [US2] Implement Association UI: `mobile/src/screens/AssociationCampaignScreen.js` to create campaigns and call campaign QR endpoint
- [ ] T030 [US2] Integrate QR generation UI component: `mobile/src/components/QRGenerator.js` (connect to API and allow export/save using `react-native-fs` or sharing module)
- [ ] T031 [US2] Implement backend CSV export for donations: `backend/src/api/reports.js` (endpoint `GET /api/campaigns/:id/donations.csv`)

---

## Phase 5: User Story 3 - Donor account, history & receipts (Priority: P3)

**Goal**: Allow donors to create accounts, view donation history, and download PDF receipts from the app.

**Independent Test**: Register a donor, perform a donation, then verify donation appears in Donation History via `GET /api/donations?donor_email=...` and receipt PDF downloads.

- [ ] T032 [P] [US3] Create User model in `backend/src/models/user.js` and migration
- [ ] T033 [US3] Implement auth endpoints in `backend/src/api/auth.js` (register, login, me) and JWT session handling in `backend/src/middleware/auth.js`
- [ ] T034 [US3] Implement GET `/api/donations?donor_email=...` in `backend/src/api/donations.js` to return donor history (respect auth/ownership rules)
- [ ] T035 [US3] Implement mobile auth screens: `mobile/src/screens/AuthRegister.js`, `mobile/src/screens/AuthLogin.js` and `mobile/src/services/authClient.js`
- [ ] T036 [US3] Implement Donation History screen in mobile: `mobile/src/screens/DonationHistory.js` and integrate `apiClient.getDonations()`
- [ ] T037 [US3] Implement secure receipt download flow in mobile: open `receipt_url` returned from backend and allow saving/sharing

---

## Phase 6: Payments & Webhooks (cross-cutting)

- [ ] T038 [P] Implement Stripe integration scaffolding in backend: `backend/src/services/payments/stripeClient.js` and webhook endpoint `backend/src/api/webhooks/stripe.js`
- [ ] T039 Implement payment state machine updates: update donation `status` on webhook events and trigger receipt generation (hook into `receiptService`)

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T040 [P] Add API documentation generation scripts and ensure `specs/001-donation-app/contracts/openapi.yaml` is up-to-date
- [ ] T041 [P] Add unit tests for QR parse/generate logic in `backend/tests/unit/qr.test.js` and mobile tests for parser
- [ ] T042 [P] Add integration tests for donation flow in `backend/tests/integration/donations.test.js`
- [ ] T043 [P] CI: Add GitHub Actions workflow `.github/workflows/ci.yml` to run tests and lint for `backend/` and `mobile/`
- [ ] T044 [P] Security & compliance: Add secrets management docs `docs/security.md` and ensure TLS + env var guidance in `quickstart.md`
- [ ] T045 [P] Run quickstart validation: follow `specs/001-donation-app/quickstart.md` and fix issues

---

## Dependencies & Execution Order

- Setup (T001..T006) first.  
- Foundational (T007..T013) blocks User Story tasks.  
- After Foundational done, implement User Stories in priority order (US1 → US2 → US3) or in parallel if you have multiple devs.  
- Payments (T038..T039) must be implemented before final receipt production is relied on in production.

## Parallel Opportunities Identified

- T008 (models) tasks can be implemented in parallel per-entity.  
- T009, T010, T011, T012 (auth, routing, config, logging) each marked [P] and can be parallelized by different engineers.  
- User story model and service creation for different stories (e.g., T014/T026/T032) are parallelizable once foundational tasks complete.

## Summary Report

- Total tasks: 45
- Tasks per story:  
  - Setup/Foundational: 13 (T001..T013)  
  - US1 (P1): 12 tasks (T014..T025)  
  - US2 (P2): 6 tasks (T026..T031)  
  - US3 (P3): 6 tasks (T032..T037)  
  - Payments & Webhooks: 2 tasks (T038..T039)  
  - Polish & CI: 8 tasks (T040..T045)
- Parallel opportunities: many [P] tasks (models, auth, routing, tests, CI).  
- Independent test criteria: each story has an Independent Test (see story headers above).  
- Suggested MVP scope: Only User Story 1 (Fast donor flow) plus Foundational tasks (T007..T013) — implement for the initial demo.

## Format validation

All tasks follow the checklist format `- [ ] T### [P?] [US?] Description with file path` and include explicit file paths where implementation is required.
