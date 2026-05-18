import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * AUTH CONTEXT
 * Provides login/logout state to the entire app.
 * Uses localStorage so the user stays logged in after page refresh.
 *
 * FIXED: register() now stores the actual role the user selected,
 *        instead of always forcing 'Admin'.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // On app load, check if user was already logged in
  useEffect(() => {
    const saved = localStorage.getItem('ems_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('ems_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ems_user');
  };

  const register = (userData) => {
    const existing = JSON.parse(localStorage.getItem('ems_users') || '[]');
    // FIX: use the role from userData instead of hardcoding 'Admin'
    const newUser = {
      ...userData,
      id: Date.now(),
      role: userData.role || 'Employee',
    };
    existing.push(newUser);
    localStorage.setItem('ems_users', JSON.stringify(existing));
    return newUser;
  };

  const getUsers = () => {
    const defaults = [
      {
        id: 1,
        name: 'Admin User',
        email: 'admin@ems.com',
        password: 'Admin@123',
        role: 'Super Admin',
      },
    ];
    const saved = JSON.parse(localStorage.getItem('ems_users') || '[]');
    return [...defaults, ...saved];
  };

  // Helper: check if the current user has admin-level access
  const isAdmin = () => {
    if (!user) return false;
    return ['Super Admin', 'Admin', 'HR Manager', 'Department Head'].includes(user.role);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, getUsers, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
