import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return client;
}

export async function uploadMediaToSupabase(
  file: File,
  folder: 'images' | 'videos' | 'pdfs' = 'images',
): Promise<string> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase is not configured');
  const fallbackExt = folder === 'videos' ? 'mp4' : folder === 'pdfs' ? 'pdf' : 'webp';
  const ext = file.name.split('.').pop()?.toLowerCase() || fallbackExt;
  const safeName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40);
  const path = `${folder}/${Date.now()}-${safeName}.${ext}`;
  const { error } = await sb.storage.from('ewt-media').upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw error;
  const { data } = sb.storage.from('ewt-media').getPublicUrl(path);
  return data.publicUrl;
}
