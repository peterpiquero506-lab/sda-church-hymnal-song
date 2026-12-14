import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { supabase } from '../lib/supabase';

const gold = '#D9B65C';
const cream = '#F1E8D0';
const muted = '#B9A36D';
const panel = '#201D17';
const danger = '#E07A5F';
const ok = '#8FBF7F';

// Dito babalik ang user pagkatapos i-click ang reset link sa email
const RESET_REDIRECT = 'https://peterpiquero506-lab.github.io/sda-church-hymnal-song/';

export default function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [hymns, setHymns] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [sending, setSending] = useState(false);

  function showError(text: string) {
    setIsError(true);
    setMessage(text);
  }

  function showOk(text: string) {
    setIsError(false);
    setMessage(text);
  }

  useEffect(() => {
    if (!supabase) {
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecovering(true);
      }
      setSession(s);
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  async function login() {
    if (!supabase) {
      showError('Hindi pa naka-setup ang Supabase keys.');
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      showError('Login failed: ' + error.message);
    } else {
      setMessage('');
    }
    setPassword('');
  }

  async function forgotPassword() {
    if (!supabase) {
      showError('Hindi pa naka-setup ang Supabase keys.');
      return;
    }
    if (!email.trim()) {
      showError('I-type mo muna yung admin email mo sa taas.');
      return;
    }
    if (sending) {
      return;
    }
    setSending(true);
    showOk('Nagse-send... sandali lang.');
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: RESET_REDIRECT,
    });
    setSending(false);
    if (error) {
      showError('Hindi ma-send: ' + error.message);
    } else {
      showOk('Na-send na! Check mo yung email mo (pati spam folder) at i-click ang reset link.');
    }
  }

  async function saveNewPassword() {
    if (!supabase) {
      return;
    }
        if (newPassword.length <= 7) {
      showError('Masyadong maikli. Minimum 8 characters.');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      showError('Hindi na-update: ' + error.message);
    } else {
      setRecovering(false);
      setNewPassword('');
      showOk('Na-update na ang password mo.');
    }
  }

  async function load() {
    if (!supabase) {
      return;
    }
    const { data, error } = await supabase.from('hymns').select('*').order('title');
    if (error) {
      showError('Access denied: ' + error.message);
    } else {
      setHymns(data || []);
    }
  }

  useEffect(() => {
    if (session) {
      load();
    }
  }, [session]);

  async function add() {
    if (!supabase || !title.trim() || !lyrics.trim()) {
      showError('Lagyan ng title at lyrics.');
      return;
    }
    const { error } = await supabase.from('hymns').insert({ title: title.trim(), lyrics });
    if (error) {
      showError('Hindi na-save: ' + error.message);
    } else {
      setTitle('');
      setLyrics('');
      load();
      showOk('Naidagdag ang hymn.');
    }
  }

  async function remove(id: string) {
    if (!supabase) {
      return;
    }
    const { error } = await supabase.from('hymns').delete().eq('id', id);
    if (error) {
      showError('Hindi nabura: ' + error.message);
    } else {
      load();
      showOk('Nabura na ang hymn.');
    }
  }

  async function logout() {
    await supabase?.auth.signOut();
    setSession(null);
    setMessage('');
  }

  const field = {
    backgroundColor: panel,
    color: cream,
    borderColor: '#80652D',
    borderWidth: 1,
    borderRadius: 10,
    padding: 13,
    marginBottom: 12,
  } as const;

  const button = (label: string, fn: () => void, outline = false) => (
    <Pressable
      onPress={fn}
      style={{
        backgroundColor: outline ? 'transparent' : gold,
        borderWidth: outline ? 1 : 0,
        borderColor: gold,
        padding: 14,
        borderRadius: 11,
        alignItems: 'center',
        marginBottom: 10,
      }}
    >
      <Text style={{ color: outline ? gold : '#101010', fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );

  const messageBox = message ? (
    <View
      style={{
        backgroundColor: panel,
        borderLeftWidth: 4,
        borderLeftColor: isError ? danger : ok,
        padding: 12,
        borderRadius: 8,
        marginBottom: 14,
      }}
    >
      <Text style={{ color: cream }}>{message}</Text>
    </View>
  ) : null;

  return (
    <View style={{ flex: 1, backgroundColor: '#101010', padding: 18 }}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={{ color: gold, fontSize: 22, fontWeight: '900', marginBottom: 5 }}>ADMIN DASHBOARD</Text>
        <Text style={{ color: muted, marginBottom: 22 }}>SDA CHURCH HYMNAL SONG</Text>

        {messageBox}

        {recovering ? (
          <>
            <Text style={{ color: cream, fontWeight: '700', marginBottom: 10 }}>Set New Password</Text>
            <TextInput
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Bagong password (min. 8 characters)"
              placeholderTextColor={muted}
              secureTextEntry
              style={field}
            />
            {button('SAVE PASSWORD', saveNewPassword)}
          </>
        ) : !session ? (
          <>
            <Text style={{ color: cream, fontWeight: '700', marginBottom: 10 }}>Admin Login</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Admin email"
              placeholderTextColor={muted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={field}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={muted}
              secureTextEntry
              style={field}
            />
            {button('LOGIN', login)}
            <Pressable onPress={forgotPassword} hitSlop={12} style={{ alignItems: 'center', padding: 12 }}>
              <Text style={{ color: gold }}>{sending ? 'Sending...' : 'Forgot Password?'}</Text>
            </Pressable>
            <Text style={{ color: muted, fontSize: 12 }}>
              Admin account lang ang puwedeng mag-manage ng hymns. Huwag ilagay ang password sa app source code.
            </Text>
          </>
        ) : (
          <>
            <Text style={{ color: cream, fontSize: 18, fontWeight: '800', marginBottom: 12 }}>Add New Hymn</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Hymn title"
              placeholderTextColor={muted}
              style={field}
            />
            <TextInput
              value={lyrics}
              onChangeText={setLyrics}
              placeholder="Ilagay ang lyrics..."
              placeholderTextColor={muted}
              multiline
              numberOfLines={9}
              textAlignVertical="top"
              style={[field, { minHeight: 180 }]}
            />
            {button('＋ SAVE HYMN', add)}
            <Text style={{ color: gold, fontWeight: '800', fontSize: 18, marginVertical: 12 }}>Manage Hymns</Text>
            {hymns.map((h) => (
              <View key={h.id} style={{ backgroundColor: panel, padding: 13, borderRadius: 10, marginBottom: 8 }}>
                <Text style={{ color: cream, fontWeight: '700', marginBottom: 9 }}>{h.title}</Text>
                {button('DELETE', () => remove(h.id), true)}
              </View>
            ))}
            {button('LOG OUT', logout, true)}
          </>
        )}
      </ScrollView>
    </View>
  );
}
