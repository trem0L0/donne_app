# Mobile App Constitution — Minimal

Purpose

This document is the minimal constitution for a cross-platform mobile application (iOS & Android) whose required capabilities are:
- Scan QR codes with the device camera
- Generate QR codes (images) from arbitrary text/URLs
- Generate PDF documents from structured content

Scope

The constitution defines the minimal functional contract, required permissions, recommended libraries/approach, privacy constraints, and build/test notes needed for a working mobile app that runs on both iOS and Android.

Platform Targets

- iOS (current stable supported versions as project policy)
- Android (current stable supported SDKs as project policy)

Minimal Feature Contract (API shape)

1) QR Scanner
- Inputs: camera permission + live camera stream
- Behavior: detect QR codes in real-time; return first decoded payload or stream of payloads
- Output: { payload: string, format?: string, timestamp: ISOString }
- Errors: CAMERA_PERMISSION_DENIED, CAMERA_NOT_AVAILABLE, DECODING_ERROR

2) QR Generator
- Inputs: text (string), optional size (px), optional margin, errorCorrectionLevel
- Output: image blob (png) or base64 string, and recommended filename
- Errors: INVALID_INPUT

3) PDF Generator
- Inputs: structured content (HTML string or JSON template + data), optional page size, orientation
- Output: PDF binary (file path or base64) and filename
- Errors: RENDER_ERROR, INVALID_TEMPLATE

Permissions (minimum)

- Camera: required for scanning QR codes
- Storage / Photo Library: required if saving generated images/PDFs to device
- Network: optional for upload/remote generation (if used)

Privacy & Data Handling

- Do not persist camera frames. Only persist decoded payloads if explicitly requested by the user.
- Store generated PDFs/images only with user consent, allow export/sharing instead of hidden storage.
- If any scanning/transmission to external services occurs, disclose and secure transport (HTTPS/TLS).

Minimal Architecture and Implementation Notes

- Framework-agnostic: pick a cross-platform UI framework (React Native or Flutter) per team preference. Constitution remains framework neutral.
- Recommended minimal libraries (examples):
	- React Native: use a maintained camera/vision plugin (e.g., react-native-vision-camera + vision-camera-code-scanner) and qr-code-styling or qrcode for generation; react-native-pdf or jsPDF + react-native-fs for PDF generation.
	- Flutter: use camera + qr_code_scanner (or ML Kit) and qr_flutter for QR generation; use printing / pdf packages for PDF creation.
- Implement core features as small modules/services with clearly defined inputs/outputs (see Feature Contract above).

Edge Cases & Error Handling

- Gracefully handle denied permissions: show actionable UI with a link to OS settings.
- Large PDF content: stream or paginate to avoid out-of-memory errors.
- Offline: QR generation works offline; PDF generation should be local by default.

Testing Requirements (minimal)

- Unit tests for QR generator and PDF generator logic (happy path + at least one error case each).
- Integration test: simulate camera permission flow and a successful QR decode (mock camera input).

Build & Release Notes (minimal)

- iOS: ensure NSCameraUsageDescription and NSPhotoLibraryAddUsageDescription in Info.plist.
- Android: request CAMERA and WRITE_EXTERNAL_STORAGE/READ_EXTERNAL_STORAGE (or SAF usage) and add runtime permission flow.
- CI: build artifacts for both platforms; sign iOS builds with appropriate provisioning; Android via Gradle.

Governance & Versioning

- This is the minimal constitution. Changes must include: short rationale, migration steps (if any), and tests demonstrating the change.
- **Version**: 0.1.0 | **Ratified**: TBD | **Last Amended**: TBD

Acceptance Criteria (minimal)

1. App can scan a printed QR code and return the decoded payload.
2. App can generate a QR image from text and allow saving/sharing.
3. App can render given structured content into a PDF and provide an export/share option.

Notes / Next steps

- Choose framework (React Native or Flutter) and list chosen libraries in project README.
- Implement minimal prototypes for each feature and add the unit/integration tests described above.
