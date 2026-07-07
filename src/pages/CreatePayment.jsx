import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, Search, FileUp, Save, Send, AlertCircle, CheckCircle2, 
  ExternalLink, FileSpreadsheet, RefreshCw, Eye, Check, X
} from 'lucide-react';
import { Dialog, CustomSelect, Spinner } from '../components/ui/Dialogs';
import { generatePaymentNumber, formatCurrency } from '../utils/helpers';

const FIRM_OPTIONS = [""];

export const CreatePayment = () => {
  const { payments, fms, firms, users, addPayment, updatePaymentWorkflow, fetchData, loading } = useData();
  const { user } = useAuth();

  // Page States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'history'
  const [modalOpen, setModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Preview Modal States
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewPayment, setPreviewPayment] = useState(null);
  const [previewComment, setPreviewComment] = useState('');
  const [previewActionLoading, setPreviewActionLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [previewSuccess, setPreviewSuccess] = useState('');

  // Form Fields State
  const [formPaymentNumber, setFormPaymentNumber] = useState('');
  const [formUniqueNumber, setFormUniqueNumber] = useState('');
  const [fmsName, setFmsName] = useState('');
  const [payTo, setPayTo] = useState('');
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [firmName, setFormFirmName] = useState('');
  const [formStatus, setFormStatus] = useState('Yes');
  
  // File attachments simulation
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate dynamic firm options assigned to current user
  const userFirms = useMemo(() => {
    // Try to load firms from master table first
    if (firms && firms.length > 0) {
      return firms.map(f => f.name || f);
    }
    const assigned = user?.firms || user?.Firms || user?.["Firm Name"] || '';
    if (assigned) {
      return assigned.split(',').map(f => f.trim());
    }
    // Fallback to all unique Firm Names from the Master sheet
    const names = fms.map(f => f["Firm Name"] || f["FIRM Name"] || f["Firm name"] || f.firm_name || f.name).filter(Boolean);
    const uniqueNames = [...new Set(names)];
    return uniqueNames.length > 0 ? uniqueNames : FIRM_OPTIONS;
  }, [user, fms, firms]);

  // Get unique FMS Name options from Master sheet
  const fmsOptions = useMemo(() => {
    const names = fms.map(f => f["Fms Name"] || f["FMS Name"] || f.fms_name || f.name || f["FMS name"]).filter(Boolean);
    return [...new Set(names)];
  }, [fms]);

  const openCreateModal = () => {
    const nextId = generatePaymentNumber(payments);
    setFormPaymentNumber(nextId);
    setFormUniqueNumber('');
    
    // Find initial FMS Category
    const initialFms = fms.find(f => (f.Status || f.status || 'Active') === 'Active') || fms[0];
    setFmsName(initialFms ? (initialFms["FMS Name"] || initialFms["Fms Name"] || initialFms.fms_name || initialFms.name) : '');
    
    setPayTo('');
    
    // Default firm is the first assigned firm
    setFormFirmName(userFirms[0] || 'PMMPL');
    
    setAmount('');
    setRemarks('');
    setFormStatus('Yes');
    setAttachmentName('');
    setAttachmentUrl('');
    setAttachmentFile(null);
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  // Drag and Drop Attachment simulation
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachmentName(file.name);
      setAttachmentUrl(`https://drive.google.com/mock/file/${Date.now()}/${encodeURIComponent(file.name)}`);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Data = reader.result.split(',')[1];
        setAttachmentFile({
          base64: base64Data,
          name: file.name,
          type: file.type,
          rawFile: file
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
  };

  const validateForm = () => {
    if (!formUniqueNumber.trim()) return "Unique Number is required.";
    if (!firmName) return "Firm Name is required.";
    if (!fmsName) return "FMS Category is required.";
    if (!payTo) return "Pay To Vendor is required.";
    if (!amount || isNaN(amount) || Number(amount) <= 0) return "Please enter a valid positive amount.";
    if (!remarks.trim()) return "Remarks are required.";
    return null;
  };

  const triggerSave = async (status) => {
    setError('');
    const formErr = validateForm();
    if (formErr) {
      setError(formErr);
      return;
    }

    setIsSubmitting(true);

    // Dynamic resolution of Checker, Department, and Date defaults
    const checkersList = users.filter(u => (u.role || u.Role || '').toLowerCase() === 'checker').map(u => u.name || u.Name);
    const resolvedChecker = checkersList[0] || "Sarah Checker";
    
    const fmsObject = fms.find(f => (f["FMS Name"] || f["Fms Name"] || f.fms_name || f.name || f["FMS name"]) === fmsName);
    const resolvedDepartment = fmsObject?.Department || "IT";

    // Expected completion date defaults to 5 days from now
    const requiredDate = new Date();
    requiredDate.setDate(requiredDate.getDate() + 5);

    const paymentPayload = {
      "Payment Number": formPaymentNumber,
      Status: status, // Draft or Submitted
      "Unique Number": formUniqueNumber,
      "FMS Name": fmsName,
      "Pay To": payTo,
      Amount: Number(amount),
      "Firm Name": firmName,
      Remarks: remarks,
      "Attachment URL": attachmentUrl || (attachmentName ? `file://uploads/${attachmentName}` : ""),
      file: attachmentFile,
      Maker: user?.name || user?.Name || '',
      Checker: resolvedChecker,
      Approver: "",
      "Payment Mode": "NEFT",
      "Planned Date": requiredDate.toISOString(),
      "Actual Date": "",
      "Delay Days": 0,
      Priority: "Medium",
      Department: resolvedDepartment,
      "Required Date": requiredDate.toISOString(),
      "Supporting Documents": "Invoice",
      "Checker Remarks": "",
      "Approver Remarks": "",
      "Finance Remarks": ""
    };

    const res = await addPayment(paymentPayload);
    if (res.success) {
      setSuccess(`Payment request ${formPaymentNumber} successfully saved as ${status}!`);
      setTimeout(() => {
        setModalOpen(false);
      }, 1000);
    } else {
      setError(res.error || "Failed to submit request.");
    }
    setIsSubmitting(false);
  };

  const getNextStatus = (currentStatus) => {
    switch (currentStatus) {
      case 'No':
      case 'Draft':
        return 'Yes';
      case 'Yes':
      case 'Submitted':
        return 'Approved for Funding';
      case 'Approved for Funding':
        return 'Channel Funded';
      case 'Channel Funded':
        return 'Approved';
      case 'Approved':
        return 'Posted';
      case 'Posted':
        return 'Payment Completed';
      default:
        return null;
    }
  };

  const openPreviewModal = (p) => {
    setPreviewPayment(p);
    setPreviewComment('');
    setPreviewError('');
    setPreviewSuccess('');
    setPreviewOpen(true);
  };

  const handlePreviewAction = async (nextStatus, isRejection = false) => {
    if (isRejection && !previewComment.trim()) {
      setPreviewError("Rejection remarks are required.");
      return;
    }

    setPreviewActionLoading(true);
    setPreviewError('');
    setPreviewSuccess('');

    const res = await updatePaymentWorkflow(
      previewPayment["Payment Number"],
      nextStatus,
      previewComment || (isRejection ? "Rejected" : "Approved")
    );

    if (res.success) {
      setPreviewSuccess(`Payment ${previewPayment["Payment Number"]} successfully updated to ${nextStatus}!`);
      setTimeout(() => {
        setPreviewOpen(false);
      }, 1000);
    } else {
      setPreviewError(res.error || "Failed to update payment status.");
    }
    setPreviewActionLoading(false);
  };

  // Filter payments to display
  const filteredPayments = useMemo(() => {
    // Makers should only see their own requests; admins see everything
    const currentUsername = (user?.username || user?.Username || '').toLowerCase();
    const userRole = (user?.role || user?.Role || '').toLowerCase();
    
    return payments.filter(p => {
      const createdBy = (p["Created By"] || '').toLowerCase();
      const matchesUser = userRole === 'admin' || createdBy === currentUsername || p["Maker"] === (user?.name || user?.Name);
      
      const matchesSearch = !search.trim() || 
        p["Payment Number"]?.toLowerCase().includes(search.toLowerCase()) ||
        p["Pay To"]?.toLowerCase().includes(search.toLowerCase()) ||
        p["FMS Name"]?.toLowerCase().includes(search.toLowerCase());

      const matchesTab = activeTab === 'active'
        ? ['Draft', 'No', 'Yes', 'Submitted'].includes(p.Status)
        : !['Draft', 'No', 'Yes', 'Submitted'].includes(p.Status);

      const matchesStatus = statusFilter === 'All' || p.Status === statusFilter;

      return matchesUser && matchesSearch && matchesTab && matchesStatus;
    });
  }, [payments, search, statusFilter, user, activeTab]);

  return (
    <div className="space-y-6 fade-in text-xs">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-4 gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-blue-600" />
            Payment Creation
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Initiate, track, and manage serial payment requests with workflow status.
          </p>
        </div>
        
        {/* Create Payment Button */}
        {['maker', 'admin'].includes((user?.role || user?.Role || '').toLowerCase()) && (
          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-bold shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 active:scale-[0.98] transition-all self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Create Payment
          </button>
        )}
      </div>

      {/* Premium Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 rounded-lg border shadow-sm">
        <button
          onClick={() => {
            setActiveTab('active');
            setStatusFilter('All');
          }}
          className={`flex-1 sm:flex-initial text-center px-6 py-2 rounded-md font-bold text-xs transition-all flex items-center justify-center gap-2 ${
            activeTab === 'active'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/10'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
          }`}
        >
          <span>Active Payments</span>
          <span className={`inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-semibold rounded-full ${
            activeTab === 'active' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-350'
          }`}>
            {payments.filter(p => {
              const currentUsername = (user?.username || user?.Username || '').toLowerCase();
              const userRole = (user?.role || user?.Role || '').toLowerCase();
              const matchesUser = userRole === 'admin' || (p["Created By"] || '').toLowerCase() === currentUsername || p["Maker"] === (user?.name || user?.Name);
              return matchesUser && ['Draft', 'No', 'Yes', 'Submitted'].includes(p.Status);
            }).length}
          </span>
        </button>
        <button
          onClick={() => {
            setActiveTab('history');
            setStatusFilter('All');
          }}
          className={`flex-1 sm:flex-initial text-center px-6 py-2 rounded-md font-bold text-xs transition-all flex items-center justify-center gap-2 ${
            activeTab === 'history'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/10'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
          }`}
        >
          <span>History</span>
          <span className={`inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-semibold rounded-full ${
            activeTab === 'history' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-350'
          }`}>
            {payments.filter(p => {
              const currentUsername = (user?.username || user?.Username || '').toLowerCase();
              const userRole = (user?.role || user?.Role || '').toLowerCase();
              const matchesUser = userRole === 'admin' || (p["Created By"] || '').toLowerCase() === currentUsername || p["Maker"] === (user?.name || user?.Name);
              return matchesUser && !['Draft', 'No', 'Yes', 'Submitted'].includes(p.Status);
            }).length}
          </span>
        </button>
      </div>

      {/* Control Bar (Search, Status Filter, Refresh) */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, Vendor, or Category..."
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded pl-9 pr-4 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Status Filter */}
          <div className="w-full sm:w-48">
            <CustomSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={["All", "Yes", "No", "Draft", "Submitted", "Channel Funded", "Approved", "Posted", "Payment Completed", "Rejected"]}
              placeholder="Filter by Status"
            />
          </div>
        </div>

        {/* Sync/Refresh button */}
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center justify-center gap-1.5 border border-slate-205 dark:border-slate-750 text-slate-700 dark:text-slate-300 px-3.5 py-2 rounded hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
          title="Sync payment records"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>Sync</span>
        </button>
      </div>

      {/* Database Entries Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[950px]">
          <thead className="bg-slate-50 dark:bg-slate-950 uppercase text-[10px] text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
             <tr>
              <th className="px-5 py-3.5">AP-Payment Number</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Firm Name</th>
              <th className="px-5 py-3.5">Unique Number</th>
              <th className="px-5 py-3.5">Fms Name</th>
              <th className="px-5 py-3.5">Pay To</th>
              <th className="px-5 py-3.5 text-right">Amount To Be Paid</th>
              <th className="px-5 py-3.5 max-w-[200px] truncate">Remarks</th>
              <th className="px-5 py-3.5 text-center">Any Attachments</th>
              {activeTab !== 'history' && <th className="px-5 py-3.5 text-center">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-850/40">
            {loading ? (
              <tr>
                <td colSpan={activeTab === 'history' ? 9 : 10} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2">
                    <Spinner className="h-6 w-6 text-blue-600" />
                    <span className="text-slate-400">Loading payment ledger...</span>
                  </div>
                </td>
              </tr>
            ) : filteredPayments.length === 0 ? (
              <tr>
                <td colSpan={activeTab === 'history' ? 9 : 10} className="text-center py-12 text-slate-400 italic">
                  No payment entries found matching your parameters.
                </td>
              </tr>
            ) : (
              filteredPayments.map(p => {
                const statusStyles = (status) => {
                  switch (status) {
                    case "Draft":
                    case "No":
                      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-750";
                    case "Submitted":
                    case "Yes":
                      return "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-850";
                    case "Rejected":
                      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-850";
                    case "Payment Completed":
                      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-850";
                    default:
                      return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-850";
                  }
                };

                return (
                  <tr key={p["Payment Number"]} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="px-5 py-3.5 font-mono font-bold text-blue-650 dark:text-blue-400">
                      {p["Payment Number"]}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex px-2 py-0.5 rounded border text-[10px] font-bold tracking-wide uppercase ${statusStyles(p.Status)}`}>
                        {p.Status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                      {p["Firm Name"]}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[10px] text-slate-400">
                      {p["Unique Number"]}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-750 dark:text-slate-200">
                      {p["FMS Name"]}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-100">
                      {p["Pay To"]}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-slate-900 dark:text-slate-50">
                      {formatCurrency(p.Amount)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 max-w-[200px] truncate" title={p.Remarks}>
                      {p.Remarks}
                    </td>
                     <td className="px-5 py-3.5 text-center">
                      {p["Attachment URL"] ? (
                        <a 
                          href={p["Attachment URL"]} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                        >
                          View File
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    {activeTab !== 'history' && (
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => openPreviewModal(p)}
                          className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 px-2.5 py-1 rounded font-bold shadow-sm transition-all"
                        >
                          <Eye className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                          <span>Action</span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Creation Modal Form */}
      {modalOpen && (
        <Dialog
          isOpen={modalOpen}
          onClose={() => !isSubmitting && setModalOpen(false)}
          title="Create New Payment Request"
          maxWidth="max-w-lg"
        >
          <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
            
            {/* Success Alert */}
            {success && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3 rounded flex gap-2 font-semibold">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Error Alert */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded flex gap-2 font-semibold">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* AP-Payment Number (Read-only) */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500">AP-Payment Number</label>
                <input
                  type="text"
                  value={formPaymentNumber}
                  disabled
                  className="rounded border border-slate-200 bg-slate-100 dark:bg-slate-950 dark:border-slate-800 px-3 py-2 text-xs font-mono font-bold text-slate-500 cursor-not-allowed"
                />
              </div>

              {/* Unique Number (Editable) */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">
                  Unique Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formUniqueNumber}
                  onChange={(e) => setFormUniqueNumber(e.target.value)}
                  className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono text-slate-800 dark:text-slate-200"
                  placeholder="Enter Unique Reference Number"
                  required
                />
              </div>

              {/* Firm Name selection */}
              <CustomSelect
                label="Firm Name"
                value={firmName}
                onChange={setFormFirmName}
                options={userFirms}
                required
                placeholder="Select firm"
              />

              {/* Fms Name selection */}
              <CustomSelect
                label="Fms Name"
                value={fmsName}
                onChange={setFmsName}
                options={fmsOptions}
                required
                placeholder="Select category"
              />

              {/* Pay To Vendor Input */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">
                  Pay To (Vendor) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={payTo}
                  onChange={(e) => setPayTo(e.target.value)}
                  className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 dark:text-slate-200"
                  placeholder="Enter vendor name"
                  required
                />
              </div>

              {/* Amount To Be Paid input */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-355">
                  Amount To Be Paid (INR) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="Enter payment amount"
                  min="1"
                  required
                />
              </div>

              {/* Status Option */}
              <CustomSelect
                label="Status"
                value={formStatus}
                onChange={setFormStatus}
                options={["Yes", "No"]}
                required
                placeholder="Select Status"
              />

              {/* Remarks Textarea */}
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">
                  Remarks / Business Justification <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={3}
                  className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="Justification or comments for the payment..."
                  required
                />
              </div>

              {/* Simulated Attachments drag-drop */}
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Any Attachments</label>
                <div className="border border-dashed border-slate-250 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-850/30 rounded p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
                  <input 
                    type="file" 
                    id="modal-file-upload" 
                    className="hidden" 
                    onChange={handleFileChange} 
                  />
                  <label htmlFor="modal-file-upload" className="cursor-pointer flex flex-col items-center">
                    <FileUp className="h-7 w-7 text-slate-400 mb-1.5" />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-355">
                      {attachmentName ? `Selected: ${attachmentName}` : "Choose invoice/doc file"}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5">Support PDF, docx, PNG, JPG</span>
                  </label>
                </div>
              </div>

            </div>

            {/* Modal Buttons */}
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-850 mt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={isSubmitting}
                className="px-4 py-2 border rounded hover:bg-slate-50 text-slate-750 dark:text-slate-350"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => triggerSave(formStatus)}
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold flex items-center gap-1 shadow-md shadow-blue-500/10 transition-colors"
              >
                {isSubmitting && <Spinner className="h-3 w-3" />}
                {formStatus === 'Yes' ? (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Submit Request
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    Save Draft
                  </>
                )}
              </button>
            </div>

          </form>
        </Dialog>
      )}

      {/* Preview Modal */}
      {previewOpen && previewPayment && (
        <Dialog
          isOpen={previewOpen}
          onClose={() => !previewActionLoading && setPreviewOpen(false)}
          title={`Payment Preview - ${previewPayment["Payment Number"]}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4">
            {previewSuccess && (
              <div className="bg-emerald-50 border border-emerald-250 text-emerald-600 p-3 rounded flex gap-2 font-semibold text-xs">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                <span>{previewSuccess}</span>
              </div>
            )}

            {previewError && (
              <div className="bg-rose-50 border border-rose-250 text-rose-600 p-3 rounded flex gap-2 font-semibold text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{previewError}</span>
              </div>
            )}

            {/* Detail Grid */}
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 bg-slate-50 dark:bg-slate-950 p-3.5 border rounded-lg text-xs">
              <div>
                <span className="text-slate-400 font-medium">Payment ID:</span>
                <p className="font-mono font-bold text-blue-600 mt-0.5">{previewPayment["Payment Number"]}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Status:</span>
                <p className="mt-0.5">
                  <span className={`inline-flex px-2 py-0.5 rounded border text-[10px] font-bold tracking-wide uppercase ${
                    previewPayment.Status === 'Draft' || previewPayment.Status === 'No'
                      ? 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-350 dark:border-slate-750'
                      : previewPayment.Status === 'Submitted' || previewPayment.Status === 'Yes'
                      ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-850'
                      : previewPayment.Status === 'Rejected'
                      ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-850'
                      : previewPayment.Status === 'Payment Completed'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-850'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-850'
                  }`}>
                    {previewPayment.Status}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Firm Name:</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{previewPayment["Firm Name"] || 'PMMPL'}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Unique Number:</span>
                <p className="font-mono text-slate-700 dark:text-slate-300 mt-0.5">{previewPayment["Unique Number"]}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">FMS Name:</span>
                <p className="font-medium mt-0.5">{previewPayment["FMS Name"]}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Pay To (Vendor):</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{previewPayment["Pay To"]}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Amount:</span>
                <p className="font-bold text-slate-900 dark:text-slate-50 text-sm mt-0.5">{formatCurrency(previewPayment.Amount)}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Maker / Created By:</span>
                <p className="font-medium text-slate-700 dark:text-slate-300 mt-0.5">{previewPayment.Maker || '-'}</p>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 font-medium">Remarks:</span>
                <p className="italic text-slate-600 dark:text-slate-455 mt-0.5">{previewPayment.Remarks || "No remarks entered."}</p>
              </div>
              {previewPayment["Attachment URL"] && (
                <div className="col-span-2 border-t pt-2 mt-1">
                  <span className="text-slate-400 font-medium">Attachment:</span>
                  <p className="mt-1">
                    <a 
                      href={previewPayment["Attachment URL"]} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline font-bold"
                    >
                      View Attached Invoice / Document
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </p>
                </div>
              )}
            </div>

            {/* Workflow controls */}
            {previewPayment.Status !== 'Payment Completed' && previewPayment.Status !== 'Rejected' ? (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-850">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350">
                    Reason
                  </label>
                  <textarea
                    value={previewComment}
                    onChange={(e) => setPreviewComment(e.target.value)}
                    rows={2}
                    className="w-full rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    placeholder="Enter approval comments or rejection reason..."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handlePreviewAction('Rejected', true)}
                    disabled={previewActionLoading}
                    className="px-4 py-2 border border-rose-250 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded font-semibold flex items-center gap-1 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePreviewAction(getNextStatus(previewPayment.Status))}
                    disabled={previewActionLoading}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold flex items-center gap-1 shadow-md shadow-emerald-500/10 transition-colors"
                  >
                    {previewActionLoading && <Spinner className="h-3 w-3" />}
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve to {getNextStatus(previewPayment.Status)}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-950/40 p-3 border rounded text-slate-500 text-center italic text-xs">
                This payment request has been finalized or rejected. No further actions are available.
              </div>
            )}
          </div>
        </Dialog>
      )}

    </div>
  );
};

export default CreatePayment;
