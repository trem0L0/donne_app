Donne backend — local dev

Quickstart (Windows / PowerShell):

1. Start Postgres locally with Docker Compose:

```powershell
cd infra
docker-compose up -d
```

2. Create a `.env` from `.env.example` and adjust values.

3. Install dependencies and run server (from repo root):

```powershell
cd backend
npm install
node src/server.js
```

4. Apply SQL migrations (example using psql):

```powershell
# on Windows, provide password or use PG* env vars
psql "postgresql://donne:changeme@localhost:5432/donne_dev" -f migrations/001_initial.sql
```

Notes:
- This project uses a lightweight `pg` Pool helper at `src/db/index.js`. Install `pg` as a dependency: `npm install pg`
- For production replace secrets and use managed DB and secret storage.
