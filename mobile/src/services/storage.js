import AsyncStorage from '@react-native-async-storage/async-storage';

async function get(key) {
  try {
    const v = await AsyncStorage.getItem(key);
    return v ? JSON.parse(v) : null;
  } catch (err) {
    console.error('storage.get error', err);
    return null;
  }
}

async function set(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('storage.set error', err);
  }
}

async function remove(key) {
  try {
    await AsyncStorage.removeItem(key);
  } catch (err) {
    console.error('storage.remove error', err);
  }
}

export default { get, set, remove };
