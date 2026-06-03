import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList } from 'react-native';
import { ref, onValue } from 'firebase/database';
import { database } from '../firebaseConfig'; 

export default function ProfileScreen() {
  const [profileData, setProfileData] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch User Profile
    const profileRef = ref(database, 'user_profile');
    onValue(profileRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const firstUserKey = Object.keys(data)[0];
        setProfileData(data[firstUserKey]);
      }
    });

    // Fetch Achievements (NEW)
    const achievementsRef = ref(database, 'achievements');
    onValue(achievementsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Convert the database object into an array for the FlatList
        const formattedData = Object.keys(data).map(key => ({ id: key, ...data[key] }));
        setAchievements(formattedData);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Profile</Text>
      
      {/* User Profile Card */}
      {profileData && (
        <View style={styles.card}>
          <Text style={styles.infoText}>Name: {profileData.name || "N/A"}</Text>
          <Text style={styles.infoText}>Age: {profileData.Age || "N/A"}</Text>
          <Text style={styles.infoText}>Goal: {profileData.goal || "N/A"}</Text>
        </View>
      )}

      {/* Achievements Section (NEW) */}
      <Text style={styles.subtitle}>My Achievements</Text>
      <FlatList 
        data={achievements}
        keyExtractor={(item) => item.id}
        style={{ width: '100%' }}
        renderItem={({ item }) => (
          <View style={styles.achievementCard}>
            <Text style={styles.achievementText}>🏆 {item.title || "Goal Reached!"}</Text>
            <Text style={{color: '#64748B'}}>Status: {item.status || "Completed"}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F8FAFC', alignItems: 'center' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1E293B', marginBottom: 20, marginTop: 40 },
  subtitle: { fontSize: 22, fontWeight: 'bold', color: '#0F172A', marginTop: 30, marginBottom: 15, alignSelf: 'flex-start' },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, width: '100%', elevation: 3 },
  infoText: { fontSize: 18, color: '#334155', marginBottom: 10 },
  achievementCard: { backgroundColor: '#FEF3C7', padding: 15, borderRadius: 8, marginBottom: 10, width: '100%', borderWidth: 1, borderColor: '#FDE68A' },
  achievementText: { fontSize: 16, fontWeight: 'bold', color: '#92400E' }
});