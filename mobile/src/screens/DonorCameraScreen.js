import React from 'react';
import { View, Text, Button } from 'react-native';

export default function DonorCameraScreen({ navigation }) {
  // For MVP we provide a simulated scan button which navigates to DonationSheet with campaign id
  return (
    <View style={{ padding: 16 }}>
      <Text>Camera (simulated)</Text>
      <Button title="Simulate scan (campaign: demo-001)" onPress={() => navigation?.navigate('DonationSheet', { campaign_id: 'demo-001' })} />
    </View>
  );
}
