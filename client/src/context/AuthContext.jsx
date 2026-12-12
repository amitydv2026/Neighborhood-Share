import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

/** Decode a JWT payload without verifying the signature (client-side only). */
const getTokenExpiry = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp ? payload.exp * 1000 : null; // convert to ms
  } catch {
    return null;
  }
};

const isTokenExpired = (token) => {
  const expiry = getTokenExpiry(token);
  if (!expiry) return true;
  return Date.now() >= expiry;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('ns_user');
      const storedToken = localStorage.getItem('ns_token');

      if (storedUser && storedToken) {
        // Clear session immediately if token has already expired
        if (isTokenExpired(storedToken)) {
          localStorage.removeItem('ns_user');
          localStorage.removeItem('ns_token');
        } else {
          setUser(JSON.parse(storedUser));
        }
      }
    } catch {
      // Malformed localStorage data — clear everything and start fresh
      localStorage.removeItem('ns_user');
      localStorage.removeItem('ns_token');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (userData, authToken) => {
    setUser(userData);
    localStorage.setItem('ns_user', JSON.stringify(userData));
    localStorage.setItem('ns_token', authToken);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ns_user');
    localStorage.removeItem('ns_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
