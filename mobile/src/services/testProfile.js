import storage from './storage';
import tokenStore from './tokenStore.async';

const STORAGE_KEY = '@donne:test_profile';

function getMockDonor() {
  return {
    role: 'donor',
    given_name: 'Test',
    family_name: 'Donor',
    email: 'donor.test@example.com',
    postal_address: '1 Test Street, Testville',
    tax_id: 'TAX-TEST-0001',
    phone: '+33123456789',
    test_flag: true,
  };
}

function getMockAssociation() {
  return {
    role: 'association',
    name: 'Association Test',
    legal_identifier: 'SIREN-TEST-0001',
    contact_name: 'Alice Test',
    contact_email: 'assoc.test@example.com',
    postal_address: '10 Association Ave, City',
    description: 'Mock association used for testing',
    mock_bank_info: { iban: 'TESTIBAN0000000000', note: 'TEST MODE - NO REAL PAYOUTS' },
    test_flag: true,
  };
}

async function persistTestProfile(profile) {
  await storage.set(STORAGE_KEY, profile);
  // set a mocked token so the app behaves as authenticated
  try {
    await tokenStore.setToken('test-token');
  } catch (err) {
    console.warn('persistTestProfile: tokenStore set failed', err);
  }
}

async function loadTestProfile() {
  return await storage.get(STORAGE_KEY);
}

async function clearTestProfile() {
  await storage.remove(STORAGE_KEY);
  await tokenStore.setToken(null);
}

async function isTestProfileActive() {
  const p = await loadTestProfile();
  return !!p && p.test_flag === true;
}

export default {
  getMockDonor,
  getMockAssociation,
  persistTestProfile,
  loadTestProfile,
  clearTestProfile,
  isTestProfileActive,
};
