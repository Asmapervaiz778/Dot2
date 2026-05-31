import { useAuthContext } from '../context/AuthContext';

const useAuth = () => {
  const {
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
  } = useAuthContext();

  return {
    user,
    loading,
    signOut,
    role,
    profile,
    setRole,
    refreshProfile,
    isAuthenticated: !!user,
    isAdmin,
    isManager,
    isMember,
    isAdminOrManager,
  };
};

export default useAuth;