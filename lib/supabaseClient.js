import { createClient } from '@supabase/supabase-js';

// Read from public env vars (safe to expose — the database is protected by RLS).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (typeof window !== 'undefined' && (!url || !anonKey)) {
  // Helpful nudge during local dev if .env.local isn't set up yet.
  // eslint-disable-next-line no-console
  console.warn(
    '[Supabase] Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY. ' +
      'Copy .env.local.example to .env.local and fill in your project values.'
  );
}

// Placeholder fallbacks let `next build` prerender without crashing when env is
// absent (e.g. CI). At runtime the real values must be present for data/auth to work.
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key'
);

export const hasSupabaseEnv = Boolean(url && anonKey);
