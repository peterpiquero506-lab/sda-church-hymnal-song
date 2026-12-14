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
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  async function login() {
    if (!supabase) { setMessage('Hindi pa naka-setup ang Supabase keys.'); return; }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage('Login failed: ' + error.message);
    else setMessage('');
    setPassword('');
  }

  async function forgotPassword() {
    if (!supabase) { setMessage('Hindi pa naka-setup ang Supabase keys. I-setup muna sa GitHub Secrets.'); return; }
    if (!email) { setMessage('I-type mo muna yung admin email mo sa taas, tapos pindutin mo ulit.'); return; }
    setMessage('Nagse-send... check mo email mo maya-maya.');
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) setMessage('Hindi ma-send: ' + error.message);
    else setMessage('Na-send na! Check mo yung email mo, may reset link dun.');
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
    else { setTitle
