/**
 * Query seeded dev data and print JSON to stdout.
 * Usage: node scripts/query-seed.js
 */
require('dotenv').config();
const db = require('../src/db');

(async function main() {
  try {
    const userRes = await db.query('SELECT id, email, display_name FROM users WHERE id = $1', ['mock_user_001']);
    const donationRes = await db.query('SELECT id, campaign_id, amount_cents FROM donations WHERE id = $1', ['don_001']);
    const campaignRes = await db.query('SELECT id, name FROM campaigns WHERE id = $1', ['camp_01']);

    const out = {
      user: userRes.rows[0] || null,
      donation: donationRes.rows[0] || null,
      campaign: campaignRes.rows[0] || null,
    };

    console.log(JSON.stringify(out));
    process.exit(0);
  } catch (err) {
    console.error('query-seed error', err && err.message ? err.message : err);
    process.exit(2);
  }
})();
