const axios = require('axios');

const BASE = process.env.API_BASE || 'http://localhost:4000';

const client = axios.create({ baseURL: BASE, timeout: 10000 });
const { getToken } = require('./tokenStore');

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function postDonation(payload) {
  const headers = authHeaders();
  const res = await client.post('/api/donations', payload, { headers });
  return res.data;
}

async function register(email, password, name) {
  const res = await client.post('/api/auth/register', { email, password, name });
  return res.data;
}

async function login(email, password) {
  const res = await client.post('/api/auth/login', { email, password });
  return res.data;
}

// Request a signed URL for a receipt (requires Authorization header)
async function getSignedReceipt(donationId) {
  const headers = authHeaders();
  const res = await client.get(`/api/receipts/${donationId}/signed`, { headers });
  return res.data;
}

module.exports = { postDonation, register, login, getSignedReceipt };
