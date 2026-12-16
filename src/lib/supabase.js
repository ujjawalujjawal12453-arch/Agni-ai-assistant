import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const publicKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const supabase = url && publicKey
  ? createClient(url, publicKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const isCloudConfigured = Boolean(supabase);

export async function signInAsGuest() {
  if (!supabase) return { cloud: false };
  const { data: { session } } = await supabase.auth.getSession();
  if (session) return { cloud: true, user: session.user };
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return { cloud: true, user: data.user };
}

export async function signInWithGoogle() {
  if (!supabase) throw new Error('Connect Supabase to enable Google sign-in.');
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (error) throw error;
}

export async function recordPresence(level = 1) {
  if (!supabase) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('player_presence').upsert({
    user_id: user.id,
    current_level: level,
    last_seen_at: new Date().toISOString(),
  }, { onConflict: 'user_id' });
}

export async function recordGameEvent(eventType, { level = null, coinDelta = 0, metadata = {} } = {}) {
  if (!supabase) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('player_events').insert({
    user_id: user.id,
    event_type: eventType,
    level_id: level,
    // Browser events are telemetry only; authoritative coin changes must use a trusted server function.
    coin_delta: 0,
    metadata,
  });
}

export async function recordPwaInstall() {
  if (!supabase) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('app_installs').upsert({ user_id: user.id, platform: 'web' }, { onConflict: 'user_id,platform' });
  await recordGameEvent('pwa_install', { metadata: { platform: 'web' } });
}

export async function fetchAdminMetrics() {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('get_admin_dashboard');
  if (error) return null;
  return data;
}
