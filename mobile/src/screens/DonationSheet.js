import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, Linking } from 'react-native';
const { postDonation } = require('../services/apiClient');
const { downloadAndShareReceipt } = require('../services/fileService');
const tokenStoreAsync = require('../services/tokenStore.async').default;

export default function DonationSheet({ route }) {
  const campaign_id = route?.params?.campaign_id || null;
  const [amount, setAmount] = useState('5.00');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  async function submit() {
    const amount_cents = Math.round(parseFloat(amount) * 100);
    try {
      const res = await postDonation({ campaign_id, amount_cents, donor_email: email, donor_name: name });
      Alert.alert('Success', 'Donation recorded');
      // Try to get a signed URL using the current auth token (recommended)
      try {
        // Try to use signed URL + in-app download/share
        const donationId = res.donation?.id || res.donationId || res.id || null;
        if (donationId) {
          await downloadAndShareReceipt(donationId);
        } else {
          // Fallback to opening raw URL
          const url = `http://localhost:4000${res.receipt_url}`;
          Linking.openURL(url);
        }
      } catch (err) {
        console.error('Failed to download/share receipt', err);
        const url = `http://localhost:4000${res.receipt_url}`;
        Linking.openURL(url);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Could not complete donation');
    }
  }

  return (
    <View style={{ padding: 16 }}>
      <Text>Donation to campaign: {campaign_id || 'General'}</Text>
      <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" style={{ marginTop: 8, borderWidth: 1, padding: 8 }} />
      <TextInput placeholder="Your name" value={name} onChangeText={setName} style={{ marginTop: 8, borderWidth: 1, padding: 8 }} />
      <TextInput placeholder="Your email" value={email} onChangeText={setEmail} keyboardType="email-address" style={{ marginTop: 8, borderWidth: 1, padding: 8 }} />
      <Button title="Donate" onPress={submit} />
    </View>
  );
}
