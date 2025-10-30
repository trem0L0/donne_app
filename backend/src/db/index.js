// Simple PostgreSQL connection helper using `pg`.
// Exports a Pool instance for use across the backend.
const { Pool } = require('pg');
const url = process.env.DATABASE_URL || 'postgresql://donne:changeme@localhost:5432/donne_dev';

const pool = new Pool({
  connectionString: url,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
