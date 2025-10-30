import AsyncStorage from '@react-native-async-storage/async-storage';
const TOKEN_STORAGE_KEY = 'donne:auth:token';
const PROFILE_STORAGE_KEY = 'donne:auth:profile';

// Realistic mock session object (developer-provided)
export const MOCK_SESSION = {
  user: {
    id: 'mock_user_001',
    email: 'jane.developer+mock@example.com',
    displayName: 'Jane Developer',
    firstName: 'Jane',
    lastName: 'Developer',
    phone: '+33123456789',
    locale: 'fr-FR',
    timezone: 'Europe/Paris',
    roles: ['donor'],
    createdAt: '2024-01-01T09:00:00.000Z',
    metadata: {
      preferredPaymentMethodId: 'pm_mock_visa_01',
      addresses: [
        {
          id: 'addr_1',
          label: 'Home',
          line1: '10 Rue de la Paix',
          city: 'Paris',
          postalCode: '75002',
          country: 'FR'
        }
      ],
      pushTokens: ['push_token_mock_1']
    }
  },
  auth: {
    accessToken: 'mock_access_token_eyJhbGci...',
    refreshToken: 'mock_refresh_token_abc123',
    tokenType: 'Bearer',
    expiresAt: '2099-12-31T23:59:59.000Z'
  },
  paymentMethods: [
    {
      id: 'pm_mock_visa_01',
      brand: 'Visa',
      last4: '4242',
      expMonth: 12,
      expYear: 2030,
      billingAddressId: 'addr_1'
    }
  ],
  donationHistory: [
    {
      id: 'don_001',
      campaignId: 'camp_01',
      amountCents: 2500,
      currency: 'EUR',
      date: '2025-01-15T12:00:00.000Z',
      receiptPdfUrl: '/mock/receipts/don_001.pdf'
    }
  ],
  qrCodes: [
    {
      id: 'qr_001',
      type: 'donation',
      value: 'https://example.org/donate?mock=true&user=mock_user_001'
    }
  ]
};

let _active = false;

export async function activateMockAuth(tokenStoreInMemory, tokenStoreAsync) {
  try {
    // Persist token and profile in the same places used by real auth
    if (tokenStoreInMemory && typeof tokenStoreInMemory.setToken === 'function') {
      tokenStoreInMemory.setToken(MOCK_SESSION.auth.accessToken);
    }
    if (tokenStoreAsync && typeof tokenStoreAsync.setToken === 'function') {
      await tokenStoreAsync.setToken(MOCK_SESSION.auth.accessToken);
    } else {
      // fallback write to AsyncStorage directly
      await AsyncStorage.setItem(TOKEN_STORAGE_KEY, MOCK_SESSION.auth.accessToken);
    }
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(MOCK_SESSION.user));
    _active = true;
    return MOCK_SESSION;
  } catch (err) {
    console.error('activateMockAuth error', err);
    throw err;
  }
}

export async function deactivateMockAuth(tokenStoreInMemory, tokenStoreAsync) {
  try {
    if (tokenStoreInMemory && typeof tokenStoreInMemory.setToken === 'function') {
      tokenStoreInMemory.setToken(null);
    }
    if (tokenStoreAsync && typeof tokenStoreAsync.setToken === 'function') {
      await tokenStoreAsync.setToken(null);
    } else {
      await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    await AsyncStorage.removeItem(PROFILE_STORAGE_KEY);
    _active = false;
    return true;
  } catch (err) {
    console.error('deactivateMockAuth error', err);
    throw err;
  }
}

export async function isMockActive() {
  if (_active) return true;
  try {
    const p = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
    return !!p;
  } catch (err) {
    return _active;
  }
}

export async function getMockProfile() {
  try {
    const p = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
    if (p) return JSON.parse(p);
    return MOCK_SESSION.user;
  } catch (err) {
    return MOCK_SESSION.user;
  }
}

export default { MOCK_SESSION, activateMockAuth, deactivateMockAuth, isMockActive, getMockProfile };
