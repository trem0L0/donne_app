tests/
# Implementation Plan: Donation App — Mobile + API

**Branch**: `001-donation-app` | **Date**: 2025-10-25 | **Spec**: `specs/001-donation-app/spec.md`
**Input**: Feature specification from `specs/001-donation-app/spec.md`

## Summary

Build an Expo-based React Native mobile app (Donor and Association modes) with a Node.js backend API. The donor experience is camera-first: scan QR → donation sheet → payment → server-generated PDF receipt. Associations can create campaigns and generate QR codes. Payments are processed via Stripe (or equivalent). Data persisted in a secure relational database; receipts stored on the backend and served via authenticated or signed links.

## Technical Context

**Language/Version**: Node.js 18+ for backend; React Native (Expo SDK 48+) for mobile.  
**Primary Dependencies**: Express (backend), Prisma or node-postgres (DB access), pdfkit or Puppeteer for PDF generation; Expo (mobile), expo-barcode-scanner, react-native-qrcode-svg.  
**Storage**: Secure relational database (relational DB; e.g., PostgreSQL) for core data; backend filesystem (or private storage) for receipts & images.  
**Testing**: Jest for unit tests (backend + shared logic), Supertest for API contract tests, and React Native Testing Library / Detox for basic mobile flows.  
**Target Platform**: iOS & Android (Expo managed workflow).  
**Project Type**: Mobile + API (separate backend service).  
**Performance Goals**: Target small-to-medium scale initially: support hundreds of concurrent donation flows; aim for request p95 < 500ms on typical endpoints (scan → donation sheet).  
**Constraints**: Offline-friendly scanning (QR decode local), do not persist camera frames, receipts generated server-side after payment confirmation, minimize external dependencies.  
**Scale/Scope**: MVP for associations and donors; target initial user base 1k–10k donors.

## Constitution Check

The constitution requires scanning and generating QR codes and PDF generation. The planned architecture satisfies these gates:

- Camera scanning: use Expo barcode scanner (local decode) — aligns with constitution's QR Scanner contract.
- QR generation: client-side QR generation (PNG) using react-native-qrcode-svg — aligns with QR Generator contract.
- PDF generation: server-side PDF generation (pdfkit or HTML→PDF) — aligns with PDF Generator contract and avoids client memory issues.

GATE: No violations detected. Proceed to Phase 0 research.

## Project Structure

```text
mobile/                  # Expo app
├── app.json
├── package.json
├── src/
│   ├── screens/
│   ├── components/
│   └── services/        # API clients, payment helpers

backend/                 # Node.js API
├── package.json
├── src/
│   ├── api/
│   ├── models/
│   ├── services/
│   └── jobs/            # background tasks, receipt generation

infra/
├── docker-compose.yml   # Postgres for local development

specs/001-donation-app/  # Feature docs (this directory)
```

**Structure Decision**: Use separate `mobile/` and `backend/` projects for clear separation of concerns and independent CI pipelines. Use Prisma (optional) for fast DB modeling and migrations; node-postgres is an alternative for minimal runtime dependencies.

## Phase 0 — Research & Decisions

Create `research.md` containing decisions for: auth approach, payment provider integration patterns, PDF generation choice (pdfkit vs HTML→PDF), DB schema template, and safe receipt storage patterns. These are recorded in `specs/001-donation-app/research.md`.

## Phase 1 — Design & Contracts

- Generate `data-model.md` mapping key entities and relationships.  
- Create `/contracts/openapi.yaml` with minimal REST endpoints for campaigns, donations, and receipts.  
- Create `quickstart.md` showing local dev steps (docker-compose for Postgres, run backend, run Expo mobile app).  

## Phase 1 Outputs (paths)

- `C:\Users\andeo\donne_app\specs\001-donation-app\research.md`  
- `C:\Users\andeo\donne_app\specs\001-donation-app\data-model.md`  
- `C:\Users\andeo\donne_app\specs\001-donation-app\contracts\openapi.yaml`  
- `C:\Users\andeo\donne_app\specs\001-donation-app\quickstart.md`  

## Next actions (after this plan)

1. Run `.specify/scripts/powershell/update-agent-context.ps1 -AgentType copilot` to update agent context for implementation.  
2. Run `/speckit.tasks` to generate `tasks.md` for implementation (organized by user story).  

---

Prepared by: speckit.plan (automated)

