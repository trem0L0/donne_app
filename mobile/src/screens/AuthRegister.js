import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert } from 'react-native';
const { register } = require('../services/apiClient');
const { setToken } = require('../services/tokenStore');

export default function AuthRegister({ onRegistered }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  async function submit() {
    try {
      const res = await register(email, password, name);
      if (res && res.token) {
        setToken(res.token);
        Alert.alert('Registered');
        if (onRegistered) onRegistered();
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Registration failed');
    }
  }

  return (
    <View>
      <Text>Register</Text>
      <TextInput placeholder="name" value={name} onChangeText={setName} style={{ borderWidth: 1, padding: 8, marginTop: 8 }} />
      <TextInput placeholder="email" value={email} onChangeText={setEmail} style={{ borderWidth: 1, padding: 8, marginTop: 8 }} />
      <TextInput placeholder="password" value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 8, marginTop: 8 }} />
      <Button title="Register" onPress={submit} />
    </View>
  );
}
