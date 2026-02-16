/**
 * SUPABASE CONFIGURATION
 * 
 * Setup Instructions:
 * 1. Go to https://supabase.com and create a free account
 * 2. Create a new project
 * 3. Go to Project Settings > API
 * 4. Copy your project URL and anon/public key
 * 5. Replace the placeholders below with your actual credentials
 */

// ============================================================================
// CONFIGURATION - REPLACE WITH YOUR SUPABASE CREDENTIALS
// ============================================================================

const SUPABASE_URL = 'https://oamfzdndnwptajdnubpn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hbWZ6ZG5kbndwdGFqZG51YnBuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyMTU0MjYsImV4cCI6MjA4Njc5MTQyNn0.5eWM5xIXOi_1zAuvB88Khx45wxEEj5zE6e7oBk73_d0';

// Example:
// const SUPABASE_URL = 'https://abcdefghijk.supabase.co';
// const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';

// ============================================================================
// SUPABASE CLIENT INITIALIZATION
// ============================================================================

// Check if credentials are configured
if (SUPABASE_URL === 'YOUR_SUPABASE_URL_HERE' || SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY_HERE') {
    console.error('⚠️ SUPABASE NOT CONFIGURED');
    console.error('Please update js/config.js with your Supabase credentials.');
    console.error('Visit https://supabase.com to create a free account and get your credentials.');
}

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Check if Supabase is configured
 */
function isSupabaseConfigured() {
    return SUPABASE_URL !== 'YOUR_SUPABASE_URL_HERE' &&
        SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY_HERE';
}

/**
 * Get Supabase client instance
 */
function getSupabase() {
    if (!isSupabaseConfigured()) {
        throw new Error('Supabase is not configured. Please update config.js with your credentials.');
    }
    return supabase;
}

// ============================================================================
// EXPORT
// ============================================================================

// Make available globally
window.supabaseClient = supabase;
window.isSupabaseConfigured = isSupabaseConfigured;
window.getSupabase = getSupabase;

console.log('✅ Supabase config loaded');
