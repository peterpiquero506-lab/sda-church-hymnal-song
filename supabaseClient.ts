import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://xlchqhhltaylyktiaypa.supabase.co";
const SUPABASE_KEY = "sb_publishable_ud7EgW48Ksl2Bb6LS5JilA_kRmPsn7W";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
