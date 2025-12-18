import { createContext, useContext, useState, useEffect } from 'react';

// Create authentication context
const AuthContext = createContext(null);

// Auth Provider - wraps entire app to provide auth state
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);      // Current logged-in user
  const [loading, setLoading] = useState(true); // Initial load state

  // On mount: restore user from localStorage if exists
  useEffect(() => {
    const savedUser = localStorage.getItem('roadsense_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    setLoading(false);
  }, []);

  // Login: save user to state and localStorage
  const login = (email, password, role = 'driver') => {
    const userData = { email, role, loggedInAt: new Date().toISOString() };
    setUser(userData);
    localStorage.setItem('roadsense_user', JSON.stringify(userData));
    return userData;
  };

  // Register: same as login (demo simulation)
  const register = (email, password, role = 'driver') => {
    const userData = { email, role, loggedInAt: new Date().toISOString() };
    setUser(userData);
    localStorage.setItem('roadsense_user', JSON.stringify(userData));
    return userData;
  };

  // Logout: clear user state and localStorage
  const logout = () => {
    setUser(null);
    localStorage.removeItem('roadsense_user');
  };

  // Role checkers
  const isAdmin = () => user?.role === 'admin';
  const isDriver = () => user?.role === 'driver';

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAdmin, isDriver, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
