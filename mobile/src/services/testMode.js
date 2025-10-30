import AsyncStorage from '@react-native-async-storage/async-storage';
import mockAuth from './mockAuth';
const tokenStore = require('./tokenStore.async').default;

const TEST_FLAG_KEY = 'donne:test:enabled';

export async function isEnabled() {
  try {
    const v = await AsyncStorage.getItem(TEST_FLAG_KEY);
    return v === 'true';
  } catch (err) {
    console.warn('testMode.isEnabled error', err);
    return false;
  }
}

export async function enable() {
  try {
    // activate mockAuth and persist flag
    await mockAuth.activateMockAuth(tokenStore, tokenStore);
    await AsyncStorage.setItem(TEST_FLAG_KEY, 'true');
    return true;
  } catch (err) {
    console.error('testMode.enable error', err);
    throw err;
  }
}

export async function disable() {
  try {
    await mockAuth.deactivateMockAuth(tokenStore, tokenStore);
    await AsyncStorage.setItem(TEST_FLAG_KEY, 'false');
    return true;
  } catch (err) {
    console.error('testMode.disable error', err);
    throw err;
  }
}

export async function resetMockData() {
  try {
    // disable and clear persisted mock profile/token keys used by mockAuth
    await mockAuth.deactivateMockAuth(tokenStore, tokenStore);
    await AsyncStorage.removeItem(TEST_FLAG_KEY);
    // also ensure auth token/profile keys removed
    await AsyncStorage.removeItem('donne:auth:token');
    await AsyncStorage.removeItem('donne:auth:profile');
    return true;
  } catch (err) {
    console.error('testMode.resetMockData error', err);
    throw err;
  }
}

export default { isEnabled, enable, disable, resetMockData };
