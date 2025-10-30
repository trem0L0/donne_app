import React from 'react';
import { View, Text, Button, TouchableOpacity } from 'react-native';
import DonorCameraScreen from './screens/DonorCameraScreen';
import DonationSheet from './screens/DonationSheet';
import AuthLogin from './screens/AuthLogin';
import AuthRegister from './screens/AuthRegister';
const tokenStore = require('./services/tokenStore.async').default;
import mockAuth from './services/mockAuth';
import testMode from './services/testMode';
import TestModeScreen from './screens/TestModeScreen';

export default function App() {
  // Super-minimal: show camera screen and donation sheet sequentially for local testing
  const [screen, setScreen] = React.useState('camera');
  const [showTestMode, setShowTestMode] = React.useState(false);

  const [ready, setReady] = React.useState(false);
  const [token, setToken] = React.useState(null);

  React.useEffect(() => {
    (async () => {
      try {
        const t = await tokenStore.init();
        setToken(t);

        // Activate mock auth in development when requested.
        // Preferred activation is via environment variable USE_MOCK_AUTH=true when starting Expo.
        const useMockEnv = (typeof process !== 'undefined' && process.env && process.env.USE_MOCK_AUTH === 'true');
        const useMockGlobal = global && global.USE_MOCK_AUTH === true;
        const useMockPersisted = await testMode.isEnabled();
        const useMock = useMockEnv || useMockGlobal || useMockPersisted;
        if (useMock) {
          await mockAuth.activateMockAuth(tokenStore, tokenStore);
          const t2 = await tokenStore.getToken();
          setToken(t2);
        }
      } catch (err) {
        console.error('token init failed', err);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  if (!ready) return <View style={{ padding: 16, marginTop: 40 }}><Text>Loading…</Text></View>;

  return (
    <View style={{ padding: 16, marginTop: 40 }}>
      <TouchableOpacity onLongPress={() => { if (__DEV__) setShowTestMode(true); }}>
        <Text style={{ fontSize: 18, marginBottom: 12 }}>Donne Mobile (minimal)</Text>
      </TouchableOpacity>
      {showTestMode && __DEV__ && (
        <TestModeScreen onClose={() => setShowTestMode(false)} />
      )}
      {!token && (
        <>
          <AuthRegister onRegistered={() => {}} />
          <AuthLogin onLoggedIn={() => {}} />
        </>
      )}
      {token && (
        <>
          {screen === 'camera' ? (
            <>
              <DonorCameraScreen navigation={{ navigate: () => setScreen('donation') }} />
              <Button title="Go to Donation" onPress={() => setScreen('donation')} />
            </>
          ) : (
            <DonationSheet route={{ params: { campaign_id: 'demo-001' } }} />
          )}
        </>
      )}
    </View>
  );
}
