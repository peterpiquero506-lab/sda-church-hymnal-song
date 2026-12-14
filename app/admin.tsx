import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { supabase } from '../lib/supabase';

const gold = '#D9B65C', cream = '#F1E8D0', muted = '#B9A36D', panel = '#201D17';

export default function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [hymns, setHymns] = useState<any[]>([]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  async function login() {
    if (!supabase) return Alert.alert('Setup required', 'I-configure muna ang Supabase.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert('Login failed', error.message);
    setPassword('');
  }

  async function forgotPassword() {
    if (!supabase) return Alert.alert('Setup required', 'I-configure muna ang Supabase.');
    if (!email) return Alert.alert('Lagay mo muna email mo', 'I-type mo muna yung admin email mo sa taas.');
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) Alert.alert('Hindi ma-send', error.message);
    else Alert.alert('Na-send na!', 'Check mo yung email mo, may reset link dun.');
  }

  async function load() {
    if (!supabase) return;
    const { data, error } = await supabase.from('hymns').select('*').order('title');
    if (error) Alert.alert('Access denied', error.message);
    else setHymns(data || []);
  }

  useEffect(() => { if (session) load(); }, [session]);

  async function add() {
    if (!supabase || !title.trim() || !lyrics.trim()) return;
    const { error } = await supabase.from('hymns').insert({ title: title.trim(), lyrics });
    if (error) Alert.alert('Hindi na-save', error.message);
    else { setTitle(''); setLyrics(''); load(); Alert.alert('Saved', 'Naidagdag ang hymn.'); }
  }

  async function remove(id: string) {
    if (!supabase) return;
    const { error } = await supabase.from('hymns').delete().eq('id', id);
    if (error) Alert.alert('Hindi nabura', error.message);
    else load();
  }

  const field = { backgroundColor: panel, color: cream, borderColor: '#80652D', borderWidth: 1, borderRadius: 10, padding: 13, marginBottom: 12 } as const;

  const button = (label: string, fn: () => void, outline = false) => <Pressable onPress={fn} style={{ backgroundColor: outline ? 'transparent' : gold, borderWidth: outline ? 1 : 0, borderColor: gold, padding: 14, borderRadius: 11, alignItems: 'center', marginBottom: 10 }}><Text style={{ color: outline ? gold : '#101010', fontWeight: '800' }}>{label}</Text></Pressable>;

  return <View style={{ flex: 1, backgroundColor: '#101010', padding: 18 }}>
    <ScrollView>
      <Text style={{ color: gold, fontSize: 22, fontWeight: '900', marginBottom: 5 }}>ADMIN DASHBOARD</Text>
      <Text style={{ color: muted, marginBottom: 22 }}>SDA CHURCH HYMNAL SONG</Text>
      {!session ? <>
        <Text style={{ color: cream, fontWeight: '700', marginBottom: 10 }}>Admin Login</Text>
        <TextInput value={email} onChangeText={setEmail} placeholder="Admin email" placeholderTextColor={muted} autoCapitalize="none" keyboardType="email-address" style={field} />
        <TextInput value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={muted} secureTextEntry style={field} />
        {button('LOGIN', login)}
        <Pressable onPress={forgotPassword} style={{ alignItems: 'center', padding: 12 }}>
          <Text style={{ color: gold }}>Forgot Password?</Text>
        </Pressable>
        <Text style={{ color: muted, fontSize: 12 }}>Admin account lang ang puwedeng mag-manage ng hymns. Huwag ilagay ang password sa app source code.</Text>
      </> : <>
        <Text style={{ color: cream, fontSize: 18, fontWeight: '800', marginBottom: 12 }}>Add New Hymn</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="Hymn title" placeholderTextColor={muted} style={field} />
        <TextInput value={lyrics} onChangeText={setLyrics} placeholder="Ilagay ang lyrics..." placeholderTextColor={muted} multiline numberOfLines={9} textAlignVertical="top" style={[field, { minHeight: 180 }]} />
        {button('＋ SAVE HYMN', add)}
        <Text style={{ color: gold, fontWeight: '800', fontSize: 18, marginVertical: 12 }}>Manage Hymns</Text>
        {hymns.map(h => <View key={h.id} style={{ backgroundColor: panel, padding: 13, borderRadius: 10, marginBottom: 8 }}>
          <Text style={{ color: cream, fontWeight: '700', marginBottom: 9 }}>{h.title}</Text>
          {button('DELETE', () => remove(h.id), true)}
        </View>)}
        {button('LOG OUT', async () => { await supabase?.auth.signOut(); setSession(null) }, true)}
      </>}
    </ScrollView>
  </View>;
}
