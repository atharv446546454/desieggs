import { supabase } from "./supabase";
import type { Profile } from "../types";

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  return data as Profile | null;
}

export async function fetchVendorProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "vendor")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Profile[];
}

export async function updateProfile(userId: string, values: Partial<Profile>) {
  return supabase.from("profiles").update(values).eq("id", userId);
}