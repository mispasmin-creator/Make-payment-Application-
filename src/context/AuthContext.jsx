import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Restore session from localStorage
    const savedUser = localStorage.getItem('pms_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('pms_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.login(username, password);
      if (res.success && res.user) {
        setUser(res.user);
        localStorage.setItem('pms_user', JSON.stringify(res.user));
        return { success: true };
      } else {
        setError(res.error || "Login failed");
        return { success: false, error: res.error || "Login failed" };
      }
    } catch (e) {
      setError(e.message || "An error occurred");
      return { success: false, error: e.message || "An error occurred" };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pms_user');
  };

  // RBAC Permission Check Helpers
  const canPerformAction = (action, payment = null) => {
    if (!user) return false;
    const role = (user.role || user.Role || '').toLowerCase();

    // Admin has super powers
    if (role === 'admin') return true;

    switch (action) {
      case 'create_payment':
        return role === 'maker';
      
      case 'edit_payment':
        // Maker can edit only if payment is Draft or Rejected
        if (role !== 'maker') return false;
        if (!payment) return true;
        return payment.Status === 'Draft' || payment.Status === 'No' || payment.Status === 'Rejected';

      case 'delete_payment':
        // Maker can delete only if payment is Draft
        if (role !== 'maker') return false;
        if (!payment) return true;
        return payment.Status === 'Draft' || payment.Status === 'No';

      case 'check_payment':
        // Checker can review only if status is Submitted
        if (role !== 'checker') return false;
        if (!payment) return true;
        return payment.Status === 'Submitted' || payment.Status === 'Yes';

      case 'approve_payment':
        // Approver can review only if status is Checker Review
        if (role !== 'approver') return false;
        if (!payment) return true;
        return payment.Status === 'Checker Review';

      case 'process_payment':
        // Finance can complete payment only if status is Approver Review
        if (role !== 'finance') return false;
        if (!payment) return true;
        return payment.Status === 'Approver Review';

      case 'view_masters':
        return ['admin', 'maker', 'checker', 'approver', 'finance'].includes(role);

      case 'manage_masters':
        return role === 'admin';

      case 'view_settings':
        return ['admin'].includes(role);

      default:
        return false;
    }
  };

  const isRole = (roles) => {
    if (!user) return false;
    const userRole = (user.role || user.Role || '').toLowerCase();
    if (Array.isArray(roles)) {
      return roles.map(r => r.toLowerCase()).includes(userRole);
    }
    return userRole === roles.toLowerCase();
  };

  const hasPageAccess = (pageName) => {
    if (!user) return false;
    const role = (user.role || user.Role || '').toLowerCase();
    if (role === 'admin') return true;

    const pagesList = user.pages || user.Pages || '';
    if (!pagesList) return false;
    return pagesList.split(',').map(p => p.trim().toLowerCase()).includes(pageName.toLowerCase());
  };

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    canPerformAction,
    isRole,
    hasPageAccess
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
