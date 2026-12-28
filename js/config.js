// CONFIGURATION SUPABASE

const SUPABASE_URL = "https://TON-PROJET.supabase.co";

const SUPABASE_KEY = "TA_CLE_PUBLIQUE";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);