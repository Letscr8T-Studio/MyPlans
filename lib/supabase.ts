import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
/** Without the two keys the whole app still works, saved on the device only. */
export const canSignIn = !!(url && anon);
let client: SupabaseClient | null = null;
export const supabase = () => (canSignIn ? (client ??= createClient(url!, anon!, { auth: { storageKey: "myplans:session", detectSessionInUrl: false } })) : null);
