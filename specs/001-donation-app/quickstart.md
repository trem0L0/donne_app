# Quickstart — Donation App (feature-local)

This quickstart shows the minimal steps to run the prototype locally for development and testing.

Prerequisites

- Node.js 18+ and npm or pnpm
- Docker & Docker Compose (for local Postgres)
- Expo CLI (optional: `npm install -g expo-cli`)

1) Start local Postgres

```powershell
cd <repo-root>
docker-compose up -d
```

2) Backend

```powershell
cd backend
npm install
# configure .env with DATABASE_URL and STRIPE keys if using real payments
node server.js
```

3) Mobile (Expo)

```powershell
cd mobile
npm install
npm start
# open the app in Expo Go or run on simulator/device
```

4) Quick test flow

- Use the Association screen in the mobile prototype to generate a sample QR payload (or use a sample URL).  
- From Donor mode, use the camera to scan or use the "Simulate QR Scan" button (prototype) to invoke a donation flow.  
- Post a donation to `http://localhost:4000/api/donations` and open the returned `receipt_url` to download a PDF.

Notes

- This quickstart targets local development. Production deployment requires TLS, secure secrets, and PCI-compliant payment handling.