import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, ActivityIndicator } from 'react-native';
import { ref, onValue } from 'firebase/database';
import { database } from '../firebaseConfig';

export default function SettingsScreen({ navigation }) {
  const [categories, setCategories] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const habitsRef = ref(database, 'habits');
    const unsubscribe = onValue(habitsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const titles = Object.values(data).map(item => item.title || 'Unknown');
        const uniqueCategories = [...new Set(titles)];
        
        setCategories(uniqueCategories.join(', '));
      } else {
        setCategories('No habits found');
      }
      setLoading(false);
    }, (error) => {
      console.error("Firebase Read Error:", error);
      setCategories('Error loading data');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      window.alert("You logged out successfully!");
    } else {
      Alert.alert("Success", "You logged out successfully!");
    }
    
    navigation.replace('Login');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>App Settings</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Habit Categories Found in DB:</Text>
        <View style={styles.tag}>
          {loading ? (
            <ActivityIndicator color="#0369A1" size="small" />
          ) : (
            <Text style={styles.tagText}>🏷️ {categories}</Text>
          )}
        </View>
      </View>

      <View style={{ flex: 1 }} />

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>LOG OUT</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F8FAFC' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#0F172A', marginTop: 40 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 20, elevation: 2 },
  cardTitle: { fontSize: 16, color: '#1E293B', marginBottom: 15, fontWeight: '500' },
  tag: { backgroundColor: '#E0F2FE', paddingVertical: 12, borderRadius: 8, alignItems: 'center', minHeight: 45, justifyContent: 'center' },
  tagText: { color: '#0369A1', fontWeight: 'bold', fontSize: 14, textAlign: 'center', paddingHorizontal: 10 },
  logoutBtn: { backgroundColor: '#EF4444', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  logoutText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});