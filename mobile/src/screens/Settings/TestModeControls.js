import React from 'react';
import { View, Button, StyleSheet, Alert } from 'react-native';
import testProfile from '../../services/testProfile';

export default function TestModeControls({ navigation }) {
  const exitTestMode = async () => {
    await testProfile.clearTestProfile();
    Alert.alert('Test Mode', 'Test profile cleared. The app will return to the normal onboarding flow.');
    // Optionally navigate to onboarding
    navigation && navigation.navigate && navigation.navigate('Home');
  };

  const convertToReal = async () => {
    await testProfile.clearTestProfile();
    Alert.alert('Convert', 'Test profile cleared. Start real registration flow.');
    navigation && navigation.navigate && navigation.navigate('Register');
  };

  return (
    <View style={styles.container}>
      <Button title="Exit Test Mode (clear test data)" onPress={exitTestMode} />
      <View style={{ height: 12 }} />
      <Button title="Convert to Real Account (start registration)" onPress={convertToReal} />
    </View>
  );
}

const styles = StyleSheet.create({ container: { padding: 12 } });
