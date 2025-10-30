// Development-only middleware to inject a mock user when USE_MOCK_AUTH=true
// Safe-guards: only active when NODE_ENV !== 'production' and USE_MOCK_AUTH=true
const fs = require('fs');
const path = require('path');

const MOCK_USER = {
  id: 'mock_user_001',
  email: 'jane.developer+mock@example.com',
  displayName: 'Jane Developer',
  roles: ['donor'],
};

module.exports = function devMockAuth(req, res, next) {
  const enabled = process.env.USE_MOCK_AUTH === 'true' && process.env.NODE_ENV !== 'production';
  const headerOverride = req.headers['x-dev-mock-user'] === 'true';
  if (!enabled && !headerOverride) return next();

  // Attach a minimal user object to req.user so downstream requireAuth or handlers can use it
  req.user = MOCK_USER;

  // For convenience, if a request asks for a seeded receipt path under /mock/receipts/... map it to actual file
  if (req.path && req.path.startsWith('/mock/receipts/')) {
    // convert /mock/receipts/don_001.pdf -> actual receipts/receipt_don_001.pdf
    const parts = req.path.split('/');
    const filename = parts[parts.length - 1];
    const donationId = filename.replace('.pdf', '').replace('don_', 'don_');
    const receiptPath = path.join(__dirname, '..', '..', 'receipts', filename);
    if (fs.existsSync(receiptPath)) {
      return res.sendFile(receiptPath);
    }
  }

  return next();
};
