import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert } from 'react-native';
const { login } = require('../services/apiClient');
const { setToken } = require('../services/tokenStore');

export default function AuthLogin({ onLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function submit() {
    try {
      const res = await login(email, password);
      if (res && res.token) {
        setToken(res.token);
        Alert.alert('Logged in');
        if (onLoggedIn) onLoggedIn();
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Login failed');
    }
  }

  return (
    <View>
      <Text>Login</Text>
      <TextInput placeholder="email" value={email} onChangeText={setEmail} style={{ borderWidth: 1, padding: 8, marginTop: 8 }} />
      <TextInput placeholder="password" value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 8, marginTop: 8 }} />
      <Button title="Login" onPress={submit} />
    </View>
  );
}
