import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { 
  TrendingUp, Coins, FileText, CheckCircle2, Clock, XCircle, 
  ArrowUpRight, ListTodo, Activity
} from 'lucide-react';
import { formatCurrency } from '../utils/helpers';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';

export const Dashboard = () => {
  const { payments, activities, loading } = useData();
  const { user } = useAuth();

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

  if (loading) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-2">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="text-xs text-slate-400">Loading metrics analyzer...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in text-xs">
      
      {/* Welcome Banner */}
      <div className="bg-slate-900 text-white rounded-lg p-6 shadow-md relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-indigo-600/10 pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-xl font-bold flex items-center gap-2">
            Welcome Back, {user?.name || user?.Name || 'User'}!
          </h1>
          <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">
            Payment Management System analytics overview. Monitor capital flow and pending reviews.
          </p>
        </div>
        <div className="relative z-10 self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/20 rounded-full border border-blue-500/30 text-blue-300 font-bold uppercase tracking-wider text-[10px]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          System Status: Online
        </div>
      </div>

      {/* Grid: 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Volume */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-lg p-4.5 shadow-md flex flex-col justify-between min-h-[110px]">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full translate-x-8 -translate-y-8" />
          <div className="flex justify-between items-start">
            <span className="font-bold text-[10px] uppercase text-blue-100 tracking-wide">Total Volume</span>
            <div className="p-1.5 bg-white/10 rounded-md">
              <Coins className="h-4.5 w-4.5 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-lg font-extrabold tracking-tight">{formatCurrency(metrics.totalAmt)}</h2>
            <p className="text-[10px] text-blue-100 mt-1 font-semibold">{metrics.totalCount} Requests Invoiced</p>
          </div>
        </div>

        {/* Card 2: Pending processing */}
        <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-lg p-4.5 shadow-md flex flex-col justify-between min-h-[110px]">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full translate-x-8 -translate-y-8" />
          <div className="flex justify-between items-start">
            <span className="font-bold text-[10px] uppercase text-amber-100 tracking-wide">Pending Processing</span>
            <div className="p-1.5 bg-white/10 rounded-md">
              <Clock className="h-4.5 w-4.5 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-lg font-extrabold tracking-tight">{formatCurrency(metrics.pendingAmt)}</h2>
            <p className="text-[10px] text-amber-100 mt-1 font-semibold">{metrics.pendingCount} Review indents active</p>
          </div>
        </div>

        {/* Card 3: Completed */}
        <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-lg p-4.5 shadow-md flex flex-col justify-between min-h-[110px]">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full translate-x-8 -translate-y-8" />
          <div className="flex justify-between items-start">
            <span className="font-bold text-[10px] uppercase text-emerald-100 tracking-wide">Disbursed Volume</span>
            <div className="p-1.5 bg-white/10 rounded-md">
              <CheckCircle2 className="h-4.5 w-4.5 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-lg font-extrabold tracking-tight">{formatCurrency(metrics.completedAmt)}</h2>
            <p className="text-[10px] text-emerald-100 mt-1 font-semibold">{metrics.completedCount} Completed payouts</p>
          </div>
        </div>

        {/* Card 4: Rejected */}
        <div className="relative overflow-hidden bg-gradient-to-br from-rose-500 to-rose-600 text-white rounded-lg p-4.5 shadow-md flex flex-col justify-between min-h-[110px]">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full translate-x-8 -translate-y-8" />
          <div className="flex justify-between items-start">
            <span className="font-bold text-[10px] uppercase text-rose-100 tracking-wide">Rejected Requests</span>
            <div className="p-1.5 bg-white/10 rounded-md">
              <XCircle className="h-4.5 w-4.5 text-white" />
            </div>
          </div>
          <div className="mt-4">
            <h2 className="text-lg font-extrabold tracking-tight">{formatCurrency(metrics.rejectedAmt)}</h2>
            <p className="text-[10px] text-rose-100 mt-1 font-semibold">{metrics.rejectedCount} Requests declined</p>
          </div>
        </div>

      </div>

      {/* Columns: Charts & Activity logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Split Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b pb-3 mb-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 text-xs">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              Category Disbursement Split (INR)
            </h3>
          </div>
          
          <div className="flex-1 min-h-[220px]">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center italic text-slate-400">
                No ledger records available to plot charts.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <Tooltip 
                    formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Amount']}
                    contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                  />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b pb-3 mb-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 text-xs">
              <Activity className="h-4 w-4 text-indigo-500" />
              Recent Actions Log
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[220px]">
            {activities.length === 0 ? (
              <div className="h-full flex items-center justify-center italic text-slate-400">
                No actions logged in current session.
              </div>
            ) : (
              activities.slice(0, 5).map((act) => (
                <div key={act.id} className="relative pl-4 border-l border-slate-200 dark:border-slate-800">
                  <div className="absolute top-1 -left-[4.5px] h-2.5 w-2.5 rounded-full bg-blue-600 border-2 border-white dark:border-slate-900" />
                  <div className="flex justify-between items-start gap-1">
                    <p className="font-bold text-slate-800 dark:text-slate-250 text-[11px] leading-tight">
                      {act.Action}
                    </p>
                    <span className="text-[9px] text-slate-400 whitespace-nowrap">
                      {new Date(act.Timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                    {act.Details}
                  </p>
                  <p className="text-[9px] text-slate-450 dark:text-slate-500 mt-0.5 uppercase font-bold">
                    By {act.Name} ({act.Role})
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
export default Dashboard;
