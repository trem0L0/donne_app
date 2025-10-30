# Feature Specification: Donation App — Mobile Donation Flows

**Feature Branch**: `001-donation-app`  
**Created**: 2025-10-25  
**Status**: Draft  
**Input**: User description: "Build mobile donation app that simplifies donations to associations. Two mutually-exclusive modes: Association (manage campaigns, generate QR codes) and Donor (camera-first landing, scan QR to donate). Generate PDF fiscal receipts for each donation. Include donation history and receipt downloads."

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - Fast donor flow (Priority: P1)

As a donor, I open the app (in Donor mode), the camera opens immediately, I scan a campaign QR code, quickly choose or enter an amount, confirm payment, and receive a downloadable PDF fiscal receipt accessible from Donation History.

**Why this priority**: This is the core value proposition — making donations fast and frictionless for donors. An app that doesn't make donating immediate will fail at adoption.

**Independent Test**: Install the mobile app, select Donor mode, open the app on a device, scan a sample QR code, complete the mocked payment flow, and verify a PDF receipt is generated and downloadable from Donation History.

**Acceptance Scenarios**:

1. **Given** the app is opened in Donor mode, **When** a valid campaign QR is presented to the camera, **Then** the app decodes it and opens the Donation Sheet prefilled with campaign info and suggested amounts.
2. **Given** the Donation Sheet is open, **When** the donor confirms payment, **Then** the backend records the donation, generates a PDF receipt, and the app shows a success state with a link/button to open the receipt.
3. **Given** the donor visits Donation History, **When** they select a donation, **Then** they can download or view the associated PDF fiscal receipt.

---

### User Story 2 - Association campaign management & QR generation (Priority: P2)

As an association admin, I can create and manage campaigns (title, description, suggested amounts, currency), and generate QR codes that encode the campaign and optional preset amount so donors can scan and donate.

**Why this priority**: Associations need a simple way to create campaigns and produce scannable QR codes to collect donations in the real world (posters, emails, events).

**Independent Test**: From Association mode, create a campaign, open the QR Generator, produce a QR for that campaign, and verify that scanning that QR from a donor device opens the expected Donation Sheet with campaign context.

**Acceptance Scenarios**:

1. **Given** an authenticated association admin, **When** they create a campaign and request a QR, **Then** the system returns a PNG image of the QR and a canonical donation URL.
2. **Given** a generated QR, **When** a donor scans it, **Then** the donor app opens the Donation Sheet with campaign id and suggested amounts populated.

---

### User Story 3 - Donor account, history & receipts (Priority: P3)

As a donor with an account, I want to see my donation history (status, amount, date) and download fiscal receipts (PDF) for tax purposes.

**Why this priority**: Donors expect records for tax reporting and personal bookkeeping; this improves trust and repeat donations.

**Independent Test**: Register or log in as a donor, perform a donation (or view seeded data), open Donation History, and download the PDF receipt linked to a donation.

**Acceptance Scenarios**:

1. **Given** a logged-in donor, **When** they open Donation History, **Then** they see a chronological list of donations with status and can tap to download the receipt PDF.
2. **Given** a donation with a generated receipt, **When** the donor taps the receipt link, **Then** the PDF opens/downloads in the device's PDF viewer.

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

- QR payload malformed or contains unknown campaign id → show clear error and allow manual campaign lookup or retry scan.
- Network unavailable during donation → allow donor to retry; do not persist card data on device; if payment cannot be completed, mark donation as failed/pending and surface in Donation History with instructions.
- Permission denied for camera → show permission rationale and link to system settings; allow manual entry of campaign code or URL.
- Duplicate scans (same donation performed twice) → backend deduplicates by payment intent id or prompts donor before charging twice.
- Large PDF generation failure on server → fallback: send a plain-text receipt by email and flag for admin follow-up.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: System MUST support two mutually-exclusive user modes on a device/session: `Donor` and `Association`.
- **FR-002**: System MUST open the camera immediately in Donor mode to enable fast QR scanning.
- **FR-003**: System MUST parse QR payloads that are either a canonical donation URL or compact JSON and map to a campaign id and optional preset amount.
- **FR-004**: System MUST present a Donation Sheet after scanning, allowing amount selection (preset + custom), donor name/email (for receipts), and a payment confirmation flow.
- **FR-005**: System MUST integrate with a secure payment provider and only mark donations as `succeeded` after payment confirmation (webhook or provider callback).
- **FR-006**: System MUST generate a PDF fiscal receipt for each successful donation and make it available for download from Donation History.
- **FR-007**: System MUST allow association admins to create/edit/archive campaigns and generate QR codes (PNG) tied to campaigns.
- **FR-008**: System MUST allow association admins to view donations for their campaigns and export donation data (CSV) for accounting.
-- **FR-009**: System MUST store all core data (users, associations, campaigns, donations, receipts) in a secure, durable relational database with appropriate access controls and encryption for sensitive fields.
- **FR-010**: System MUST not persist raw camera frames; only decoded payloads and explicit user-provided PII may be stored.
- **FR-011**: System MUST provide authenticated (or signed time-limited) endpoints to download receipt PDFs.

*Assumptions (implementation choices & reasonable defaults):*

- **A-001**: Authentication — For the MVP we assume email/password registration with email verification and token-based sessions for mobile clients. Social logins or SSO can be added in later phases.
- **A-002**: Database — For development and production we assume a relational database will be used (e.g., PostgreSQL). The spec itself does not mandate a specific vendor; teams may select a compatible, secure relational DB.
- **A-003**: Payments — Stripe (or equivalent PCI-compliant provider) will be used for payment processing; payments are confirmed via provider webhooks before receipt generation.
- **A-004**: Recurring donations — Not in MVP. Support one-time donations in Phase 1; add recurring (monthly) in Phase 2.

These assumptions are recorded for planning and implementation but do not constrain the high-level feature requirements in this spec.

### Key Entities *(include if feature involves data)*

- **User**: donor or association_admin; attributes: id, email, password_hash (or auth provider id), role, created_at
- **Association**: id, name, tax_id, contact_email, owner_user_id
- **Campaign**: id, association_id, title, description, suggested_amounts (array), currency, active, metadata
- **Donation**: id, campaign_id, donor_name, donor_email, amount, currency, status, payment_provider_id, created_at, receipt_id
- **Receipt**: id, donation_id, pdf_path, generated_at

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: 90% of donors can scan a QR and reach the Donation Sheet within 5 seconds of opening the app on a modern device.
- **SC-002**: Donor donation flow (scan → payment success) completes within 3 minutes for 95% of users in normal network conditions.
- **SC-003**: 95% of generated receipts are downloadable and openable by donors from Donation History within 10 seconds of generation.
- **SC-004**: Association admins can generate a QR and have a downloadable PNG available in under 10 seconds for 95% of requests.

***End of specification***
*** Generated by create-new-feature workflow ***
