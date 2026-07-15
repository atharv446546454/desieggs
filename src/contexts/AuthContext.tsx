import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import type { Profile } from "../types";
import { fetchSessionProfile, getCurrentSession, onAuthStateChange, signIn as signInService, signOut as signOutService, signUp as signUpService, type SignUpData } from "../services";

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (data: SignUpData) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentSession().then((currentSession) => {
      setSession(currentSession);
      if (currentSession) {
        fetchSessionProfile(currentSession).then((p) => {
          setProfile(p);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = onAuthStateChange((nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        (async () => {
          const p = await fetchSessionProfile(nextSession);
          setProfile(p);
          setLoading(false);
        })();
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signIn(email: string, password: string) {
    return signInService(email, password);
  }

  async function signUp(data: SignUpData) {
    return signUpService(data);
  }

  async function signOut() {
    await signOutService();
    setProfile(null);
    setSession(null);
  }

  async function refreshProfile() {
    if (session) {
      const p = await fetchSessionProfile(session);
      setProfile(p);
    }
  }

  return (
    <AuthContext.Provider
      value={{ session, profile, loading, signIn, signUp, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
