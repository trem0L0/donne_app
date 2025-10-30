Tech stack and implementation plan for temporary Registration Bypass Test Mode

Project areas touched
- Mobile: Expo React Native app in `mobile/` (primary changes)
- Backend: none required for basic test mode (mock data used client-side). Optionally, test-mode endpoints may be added under `backend/` if server-side persistence is desired.

Implementation approach
- Feature flag: `TEST_MODE_REGISTRATION_BYPASS` (boolean) controlled via app config (.env or Expo constants) to ensure the flow is enabled only in dev/test builds.
- UI: Add a first-run `TestModeScreen` at `mobile/src/screens/TestModeScreen.js` that shows two buttons: "Donor (Test)" and "Association (Test)".
- Mock profiles: Implement `mobile/src/services/testProfile.js` to return mock `DonorProfile` and `AssociationProfile` objects used across the app. Persist test profile to AsyncStorage under key `@donne:test_profile`.
- App wiring: Modify `mobile/src/App.js` and `mobile/index.js` to detect the feature flag and show `TestModeScreen` on first run when enabled. The test mode should set the app's auth/token store to a mocked authenticated state so existing flows work unchanged.
- Receipt generation & campaigns: Reuse existing donation and receipt flows; ensure they read profile fields from the active profile (which the mock profile supplies). Ensure any external calls (payment, email) are stubbed or short-circuited in test mode.

Files to create/modify (minimum)
- Create: `mobile/src/screens/TestModeScreen.js` (UI)
- Create: `mobile/src/services/testProfile.js` (mock data + persistence)
- Modify: `mobile/src/App.js` (first-run behavior to launch test mode when flag enabled)
- Modify: `mobile/src/services/tokenStore.async.js` or equivalent to accept test-mode token/state
- Modify: `mobile/package.json` dev script to set `TEST_MODE_REGISTRATION_BYPASS=true` for local testing (optional)

Non-functional requirements
- Test mode MUST be gated and not enabled in production builds.
- Test profiles MUST be clearly labelled in UI and persisted only on developer/test devices unless server-side test endpoints used.

Rollout plan
- Implement feature behind flag, test locally with Expo (tunnel) and on device, validate receipts/campaign flows operate with mock data, then remove or gate in production builds.
