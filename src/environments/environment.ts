export interface AppEnvironment {
  production: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  appName: string;
}

declare global {
  interface Window {
    __ENV__?: {
      SUPABASE_URL?: string;
      SUPABASE_ANON_KEY?: string;
    };
  }
}

export const environment: AppEnvironment = {
  production: false,
  supabaseUrl:
    (typeof window !== 'undefined' && window.__ENV__?.SUPABASE_URL) ||
    'YOUR_SUPABASE_URL',
  supabaseAnonKey:
    (typeof window !== 'undefined' && window.__ENV__?.SUPABASE_ANON_KEY) ||
    'YOUR_SUPABASE_ANON_KEY',
  appName: 'English Learning Portal',
};
