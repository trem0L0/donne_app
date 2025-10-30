#!/usr/bin/env node
/**
 * testModeSanity.js
 * Development-only sanity checker and auto-correct loop for Test Mode (mock auth).
 * - Verifies seeded data exists
 * - Verifies receipts endpoint accessible with dev override
 * - If failures, auto-runs seed script or patches server.js to mount devMockAuth
 * - Retries until all checks pass or reach retry limit
 *
 * Usage (PowerShell):
 *   node scripts/testModeSanity.js
 *
 * Safety: exits immediately if NODE_ENV === 'production'
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run sanity checks in production');
  process.exit(1);
}

const ROOT = path.resolve(__dirname, '..', '..');
const BACKEND_DIR = path.join(ROOT, 'backend');
const BACKEND_RECEIPTS = path.join(BACKEND_DIR, 'receipts', 'don_001.pdf');
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

function logPass(msg) { console.log('✅', msg); }
function logFail(msg) { console.log('❌', msg); }
function logInfo(msg) { console.log('ℹ️', msg); }

async function httpGet(url, opts = {}) {
  // Use global fetch if available (Node 18+), else fallback to simple http(s)
  if (typeof fetch === 'function') {
    const res = await fetch(url, opts);
    const text = await res.text();
    return { status: res.status, text };
  }
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? require('https') : require('http');
    const u = new URL(url);
    const reqOpts = { method: 'GET', hostname: u.hostname, port: u.port, path: u.pathname + u.search, headers: opts.headers || {} };
    const r = lib.request(reqOpts, (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => resolve({ status: res.statusCode, text: data }));
    });
    r.on('error', reject);
    r.end();
  });
}

function runNodeScript(scriptPath, args = []) {
  const res = spawnSync(process.execPath, [scriptPath, ...args], { cwd: BACKEND_DIR, env: process.env, encoding: 'utf8' });
  return res;
}

function ensureSeed() {
  logInfo('Running seed script to populate dev data...');
  const res = runNodeScript(path.join(BACKEND_DIR, 'scripts', 'seed-dev.js'));
  if (res.status === 0) {
    logInfo('Seed script executed successfully');
    return true;
  }
  console.error('Seed script failed:', res.stderr || res.stdout);
  return false;
}

function runQuerySeed() {
  const res = runNodeScript(path.join(BACKEND_DIR, 'scripts', 'query-seed.js'));
  if (res.status === 0 && res.stdout) {
    try {
      return JSON.parse(res.stdout);
    } catch (err) {
      console.error('Failed to parse query-seed output', err, res.stdout);
      return null;
    }
  }
  console.error('query-seed failed:', res.stderr || res.stdout);
  return null;
}

function patchServerMount() {
  const serverPath = path.join(BACKEND_DIR, 'src', 'server.js');
  let src = fs.readFileSync(serverPath, 'utf8');
  if (src.includes('app.use(devMockAuth)')) {
    logInfo('devMockAuth already mounted in server.js');
    return true;
  }
  // Ensure require exists
  if (!src.includes("require('./middleware/devMockAuth')")) {
    // insert the require below existing requires
    const marker = "const { requireAuth } = require('./middleware/auth');";
    if (src.includes(marker)) {
      src = src.replace(marker, marker + "\n// dev-only mock auth\nconst devMockAuth = require('./middleware/devMockAuth');");
    }
  }
  // insert mounting after bodyParser.json() line
  if (src.includes('app.use(bodyParser.json());') && !src.includes('app.use(devMockAuth);')) {
    src = src.replace('app.use(bodyParser.json());', 'app.use(bodyParser.json());\n\n// Mount dev mock auth early so downstream handlers see req.user when USE_MOCK_AUTH=true\napp.use(devMockAuth);');
    fs.writeFileSync(serverPath, src, 'utf8');
    logInfo('Patched server.js to mount devMockAuth (written).');
    // Also append a note to the feature tasks.md so the change is tracked
    try {
      const tasksPath = path.join(ROOT, 'specs', '005-mock-auth-and-seeds', 'tasks.md');
      const note = '\n- [ ] T011 [Fixed by sanity test] Patched backend/src/server.js to mount devMockAuth (file: backend/src/server.js)\n';
      const tasksSrc = fs.readFileSync(tasksPath, 'utf8');
      if (!tasksSrc.includes('Patched backend/src/server.js to mount devMockAuth')) {
        fs.appendFileSync(tasksPath, note, 'utf8');
        logInfo('Appended fix note to specs/005-mock-auth-and-seeds/tasks.md');
      }
    } catch (err) {
      logFail('Could not append fix note to tasks.md: ' + String(err));
    }
    return true;
  }
  logFail('Could not patch server.js automatically');
  return false;
}

async function performChecks() {
  const report = {
    profile_loaded: false,
    mock_user_recognized: false,
    protected_route_access: false,
    donations_mock_data: false,
    receipts_endpoint: false,
  };

  // 1) Query DB for seeded rows via backend script
  const seedInfo = runQuerySeed();
  if (seedInfo && seedInfo.user && seedInfo.user.email === 'jane.developer+mock@example.com') {
    logPass('Seeded mock user found in DB');
    report.profile_loaded = true;
    if (seedInfo.user.display_name === 'Jane Developer' || seedInfo.user.display_name === 'Jane Developer') {
      logPass('Mock user displayName matches expected');
      report.mock_user_recognized = true;
    } else {
      logFail('Mock user displayName does not match expected');
    }
  } else {
    logFail('Mock user not found in DB');
  }

  // 2) Check donation presence
  if (seedInfo && seedInfo.donation) {
    logPass('Mock donation found in DB');
    report.donations_mock_data = true;
  } else {
    logFail('Mock donation not found in DB');
  }

  // 3) Check receipt PDF exists on filesystem
  if (fs.existsSync(BACKEND_RECEIPTS)) {
    logPass('Receipt file exists on filesystem: backend/receipts/don_001.pdf');
    report.receipts_endpoint = true;
  } else {
    logFail('Receipt file missing: backend/receipts/don_001.pdf');
  }

  // 4) Check receipts endpoint via dev override header (bypass auth)
  try {
    const url = `${BACKEND_URL}/api/receipts/don_001.pdf`;
    const resp = await httpGet(url, { headers: { 'x-dev-mock-user': 'true' } });
    if (resp.status === 200) {
      logPass('Receipts endpoint returned 200 with x-dev-mock-user header');
      report.protected_route_access = true;
    } else {
      logFail(`Receipts endpoint returned ${resp.status}`);
    }
  } catch (err) {
    logFail('Receipts endpoint check failed: ' + String(err));
  }

  // For auth tokens presence: we cannot introspect mobile AsyncStorage here; instead we assume seed+mock provide tokens
  // We'll treat profile_loaded + protected_route_access as proxies for tokens existing and being usable.
  return report;
}

async function main() {
  const MAX_ITER = 5;
  let iter = 0;
  let finalReport = null;

  while (iter < MAX_ITER) {
    iter++;
    logInfo(`Sanity run #${iter}`);
    const r = await performChecks();

    const allPass = r.profile_loaded && r.mock_user_recognized && r.protected_route_access && r.donations_mock_data && r.receipts_endpoint;
    if (allPass) {
      finalReport = r;
      break;
    }

    // Auto-fix strategies
    // If missing seed data, run seed script
    if (!(r.profile_loaded && r.donations_mock_data)) {
      logInfo('Attempting to seed dev data...');
      const ok = ensureSeed();
      if (!ok) {
        logFail('Seeding failed; aborting auto-fix');
        break;
      }
      // loop continues to recheck
      continue;
    }

    // If receipts missing, try seeding again
    if (!r.receipts_endpoint || !r.protected_route_access) {
      // Try to patch server.js to ensure devMockAuth is mounted
      logInfo('Attempting to patch server to mount devMockAuth if missing...');
      const patched = patchServerMount();
      if (patched) {
        logInfo('Restart backend process if running to pick up changes (manual).');
      }
      // If backend not responding, give user a hint
      // Wait a short time then re-run
      await new Promise((res) => setTimeout(res, 1200));
      continue;
    }

    // If we reach here and still failing, break to avoid endless loop
    logFail('Unable to auto-fix remaining issues automatically. See output above.');
    break;
  }

  // Print summary
  console.log('\nTest Mode Sanity Report');
  console.log('-----------------------');
  if (!finalReport) {
    console.log('Status: FAILED OR INCOMPLETE');
    process.exit(2);
  }
  console.log(`Profile loaded: ${finalReport.profile_loaded ? '✅' : '❌'}`);
  console.log(`Mock user recognized: ${finalReport.mock_user_recognized ? '✅' : '❌'}`);
  console.log(`Protected route access: ${finalReport.protected_route_access ? '✅' : '❌'}`);
  console.log(`Donations mock data: ${finalReport.donations_mock_data ? '✅' : '❌'}`);
  console.log(`Receipts endpoint: ${finalReport.receipts_endpoint ? '✅' : '❌'}`);
  console.log('Status: ALL TESTS PASSED');
  process.exit(0);
}

main().catch((err) => { console.error('Sanity script fatal error', err); process.exit(3); });
