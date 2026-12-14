import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const url = "https://xlchqhhltaylyktiaypa.supabase.co";
const anonKey = "sb_publishable_ud7EgW48Ksl2Bb6LS5JilA_kRmPsn7W";

export const supabase = url && anonKey ? createClient(url, anonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false
  }
}) : null;
