import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { supabase } from './supabaseClient';

export default function App() {
  const [hymns, setHymns] = useState([]);
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [showFav, setShowFav] = useState(false);

  useEffect(() => {
    loadHymns();
  }, []);

  async function loadHymns() {
    const { data } = await supabase
      .from('hymns')
      .select('*')
      .order('number', { ascending: true });
    if (data) setHymns(data);
  }

  // SEARCH - NUMBER, TITLE, LYRICS TANAN!
  const filtered = hymns.filter((h) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      h.title?.toLowerCase().includes(q) ||
      h.lyrics?.toLowerCase().includes(q) ||
      String(h.number).includes(q)
    );
  });

  const listToShow = showFav ? filtered.filter(h => favorites.includes(h.id)) : filtered;

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>📖 SDA CHURCH</Text>
      <Text style={styles.logo2}>HYMNAL SONG</Text>
      <Text style={styles.sub}>BLACK & GOLD EDITION</Text>

      {/* SEARCH BAR - PWEDE NA NUMBER! */}
      <TextInput
        style={styles.search}
        placeholder="Search hymn number, title or lyrics... ex: 6"
        placeholderTextColor="#c9a86a"
        value={search}
        onChangeText={setSearch}
      />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TouchableOpacity style={[styles.btn, !showFav && styles.btnActive]} onPress={() => setShowFav(false)}>
          <Text style={styles.btnText}>ALL HYMNS</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, showFav && styles.btnActive]} onPress={() => setShowFav(true)}>
          <Text style={styles.btnText}>♡ FAVORITES</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.section}>HYMN COLLECTION</Text>

      <FlatList
        data={listToShow}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => Alert.alert(`#${item.number} - ${item.title}`, item.lyrics)}>
            {/* TITLE + NUMBER NA GYUD NI BOSS! */}
            <Text style={styles.title}>#{item.number} - {item.title}</Text>
            <Text style={styles.preview} numberOfLines={1}>{item.lyrics?.substring(0, 60)}...</Text>
          </TouchableOpacity>
        )}
      />
      <Text style={styles.admin}>ADMIN ACCESS</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 16, paddingTop: 50 },
  logo: { color: '#d4af37', fontSize: 28, fontWeight: 'bold', textAlign: 'center' },
  logo2: { color: '#d4af37', fontSize: 28, fontWeight: 'bold', textAlign: 'center' },
  sub: { color: '#c9a86a', textAlign: 'center', letterSpacing: 3, marginBottom: 15 },
  search: { backgroundColor: '#1a1a1a', color: '#fff', borderColor: '#d4af37', borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  btn: { flex: 1, borderColor: '#d4af37', borderWidth: 1, padding: 12, borderRadius: 12, alignItems: 'center' },
  btnActive: { backgroundColor: '#d4af37' },
  btnText: { color: '#000', fontWeight: 'bold' },
  section: { color: '#d4af37', fontSize: 20, fontWeight: 'bold', marginVertical: 12 },
  card: { backgroundColor: '#1a1a1a', padding: 14, borderRadius: 12, marginBottom: 10 },
  title: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  preview: { color: '#c9a86a', marginTop: 4 },
  admin: { color: '#666', textAlign: 'center', padding: 15 },
});
