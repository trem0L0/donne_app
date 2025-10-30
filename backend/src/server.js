require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const morgan = require('morgan');
const { v4: uuidv4 } = require('uuid');
const PDFDocument = require('pdfkit');

const db = require('./db');
const authRouter = require('./api/auth');
const { requireAuth } = require('./middleware/auth');
// dev-only mock auth
const devMockAuth = require('./middleware/devMockAuth');

const app = express();
app.use(morgan('dev'));
app.use(cors());
app.use(bodyParser.json());

// Mount dev mock auth early so downstream handlers see req.user when USE_MOCK_AUTH=true
app.use(devMockAuth);

const PORT = process.env.PORT || 4000;

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Auth routes (register/login)
app.use('/api/auth', authRouter);

// POST /api/donations
// body: { campaign_id, amount_cents, donor_email, donor_name }
app.post('/api/donations', async (req, res) => {
  try {
    const { campaign_id, amount_cents, donor_email, donor_name } = req.body;
    if (!amount_cents || typeof amount_cents !== 'number') {
      return res.status(400).json({ error: 'amount_cents is required and must be a number' });
    }

    const donationId = uuidv4();

    const insertSql = `INSERT INTO donations (id, campaign_id, donor_email, donor_name, amount_cents, currency, status) VALUES ($1,$2,$3,$4,$5,$6,$7)`;
    await db.query(insertSql, [donationId, campaign_id || null, donor_email || null, donor_name || null, amount_cents, 'EUR', 'succeeded']);

    // Ensure receipts directory exists
    const receiptsDir = path.join(__dirname, '..', 'receipts');
    if (!fs.existsSync(receiptsDir)) fs.mkdirSync(receiptsDir, { recursive: true });

    const receiptPath = path.join(receiptsDir, `receipt_${donationId}.pdf`);

    // Generate a simple PDF receipt
    await new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const stream = fs.createWriteStream(receiptPath);
      doc.pipe(stream);
      doc.fontSize(18).text('Donation Receipt', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Donation ID: ${donationId}`);
      doc.text(`Donor: ${donor_name || 'Anonymous'} <${donor_email || 'n/a'}>`);
      doc.text(`Amount: ${(amount_cents/100).toFixed(2)} EUR`);
      doc.text(`Campaign: ${campaign_id || 'n/a'}`);
      doc.text(`Date: ${new Date().toISOString()}`);
      doc.end();
      stream.on('finish', resolve);
      stream.on('error', reject);
    });

    // Persist receipt record
    const receiptId = uuidv4();
    await db.query('INSERT INTO receipts (id, donation_id, file_path) VALUES ($1,$2,$3)', [receiptId, donationId, receiptPath]);

    const receiptUrl = `/api/receipts/${donationId}.pdf`;

    res.json({ donation: { id: donationId, amount_cents, donor_email, donor_name }, receipt_url: receiptUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  }
});

// Serve receipts
// Serve receipts: allow either Authorization Bearer OR a temporary token in ?token=
app.get('/api/receipts/:donationId.pdf', (req, res) => {
  const donationId = req.params.donationId;
  const token = req.query.token;
  const auth = req.headers.authorization;

  // Allow dev mock user (injected by devMockAuth) to access receipts without JWT
  if (req.user) {
    // Look for multiple naming conventions written by seed scripts or generation code
    const candidates = [
      path.join(__dirname, '..', 'receipts', `receipt_${donationId}.pdf`),
      path.join(__dirname, '..', 'receipts', `${donationId}.pdf`),
      path.join(__dirname, '..', 'receipts', `don_${donationId}.pdf`),
    ];
    const found = candidates.find((p) => fs.existsSync(p));
    if (!found) return res.status(404).send('Not found');
    return res.sendFile(found);
  }

  // If Authorization header is present, verify JWT
  if (auth) {
    try {
      const parts = auth.split(' ');
      if (parts.length === 2 && parts[0] === 'Bearer') {
        const payload = require('./middleware/auth').verifyToken(parts[1]);
        // optionally check payload permissions here
      }
    } catch (err) {
      return res.status(401).send('Invalid token');
    }
  } else if (token) {
    // verify temporary token
    try {
      const payload = require('jsonwebtoken').verify(token, process.env.JWT_SECRET || 'changeme_replace_with_secure_value');
      if (payload.donationId !== donationId) return res.status(403).send('Token donation mismatch');
    } catch (err) {
      return res.status(401).send('Invalid or expired token');
    }
  } else {
    return res.status(401).send('Authorization required');
  }

  const receiptPath = path.join(__dirname, '..', 'receipts', `receipt_${donationId}.pdf`);
  if (!fs.existsSync(receiptPath)) return res.status(404).send('Not found');
  res.sendFile(receiptPath);
});

// Signed URL generation: returns a short-lived URL that can be opened in a browser
app.get('/api/receipts/:donationId/signed', requireAuth, (req, res) => {
  const donationId = req.params.donationId;
  const jwt = require('jsonwebtoken');
  const secret = process.env.JWT_SECRET || 'changeme_replace_with_secure_value';
  const token = jwt.sign({ donationId }, secret, { expiresIn: '15m' });
  const protocol = req.protocol;
  const host = req.get('host');
  const url = `${protocol}://${host}/api/receipts/${donationId}.pdf?token=${token}`;
  res.json({ url, expires_in: 15 * 60 });
});

app.listen(PORT, () => console.log(`Donne backend listening on http://localhost:${PORT}`));
