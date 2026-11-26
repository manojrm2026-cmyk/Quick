import { supabase, isSupabaseConfigured } from '../config/supabase';

export async function fetchProfile(userId) {
  if (!isSupabaseConfigured || !userId) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateProfile(userId, updates) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const payload = {
    full_name: updates.full_name?.trim() || '',
    phone: updates.phone?.trim() || '',
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchAddresses(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveAddress(userId, address) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  if (address.is_default) {
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId);
  }

  const payload = {
    user_id: userId,
    label: address.label || 'Home',
    full_name: address.full_name.trim(),
    phone: address.phone.trim(),
    house_number: address.house_number.trim(),
    area: address.area.trim(),
    city: address.city.trim(),
    state: address.state.trim(),
    pincode: address.pincode.trim(),
    landmark: (address.landmark || '').trim(),
    is_default: Boolean(address.is_default),
    updated_at: new Date().toISOString(),
  };

  if (address.id) {
    const { data, error } = await supabase
      .from('addresses')
      .update(payload)
      .eq('id', address.id)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase.from('addresses').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function deleteAddress(userId, addressId) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId)
    .eq('user_id', userId);
  if (error) throw error;
}
