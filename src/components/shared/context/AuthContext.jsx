import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { fetchUserProfile, updateUserProfile } from '../../../services/userService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncProfile = async (sessionUser) => {
    if (!sessionUser) {
      setProfile(null);
      return null;
    }

    await updateUserProfile(sessionUser.id, {
      full_name: sessionUser.user_metadata?.full_name || sessionUser.email,
      avatar_url: sessionUser.user_metadata?.avatar_url,
    });

    const { data: existingProfile } = await fetchUserProfile(sessionUser.id);
    setProfile(existingProfile || null);
    return existingProfile || null;
  };

  useEffect(() => {
    let cancelled = false;

    const initAuth = async () => {
      const failSafe = setTimeout(() => {
        if (!cancelled) {
          console.warn('Auth init took too long; showing app anyway.');
          setLoading(false);
        }
      }, 12000);

      try {
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        const sessionUser = data.session?.user ?? null;
        setUser(sessionUser);

        if (!sessionUser) {
          setProfile(null);
        }
        if (sessionUser) {
          void syncProfile(sessionUser).catch((error) => {
            console.error('Profile sync failed on init:', error);
          });
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
      } finally {
        clearTimeout(failSafe);
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initAuth();

    const { data } = supabase.auth.onAuthStateChange(async (_, session) => {
      if (cancelled) return;
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);

      if (!sessionUser) {
        setProfile(null);
      } else {
        void syncProfile(sessionUser).catch((error) => {
          console.error('Profile sync failed on auth change:', error);
        });
      }

      setLoading(false);
    });

    return () => {
      cancelled = true;
      data?.subscription?.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  const role =
    profile?.role ||
    profile?.app_role ||
    user?.user_metadata?.app_role ||
    user?.user_metadata?.role ||
    'member';

  // Role check helpers
  const isAdmin = () => role === 'admin';
  const isManager = () => role === 'manager';
  const isMember = () => role === 'member';
  const isAdminOrManager = () => role === 'admin' || role === 'manager';

  const setRole = async (nextRole) => {
    if (!user) return { error: new Error('No authenticated user') };
    const { error } = await updateUserProfile(user.id, {
      role: nextRole,
      app_role: nextRole,
    });
    if (error) return { error };

    setProfile((prev) => ({
      ...(prev || {}),
      id: user.id,
      role: nextRole,
      app_role: nextRole,
    }));
    return { error: null };
  };

  const refreshProfile = async () => {
    if (!user?.id) return;
    const { data } = await fetchUserProfile(user.id);
    setProfile(data || null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signOut,
        role,
        profile,
        setRole,
        refreshProfile,
        isAdmin,
        isManager,
        isMember,
        isAdminOrManager,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
};