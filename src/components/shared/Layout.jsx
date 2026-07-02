import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { 
  CreditCard, ShieldAlert, Moon, Sun, Bell, LogOut, Settings, 
  Menu, X, Clock, CheckCircle2, AlertCircle, FilePlus2, UserCheck,
  Landmark, Coins, FileSpreadsheet, Users, LayoutDashboard, ChevronLeft, ChevronRight
} from 'lucide-react';
import { cn, formatDateTime } from '../../utils/helpers';
import { api } from '../../services/api';

export const Layout = ({ children }) => {
  const { user, logout, canPerformAction } = useAuth();
  const { notifications, markNotificationAsRead, clearNotifications } = useData();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  
  // Profile Dropdown
  const [profileOpen, setProfileOpen] = useState(false);
  // Notification Dropdown
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    // Dark mode sync
    const isDark = localStorage.getItem('pms_dark_mode') === 'true';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    localStorage.setItem('pms_dark_mode', String(nextDark));
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Filter notifications relevant to this user role
  const userRole = user?.role || user?.Role || '';
  const myNotifications = notifications.filter(n => 
    !n.Roles || n.Roles.includes(userRole)
  );
  const unreadCount = myNotifications.filter(n => !n.Read).length;

  const handleMenuClick = (path) => {
    navigate(path);
    setMobileSidebarOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-200">
      
      {/* 1. SIDEBAR (Desktop) */}
      <aside 
        className={cn(
          "hidden md:flex flex-col bg-white dark:bg-slate-900 transition-all duration-300 shrink-0 select-none relative z-30",
          sidebarOpen ? "w-64 border-r border-slate-200 dark:border-slate-800" : "w-0 border-r-0"
        )}
      >
        {/* Floating Toggle Arrow Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute top-1/2 -right-3.5 -translate-y-1/2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full p-1.5 shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 z-50 cursor-pointer transition-transform duration-200"
          title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>

        {/* Inner container with width transition and overflow clipping */}
        <div className={cn(
          "flex flex-col h-full overflow-hidden transition-all duration-300",
          sidebarOpen ? "w-64" : "w-0"
        )}>
          {/* Sidebar Brand Logo */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800 bg-slate-900 text-white overflow-hidden whitespace-nowrap">
            <div className="flex items-center gap-2 flex-shrink-0">
              <CreditCard className="h-6 w-6 text-blue-555 flex-shrink-0" />
              <span className="font-bold text-sm tracking-wide">PMMPL PMS ERP</span>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 overflow-x-hidden">
            
            {/* Dashboard */}
            <button
              onClick={() => handleMenuClick('/dashboard')}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left whitespace-nowrap",
                isActive('/dashboard') 
                  ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-400" 
                  : "text-slate-655 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-100"
              )}
            >
              <LayoutDashboard className="h-4.5 w-4.5 flex-shrink-0" />
              <span>Dashboard</span>
            </button>

            {/* 1. Payment Creation */}
            {canPerformAction('create_payment') && (
              <button
                onClick={() => handleMenuClick('/payment-creation')}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left whitespace-nowrap",
                  isActive('/payment-creation') 
                    ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-400" 
                    : "text-slate-650 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-100"
                )}
              >
                <FilePlus2 className="h-4.5 w-4.5 flex-shrink-0" />
                <span>Payment Creation</span>
              </button>
            )}

            {/* 2. Channel Funding */}
            {['admin', 'finance'].includes(userRole.toLowerCase()) && (
              <button
                onClick={() => handleMenuClick('/channel-funding')}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left whitespace-nowrap",
                  isActive('/channel-funding') 
                    ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-400" 
                    : "text-slate-650 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-100"
                )}
              >
                <Coins className="h-4.5 w-4.5 flex-shrink-0" />
                <span>Channel Funding</span>
              </button>
            )}

            {/* 3. Payment Approval */}
            {['admin', 'checker', 'approver'].includes(userRole.toLowerCase()) && (
              <button
                onClick={() => handleMenuClick('/payment-approval')}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left whitespace-nowrap",
                  isActive('/payment-approval') 
                    ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-400" 
                    : "text-slate-655 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-100"
                )}
              >
                <UserCheck className="h-4.5 w-4.5 flex-shrink-0" />
                <span>Payment Approval</span>
              </button>
            )}

            {/* 4. Posting */}
            {['admin', 'finance'].includes(userRole.toLowerCase()) && (
              <button
                onClick={() => handleMenuClick('/posting')}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left whitespace-nowrap",
                  isActive('/posting') 
                    ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-400" 
                    : "text-slate-650 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-100"
                )}
              >
                <FileSpreadsheet className="h-4.5 w-4.5 flex-shrink-0" />
                <span>Posting</span>
              </button>
            )}

            {/* 5. Make Payment */}
            {['admin', 'finance'].includes(userRole.toLowerCase()) && (
              <button
                onClick={() => handleMenuClick('/make-payment')}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left whitespace-nowrap",
                  isActive('/make-payment') 
                    ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-400" 
                    : "text-slate-650 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-100"
                )}
              >
                <Landmark className="h-4.5 w-4.5 flex-shrink-0" />
                <span>Make Payment</span>
              </button>
            )}

            {/* User Management */}
            {['admin'].includes(userRole.toLowerCase()) && (
              <button
                onClick={() => handleMenuClick('/user-management')}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left whitespace-nowrap",
                  isActive('/user-management') 
                    ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-400" 
                    : "text-slate-650 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-100"
                )}
              >
                <Users className="h-4.5 w-4.5 flex-shrink-0" />
                <span>User Management</span>
              </button>
            )}

          </div>

          {/* Sidebar Footer User Card */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-855 bg-slate-50 dark:bg-slate-950/50 flex-shrink-0 overflow-hidden whitespace-nowrap">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="h-8 w-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm capitalize flex-shrink-0">
                  {(user?.name || user?.Name)?.[0] || 'U'}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold text-slate-805 dark:text-slate-250 truncate">{user?.name || user?.Name}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-450 truncate uppercase font-bold">{user?.role || user?.Role}</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600 transition-colors"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. MAIN LAYOUT BLOCK */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* HEADER BAR */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sticky top-0 z-40 shadow-sm transition-colors duration-200">
          
          {/* Left Elements: Toggle Side navigation */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileSidebarOpen(true)}
              className="block md:hidden p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-500 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 hidden sm:block">
              {api.isMock() ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs bg-amber-50 dark:bg-amber-950/20 text-amber-600 border border-amber-200 dark:border-amber-900/30">
                  Mock database
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border border-emerald-200 dark:border-emerald-900/30">
                  Google sheets backend
                </span>
              )}
            </div>
          </div>

          {/* Right Elements: Notifications, Theme, Profile */}
          <div className="flex items-center gap-3">
            
            {/* Dark Mode Selector */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun className="h-4.5 w-4.5 text-yellow-550" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </button>
              
              {/* Notification Overlay Popover */}
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl py-2 z-50 fade-in">
                  <div className="flex items-center justify-between px-4 py-1.5 border-b border-slate-100 dark:border-slate-850">
                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">Alert Center</span>
                    {myNotifications.length > 0 && (
                      <button 
                        onClick={clearNotifications}
                        className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-medium"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {myNotifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-slate-400">
                        No new notifications
                      </div>
                    ) : (
                      myNotifications.map((notif) => (
                        <div 
                          key={notif.id} 
                          onClick={() => {
                            markNotificationAsRead(notif.id);
                            navigate('/payment-approval');
                            setNotifOpen(false);
                          }}
                          className={cn(
                            "px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer border-b border-slate-100 dark:border-slate-850/50 flex gap-2.5 items-start transition-colors",
                            !notif.Read ? "bg-blue-50/20 dark:bg-blue-950/10 font-medium" : ""
                          )}
                        >
                          <div className="flex-shrink-0 mt-0.5">
                            {notif.Title.includes("Reject") ? (
                              <ShieldAlert className="h-4 w-4 text-rose-500" />
                            ) : notif.Title.includes("Completed") ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            ) : (
                              <Clock className="h-4 w-4 text-blue-500" />
                            )}
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-750 dark:text-slate-250 leading-normal">{notif.Message}</p>
                            <p className="text-[9px] text-slate-400 mt-0.5">{formatDateTime(notif.Timestamp)}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-full"
              >
                <div className="h-8 w-8 rounded-full bg-slate-900 border border-slate-200 dark:border-slate-850 text-white font-bold flex items-center justify-center text-sm capitalize">
                  {(user?.name || user?.Name)?.[0] || 'U'}
                </div>
              </button>
              
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl py-1.5 z-50 fade-in">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-850">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{user?.name || user?.Name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user?.email || user?.Email}</p>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-xs text-rose-600 dark:text-rose-455 hover:bg-slate-50 dark:hover:bg-slate-850 flex items-center gap-2 border-t border-slate-100 dark:border-slate-850 mt-1"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout Portal
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* PAGE BODY SCROLL CONTAINER */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* 3. MOBILE SIDEBAR OVERLAY */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          {/* Sidebar Drawer */}
          <aside className="relative flex-1 flex flex-col max-w-xs w-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50">
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-850 bg-slate-900 text-white">
              <span className="font-bold text-sm">PMS ERP MENU</span>
              <button 
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1 rounded-md hover:bg-slate-800 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Same list but rendering for mobile */}
            <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
              
              {/* Dashboard */}
              <button
                onClick={() => handleMenuClick('/dashboard')}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left",
                  isActive('/dashboard') ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-450" : "text-slate-600 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850"
                )}
              >
                <LayoutDashboard className="h-4.5 w-4.5" />
                <span>Dashboard</span>
              </button>

              {canPerformAction('create_payment') && (
                <button
                  onClick={() => handleMenuClick('/payment-creation')}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left",
                    isActive('/payment-creation') ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-450" : "text-slate-600 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850"
                  )}
                >
                  <FilePlus2 className="h-4.5 w-4.5" />
                  <span>Payment Creation</span>
                </button>
              )}

              {['admin', 'finance'].includes(userRole.toLowerCase()) && (
                <button
                  onClick={() => handleMenuClick('/channel-funding')}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left",
                    isActive('/channel-funding') ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-450" : "text-slate-600 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850"
                  )}
                >
                  <Coins className="h-4.5 w-4.5" />
                  <span>Channel Funding</span>
                </button>
              )}

              {['admin', 'checker', 'approver'].includes(userRole.toLowerCase()) && (
                <button
                  onClick={() => handleMenuClick('/payment-approval')}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left",
                    isActive('/payment-approval') ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-450" : "text-slate-600 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850"
                  )}
                >
                  <UserCheck className="h-4.5 w-4.5" />
                  <span>Payment Approval</span>
                </button>
              )}

              {['admin', 'finance'].includes(userRole.toLowerCase()) && (
                <button
                  onClick={() => handleMenuClick('/posting')}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left",
                    isActive('/posting') ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-450" : "text-slate-600 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850"
                  )}
                >
                  <FileSpreadsheet className="h-4.5 w-4.5" />
                  <span>Posting</span>
                </button>
              )}

              {['admin', 'finance'].includes(userRole.toLowerCase()) && (
                <button
                  onClick={() => handleMenuClick('/make-payment')}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left",
                    isActive('/make-payment') ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-450" : "text-slate-600 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850"
                  )}
                >
                  <Landmark className="h-4.5 w-4.5" />
                  <span>Make Payment</span>
                </button>
              )}

              {['admin'].includes(userRole.toLowerCase()) && (
                <button
                  onClick={() => handleMenuClick('/user-management')}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left",
                    isActive('/user-management') ? "bg-blue-50 dark:bg-blue-955/40 text-blue-600 dark:text-blue-450" : "text-slate-600 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850"
                  )}
                >
                  <Users className="h-4.5 w-4.5" />
                  <span>User Management</span>
                </button>
              )}

            </div>
            
            {/* Mobile Sidebar Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center uppercase">
                  {(user?.name || user?.Name)?.[0] || 'U'}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{user?.name || user?.Name}</p>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">{user?.role || user?.Role}</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
export default Layout;
