import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Layout } from './components/shared/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { CreatePayment } from './pages/CreatePayment';
import { ChannelFunding } from './pages/ChannelFunding';
import { PaymentApproval } from './pages/PaymentApproval';
import { Posting } from './pages/Posting';
import { MakePayment } from './pages/MakePayment';
import { UserManagement } from './pages/UserManagement';

// Route Guard for Protected Pages
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-slate-500">Loading system nodes...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Redirect / to /dashboard
const DefaultRoute = () => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  
  return <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <DataProvider>
          <Routes>
            
            {/* Guest Routes */}
            <Route path="/login" element={<Login />} />
            
            {/* Protected Routes redirect or map */}
            <Route path="/" element={<DefaultRoute />} />

            {/* Dashboard */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            
            {/* 1. Payment Creation */}
            <Route path="/payment-creation" element={
              <ProtectedRoute>
                <CreatePayment />
              </ProtectedRoute>
            } />
            
            {/* 2. Channel Funding */}
            <Route path="/channel-funding" element={
              <ProtectedRoute>
                <ChannelFunding />
              </ProtectedRoute>
            } />
            
            {/* 3. Payment Approval */}
            <Route path="/payment-approval" element={
              <ProtectedRoute>
                <PaymentApproval />
              </ProtectedRoute>
            } />
            
            {/* 4. Posting */}
            <Route path="/posting" element={
              <ProtectedRoute>
                <Posting />
              </ProtectedRoute>
            } />
            
            {/* 5. Make Payment */}
            <Route path="/make-payment" element={
              <ProtectedRoute>
                <MakePayment />
              </ProtectedRoute>
            } />

            {/* User Management */}
            <Route path="/user-management" element={
              <ProtectedRoute>
                <UserManagement />
              </ProtectedRoute>
            } />

            {/* 404 Catchall */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
