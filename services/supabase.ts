import { createClient } from '@supabase/supabase-js';

// Replace these with your project's credentials from the Supabase dashboard
// Typically found in Settings > API
// Provide placeholder values to avoid crash during development if variables are missing
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
    console.warn('⚠️ Supabase credentials missing. App running in Demo Mode (localStorage).');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
