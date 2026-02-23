import { createClient } from '@supabase/supabase-js';

// Limpa a URL para evitar erros de trailing slash ou espaços
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/$/, '');
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

if (!supabaseUrl || supabaseUrl.includes('placeholder')) {
    console.warn("⚠️ Atenção: NEXT_PUBLIC_SUPABASE_URL não configurada no .env.local");
}
if (!supabaseAnonKey || supabaseAnonKey === 'placeholder') {
    console.warn("⚠️ Atenção: NEXT_PUBLIC_SUPABASE_ANON_KEY não configurada no .env.local");
}

export const supabase = createClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder'
);
