<#
PowerShell script to set up and run the Donne dev environment on Windows.

What it does:
- Starts Postgres via docker-compose (infra/docker-compose.yml)
- Waits for Postgres to become ready
- Applies SQL migrations to the Postgres container (prefers host `psql` if available, otherwise uses `docker exec`)
- Installs backend dependencies and starts the backend in a new process
- Installs mobile dependencies and starts the Expo dev server in a new process

Usage (PowerShell):
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
  .\scripts\setup-and-run.ps1
#>

Write-Host "Starting Donne dev environment..."

# Resolve repo root reliably as the parent of the script directory
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $ScriptDir
Set-Location $RepoRoot

if (-not (Test-Path "infra\docker-compose.yml")) {
  Write-Error "infra/docker-compose.yml not found. Run this script from the repo root."; exit 1
}

Write-Host "Bringing up Postgres via docker-compose..."
Set-Location "$RepoRoot\infra"

# Detect docker compose command (docker compose vs docker-compose)
$DC = $null
try {
  docker version > $null 2>&1
  # Prefer `docker compose` subcommand when available
  $composeTest = & docker compose version 2>&1
  if ($LASTEXITCODE -eq 0) { $DC = 'docker compose' }
} catch {
  # ignore
}
if (-not $DC) {
  try {
    docker-compose version > $null 2>&1
    if ($LASTEXITCODE -eq 0) { $DC = 'docker-compose' }
  } catch {
    # ignore
  }
}

if (-not $DC) {
  Write-Warning "Could not find 'docker compose' or 'docker-compose' in PATH. Checking for local 'psql' to see if Postgres is already installed."
  $psqlAvailable = $false
  try {
    & psql --version > $null 2>&1
    if ($LASTEXITCODE -eq 0) { $psqlAvailable = $true }
  } catch {
    $psqlAvailable = $false
  }

  if ($psqlAvailable) {
    Write-Host "Found 'psql' on PATH. Testing DB connection to postgresql://donne:changeme@localhost:5432/donne_dev..."
    try {
      & psql "postgresql://donne:changeme@localhost:5432/donne_dev" -c '\q' > $null 2>&1
      if ($LASTEXITCODE -eq 0) {
        Write-Host "Local Postgres is reachable. Will apply migrations using host psql."
        $dbReady = $true
      } else {
        Write-Error "psql is installed but cannot connect to the database at localhost:5432. Please start Postgres or install Docker Desktop and re-run the script."; exit 1
      }
    } catch {
      Write-Error "psql is installed but connection test failed. Please ensure Postgres is running and accessible at localhost:5432."; exit 1
    }
  } else {
    Write-Error "Neither 'docker compose' nor 'docker-compose' nor host 'psql' are available. Install Docker Desktop (recommended) or Postgres and re-run the script."; exit 1
  }
} else {
  Write-Host "Using compose command: $DC"
  # Run compose up
  if ($DC -eq 'docker compose') { Invoke-Expression 'docker compose up -d' } else { Invoke-Expression 'docker-compose up -d' }
}

Write-Host "Waiting for Postgres to become ready..."
$maxAttempts = 30
$attempt = 0
$dbReady = $false
while ($attempt -lt $maxAttempts -and -not $dbReady) {
  try {
    if ($DC -eq 'docker compose') { Invoke-Expression 'docker compose exec -T db pg_isready -U donne -d donne_dev' | Out-Null }
    elseif ($DC -eq 'docker-compose') { Invoke-Expression 'docker-compose exec -T db pg_isready -U donne -d donne_dev' | Out-Null }
    else { throw "No docker compose command available" }
    if ($LASTEXITCODE -eq 0) { $dbReady = $true; break }
  } catch {
    # ignore and retry
  }
  Start-Sleep -Seconds 2
  $attempt++
  Write-Host "Postgres not ready yet (attempt $attempt/$maxAttempts)"
}

if (-not $dbReady) {
  Write-Warning "Postgres didn't become ready within expected time. You may still proceed, but migrations may fail."
} else {
  Write-Host "Postgres is ready. Applying migrations..."
  Set-Location $RepoRoot
  $migrationFile = "$RepoRoot\backend\migrations\001_initial.sql"
  if (Test-Path $migrationFile) {
    # Prefer host psql if available
    try {
      & psql "postgresql://donne:changeme@localhost:5432/donne_dev" -f $migrationFile
      if ($LASTEXITCODE -eq 0) { Write-Host "Applied migration using host psql." }
      else { throw "psql returned non-zero" }
    } catch {
      Write-Host "Host psql not available or failed, trying docker exec approach..."
      try {
        $containerId = docker-compose ps -q db
        if (-not $containerId) { Write-Warning "Could not find db container id via docker-compose ps -q db" }
        else {
          Get-Content $migrationFile | docker exec -i $containerId psql -U donne -d donne_dev
          Write-Host "Applied migration inside Postgres container." 
        }
      } catch {
        Write-Warning "Failed to apply migrations automatically. Please apply $migrationFile manually against your Postgres instance." 
      }
    }
  } else {
    Write-Warning "Migration file not found: $migrationFile"
  }
}

Write-Host "Starting backend..."
Set-Location "$RepoRoot\backend"
if (-not (Test-Path "node_modules")) {
  Write-Host "Installing backend dependencies... (npm install)"
  npm install --no-audit --no-fund
}

# Launch backend in a separate process (detached)
Start-Process -FilePath "node" -ArgumentList "src/server.js" -WorkingDirectory (Get-Location).Path -WindowStyle Hidden
Write-Host "Backend launched (src/server.js)."

Write-Host "Preparing mobile app..."
Set-Location "$RepoRoot\mobile"
if (-not (Test-Path "node_modules")) {
  Write-Host "Installing mobile dependencies... (npm install)"
  npm install
}

Write-Host "Installing recommended Expo/native packages (AsyncStorage, FileSystem, Sharing)"
  try {
    npx expo install @react-native-async-storage/async-storage expo-file-system expo-sharing
  } catch {
    Write-Warning "Could not run 'npx expo install'. If you don't have Expo CLI installed, run 'npm install' and 'expo install' manually.";
  }

Write-Host "Starting Expo dev server..."
# On Windows Start-Process with 'npx' can fail; use cmd.exe /c to run the command in shell
try {
  # Start Expo using tunnel + clear cache to avoid legacy manifest issues on devices
  $cmd = "npx expo start --tunnel -c"
  Start-Process -FilePath "cmd.exe" -ArgumentList "/c $cmd" -WorkingDirectory (Get-Location).Path -WindowStyle Normal
} catch {
  Write-Warning "Failed to start Expo via cmd; you can run 'npx expo start' manually in $((Get-Location).Path)"
}
Write-Host "Setup complete. Backend should be listening on http://localhost:4000 (check backend logs). Expo should be running in a new process." 
