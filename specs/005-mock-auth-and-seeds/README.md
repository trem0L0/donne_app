Mock Auth & Seeds (dev-only)

Enable a development-only mock authentication mode and seed the backend with deterministic data.

How to enable (backend):

- Start the backend with the environment variable USE_MOCK_AUTH=true. Example in PowerShell:

  $env:USE_MOCK_AUTH = "true"; npm run start

How to seed the database (backend):

- Ensure Postgres is running and DATABASE_URL is set if non-default.
- Run the seed script:

  $env:USE_MOCK_AUTH = "true"; npm run seed:dev

What the seed does:

- Inserts a mock user (id: mock_user_001), a demo campaign (camp_01), and a donation (don_001).
- Writes a sample receipt PDF to backend/receipts/don_001.pdf and inserts a receipts row.

How to enable (mobile):

- Start Expo with an environment variable. Metro may not inline env vars in all setups; if process.env.USE_MOCK_AUTH is unavailable, you can set a global flag before launching the app from your device/emulator via a dev menu or by temporarily toggling Test Mode in the UI.

Example (PowerShell):

  $env:USE_MOCK_AUTH = "true"; npx expo start --tunnel -c

Notes & safety:

- This feature is strictly for local development and testing. The server-side middleware refuses to run when NODE_ENV=production.
- Do NOT enable USE_MOCK_AUTH in production or CI environments that target production data.

Test Mode in-app (recommended)

- The app includes a developer-only Test Mode screen that you can open by long-pressing the app title on the main screen (only visible when running a development build / `__DEV__ === true`).
- The Test Mode screen provides a toggle to enable/disable mock authentication and a "Reset mock data" button that clears local mock tokens and profile.
- This approach works even when `process.env` is unavailable in the Expo runtime because it is persisted to AsyncStorage.

