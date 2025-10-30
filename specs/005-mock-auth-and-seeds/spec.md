# Feature Specification: Development Mock Authentication & Seeded Data

**Feature Branch**: `005-mock-auth-and-seeds`  
**Created**: 30 octobre 2025  
**Status**: Draft  
**Input**: User description: "Add a development-only mock authentication layer and seeded mock data so the application behaves as if a real user has signed up and is logged in. No real signup/login flows should be required while this feature is enabled. The app must otherwise function normally (UI, network calls, business logic, payments/receipts UI, QR codes, campaigns, etc.) as if a real authenticated session exists."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Dev-only mock sign-in (Priority: P1)

As a developer/tester, I want the app to accept a development-only mocked authentication token so I can skip signup/login and exercise all authenticated flows as if a real user is logged in.

**Why this priority**: This reduces friction for development and QA, enabling fast end-to-end testing of donation, campaign, and receipt flows without creating real accounts.

**Independent Test**: Launch app with `TEST_MODE_MOCK_AUTH=true` -> App initializes an authenticated session using the mock auth layer -> all authenticated screens (donor or association) open normally and show user-specific data from the seeded profile.

**Acceptance Scenarios**:

1. **Given** the feature flag is enabled, **When** app starts, **Then** a mocked authenticated session is created automatically and the user is treated as logged in.
2. **Given** mock authentication is active, **When** navigating protected flows (create campaign, donate, download receipts), **Then** those flows behave identically to a real authenticated session (UI, navigation, API calls that read profile fields) but external side effects are stubbed.

---

### User Story 2 - Seeded mock data for end-to-end tests (Priority: P1)

As a tester, I want the app to load realistic seeded mock data (profiles, campaigns, donations, receipts) so I can exercise the full product without registering real entities.

**Why this priority**: Many flows depend on user, association, campaign, and donation data; seeding representative data ensures thorough testing.

**Independent Test**: Launch the app in mock-auth mode -> confirm the app displays seeded campaigns, a donation history, and receipts generated from seeded donations; generate a new donation and confirm a PDF receipt is created using mock profile data.

**Acceptance Scenarios**:

1. **Given** mock mode enabled, **When** tester views the association dashboard, **Then** seeded campaigns are listed and QR codes can be generated for seeded campaigns.
2. **Given** mock mode enabled, **When** tester makes a donation, **Then** a donation record is created in the mock dataset and a downloadable receipt is generated using the seeded profile fields.

---

### Edge Cases

- Test mode must be explicitly labelled "TEST MODE - MOCK AUTH" in the UI and logs.
- Mock mode MUST NOT trigger real external side effects: no real charges, no real emails/SMS, no real bank transfers, and no production telemetry exports.
- Developers must be able to clear seeded data and return the app to normal fresh-state easily.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Feature MUST be enabled only via a development-only feature flag (e.g., `TEST_MODE_MOCK_AUTH=true`) and must be disabled in production builds.
- **FR-002**: Implement a mock authentication layer that, when enabled, provides a valid token/session to the app's auth logic and bypasses real login flows.
- **FR-003**: Mock auth MUST support both roles (donor and association) so testers can run role-specific flows.
- **FR-004**: Provide seeded mock data sets (DonorProfile, AssociationProfile, Campaigns, Donations, Receipts) that are realistic and cover edge cases (large amounts, different currencies, missing optional fields).
- **FR-005**: Seeded data MUST be persisted locally (AsyncStorage) or, optionally, seeded server-side under a dev-only endpoint; it must be easy to reset or regenerate.
- **FR-006**: While mock auth is active, calls that would normally trigger external actions (payment provider, email/SMS, payout processes) MUST be stubbed or routed to a local simulator and must NOT call real services.
- **FR-007**: The UI must visibly indicate mock/test mode and provide controls to (a) clear mock data and (b) convert a mock profile into a real registration flow (explicit developer/test action).
- **FR-008**: Logs and telemetry produced in mock mode must be tagged as `test-mode` and must not be uploaded to production telemetry endpoints.

### Key Entities *(include if feature involves data)*

- **MockUser**: id, role (donor|association), name, email, postal_address, tax_id, phone, profile_photo_url, mock_flag
- **MockCampaign**: id, title, goal_amount, current_amount, currency, description, qr_code_data, mock_flag
- **MockDonation**: id, donor_id, campaign_id, amount, date, receipt_id, mock_flag
- **MockReceipt**: id, donation_id, pdf_path_or_blob, generated_at, mock_flag

## Success Criteria *(mandatory)*

- **SC-001**: When `TEST_MODE_MOCK_AUTH=true`, 100% of authenticated UI flows (campaign creation, donation, receipt download) are reachable and functionally operable without completing real signup.
- **SC-002**: Mock mode produces no real external side effects in 100% of acceptance test runs (payments/emails/payouts are stubbed or simulated).
- **SC-003**: Testers can reset seeded data and return the app to a fresh state within 10 seconds.
- **SC-004**: Mock-user roles (donor, association) behave identically to real roles in UI and routing (verified by automated acceptance tests).

## Assumptions

- Seeded data for complex server-side behaviors (receipt storage, persistent donations) can be simulated client-side for initial testing; server-side seeding or dev-only endpoints may be added later to support multi-device testing.
- Secure secrets and production telemetry endpoints are not available in dev/test environments and must not be used by the mock flows.

## Notes

- Implementation must avoid shipping mock-mode code paths enabled by default in production builds; guard with build-time or runtime flags that are only set in dev/test environments.
- Consider adding a dev-only maintenance endpoint to populate the backend with seeded mock data for full-stack QA if desired later.

---

SUCCESS: spec ready for planning
