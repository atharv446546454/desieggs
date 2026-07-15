import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { fetchProfile } from "./profileService";
import type { Profile } from "../types";

export interface SignUpData {
  email: string;
  password: string;
  businessName: string;
  ownerName: string;
  phone: string;
  businessAddress: string;
  mapsLink: string;
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onAuthStateChange(callback: (session: Session | null) => void) {
  return supabase.auth.onAuthStateChange((_event, session) => callback(session));
}

export async function fetchSessionProfile(session: Session | null): Promise<Profile | null> {
  if (!session) return null;
  return fetchProfile(session.user.id);
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return { error: error?.message ?? null };
}

export async function signUp(data: SignUpData) {
  const { error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        role: "vendor",
        business_name: data.businessName,
        owner_name: data.ownerName,
        phone: data.phone,
        business_address: data.businessAddress,
        maps_link: data.mapsLink,
      },
    },
  });

  return { error: error?.message ?? null };
}

export async function signOut() {
  await supabase.auth.signOut();
}