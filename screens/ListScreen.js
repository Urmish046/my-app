import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity, Alert, Platform, TextInput } from 'react-native';
import { ref, onValue, remove, update, push } from 'firebase/database';
import { database } from '../firebaseConfig'; 

export default function ListScreen() {
  const [habitsList, setHabitsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newHabitTitle, setNewHabitTitle] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const habitsRef = ref(database, 'habits');
    const unsubscribe = onValue(habitsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const formattedData = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setHabitsList(formattedData);
      } else {
        setHabitsList([]);
      }
      setLoading(false);
    }, (error) => console.error("Firebase Read Error:", error));

    return () => unsubscribe();
  }, []);

  // CREATE: Add a new custom habit
  const addHabit = () => {
    if (newHabitTitle.trim() === "") {
      if (Platform.OS === 'web') window.alert("Please enter a habit name first!");
      else Alert.alert("Wait!", "Please enter a habit name first!");
      return;
    }

    push(ref(database, 'habits'), {
      title: newHabitTitle, 
      duration: "Daily",    
      status: "pending"
    }).then(() => setNewHabitTitle(""))
      .catch((error) => console.error("❌ Add failed:", error));
  };

  // UPDATE: Toggle status
  const toggleStatus = (id, currentStatus) => {
    const habitRef = ref(database, `habits/${id}`);
    const safeStatus = currentStatus || 'pending';
    update(habitRef, { status: safeStatus === 'completed' ? 'pending' : 'completed' });
  };

  // DELETE: Remove record safely
  const deleteHabit = (id) => {
    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure you want to delete this habit?")) {
        remove(ref(database, `habits/${id}`));
      }
    } else {
      Alert.alert("Delete", "Are you sure?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => remove(ref(database, `habits/${id}`)) }
      ]);
    }
  };

  // 2. FILTER LOGIC: Habits list ko filter karna search query ke hisaab se
  const filteredHabits = habitsList.filter((habit) => 
    habit.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Database Records</Text>

      {/* 3. SEARCH BAR UI */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Search habits..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Input Form */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.inputField}
          placeholder="What do you want to achieve?"
          placeholderTextColor="#94A3B8"
          value={newHabitTitle}
          onChangeText={setNewHabitTitle}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addHabit}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Add</Text>
        </TouchableOpacity>
      </View>
      
      {/* FlatList */}
      {filteredHabits.length === 0 ? (
        <Text style={styles.emptyText}>
          {searchQuery ? "No matching habits found." : "No records found."}
        </Text>
      ) : (
        <FlatList
          data={filteredHabits} // Use filtered list instead of original
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.title}>{item.title || "Untitled"}</Text>
                <Text style={styles.text}>Duration: {item.duration || "N/A"}</Text>
                <Text style={[styles.statusText, { color: (item.status || 'pending') === 'completed' ? '#10B981' : '#F59E0B' }]}>
                  {(item.status || 'pending').toUpperCase()}
                </Text>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.updateBtn} onPress={() => toggleStatus(item.id, item.status)}>
                  <Text style={styles.btnText}>Toggle</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteHabit(item.id)}>
                  <Text style={styles.btnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F8FAFC' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 15, color: '#0F172A' },
  
  // NAYE STYLES SEARCH BAR KE LIYE
  searchContainer: { marginBottom: 15 },
  searchInput: { backgroundColor: '#fff', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', fontSize: 16, color: '#1E293B' },
  
  inputContainer: { flexDirection: 'row', marginBottom: 15, gap: 10 },
  inputField: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 15, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', fontSize: 16, color: '#1E293B' },
  addBtn: { backgroundColor: '#2563EB', paddingHorizontal: 20, justifyContent: 'center', borderRadius: 8, alignItems: 'center' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardContent: { flex: 1, paddingRight: 10 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 4 },
  text: { fontSize: 14, color: '#64748B', marginBottom: 4 },
  statusText: { fontSize: 12, fontWeight: '700' },
  actionRow: { flexDirection: 'column', gap: 8 },
  updateBtn: { backgroundColor: '#6366F1', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 5 },
  deleteBtn: { backgroundColor: '#EF4444', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 5 },
  btnText: { color: 'white', fontSize: 12, fontWeight: '600', textAlign: 'center' },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#94A3B8' }
});