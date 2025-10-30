const db = require('../db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

async function createUser({ email, password, name, role = 'donor' }) {
  const id = uuidv4();
  const password_hash = await bcrypt.hash(password, 10);
  const sql = 'INSERT INTO users (id, email, name, password_hash, role) VALUES ($1,$2,$3,$4,$5)';
  await db.query(sql, [id, email, name || null, password_hash, role]);
  return { id, email, name, role };
}

async function findUserByEmail(email) {
  const res = await db.query('SELECT id, email, name, password_hash, role FROM users WHERE email=$1', [email]);
  return res.rows[0];
}

async function verifyPassword(user, password) {
  if (!user || !user.password_hash) return false;
  return bcrypt.compare(password, user.password_hash);
}

module.exports = {
  createUser,
  findUserByEmail,
  verifyPassword,
};
