import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const supabaseUrl = "https://uuytcfliadkifccsyvba.supabase.co";
const supabaseKey = "sb_publishable_ijCZ1jAOsAlj1pQoXHC8qg_q0x_YZbf"

export const supabase = createClient(supabaseUrl, supabaseKey);
