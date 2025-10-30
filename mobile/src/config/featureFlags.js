import Constants from 'expo-constants';

// Determine feature flags from app manifest extra or fall back to __DEV__ for local development
const extra = (Constants.manifest && Constants.manifest.extra) || {};

const TEST_MODE = (() => {
  if (typeof extra.TEST_MODE_REGISTRATION_BYPASS !== 'undefined') {
    const v = extra.TEST_MODE_REGISTRATION_BYPASS;
    if (v === 'true' || v === true) return true;
    return false;
  }
  // Default: enable in development for convenience
  return __DEV__ === true;
})();

export default {
  TEST_MODE_REGISTRATION_BYPASS: TEST_MODE,
};
