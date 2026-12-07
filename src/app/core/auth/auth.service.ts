import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Session, User } from '@supabase/supabase-js';
import { Profile } from '../../shared/interfaces/models';
import { SupabaseService } from '../services/supabase.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);

  readonly session = signal<Session | null>(null);
  readonly user = signal<User | null>(null);
  readonly profile = signal<Profile | null>(null);
  readonly profileError = signal<string | null>(null);
  readonly isLoading = signal<boolean>(true);
  readonly isConfigured = this.supabase.isConfigured;

  readonly isAuthenticated = computed(() => Boolean(this.session() && this.user()));
  readonly isAdmin = computed(() => this.profile()?.role === 'admin');
  readonly isStudentOrLecturer = computed(
    () => this.isAuthenticated() && this.profile()?.role !== 'admin'
  );

  private initPromise: Promise<void> | null = null;

  constructor() {
    this.initialize();
  }

  initialize(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }
    this.initPromise = this.loadInitialSession();
    return this.initPromise;
  }

  private async loadInitialSession(): Promise<void> {
    if (!this.supabase.isConfigured) {
      this.isLoading.set(false);
      return;
    }

    try {
      const { data } = await this.supabase.client.auth.getSession();
      this.session.set(data.session);
      this.user.set(data.session?.user ?? null);

      if (data.session?.user) {
        await this.fetchProfile(data.session.user.id);
      }

      this.supabase.client.auth.onAuthStateChange(async (_event, session) => {
        this.session.set(session);
        this.user.set(session?.user ?? null);
        if (session?.user) {
          await this.fetchProfile(session.user.id);
        } else {
          this.profile.set(null);
          this.profileError.set(null);
        }
      });
    } finally {
      this.isLoading.set(false);
    }
  }

  async fetchProfile(userId: string): Promise<Profile | null> {
    if (!this.supabase.isConfigured) return null;

    const { data, error } = await this.supabase.client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('fetchProfile error:', error);
      this.profileError.set(error.message);
      this.profile.set(null);
      return null;
    }

    if (!data) {
      this.profileError.set(`No profile row found for user ${userId}`);
      this.profile.set(null);
      return null;
    }

    this.profileError.set(null);
    const prof = data as Profile;
    this.profile.set(prof);
    return prof;
  }

  async signIn(email: string, password: string): Promise<{ error: string | null }> {
    if (!this.supabase.isConfigured) {
      return { error: 'Supabase credentials are not configured yet.' };
    }

    const { data, error } = await this.supabase.client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { error: error.message };
    }

    this.session.set(data.session);
    this.user.set(data.user);
    if (data.user) {
      await this.fetchProfile(data.user.id);
    }

    return { error: null };
  }

  async signUp(
    email: string,
    password: string,
    fullName: string
  ): Promise<{ error: string | null; needsEmailConfirmation: boolean }> {
    if (!this.supabase.isConfigured) {
      return {
        error: 'Supabase credentials are not configured yet.',
        needsEmailConfirmation: false,
      };
    }

    const { data, error } = await this.supabase.client.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo:
          typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    if (error) {
      return { error: error.message, needsEmailConfirmation: false };
    }

    if (data.session && data.user) {
      this.session.set(data.session);
      this.user.set(data.user);
      await this.fetchProfile(data.user.id);
      return { error: null, needsEmailConfirmation: false };
    }

    return { error: null, needsEmailConfirmation: true };
  }

  async updateProfileName(fullName: string): Promise<{ error: string | null }> {
    const uid = this.user()?.id;
    if (!uid || !this.supabase.isConfigured) {
      return { error: 'Not authenticated' };
    }

    const { error } = await this.supabase.client
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', uid);

    if (error) {
      return { error: error.message };
    }

    await this.fetchProfile(uid);
    return { error: null };
  }

  async signOut(): Promise<void> {
    if (this.supabase.isConfigured) {
      await this.supabase.client.auth.signOut();
    }
    this.session.set(null);
    this.user.set(null);
    this.profile.set(null);
    await this.router.navigate(['/login']);
  }
}
