import { supabase } from '../lib/supabaseClient';

export const signIn = async ({ email, password }) => {
  return await supabase.auth.signInWithPassword({ email, password });
};

export const signUp = async ({ email, password }) => {
  return await supabase.auth.signUp({ email, password });
};

export const signInWithProvider = async (provider) => {
  return await supabase.auth.signInWithOAuth({ provider });
};

export const signOut = async () => {
  return await supabase.auth.signOut();
};

export const getSession = async () => {
  return await supabase.auth.getSession();
};
