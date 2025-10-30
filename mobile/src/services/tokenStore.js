// Keep the original synchronous in-memory shim for quick usage.
// Prefer the AsyncStorage-backed implementation in `tokenStore.async.js` for persistence.
let _token = null;

function setToken(token) {
  _token = token;
}

function getToken() {
  return _token;
}

module.exports = { setToken, getToken };
