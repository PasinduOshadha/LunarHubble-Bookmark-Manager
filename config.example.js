// Supabase Configuration Template
// Copy this file to config.js and fill in your values

const CONFIG = {
    // Replace with your Supabase project URL
    SUPABASE_URL: 'YOUR_SUPABASE_URL',

    // Replace with your Supabase anon/public key
    SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY'
};

// Validate configuration
function isConfigured() {
    return CONFIG.SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
        CONFIG.SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY';
}

export { CONFIG, isConfigured };
