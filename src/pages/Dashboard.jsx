import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, Coins, FileText, CheckCircle2, Clock, XCircle, 
  ArrowUpRight, ListTodo, Activity, Calendar, Sparkles, ChevronRight,
  PlusCircle, FileSpreadsheet, Landmark, Users, ArrowDownRight
} from 'lucide-react';
import { formatCurrency } from '../utils/helpers';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';

const STATUS_CONFIGS = {
  'Draft': { label: 'Draft Requests', color: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800', progressColor: 'bg-slate-400 dark:bg-slate-500' },
  'Submitted': { label: 'Submitted / Maker Review', color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20', progressColor: 'bg-blue-500' },
  'Checker Review': { label: 'Checker Review Pending', color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/20', progressColor: 'bg-cyan-500' },
  'Channel Funded': { label: 'Channel Funded', color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20', progressColor: 'bg-amber-500' },
  'Approved': { label: 'Approved & Ready to Post', color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20', progressColor: 'bg-indigo-500' },
  'Posted': { label: 'Posted & Ready to Disburse', color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/20', progressColor: 'bg-purple-500' },
  'Payment Completed': { label: 'Payment Completed', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20', progressColor: 'bg-emerald-500' },
  'Rejected': { label: 'Requests Rejected', color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/20', progressColor: 'bg-rose-500' }
};

export const Dashboard = () => {
  const { payments, activities, loading } = useData();
  const { user, canPerformAction } = useAuth();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    let totalCount = 0;
    let totalAmt = 0;
    let pendingCount = 0;
    let pendingAmt = 0;
    let completedCount = 0;
    let completedAmt = 0;
    let rejectedCount = 0;
    let rejectedAmt = 0;

    payments.forEach(p => {
      const amt = Number(p.Amount) || 0;
      totalCount++;
      totalAmt += amt;

      if (p.Status === 'Payment Completed') {
        completedCount++;
        completedAmt += amt;
      } else if (p.Status === 'Rejected') {
        rejectedCount++;
        rejectedAmt += amt;
      } else {
        pendingCount++;
        pendingAmt += amt;
      }
    });

    return {
      totalCount,
      totalAmt,
      pendingCount,
      pendingAmt,
      completedCount,
      completedAmt,
      rejectedCount,
      rejectedAmt
    };
  }, [payments]);

  // Aggregate status breakdowns
  const statusStats = useMemo(() => {
    const stats = {};
    // Pre-initialize keys
    Object.keys(STATUS_CONFIGS).forEach(key => {
      stats[key] = { count: 0, amount: 0 };
    });

    let maxAmount = 1;
    payments.forEach(p => {
      const status = p.Status || 'Submitted';
      const amt = Number(p.Amount) || 0;
      
      if (!stats[status]) {
        stats[status] = { count: 0, amount: 0 };
      }
      stats[status].count++;
      stats[status].amount += amt;
    });

    Object.values(stats).forEach(val => {
      if (val.amount > maxAmount) {
        maxAmount = val.amount;
      }
    });

    return { stats, maxAmount };
  }, [payments]);

  // Aggregate payment volume per FMS category for chart
  const chartData = useMemo(() => {
    const categoryMap = {};
    payments.forEach(p => {
      const cat = p["FMS Name"] || 'Other';
      const amt = Number(p.Amount) || 0;
      categoryMap[cat] = (categoryMap[cat] || 0) + amt;
    });

    return Object.keys(categoryMap).map(cat => ({
      name: cat,
      amount: categoryMap[cat]
    })).slice(0, 8); // Top 8 categories
  }, [payments]);

  // Generate dynamic date string
  const todayDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }, []);

  // Determine Activity Marker Styles based on event description
  const getActivityStyle = (action) => {
    const text = action?.toLowerCase() || '';
    if (text.includes('approve')) {
      return {
        icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />,
        container: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/30'
      };
    }
    if (text.includes('reject') || text.includes('decline')) {
      return {
        icon: <XCircle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />,
        container: 'bg-rose-50 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/30'
      };
    }
    if (text.includes('create') || text.includes('submit') || text.includes('initiate')) {
      return {
        icon: <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />,
        container: 'bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/30'
      };
    }
    if (text.includes('pay') || text.includes('fund') || text.includes('disburse')) {
      return {
        icon: <Coins className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />,
        container: 'bg-purple-50 border-purple-200 dark:bg-purple-950/20 dark:border-purple-900/30'
      };
    }
    return {
      icon: <Activity className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />,
      container: 'bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700/60'
    };
  };

  const userRole = user?.role || user?.Role || 'Viewer';

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-3">
        <div className="relative">
          <div className="h-10 w-10 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin"></div>
          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-4 text-blue-500 animate-pulse" />
        </div>
        <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">Parsing live ledger details...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in text-sm">
      
      {/* Welcome Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-6 shadow-lg relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-6 border border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-700/20 via-indigo-750/15 to-slate-900 pointer-events-none" />
        <div className="absolute -right-16 -top-16 w-48 h-48 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
        
        <div className="relative z-10 space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="bg-blue-500/10 border border-blue-500/30 rounded-md p-1">
              <Sparkles className="h-4.5 w-4.5 text-blue-400" />
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">PMMPL Payments Hub</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Welcome Back, {user?.name || user?.Name || 'User'}!
          </h1>
          <p className="text-xs text-slate-350 leading-relaxed font-normal">
            Your workspace context: <span className="text-blue-400 font-semibold uppercase">{userRole} Portal</span>. 
            There are currently <strong className="text-white">{metrics.pendingCount}</strong> payment requests awaiting processing in the workspace pipeline.
          </p>
        </div>

        <div className="relative z-10 flex flex-col items-start md:items-end gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/15 rounded-full border border-blue-500/25 text-blue-300 font-bold uppercase tracking-wider text-[10px]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Vitals: Online
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <Calendar className="h-4 w-4 text-blue-400" />
            <span className="font-medium text-[11px]">{todayDate}</span>
          </div>
        </div>
      </div>

      {/* Grid: 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Volume */}
        <div className="group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between min-h-[125px] hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/5 hover:border-blue-500/30 dark:hover:border-blue-500/30 transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500 dark:bg-blue-600 rounded-l-xl" />
          <div className="flex justify-between items-start pl-2">
            <span className="font-bold text-[10px] uppercase text-slate-400 dark:text-slate-500 tracking-wider">Total Ledger Volume</span>
            <div className="p-2 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-lg">
              <Coins className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4 pl-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">{formatCurrency(metrics.totalAmt)}</h2>
            <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 font-semibold">
              <ArrowUpRight className="h-3.5 w-3.5 text-blue-500" />
              <span>{metrics.totalCount} active items processed</span>
            </div>
          </div>
        </div>

        {/* Card 2: Pending processing */}
        <div className="group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between min-h-[125px] hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/5 hover:border-amber-500/30 dark:hover:border-amber-500/30 transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500 dark:bg-amber-600 rounded-l-xl" />
          <div className="flex justify-between items-start pl-2">
            <span className="font-bold text-[10px] uppercase text-slate-400 dark:text-slate-500 tracking-wider">Awaiting Verification</span>
            <div className="p-2 bg-amber-50 dark:bg-amber-955/25 text-amber-600 dark:text-amber-400 rounded-lg">
              <Clock className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4 pl-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">{formatCurrency(metrics.pendingAmt)}</h2>
            <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 font-semibold">
              <Activity className="h-3.5 w-3.5 text-amber-500" />
              <span>{metrics.pendingCount} indents in progress</span>
            </div>
          </div>
        </div>

        {/* Card 3: Completed */}
        <div className="group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between min-h-[125px] hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/5 hover:border-emerald-500/30 dark:hover:border-emerald-500/30 transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500 dark:bg-emerald-600 rounded-l-xl" />
          <div className="flex justify-between items-start pl-2">
            <span className="font-bold text-[10px] uppercase text-slate-400 dark:text-slate-500 tracking-wider">Disbursed Volume</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4 pl-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">{formatCurrency(metrics.completedAmt)}</h2>
            <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 font-semibold">
              <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
              <span>{metrics.completedCount} successful payouts</span>
            </div>
          </div>
        </div>

        {/* Card 4: Rejected */}
        <div className="group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between min-h-[125px] hover:-translate-y-1 hover:shadow-lg hover:shadow-rose-500/5 hover:border-rose-500/30 dark:hover:border-rose-500/30 transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500 dark:bg-rose-600 rounded-l-xl" />
          <div className="flex justify-between items-start pl-2">
            <span className="font-bold text-[10px] uppercase text-slate-400 dark:text-slate-500 tracking-wider">Requests Declined</span>
            <div className="p-2 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 rounded-lg">
              <XCircle className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-4 pl-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">{formatCurrency(metrics.rejectedAmt)}</h2>
            <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 font-semibold">
              <ArrowDownRight className="h-3.5 w-3.5 text-rose-500" />
              <span>{metrics.rejectedCount} items declined/returned</span>
            </div>
          </div>
        </div>

      </div>

      {/* Row: Chart + Status Pipeline Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Split Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 text-sm">
              <TrendingUp className="h-4.5 w-4.5 text-blue-600" />
              Category Disbursement Split (INR)
            </h3>
            <span className="text-[10px] px-2 py-0.5 font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 rounded-md">
              Top 8 Allocation Pools
            </span>
          </div>
          
          <div className="flex-1 min-h-[260px] flex items-center justify-center">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center italic text-slate-400 dark:text-slate-600 text-xs">
                No ledger records available to plot charts.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} margin={{ top: 15, right: 10, left: -5, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barColorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.95}/>
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.35}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <Tooltip 
                    formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Amount Allocation']}
                    contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                  />
                  <Bar dataKey="amount" fill="url(#barColorGradient)" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Status Distribution Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 text-sm">
              <ListTodo className="h-4.5 w-4.5 text-amber-500" />
              Workflow Pipeline
            </h3>
            <span className="text-[10px] text-slate-400 font-medium">By Status</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1 max-h-[260px] custom-scrollbar">
            {Object.keys(STATUS_CONFIGS).map(statusKey => {
              const config = STATUS_CONFIGS[statusKey];
              const stat = statusStats.stats[statusKey] || { count: 0, amount: 0 };
              const percent = statusStats.maxAmount > 0 
                ? (stat.amount / statusStats.maxAmount) * 100 
                : 0;

              return (
                <div key={statusKey} className="space-y-1.5 group">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide leading-none ${config.color}`}>
                        {config.label}
                      </span>
                    </div>
                    <span className="text-slate-400 font-semibold text-[10px]">
                      {stat.count} {stat.count === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    {/* Visual Progress Bar */}
                    <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${config.progressColor}`}
                        style={{ width: `${Math.max(percent, stat.amount > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                    {/* Value */}
                    <span className="font-bold text-slate-700 dark:text-slate-350 text-[11px] min-w-[70px] text-right">
                      {formatCurrency(stat.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Row: Recent Activities + Contextual Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Activities */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 text-sm">
              <Activity className="h-4.5 w-4.5 text-indigo-500" />
              Recent Actions Log
            </h3>
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Live Logs</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 max-h-[300px] custom-scrollbar">
            {activities.length === 0 ? (
              <div className="h-32 flex items-center justify-center italic text-slate-400 text-xs">
                No actions logged in current session.
              </div>
            ) : (
              activities.slice(0, 8).map((act) => {
                const style = getActivityStyle(act.Action);
                return (
                  <div key={act.id} className="group relative pl-6 border-l-2 border-slate-100 dark:border-slate-800 py-0.5 hover:bg-slate-50/50 dark:hover:bg-slate-850/30 p-2 -mx-2 rounded-lg transition-all duration-200">
                    <div className={`absolute top-2 -left-[9px] h-4 w-4 rounded-full border flex items-center justify-center ${style.container} transition-transform group-hover:scale-105 shadow-sm`}>
                      {style.icon}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                      <p className="font-bold text-slate-800 dark:text-slate-250 text-xs">
                        {act.Action}
                      </p>
                      <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap self-start sm:self-auto bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 border border-slate-100 dark:border-slate-700/60 rounded">
                        {new Date(act.Timestamp).toLocaleDateString()} {new Date(act.Timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                      {act.Details}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-500" />
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wide">
                        By {act.Name} ({act.Role})
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Contextual Quick Actions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 text-sm">
                <Sparkles className="h-4.5 w-4.5 text-blue-500" />
                Workflow Console
              </h3>
              <span className="text-[10px] px-1.5 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded uppercase font-bold tracking-wide">
                {userRole}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-slate-500 dark:text-slate-400 text-xs leading-normal">
                Quick actions based on your authorization level. Select a shortcut module to manage payments.
              </p>

              <div className="grid grid-cols-1 gap-2 pt-2">
                {/* Create Payment shortcut */}
                {canPerformAction('create_payment') && (
                  <button 
                    onClick={() => navigate('/payment-creation')}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg border border-blue-100 dark:border-blue-900/30 bg-blue-50/20 dark:bg-blue-950/10 hover:bg-blue-50 dark:hover:bg-blue-955/35 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all font-semibold text-xs text-left"
                  >
                    <div className="flex items-center gap-2">
                      <PlusCircle className="h-4 w-4 text-blue-500" />
                      <span>Create New Invoice Draft</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                )}

                {/* Channel Funding shortcut */}
                {['admin', 'finance'].includes(userRole.toLowerCase()) && (
                  <button 
                    onClick={() => navigate('/channel-funding')}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 hover:bg-slate-100/50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all font-semibold text-xs text-left"
                  >
                    <div className="flex items-center gap-2">
                      <Coins className="h-4 w-4 text-amber-500" />
                      <span>Adjust Channel Funding</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                )}

                {/* Approval queue shortcut */}
                {['admin', 'checker', 'approver'].includes(userRole.toLowerCase()) && (
                  <button 
                    onClick={() => navigate('/payment-approval')}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg border border-indigo-100 dark:border-indigo-900/30 bg-indigo-50/20 dark:bg-indigo-950/10 hover:bg-indigo-50 dark:hover:bg-indigo-955/35 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all font-semibold text-xs text-left"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-indigo-550" />
                      <span>Go to Approval Queue</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                )}

                {/* Posting shortcut */}
                {['admin', 'finance'].includes(userRole.toLowerCase()) && (
                  <button 
                    onClick={() => navigate('/posting')}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 hover:bg-slate-100/50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all font-semibold text-xs text-left"
                  >
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                      <span>Post Pending Invoices</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                )}

                {/* Make Payment shortcut */}
                {['admin', 'finance'].includes(userRole.toLowerCase()) && (
                  <button 
                    onClick={() => navigate('/make-payment')}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 hover:bg-slate-100/50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all font-semibold text-xs text-left"
                  >
                    <div className="flex items-center gap-2">
                      <Landmark className="h-4 w-4 text-purple-500" />
                      <span>Execute Bank Payouts</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                )}

                {/* User management shortcut */}
                {['admin'].includes(userRole.toLowerCase()) && (
                  <button 
                    onClick={() => navigate('/user-management')}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 hover:bg-slate-100/50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all font-semibold text-xs text-left"
                  >
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-slate-550" />
                      <span>Manage ERP Accounts</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-150 dark:border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              PMMPL Finance ERP Hub • v1.1.0
            </span>
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
