import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const showAlert = (title, message) => {
    if (Platform.OS === 'web') window.alert(title + ": " + message);
    else Alert.alert(title, message);
  };

  const handleLogin = async () => {
    if (email.trim() === '' || password.trim() === '') {
      showAlert("Error", "Please fill in all fields!");
      return;
    }

    try {
      // Local storage se saved data nikal rahe hain
      const savedEmail = await AsyncStorage.getItem('userEmail');
      const savedPassword = await AsyncStorage.getItem('userPassword');

      if (savedEmail === email.trim().toLowerCase() && savedPassword === password) {
        // Agar match ho gaya toh login successful
        navigation.replace('MainApp'); 
      } else {
        showAlert("Login Failed", "Incorrect Email or Password!");
      }
    } catch (error) {
      showAlert("Error", "Something went wrong.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Welcome Back! 👋</Text>
      <Text style={styles.subtitle}>Login to continue building habits</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.inputField}
          placeholder="Email Address"
          placeholderTextColor="#94A3B8"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.inputField}
          placeholder="Password"
          placeholderTextColor="#94A3B8"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
        <Text style={styles.loginBtnText}>LOGIN</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don't have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={styles.linkText}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#F8FAFC' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#0F172A', marginBottom: 5 },
  subtitle: { fontSize: 16, color: '#64748B', marginBottom: 30 },
  inputContainer: { width: '100%', marginBottom: 20 },
  inputField: { backgroundColor: '#fff', paddingHorizontal: 15, paddingVertical: 15, borderRadius: 10, borderWidth: 1, borderColor: '#CBD5E1', fontSize: 16, color: '#1E293B', marginBottom: 15 },
  loginBtn: { backgroundColor: '#2563EB', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 20 },
  loginBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { color: '#64748B', fontSize: 15 },
  linkText: { color: '#2563EB', fontWeight: 'bold', fontSize: 15 }
});