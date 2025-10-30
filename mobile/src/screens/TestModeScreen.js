import React from 'react';
import { View, Text, Switch, Button, StyleSheet, Alert } from 'react-native';
import testMode from '../services/testMode';
import mockAuth from '../services/mockAuth';

export default function TestModeScreen({ onClose }) {
  const [enabled, setEnabled] = React.useState(false);
  const [profile, setProfile] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      const e = await testMode.isEnabled();
      setEnabled(e);
      const p = await mockAuth.getMockProfile();
      setProfile(p);
    })();
  }, []);

  const toggle = async (value) => {
    setBusy(true);
    try {
      if (value) {
        await testMode.enable();
      } else {
        await testMode.disable();
      }
      setEnabled(value);
      const p = await mockAuth.getMockProfile();
      setProfile(p);
      Alert.alert('Test Mode', `Test Mode ${value ? 'enabled' : 'disabled'}`);
    } catch (err) {
      console.error('toggle test mode err', err);
      Alert.alert('Error', 'Could not change Test Mode');
    } finally {
      setBusy(false);
    }
  };

  const onReset = async () => {
    setBusy(true);
    try {
      await testMode.resetMockData();
      setEnabled(false);
      setProfile(null);
      Alert.alert('Reset', 'Local mock data cleared.');
    } catch (err) {
      console.error('reset err', err);
      Alert.alert('Error', 'Could not reset mock data');
    } finally {
      setBusy(false);
    }
  };

  if (!__DEV__) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Test Mode (dev)</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Enable Test Mode</Text>
        <Switch value={enabled} onValueChange={toggle} disabled={busy} />
      </View>

      <View style={{ marginTop: 12 }}>
        <Text style={styles.sub}>Mock user</Text>
        {profile ? (
          <View style={styles.profile}>
            <Text style={styles.pitem}>Name: {profile.displayName || profile.firstName || '—'}</Text>
            <Text style={styles.pitem}>Email: {profile.email || '—'}</Text>
            <Text style={styles.pitem}>ID: {profile.id || '—'}</Text>
          </View>
        ) : (
          <Text style={styles.pitem}>No mock profile loaded</Text>
        )}
      </View>

      <View style={{ marginTop: 18 }}>
        <Button title="Reset mock data" onPress={onReset} disabled={busy} color="#c33" />
      </View>

      <View style={{ marginTop: 12 }}>
        <Button title="Close" onPress={onClose} disabled={busy} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, marginTop: 20 },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 16 },
  sub: { fontSize: 14, fontWeight: '500', marginBottom: 6 },
  profile: { backgroundColor: '#f5f5f5', padding: 8, borderRadius: 6 },
  pitem: { fontSize: 14, marginBottom: 4 }
});
