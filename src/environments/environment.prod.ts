export const environment = {
  production: true,
  supabaseUrl:
    (typeof window !== 'undefined' && (window as unknown as { __ENV__?: { SUPABASE_URL?: string } }).__ENV__?.SUPABASE_URL) ||
    'YOUR_SUPABASE_URL',
  supabaseAnonKey:
    (typeof window !== 'undefined' && (window as unknown as { __ENV__?: { SUPABASE_ANON_KEY?: string } }).__ENV__?.SUPABASE_ANON_KEY) ||
    'YOUR_SUPABASE_ANON_KEY',
  appName: 'English Learning Portal',
};
