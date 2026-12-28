// CONFIGURATION SUPABASE

const SUPABASE_URL = "https://prauyggapddhqducfxcp.supabase.co/rest/v1/";

const SUPABASE_KEY = "sb_publishable_Jf9uXIoKEm02cu8ArwikDw_Q95nzcKP";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);