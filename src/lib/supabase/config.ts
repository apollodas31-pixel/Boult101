// You can set your Supabase credentials here if you don't want to use environment variables
// This is for development only - in production, use proper environment variables

// Replace these values with your actual Supabase credentials
export const SUPABASE_CONFIG = {
  url: import.meta.env.VITE_SUPABASE_URL || 'https://your-project-id.supabase.co',
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key',
};

// Set this to true to use the values from this file instead of environment variables 