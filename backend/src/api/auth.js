const express = require('express');
const jwt = require('jsonwebtoken');
const { createUser, findUserByEmail, verifyPassword } = require('../services/authService');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'changeme_replace_with_secure_value';
const JWT_EXPIRES = '30d';

router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email_and_password_required' });
    const existing = await findUserByEmail(email);
    if (existing) return res.status(400).json({ error: 'user_exists' });
    const user = await createUser({ email, password, name });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email_and_password_required' });
    const user = await findUserByEmail(email);
    if (!user) return res.status(400).json({ error: 'invalid_credentials' });
    const ok = await verifyPassword(user, password);
    if (!ok) return res.status(400).json({ error: 'invalid_credentials' });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    // strip password_hash
    delete user.password_hash;
    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  }
});

module.exports = router;
