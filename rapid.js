import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

const CATEGORIES = ['Sports', 'Technology', 'Health', 'Business'];

export default function App() {
  const [activeCategory, setActiveCategory] = useState('Technology');
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    fetchLiveNews(activeCategory);
  }, [activeCategory]);

  const fetchLiveNews = async (category) => {
    setLoading(true);
    setErrorMsg(null);

    // REAL RAPIDAPI FETCH LOGIC with YOUR KEY
    const url = `https://news-api14.p.rapidapi.com/v2/search/articles?query=${category}&language=en`;
    const options = {
      method: 'GET',
      headers: {
        // Aapki asli key yahan add kar di hai
        'x-rapidapi-key': '23208bdb1amsha8afa140f087498p1e5794jsnb33262a015a5',
        'x-rapidapi-host': 'news-api14.p.rapidapi.com'
      }
    };

    try {
      const response = await fetch(url, options);
      const result = await response.json();

      if (result.data) {
        setNews(result.data);
      } else {
        setErrorMsg("API Key invalid or limit reached. Please check RapidAPI.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Network error. Failed to fetch from RapidAPI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Live News App</Text>
        <Text style={styles.headerSubtitle}>Powered by RapidAPI</Text>
      </View>

      <View style={styles.tabsContainer}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.tab, activeCategory === cat && styles.activeTab]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.tabText, activeCategory === cat && styles.activeTabText]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {errorMsg && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={{ marginTop: 10 }}>Fetching Live Data from RapidAPI...</Text>
        </View>
      ) : (
        <FlatList
          data={news}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <View style={styles.newsCard}>
              <Text style={styles.newsTitle}>{item.title}</Text>
              <Text style={styles.newsSource}>Source: {item.publisher || item.source || 'Live News'}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { backgroundColor: '#0F172A', padding: 20, paddingTop: 50, alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  headerSubtitle: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  tabsContainer: { flexDirection: 'row', padding: 10, justifyContent: 'space-around', backgroundColor: '#FFF', elevation: 2 },
  tab: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, backgroundColor: '#E2E8F0' },
  activeTab: { backgroundColor: '#2563EB' },
  tabText: { color: '#475569', fontWeight: '600', fontSize: 13 },
  activeTabText: { color: '#FFF' },
  newsCard: { backgroundColor: '#FFF', padding: 15, marginHorizontal: 15, marginTop: 15, borderRadius: 10, elevation: 3 },
  newsTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 8 },
  newsSource: { fontSize: 12, color: '#2563EB', fontWeight: '600' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  errorBox: { backgroundColor: '#FEE2E2', padding: 15, margin: 15, borderRadius: 8 },
  errorText: { color: '#EF4444', textAlign: 'center', fontWeight: 'bold' }
});