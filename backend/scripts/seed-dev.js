/**
 * Seed development database with deterministic mock data and a sample receipt PDF.
 * Usage: USE_MOCK_AUTH=true node scripts/seed-dev.js
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../src/db');
const { v4: uuidv4 } = require('uuid');
const PDFDocument = require('pdfkit');

async function ensureReceiptsDir() {
  const receiptsDir = path.join(__dirname, '..', 'receipts');
  if (!fs.existsSync(receiptsDir)) fs.mkdirSync(receiptsDir, { recursive: true });
  return receiptsDir;
}

async function writeSampleReceipt(donationId) {
  const receiptsDir = await ensureReceiptsDir();
  const receiptPath = path.join(receiptsDir, `don_001.pdf`);
  const doc = new PDFDocument();
  const stream = fs.createWriteStream(receiptPath);
  doc.pipe(stream);
  doc.fontSize(18).text('Mock Donation Receipt', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Donation ID: ${donationId}`);
  doc.text('Donor: Jane Developer <jane.developer+mock@example.com>');
  doc.text('Amount: 25.00 EUR');
  doc.text('Campaign: camp_01');
  doc.text(`Date: ${new Date().toISOString()}`);
  doc.end();
  await new Promise((resolve, reject) => stream.on('finish', resolve).on('error', reject));
  return receiptPath;
}

async function seed() {
  try {
    console.log('Seeding dev data...');

    // Ensure minimal tables exist (create if missing) so seed works without running migrations
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE,
        display_name TEXT,
        created_at TIMESTAMP DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS campaigns (
        id TEXT PRIMARY KEY,
        name TEXT,
        description TEXT
      );
      CREATE TABLE IF NOT EXISTS donations (
        id TEXT PRIMARY KEY,
        campaign_id TEXT,
        donor_email TEXT,
        donor_name TEXT,
        amount_cents INTEGER,
        currency TEXT,
        status TEXT,
        created_at TIMESTAMP DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS receipts (
        id TEXT PRIMARY KEY,
        donation_id TEXT UNIQUE,
        file_path TEXT
      );
    `);

    // Insert a mock user (id consistent with frontend mock)
    const userId = 'mock_user_001';
    await db.query(`INSERT INTO users (id, email, display_name, created_at) VALUES ($1,$2,$3,now()) ON CONFLICT (id) DO NOTHING`, [userId, 'jane.developer+mock@example.com', 'Jane Developer']);

    // Insert a mock campaign
    const campaignId = 'camp_01';
    await db.query(`INSERT INTO campaigns (id, name, description) VALUES ($1,$2,$3) ON CONFLICT (id) DO NOTHING`, [campaignId, 'Demo Campaign', 'Seeded demo campaign for local testing']);

    // Insert a mock donation row
    const donationId = 'don_001';
    await db.query(`INSERT INTO donations (id, campaign_id, donor_email, donor_name, amount_cents, currency, status, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,now()) ON CONFLICT (id) DO NOTHING`, [donationId, campaignId, 'jane.developer+mock@example.com', 'Jane Developer', 2500, 'EUR', 'succeeded']);

    // Ensure receipt file exists and insert receipts row
    const receiptPath = await writeSampleReceipt(donationId);
    const receiptId = uuidv4();
    await db.query(`INSERT INTO receipts (id, donation_id, file_path) VALUES ($1,$2,$3) ON CONFLICT (donation_id) DO NOTHING`, [receiptId, donationId, receiptPath]);

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed', err);
    process.exit(1);
  }
}

seed();
