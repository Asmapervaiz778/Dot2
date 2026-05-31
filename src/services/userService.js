import { supabase } from '../lib/supabaseClient';

export const fetchUserProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return { data, error };
};

export const updateUserProfile = async (userId, updates) => {
  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: userId, ...updates });
  return { data, error };
};

/** Fetch all workspace members for assignment dropdowns */
export const getWorkspaceMembers = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, app_role')
    .order('full_name', { ascending: true });
  return { data, error };
};