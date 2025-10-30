# Research: Donation App — decisions and rationale

This file records the Phase 0 research and decisions for the Donation App feature.

Decision: Authentication
- Chosen: Email/password registration with email verification and token-based sessions (JWT) for the mobile clients.
- Rationale: Simple, broadly compatible approach for mobile apps. Supports verification and account recovery. Social/SSO can be added later.
- Alternatives considered: OAuth/SSO (higher integration cost), magic links (good UX but added backend complexity).

Decision: Payment provider
- Chosen: Stripe (PaymentIntent + mobile SDK or hosted checkout) for MVP.
- Rationale: Wide platform support, good documentation, test mode, recurring payments supported later.

Decision: PDF generation
- Chosen: Server-side generation. Prefer `pdfkit` for simple receipts; use HTML→PDF (Puppeteer) only if rich layout required.
- Rationale: Server-side generation centralizes receipt formatting and avoids device memory limits.

Decision: Database
- Chosen: Relational DB (Postgres recommended) for transactional integrity and reporting.

Decision: QR format
- Chosen: Canonical donation URL (https://<host>/donate?camp={id}&amt={optional}) as primary payload; support compact JSON in QR as fallback.

Decision: Receipt storage
- Chosen: Store receipts on backend filesystem (or private blob store) and serve via authenticated endpoints or signed time-limited URLs.

Notes
- These decisions are reasonable defaults for MVP and map to items in `spec.md` Assumptions. If you want a different choice for any item, tell me which and I'll update the plan and tasks accordingly.
