// Supabase Configuration Template
// Copy this file to config.js and fill in your values

const CONFIG = {
    DATABASE_URL: 'postgresql://user:password@host/dbname?sslmode=require'
};

function isConfigured() {
    return CONFIG.DATABASE_URL !== 'postgresql://user:password@host/dbname?sslmode=require';
}

export { CONFIG, isConfigured };
