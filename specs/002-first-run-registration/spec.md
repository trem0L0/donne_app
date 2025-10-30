# Feature Specification: First-run Registration

**Feature Branch**: `002-first-run-registration`  
**Created**: 25 octobre 2025  
**Status**: Draft  
**Input**: User description: "when opening the app for the first time, the user must register. They must choose between association and donor mode, and when chosen, they must reach the corresponding registration page, asking all the info necessary"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - First-run onboarding & role selection (Priority: P1)

As a new user opening the app for the first time, I must be required to register. I must choose whether I am registering as an Association or as a Donor. After choosing, I must be taken to the appropriate registration page that collects the information needed for that role.

**Why this priority**: This controls access to all primary flows (creating campaigns for associations, donating for donors). Without a clear first-run onboarding the app cannot enforce role-specific behavior or comply with receipt/administrative requirements.

**Independent Test**: Fresh install (or cleared app data) -> Open app -> App shows role selection modal/screen -> choose role -> app navigates to the correct registration screen.

**Acceptance Scenarios**:

1. **Given** a fresh app install, **When** user opens the app, **Then** app displays a required registration screen that prevents proceeding until registration completes.
2. **Given** the role-selection screen, **When** user chooses "Association", **Then** the app navigates to the Association registration page.
3. **Given** the role-selection screen, **When** user chooses "Donor", **Then** the app navigates to the Donor registration page.

---

### User Story 2 - Association registration (Priority: P2)

As an association representative, I must be able to register an association account that collects the association's identifying information and contact details needed to manage campaigns and generate fiscal receipts.

**Why this priority**: Associations will create campaigns and receive donations; correct information is required for legal/receipt generation and to contact the association.

**Independent Test**: From role-selection choose Association -> fill registration form -> successful submission -> account created and association profile visible in app.

**Acceptance Scenarios**:

1. **Given** the Association registration screen, **When** user provides required fields and submits, **Then** the association account and profile are created and the user lands on the association dashboard.
2. **Given** missing mandatory fields, **When** user attempts submit, **Then** clear validation errors are shown and submission is blocked.

Mandatory fields (minimum): Association name, Legal identifier (e.g., SIREN/SIRET or national equivalent), Primary contact name, Contact email, Postal address, Phone (optional), Short description/purpose.

Banking details are optional at initial registration and may be added later in the association settings. When an association attempts to launch a campaign, the app MUST notify the association that banking information is required and prompt them to enter their banking details (account/IBAN) before payouts or any money-related flows are enabled.

---

### User Story 3 - Donor registration (Priority: P2)

As a donor, I must be able to create a donor account to store my contact details and preferences so I can donate and receive fiscal receipts when eligible.

**Why this priority**: Donor accounts enable donation history, receipt download, and quick repeat donations.

**Independent Test**: From role-selection choose Donor -> fill donor registration form -> successful submission -> donor profile created and user lands on donor home.

**Acceptance Scenarios**:

1. **Given** the Donor registration screen, **When** user provides required fields and submits, **Then** the donor account is created and the user can access donation flows.
2. **Given** the donor supplies an email, **When** they request a fiscal receipt, **Then** the receipt is delivered to the stored contact details (app UI / download).

Mandatory fields (minimum): Given name, Family name, Email address (for receipts), Postal address (for fiscal receipts where required), Optional: phone number, Tax ID if the jurisdiction requires one for fiscal receipts.

[NEEDS CLARIFICATION: Should email verification be enforced at registration, or allowed as optional with verification later?]

---

### User Story 4 - Post-registration navigation (Priority: P3)

As a user who completed registration, I must be taken to the appropriate first screen: association dashboard (association) or donor landing (donor), with a contextual tip explaining next steps (create campaign / make a donation).

**Why this priority**: Good onboarding reduces confusion and improves first-success rates.

**Independent Test**: Complete registration -> confirm landing page matches role and shows contextual guidance.

**Acceptance Scenarios**:

1. **Given** association completed registration, **When** registration returns success, **Then** navigate to association dashboard and show "Create your first campaign" CTA.
2. **Given** donor completed registration, **When** registration returns success, **Then** navigate to donor home and show "Scan a QR to donate" or "Browse campaigns" CTA.

---

### Edge Cases

- App opened offline during first-run: user should be shown a clear offline notice and offered to register later; if registration requires server validation (email uniqueness, legal id checks), block until online or allow local draft saving.
- Partial registration: if user starts registration and exits, save a local draft and continue on next app open with a visible prompt to finish registration.
- Duplicate accounts: if an email or legal identifier already exists, show a clear conflict message with remediation (login or recover account).
- Users who decline to provide optional fields: allow them to proceed but surface limitations (e.g., receipts may be unavailable without postal address).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On first app launch with no authenticated session, the app MUST present a required registration flow before accessing core features.
- **FR-002**: The app MUST present an explicit Role Selection screen with at least two options: "Association" and "Donor".
- **FR-003**: Selecting a role MUST route the user to the corresponding registration form (Association or Donor) without additional navigation steps.
- **FR-004**: Each registration form MUST validate mandatory fields client-side and server-side and surface clear error messages for missing/invalid data.
- **FR-005**: Registration submission MUST create a user account and a role-linked profile (AssociationProfile or DonorProfile) persisted server-side.
- **FR-006**: After successful registration, the app MUST navigate the user to the role-appropriate landing screen and mark the user as authenticated.
- **FR-007**: The app MUST allow saving partial registration progress as a local draft and resume later.
- **FR-008**: The app MUST prevent access to protected flows (create campaign, donate) until registration completes and account is authenticated.
- **FR-009**: The system MUST prevent duplicate accounts by enforcing uniqueness on primary identifiers (email for donors; legal identifier for associations) and report conflicts clearly.
- **FR-010**: All user-provided personal data MUST include explicit consent checkboxes required for storing contact data and receiving receipts (compliance/legal wording provided by product team).
- **FR-011**: The registration form MUST offer a way to upload or capture a logo/photo for an association and a profile photo for donors (optional).
- **FR-012**: The registration flows MUST be accessible (readable labels, proper keyboard focus, and screen-reader friendly) and internationalizable (support multiple locales).

*Clarifications requested*:

- **FR-013**: Banking details are OPTIONAL at registration; associations may add banking information later in settings. The system MUST notify associations and require banking details when they attempt to launch a campaign or request payouts.
- **FR-014**: Allow account creation without immediate email verification; however, require verification before sensitive actions such as requesting fiscal receipts or completing donations. The app should clearly surface that some actions are gated until the email is verified.
- **FR-015**: Defer KYC/identity verification to a later step. KYC is REQUIRED only before payouts or when an association exceeds configurable thresholds that trigger verification. The app must include a gated flow to collect KYC documents and suspend payout-related actions until verification completes.

### Key Entities *(include if feature involves data)*

- **User**: Represents an authenticated account. Key attributes: id, primary_email, role (donor|association), auth_state, created_at.
- **DonorProfile**: Linked to User when role=donor. Attributes: given_name, family_name, postal_address, phone, tax_id (optional), preferences.
- **AssociationProfile**: Linked to User when role=association. Attributes: name, legal_identifier, address, contact_name, contact_email, description, logo_url, (banking_info optional per clarification).
- **RegistrationSession**: Temporary draft storage for in-progress registrations (client-side or server-side draft id, last_saved_at, draft_payload).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of new users complete initial registration (role selection + mandatory fields) within 3 minutes on a typical 4G mobile connection.
- **SC-002**: 99% of first-run role selections correctly route to the intended registration form (measured via automated QA tests).
- **SC-003**: 99% of registrations that pass client-side validation succeed server-side (no silent server errors), measured by monitoring error rates during acceptance testing.
- **SC-004**: 90% of users who start registration and leave can resume their draft successfully within 24 hours (draft persistence success rate).
- **SC-005**: Accessibility: registration screens pass basic automated accessibility checks (labeling, contrast, focus) in CI.

## Assumptions

- The server-side API will expose endpoints for registration and profile creation; specifics of the API (payload shapes, auth tokens) are covered in the API contract/spec and are out of scope for this feature-level spec.
- Fiscal/legal fields required for official receipts vary by jurisdiction; we will include common fields (email, postal address, tax id) and allow configuration by country via later product decisions.
- Payment provider integration and actual donation flows are out of scope for this feature; this spec focuses on first-run registration and role routing.

## Notes

- Implementation must avoid embedding platform-specific details in the spec. Any technical constraints discovered during implementation should be documented and proposed as separate engineering tasks.

---

SUCCESS: spec ready for planning
