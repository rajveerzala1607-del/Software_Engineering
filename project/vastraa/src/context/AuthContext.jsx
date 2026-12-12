import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  subscribeToAuth,
  signInWithEmail,
  signInWithGoogle,
  registerUser,
  signInAdmin,
  signOutUser,
  resendVerificationEmail,
  reloadCurrentUser,
  sendPasswordReset,
  updateUserProfile,
  changeUserPassword,
} from '../services/authService';
import { isFirebaseConfigured } from '../config/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToAuth((resolvedUser) => {
      setUser(resolvedUser);
      setLoading(false);
    });
    return () => unsub && unsub();
  }, []);

  const signIn = async (credentials) => {
    const loggedIn = await signInWithEmail(credentials);
    setUser(loggedIn);
    return loggedIn;
  };

  const signInGoogle = async (options) => {
    const loggedIn = await signInWithGoogle(options);
    setUser(loggedIn);
    return loggedIn;
  };

  const register = async (details) => {
    const created = await registerUser(details);
    setUser(created);
    return created;
  };

  const adminSignIn = async (credentials) => {
    const adminSession = await signInAdmin(credentials);
    setUser(adminSession);
    return adminSession;
  };

  const refreshUser = useCallback(async () => {
    const updated = await reloadCurrentUser();
    setUser(updated);
    return updated;
  }, []);

  const updateProfileDetails = async (updates) => {
    const updated = await updateUserProfile(updates);
    setUser(updated);
    return updated;
  };

  const signOut = async () => {
    await signOutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: Boolean(user?.isAdmin),
        isFirebaseConfigured,
        signIn,
        signInGoogle,
        register,
        adminSignIn,
        signOut,
        resendVerificationEmail,
        refreshUser,
        sendPasswordReset,
        updateProfileDetails,
        changePassword: changeUserPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
