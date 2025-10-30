// AsyncStorage-backed token store for Expo / React Native
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'donne:auth:token';
let _token = null;

async function init() {
  try {
    const t = await AsyncStorage.getItem(STORAGE_KEY);
    _token = t;
    return _token;
  } catch (err) {
    console.error('tokenStore.init error', err);
    return null;
  }
}

function getToken() {
  return _token;
}

async function setToken(token) {
  _token = token;
  try {
    if (token) await AsyncStorage.setItem(STORAGE_KEY, token);
    else await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('tokenStore.setToken error', err);
  }
}

export default { init, getToken, setToken };
