/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { auth } from '../lib/auth';
import { api } from '../lib/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false); // has the stored session been read yet?
  // profile is tagged with the user it belongs to, so it can never leak across accounts
  const [ps, setPs] = useState({ uid: null, profile: null });

  useEffect(() => auth.onSession((s) => { setSession(s); setReady(true); }), []);

  // the API rejected our token (expired / revoked): sign out cleanly
  useEffect(() => {
    const on = () => { Promise.resolve(auth.signOut()).catch(() => {}); };
    window.addEventListener('auth:expired', on);
    return () => window.removeEventListener('auth:expired', on);
  }, []);

  // Role ALWAYS comes from the backend, never from the client.
  const fetchProfile = useCallback(async (uid) => {
    try {
      const p = await api.get('/auth/me');
      setPs({ uid, profile: p });
    } catch (e) {
      console.error('profile load failed:', e.message);
      setPs({ uid, profile: null });
    }
  }, []);

  const uid = session?.user?.id ?? null;
  useEffect(() => {
    if (!uid) return undefined;
    let live = true;
    api.get('/auth/me')
      .then((p) => { if (live) setPs({ uid, profile: p }); })
      .catch((e) => { console.error('profile load failed:', e.message); if (live) setPs({ uid, profile: null }); });
    return () => { live = false; };
  }, [uid]);

  const profile = uid && ps.uid === uid ? ps.profile : null;
  // "loading" covers: reading the stored session, then fetching that user's profile
  const loading = !ready || (Boolean(uid) && ps.uid !== uid);

  const value = {
    user: session?.user ?? null,
    profile,
    role: profile?.role ?? null,
    isAdmin: profile?.role === 'admin',
    loading,
    refreshProfile: () => (uid ? fetchProfile(uid) : Promise.resolve()),
    signIn: (email, password) => auth.signIn(email, password),
    signUp: (payload) => auth.signUp(payload),
    signOut: async () => { await auth.signOut(); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
