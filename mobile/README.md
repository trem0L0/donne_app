Donne mobile (minimal scaffold)

This folder contains a minimal Expo-style scaffold with a simple `App.js`, a simulated camera screen and a `DonationSheet` that calls the backend API.

To run (requires Expo CLI and device/emulator):

```powershell
cd mobile
npm install
npm start
```

By default `mobile/src/services/apiClient.js` points at `http://localhost:4000`. If your device/emulator cannot reach `localhost`, replace `BASE` with your machine's LAN IP (e.g. `http://192.168.1.100:4000`).
