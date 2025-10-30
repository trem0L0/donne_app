import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import testProfile from '../services/testProfile';

export default function TestModeBanner() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const a = await testProfile.isTestProfileActive();
      if (mounted) setActive(a);
    })();
    return () => { mounted = false; };
  }, []);

  if (!active) return null;

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>TEST MODE — NOT FOR PRODUCTION</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#ffcc00', padding: 6 },
  text: { color: '#000', textAlign: 'center', fontWeight: '700' },
});
