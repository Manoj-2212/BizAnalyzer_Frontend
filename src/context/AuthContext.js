import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react';
import { SESSION_KEYS } from 'api/axios';
import { clearApiCache } from 'hooks/useApi';

const AuthContext = createContext();

const readSession = () => {
  const [token, username, role] = SESSION_KEYS.map(k => localStorage.getItem(k));
  return token && username ? { token, username, role } : null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readSession);

  const login = (data) => {
    SESSION_KEYS.forEach(k => localStorage.setItem(k, data[k]));
    setUser(readSession());
  };

  const logout = useCallback(() => {
    clearApiCache();
    sessionStorage.removeItem('chat');
    SESSION_KEYS.forEach(k => localStorage.removeItem(k));
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener('session-expired', logout);
    return () => window.removeEventListener('session-expired', logout);
  }, [logout]);

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAdmin: user?.role === 'ADMIN'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
