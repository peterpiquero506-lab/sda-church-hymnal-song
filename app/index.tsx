import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, SafeAreaView, ScrollView, Text, TextInput, View } from 'react-native';
import Admin from './admin';
import { supabase } from '../lib/supabase';

type Hymn = { id: string; title: string; lyrics: string; };

const gold = '#D9B65C', cream = '#F1E8D0', muted = '#B9A36D', panel = '#201D17';

export default function Home() {
  const [hymns, setHymns] = useState<Hymn[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Hymn | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFav, setOnlyFav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);

  async function loadHymns() {
    if (!supabase) { setLoading(false); return; }
    const { data, error } = await supabase.from('hymns').select('id,title,lyrics').order('title');
    if (error) Alert.alert('Hindi ma-load', error.message);
    setHymns(data || []);
    setLoading(false);
  }

  useEffect(() => { loadHymns(); }, []);

  const filtered = useMemo(() => hymns.filter(h => (!onlyFav || favorites.includes(h.id)) && (h.title.toLowerCase().includes(query.toLowerCase()) || h.lyrics.toLowerCase().includes(query.toLowerCase()))), [hymns, query, onlyFav, favorites]);

  const btn = (label: string, onPress: () => void, outline = false) => (
    <Pressable onPress={onPress} style={{ padding: 13, borderRadius: 12, borderWidth: outline ? 1 : 0, borderColor: gold, backgroundColor: outline ? 'transparent' : gold, alignItems: 'center' }}>
      <Text style={{ color: outline ? gold : '#101010', fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );

  if (showAdmin) {
    return (
      <View style={{ flex: 1, backgroundColor: '#101010', paddingTop: 18 }}>
        <Pressable onPress={() => setShowAdmin(false)} style={{ padding: 16 }}>
          <Text style={{ color: gold }}>← BACK TO HOME</Text>
        </Pressable>
        <Admin />
      </View>
    );
  }

  return <SafeAreaView style={{ flex: 1, backgroundColor: '#101010', padding: 18 }}>
    <View style={{ alignItems: 'center', paddingVertical: 14 }}>
      <Text style={{ color: gold, fontSize: 23, fontWeight: '900', textAlign: 'center' }}>📖 SDA CHURCH</Text>
      <Text style={{ color: gold, fontSize: 23, fontWeight: '900', textAlign: 'center' }}>HYMNAL SONG</Text>
      <Text style={{ color: muted, fontSize: 11, letterSpacing: 2, marginTop: 5 }}>BLACK & GOLD EDITION</Text>
    </View>
    {selected ? <ScrollView style={{ flex: 1, backgroundColor: panel, borderRadius: 15, padding: 17 }}>
      <Pressable onPress={() => setSelected(null)}><Text style={{ color: gold, marginBottom: 20 }}>← BACK TO HYMN LIST</Text></Pressable>
      <Text style={{ color: gold, fontSize: 23, fontWeight: '800', marginBottom: 14 }}>{selected.title}</Text>
      <View style={{ height: 1, backgroundColor: '#80652D', marginBottom: 18 }} />
      <Text selectable style={{ color: cream, fontSize: 17, lineHeight: 27 }}>{selected.lyrics}</Text>
      <View style={{ marginTop: 24 }}>{btn(favorites.includes(selected.id) ? '♥ REMOVE FAVORITE' : '♡ ADD TO FAVORITES', () => setFavorites(old => old.includes(selected.id) ? old.filter(x => x !== selected.id) : [...old, selected.id]), true)}</View>
    </ScrollView> : <>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search hymn title or lyrics..." placeholderTextColor={muted} style={{ backgroundColor: panel, color: cream, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#80652D', marginBottom: 12 }} />
      <View style={{ flexDirection: 'row', gap: 9, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>{btn('ALL HYMNS', () => setOnlyFav(false), !onlyFav)}</View>
        <View style={{ flex: 1 }}>{btn('♡ FAVORITES', () => setOnlyFav(true), onlyFav)}</View>
      </View>
      {!supabase && <Text style={{ color: muted, marginBottom: 12, textAlign: 'center' }}>I-setup muna ang Supabase keys sa .env para ma-load ang hymn collection.</Text>}
      <Text style={{ color: gold, fontWeight: '800', fontSize: 18, marginBottom: 10 }}>HYMN COLLECTION</Text>
      {loading ? <Text style={{ color: cream }}>Loading hymns...</Text> : <FlatList data={filtered} keyExtractor={item => item.id} ListEmptyComponent={<Text style={{ color: muted, padding: 18, textAlign: 'center' }}>Wala pang hymn. Hintayin ang admin na magdagdag.</Text>} renderItem={({ item }) => <Pressable onPress={() => setSelected(item)} style={{ backgroundColor: panel, padding: 16, borderRadius: 12, marginBottom: 9, borderWidth: 1, borderColor: '#393020', flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, paddingRight: 10 }}><Text style={{ color: cream, fontWeight: '800', fontSize: 16 }}>{item.title}</Text><Text numberOfLines={1} style={{ color: muted, marginTop: 5 }}>{item.lyrics}</Text></View>
        <Text style={{ color: gold }}>{favorites.includes(item.id) ? '♥' : '›'}</Text>
      </Pressable>} />}
    </>}
    <Pressable onPress={() => setShowAdmin(true)} style={{ alignSelf: 'center', padding: 12, marginTop: 8 }}>
      <Text style={{ color: '#77653C', fontSize: 12 }}>ADMIN ACCESS</Text>
    </Pressable>
  </SafeAreaView>;
}
