# Feature Specification: Registration Bypass Test Mode

**Feature Branch**: `003-registration-bypass-test`  
**Created**: 25 octobre 2025  
**Status**: Draft  
**Input**: User description: "in the first tests, no registration needed : just a button : donor or association so we can test all the features. in both modes, make the mock legal info we need to test all the features, as if we were really registered. This is a temporary mode to test if the app is functioning. We will focus on registration later."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Temporary test-mode role selection (Priority: P1)

As a developer/tester opening the app, I want a temporary bypass on first-run that presents two buttons: "Donor (Test)" and "Association (Test)" so I can jump into either mode without completing registration and exercise flows end-to-end.

**Why this priority**: Enables fast manual and automated testing of donation and campaign flows without needing full registration and third-party verification steps.

**Independent Test**: Fresh app or cleared data -> Open app -> Tap "Donor (Test)" or "Association (Test)" -> App loads the respective mock profile with prefilled legal info and navigates to role-appropriate home.

**Acceptance Scenarios**:

1. **Given** the app in test mode, **When** tester taps "Donor (Test)", **Then** the app loads a mock Donor profile and allows making donations, viewing donation history, and downloading receipts (receipts generated as in production flows using mock data).
2. **Given** the app in test mode, **When** tester taps "Association (Test)", **Then** the app loads a mock Association profile and allows creating campaigns, generating QR codes, and viewing receipts and payouts screens (payout actions disabled or simulated).

---

### User Story 2 - Mock legal information (Priority: P1)

The app MUST populate role-specific mock legal information sufficient to exercise all features that depend on legal data (fiscal receipts, campaign creation, payout gating). Mock data should include email, postal address, tax id, and optional bank info (marked as mock). For associations, banking should be present but flagged as test-only; launching a campaign in test mode should not attempt real payouts.

**Independent Test**: Enter either test mode -> create campaign/donate -> confirm UI and PDF receipts include the mock legal fields and flows that rely on them behave as if real.

**Acceptance Scenarios**:

1. **Given** Donor (Test), **When** making a donation, **Then** a fiscal receipt is generated using the mock donor details and is downloadable.
2. **Given** Association (Test), **When** creating a campaign, **Then** the campaign is created and the app displays a notice that payouts are simulated and banking info is test-only.

---

### Edge Cases

- Test mode must be explicitly labelled and reversible: add a clear banner indicating "TEST MODE - NOT FOR PRODUCTION".
- Test mode should not send real emails, SMS, or external network calls to payment providers; external interactions must be stubbed or disabled.
- Persisted mock profiles should be clearly flagged so they are not mistaken for real accounts in logs or exports.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Provide a temporary first-run screen offering two buttons: "Donor (Test)" and "Association (Test)".
- **FR-002**: Selecting a test role MUST create and persist a mock profile locally (or server-side in a test-only environment) that includes all fields required by downstream flows (email, postal address, tax id, optional bank info flagged as mock).
- **FR-003**: Test profiles MUST be annotated/flagged as test-only and visibly indicated in the UI (banner or badge).
- **FR-004**: All flows that rely on registration (donation, receipt generation, campaign creation) MUST operate using mock data but MUST NOT perform real external side effects (no real payments, no real emails/SMS, no live payouts).
- **FR-005**: Test mode MUST be disabled or removed during production builds; the code path MUST be gated behind a feature flag or development-only configuration.
- **FR-006**: The app MUST provide a way to exit test mode and either clear test data or convert the test profile into a real registration flow (explicit action required from user).

### Key Entities *(include if feature involves data)*

- **TestProfile**: role (donor|association), mock_email, mock_postal_address, mock_tax_id, mock_bank_info (flagged), created_at, test_flag.

## Success Criteria *(mandatory)*

- **SC-001**: Testers can enter Donor or Association test modes in under 10 seconds from app launch.
- **SC-002**: All primary flows (donation -> receipt, campaign creation -> QR generation) complete without requiring real registration in test mode during acceptance testing.
- **SC-003**: No real external side-effects occur during test-mode runs (verified by CI or local test harness).

## Assumptions

- Test mode is intended solely for development and QA; it will be removed or gated for production releases.
- Mock legal data is acceptable for exercising receipts and campaign creation in QA, but audits or production exports must exclude test profiles.

## Notes

- Implementation should use a single feature flag `TEST_MODE_REGISTRATION_BYPASS` or equivalent config to enable the flow.
- Consider adding telemetry only in dev/test channels to track usage and detect accidental exposures.

---

SUCCESS: spec ready for planning (temporary/QA feature)
