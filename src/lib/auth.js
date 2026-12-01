import { supabase } from './supabase';
import { MOCKS } from './env';
import { mockAuth } from './mockApi';

const supabaseAuth = {
  async getToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  },
  /** calls cb(session|null) immediately and on every change; returns unsubscribe */
  onSession(cb) {
    supabase.auth.getSession().then(({ data }) => cb(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => cb(s));
    return () => subscription.unsubscribe();
  },
  async signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  },
  async signUp({ email, password, fullName, phone }) {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone } }, // picked up by DB trigger → profiles
    });
    if (error) throw new Error(error.message);
  },
  async signOut() {
    await supabase.auth.signOut();
  },
};

export const auth = MOCKS ? mockAuth : supabaseAuth;