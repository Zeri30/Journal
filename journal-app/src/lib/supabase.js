import { createClient } from '@supabase/supabase-js'

// Temporarily pasting the keys directly to test
const supabaseUrl = 'https://nkumiiqyqdcsiozilcvs.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rdW1paXF5cWRjc2lvemlsY3ZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3ODU4ODAsImV4cCI6MjA5MzM2MTg4MH0.DUV_sjC2XV8bZ_cUmcLpOZIlIeAT1k5cZwwF5qIPyE0'

export const supabase = createClient(supabaseUrl, supabaseKey)