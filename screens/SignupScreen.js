import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SignupScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const showAlert = (title, message) => {
    if (Platform.OS === 'web') window.alert(title + ": " + message);
    else Alert.alert(title, message);
  };

  const handleSignup = async () => {
    if (email.trim() === '' || password.trim() === '' || confirmPassword.trim() === '') {
      showAlert("Error", "Please fill in all fields!");
      return;
    }
    if (password !== confirmPassword) {
      showAlert("Error", "Passwords do not match!");
      return;
    }

    try {
      await AsyncStorage.setItem('userEmail', email.trim().toLowerCase());
      await AsyncStorage.setItem('userPassword', password);
      
      showAlert("Success", "Account created successfully!");
      navigation.replace('MainApp'); 
    } catch (error) {
      showAlert("Error", "Something went wrong while saving data.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Create Account 🚀</Text>
      <Text style={styles.subtitle}>Start your habit journey today</Text>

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
        <TextInput
          style={styles.inputField}
          placeholder="Confirm Password"
          placeholderTextColor="#94A3B8"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
      </View>

      <TouchableOpacity style={styles.signupBtn} onPress={handleSignup}>
        <Text style={styles.signupBtnText}>SIGN UP</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.linkText}>Login</Text>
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
  signupBtn: { backgroundColor: '#10B981', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 20 },
  signupBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { color: '#64748B', fontSize: 15 },
  linkText: { color: '#10B981', fontWeight: 'bold', fontSize: 15 }
});