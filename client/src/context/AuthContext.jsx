import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { fetchCurrentUser, loginUser, registerUser } from '../api/authApi';
import { registerUnauthorizedHandler, TOKEN_STORAGE_KEY } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearSession();
      toast.error('Session expired. Please log in again.', { toastId: 'session-expired' });
    });
  }, [clearSession]);

  // Restore session on initial mount only when a stored token exists without user data
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!storedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await fetchCurrentUser();
        if (active) {
          setUser(res.user);
        }
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401) {
          if (active) clearSession();
        } else {
          // Retry once on transient serverless cold-start or network error
          try {
            await new Promise((resolve) => setTimeout(resolve, 600));
            const retryRes = await fetchCurrentUser();
            if (active) {
              setUser(retryRes.user);
            }
          } catch (retryErr) {
            if (active) {
              if (retryErr?.response?.status === 401) {
                clearSession();
              } else {
                setUser(null);
                toast.error('Could not reach server. Please refresh to try again.', {
                  toastId: 'session-restore-network-error',
                });
              }
            }
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const res = await loginUser(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await registerUser(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    toast.info('Logged out successfully.');
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
