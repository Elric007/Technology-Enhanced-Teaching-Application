import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  readonly isConfigured: boolean;
  private readonly _client: SupabaseClient | null;

  constructor() {
    const url = environment.supabaseUrl?.trim() ?? '';
    const key = environment.supabaseAnonKey?.trim() ?? '';

    this.isConfigured =
      Boolean(url) &&
      Boolean(key) &&
      !url.includes('YOUR_SUPABASE_URL') &&
      !key.includes('YOUR_SUPABASE_ANON_KEY') &&
      url.startsWith('http');

    this._client = this.isConfigured
      ? createClient(url, key, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
          },
        })
      : null;
  }

  get client(): SupabaseClient {
    if (!this._client) {
      throw new Error(
        'Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in environment or public/env.js.'
      );
    }
    return this._client;
  }
}
