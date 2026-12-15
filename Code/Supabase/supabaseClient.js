import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const supabaseUrl = "https://uuytcfliadkifccsyvba.supabase.co";
const supabaseKey = "sb_publishable_ijCZ1jAOsAlj1pQoXHC8qg_q0x_YZbf"

export const supabase = createClient(supabaseUrl, supabaseKey);

// The public catalog must remain readable even when a session expires.
export const catalog = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storageKey: "ks-public-catalog",
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
