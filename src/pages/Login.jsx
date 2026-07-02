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

  // Prefill credentials for easy testing
  const handleQuickLogin = (user, pass) => {
    setUsername(user);
    setPassword(pass);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 transition-colors">
      
      {/* Container Card */}
      <div className="w-full max-w-md bg-slate-800/50 backdrop-blur-md border border-slate-700/60 rounded-xl p-8 shadow-2xl shrink-0">
        
        {/* Branding header */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/25 mb-3">
            <CreditCard className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-wide">PMMPL Payments</h1>
          <p className="text-xs text-slate-400 mt-1">Enterprise Payment Management System</p>
        </div>

        {/* Errors Alert */}
        {error && (
          <div className="mb-4 bg-rose-950/20 border border-rose-900/30 text-rose-400 p-3 rounded-lg flex gap-2.5 items-start text-xs fade-in">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Forms */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-350">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950/40 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-900/20 outline-none transition-shadow"
                placeholder="Enter username"
                disabled={loading}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-355">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-550">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950/40 border border-slate-700 rounded-lg py-2 pl-10 pr-10 text-sm text-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-900/20 outline-none transition-shadow"
                placeholder="Enter password"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-400"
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

        {/* Demo Prefills Container */}
        <div className="mt-8 pt-6 border-t border-slate-700/60">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-3 text-center">
            Reviewer Demo Accounts
          </p>
          <div className="grid grid-cols-3 gap-2"> 
            {[
              { label: 'Maker', user: 'maker', pass: 'maker123', color: 'bg-sky-950/40 border-sky-900/30 text-sky-400 hover:bg-sky-900/20' },
              { label: 'Checker', user: 'checker', pass: 'checker123', color: 'bg-indigo-950/40 border-indigo-900/30 text-indigo-400 hover:bg-indigo-900/20' },
              { label: 'Approver', user: 'approver', pass: 'approver123', color: 'bg-purple-950/40 border-purple-900/30 text-purple-400 hover:bg-purple-900/20' },
              { label: 'Finance', user: 'finance', pass: 'finance123', color: 'bg-amber-950/40 border-amber-900/30 text-amber-400 hover:bg-amber-900/20' },
              { label: 'Admin', user: 'admin', pass: 'admin123', color: 'bg-emerald-950/40 border-emerald-900/30 text-emerald-400 hover:bg-emerald-900/20' },
              { label: 'Viewer', user: 'viewer', pass: 'viewer123', color: 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800' }
            ].map(demo => (
              <button
                key={demo.label}
                type="button"
                onClick={() => handleQuickLogin(demo.user, demo.pass)}
                className={`text-[10px] font-medium py-1 px-1.5 border rounded text-center transition-colors truncate ${demo.color}`}
                title={`User: ${demo.user} / Pass: ${demo.pass}`}
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>

      </div>
      
      {/* Footer copyright */}
      <span className="text-[10px] text-slate-500 mt-6 font-medium">
        © {new Date().getFullYear()} PMMPL Inc. All rights reserved.
      </span>

    </div>
  );
};
export default Login;
