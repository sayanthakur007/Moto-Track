const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseEnv = url && anonKey ? { url, anonKey } : null;
export const isSupabaseConfigured = supabaseEnv !== null;
