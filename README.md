# Donne — Local dev helper

This repository contains a minimal donation app (mobile + backend). Use the provided PowerShell helper to start the local development environment on Windows.

Quick start (PowerShell):

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\setup-and-run.ps1
```

The script will:
- start Postgres via `infra/docker-compose.yml`
- apply SQL migrations (attempts host `psql`, falls back to `docker exec`)
- install backend and mobile dependencies if needed
- start the backend server and Expo dev server

If something fails, the script prints instructions and fallback commands. See `backend/README.md` and `mobile/README.md` for granular steps.
