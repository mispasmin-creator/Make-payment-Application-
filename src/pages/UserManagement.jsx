import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { 
  Users, Plus, Search, Edit2, Trash2, ShieldAlert, AlertCircle, 
  CheckCircle2, UserPlus, Shield, Power, Key, UserCheck, Building2
} from 'lucide-react';
import { Dialog, ConfirmDialog, Spinner } from '../components/ui/Dialogs';
import { cn } from '../utils/helpers';

export const UserManagement = () => {
  const { users, firms, addUser, editUser, deleteUser, loading } = useData();
  const { user: currentUser } = useAuth();

  // Search & Filter
  const [search, setSearch] = useState('');
  const [firmFilter, setFirmFilter] = useState('All');

  // Modal Dialog states
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const FIRM_OPTIONS = ["PMMPL", "PMM Logisol", "PMM Retail", "PMM Infra", "PMM Ventures"];

  const firmsList = useMemo(() => {
    if (firms && firms.length > 0) {
      return firms.map(f => f.name || f);
    }
    return FIRM_OPTIONS;
  }, [firms]);

  // Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedFirms, setSelectedFirms] = useState([]);
  const [selectedPages, setSelectedPages] = useState([]);
  
  // Hidden default states for role and status to support auth/RBAC flow compatibility
  const [role, setRole] = useState('Maker');
  const [status, setStatus] = useState('Active');

  // Delete Confirm Dialog state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Access Control Check
  const isAdmin = (currentUser?.role || currentUser?.Role || '').toLowerCase() === 'admin';

  // Filter users list
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const uName = (u.name || u.Name || '');
      const uUsername = (u.username || u.Username || '');
      const uFirms = (u.firms || u.Firms || u["Firm Name"] || '');

      const matchesSearch = !search.trim() ||
        uName.toLowerCase().includes(search.toLowerCase()) ||
        uUsername.toLowerCase().includes(search.toLowerCase());

      const matchesFirm = firmFilter === 'All' || 
        uFirms.toLowerCase().includes(firmFilter.toLowerCase());

      return matchesSearch && matchesFirm;
    });
  }, [users, search, firmFilter]);

  if (!isAdmin) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="bg-rose-50 dark:bg-rose-955/20 border border-rose-250 dark:border-rose-900/30 text-rose-600 dark:text-rose-455 p-6 rounded-lg text-center shadow-lg max-w-md fade-in">
          <ShieldAlert className="h-12 w-12 mx-auto text-rose-500 mb-3" />
          <h2 className="font-bold text-lg">Access Denied</h2>
          <p className="text-xs text-slate-500 mt-1">
            You do not have administrative permissions to view or edit user accounts. Please contact your system administrator.
          </p>
        </div>
      </div>
    );
  }

  // Open Modal for Create Mode
  const openCreateModal = () => {
    setIsEditing(false);
    setUsername('');
    setPassword('');
    setName('');
    setSelectedFirms([]);
    setSelectedPages(["Dashboard", "Payment Creation"]);
    setRole('User');
    setStatus('Active');
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  // Open Modal for Edit Mode
  const openEditModal = (u) => {
    setIsEditing(true);
    setUsername(u.username || u.Username || '');
    setPassword(''); // Leave password empty by default
    setName(u.name || u.Name || '');
    setStatus(u.status || u.Status || 'Active');
    
    const uRole = u.role || u.Role || 'User';
    if (['maker', 'checker', 'approver', 'finance', 'viewer'].includes(uRole.toLowerCase())) {
      setRole('User');
    } else {
      setRole(uRole);
    }
    
    // Parse assigned firms
    const uFirms = u.firms || u.Firms || u["Firm Name"] || '';
    setSelectedFirms(uFirms ? uFirms.split(', ').map(f => f.trim()) : []);
    
    // Parse permitted pages
    const uPages = u.pages || u.Pages || '';
    setSelectedPages(uPages ? uPages.split(', ').map(p => p.trim()) : []);
    
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username.trim() || !name.trim()) {
      setError("Full name and username are required.");
      return;
    }

    if (!isEditing && !password) {
      setError("Password is required for new users.");
      return;
    }

    if (role !== 'Admin') {
      if (selectedFirms.length === 0) {
        setError("Please select at least one assigned firm.");
        return;
      }

      if (selectedPages.length === 0) {
        setError("Please select at least one permitted page.");
        return;
      }
    }

    setIsSubmitting(true);

    const allPagesList = ["Dashboard", "Payment Creation", "Channel Funding", "Payment Approval", "Posting", "Make Payment", "User Management"];
    
    const payload = {
      Username: username.trim(),
      Name: name.trim(),
      Role: role,
      Status: status,
      Firms: role === 'Admin' ? firmsList.join(', ') : selectedFirms.join(', '),
      Pages: role === 'Admin' ? allPagesList.join(', ') : selectedPages.join(', '),
      Email: `${username.trim().toLowerCase()}@company.com` // Default email
    };

    if (password) {
      payload.Password = password;
    }

    let res;
    if (isEditing) {
      res = await editUser(username, payload);
    } else {
      res = await addUser(payload);
    }

    if (res.success) {
      setSuccess(`User successfully ${isEditing ? 'updated' : 'created'}!`);
      setTimeout(() => {
        setModalOpen(false);
      }, 1000);
    } else {
      setError(res.error || "Operation failed.");
    }
    setIsSubmitting(false);
  };

  const triggerDeleteUser = (username) => {
    setUserToDelete(username);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    const res = await deleteUser(userToDelete);
    if (res.success) {
      setDeleteConfirmOpen(false);
      setUserToDelete(null);
    }
  };

  return (
    <div className="space-y-6 fade-in text-xs">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-4 gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-650" />
            User Management Console
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage system logins, credentials, and assigned firms for user profiles.
          </p>
        </div>
        
        <button
          onClick={openCreateModal}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-bold shadow-md shadow-blue-500/10 active:scale-[0.98] transition-all self-start sm:self-auto"
        >
          <UserPlus className="h-4 w-4" />
          Add New User
        </button>
      </div>

      {/* Filters Control Panel */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by username or name..."
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded pl-9 pr-4 py-2 outline-none focus:border-blue-500"
            />
          </div>

          {/* Firm Filter */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Filter by Firm:</span>
            <select
              value={firmFilter}
              onChange={(e) => setFirmFilter(e.target.value)}
              className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-1.5 outline-none font-semibold text-slate-750 dark:text-slate-200"
            >
              <option value="All">All Firms</option>
              {FIRM_OPTIONS.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Users table */}
      <div className="bg-white dark:bg-slate-900 border rounded-lg shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead className="bg-slate-50 dark:bg-slate-950 uppercase text-[10px] text-slate-400 font-bold border-b border-slate-200 dark:border-slate-850">
            <tr>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Username</th>
              <th className="px-5 py-3.5">Disbursement Role</th>
              <th className="px-5 py-3.5">Assigned Firms</th>
              <th className="px-5 py-3.5">Permitted Pages</th>
              <th className="px-5 py-3.5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-850/40">
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-10">
                  <div className="flex flex-col items-center gap-2">
                    <Spinner className="h-6 w-6 text-blue-600" />
                    <span className="text-slate-400">Fetching user directory...</span>
                  </div>
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-slate-400 italic">No users found.</td>
              </tr>
            ) : (
              filteredUsers.map(u => {
                const uUsername = u.username || u.Username;
                const uName = u.name || u.Name;
                const uRole = u.role || u.Role || 'Maker';
                const uFirms = u.firms || u.Firms || u["Firm Name"] || 'PMMPL';

                // Check self protection
                const isSelf = uUsername === currentUser?.username;

                return (
                  <tr key={uUsername} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full bg-slate-150 dark:bg-slate-800 text-slate-700 dark:text-slate-350 flex items-center justify-center font-bold uppercase text-xs">
                        {uName?.[0] || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{uName}</p>
                        {isSelf && <span className="text-[9px] text-blue-600 font-bold uppercase">(You)</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-slate-600 dark:text-slate-400">{uUsername}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 font-bold text-slate-750 dark:text-slate-250">
                        <Shield className="h-3.5 w-3.5 text-blue-500" />
                        {uRole}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {uFirms.split(',').map(f => f.trim()).map(firm => (
                          <span 
                            key={firm}
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-955/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30 text-[9px] font-semibold"
                          >
                            <Building2 className="h-2.5 w-2.5" />
                            {firm}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-[220px]">
                        {(u.pages || u.Pages || '').split(',').map(p => p.trim()).filter(Boolean).map(page => (
                          <span 
                            key={page}
                            className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-955/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 text-[9px] font-semibold"
                          >
                            {page}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex justify-center items-center gap-1.5">
                        <button
                          onClick={() => openEditModal(u)}
                          className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded transition-colors"
                          title="Edit user settings"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        
                        {!isSelf && (
                          <button
                            onClick={() => triggerDeleteUser(uUsername)}
                            className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded transition-colors"
                            title="Delete user account"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* CRUD dialog form */}
      {modalOpen && (
        <Dialog
          isOpen={modalOpen}
          onClose={() => !isSubmitting && setModalOpen(false)}
          title={isEditing ? `Edit User: ${username}` : "Add New User Account"}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSaveUser} className="space-y-4">
            
            {success && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3 rounded flex gap-2 font-semibold">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded flex gap-2 font-semibold">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Full Name */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-700 dark:text-slate-350">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
                className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-blue-500"
                placeholder="Enter user's full name"
                required
              />
            </div>

            {/* Username */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-700 dark:text-slate-350">
                Username <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isEditing || isSubmitting}
                className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-blue-500 disabled:bg-slate-105 dark:disabled:bg-slate-950 dark:disabled:border-slate-850 disabled:text-slate-400 font-semibold"
                placeholder="Enter unique login username"
                required
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-700 dark:text-slate-350">
                Password {isEditing ? <span className="text-slate-400">(leave blank to keep current)</span> : <span className="text-rose-500">*</span>}
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-450">
                  <Key className="h-3.5 w-3.5" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 pl-8 pr-3 py-2 text-xs outline-none focus:border-blue-500"
                  placeholder={isEditing ? "••••••••" : "Enter account login password"}
                  required={!isEditing}
                />
              </div>
            </div>

            {/* Role Selection Dropdown */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-700 dark:text-slate-350">
                System Role <span className="text-rose-500">*</span>
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={isSubmitting}
                className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-blue-500 font-semibold"
              >
                <option value="Admin">Admin</option>
                <option value="User">User</option>
              </select>
            </div>

            {role !== 'Admin' && (
              <>
                {/* Firm Name (Multi-select) */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <label className="font-semibold text-slate-700 dark:text-slate-350">
                      Firm Names <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedFirms.length === firmsList.length) {
                          setSelectedFirms([]);
                        } else {
                          setSelectedFirms([...firmsList]);
                        }
                      }}
                      className="text-[10px] text-blue-655 dark:text-blue-400 font-bold hover:underline"
                    >
                      {selectedFirms.length === firmsList.length ? "Deselect All" : "Select All"}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {firmsList.map(firm => {
                      const isChecked = selectedFirms.includes(firm);
                      return (
                        <label 
                          key={firm}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-xs cursor-pointer select-none transition-colors",
                            isChecked ? "border-blue-500/40 bg-blue-50/10 text-blue-600 dark:text-blue-400" : ""
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              setSelectedFirms(prev => 
                                prev.includes(firm) ? prev.filter(f => f !== firm) : [...prev, firm]
                              );
                            }}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                          />
                          <span>{firm}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Page Access (Multi-select) */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <label className="font-semibold text-slate-700 dark:text-slate-350">
                      Page Access Permissions <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const allPages = ["Dashboard", "Payment Creation", "Channel Funding", "Payment Approval", "Posting", "Make Payment", "User Management"];
                        if (selectedPages.length === allPages.length) {
                          setSelectedPages([]);
                        } else {
                          setSelectedPages([...allPages]);
                        }
                      }}
                      className="text-[10px] text-blue-650 dark:text-blue-400 font-bold hover:underline"
                    >
                      {selectedPages.length === 7 ? "Deselect All" : "Select All"}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {["Dashboard", "Payment Creation", "Channel Funding", "Payment Approval", "Posting", "Make Payment", "User Management"].map(page => {
                      const isChecked = selectedPages.includes(page);
                      return (
                        <label 
                          key={page}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-xs cursor-pointer select-none transition-colors",
                            isChecked ? "border-blue-500/40 bg-blue-50/10 text-blue-600 dark:text-blue-400" : ""
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              setSelectedPages(prev => 
                                prev.includes(page) ? prev.filter(p => p !== page) : [...prev, page]
                              );
                            }}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                          />
                          <span>{page}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Dialog Form Actions */}
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-850 mt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={isSubmitting}
                className="px-4 py-2 border rounded hover:bg-slate-50 text-slate-700 dark:text-slate-350"
              >
                Cancel
              </button>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-750 text-white rounded font-bold flex items-center gap-1.5 shadow-sm"
              >
                {isSubmitting && <Spinner className="h-3 w-3" />}
                <UserCheck className="h-3.5 w-3.5" />
                {isEditing ? "Save Updates" : "Create Account"}
              </button>
            </div>

          </form>
        </Dialog>
      )}

      {/* Delete confirmation dialog */}
      {deleteConfirmOpen && (
        <ConfirmDialog
          isOpen={deleteConfirmOpen}
          onClose={() => setDeleteConfirmOpen(false)}
          onConfirm={confirmDeleteUser}
          title="Delete User Account"
          message={`Are you sure you want to permanently delete the user account "${userToDelete}"? This user will lose login privileges immediately.`}
          confirmText="Yes, Delete Account"
          type="danger"
        />
      )}

    </div>
  );
};

export default UserManagement;
