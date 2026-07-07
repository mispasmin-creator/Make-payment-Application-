import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CreditCard, Eye, EyeOff, Lock, User, AlertCircle } from 'lucide-react';
import { Spinner } from '../components/ui/Dialogs';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError('');

    const res = await login(username, password);
    if (res.success) {
      navigate('/');
    } else {
      setError(res.error || "Invalid username or password.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 transition-colors">
      
      {/* Container Card */}
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 shadow-xl shadow-slate-100/50 shrink-0">
        
        {/* Branding header */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/25 mb-3">
            <CreditCard className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-wide">PMMPL Payments</h1>
          <p className="text-xs text-slate-500 mt-1">Enterprise Payment Management System</p>
        </div>

        {/* Errors Alert */}
        {error && (
          <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded-lg flex gap-2.5 items-start text-xs fade-in">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Forms */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                placeholder="Enter username"
                disabled={loading}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-10 pr-10 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                placeholder="Enter password"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg text-sm shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all flex justify-center items-center gap-2 mt-6 active:scale-[0.98] disabled:opacity-65"
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner className="h-4 w-4 text-white" />
                <span>Authenticating Portal...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

      </div>
      
      {/* Footer copyright */}
      <span className="text-[10px] text-slate-400 mt-6 font-medium">
        © {new Date().getFullYear()} PMMPL Inc. All rights reserved.
      </span>

    </div>
  );
};

export default Login;
