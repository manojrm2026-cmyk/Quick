import { getSupabaseAdmin } from './supabaseAdmin.js';

export async function requireAuthenticatedUser(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return { error: 'Missing authorization token.', status: 401 };
  }

  const supabaseAdmin = getSupabaseAdmin();
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user) {
    return { error: 'Invalid or expired session. Please sign in again.', status: 401 };
  }

  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('id, role, is_active, full_name, email, phone')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profile && profile.is_active === false) {
    return { error: 'Your account is deactivated. Contact customer support.', status: 403 };
  }

  return { user: data.user, profile, supabaseAdmin };
}
