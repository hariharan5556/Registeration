// Supabase client setup
import { createClient } from '@supabase/supabase-js';

// TODO: Replace with your Supabase project credentials
const SUPABASE_URL = 'https://wtduvtwxcbmlyklhxnwf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind0ZHV2dHd4Y2JtbHlrbGh4bndmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzMTAxNzgsImV4cCI6MjA4MTg4NjE3OH0.XW90Z39FIYRKdlVlohPwgh2QMHMXe34EpdaOgaShxTs';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Install Supabase client library
// npm install @supabase/supabase-js
