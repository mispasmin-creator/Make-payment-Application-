import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { ClipboardCheck, Search, Check, X, AlertTriangle, ExternalLink, Eye } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/helpers';
import { Dialog, Spinner } from '../components/ui/Dialogs';

export const PaymentApproval = () => {
  const { payments, updatePaymentWorkflow, loading } = useData();

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'history'
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const pendingApprovals = useMemo(() => {
    return payments.filter(p => {
      const matchesTab = activeTab === 'active'
        ? p.Status === 'Channel Funded'
        : (['Approved', 'Posted', 'Payment Completed', 'Rejected'].includes(p.Status));

      return matchesTab &&
        (!search.trim() || 
          p["Payment Number"]?.toLowerCase().includes(search.toLowerCase()) ||
          p["Pay To"]?.toLowerCase().includes(search.toLowerCase()) ||
          p["FMS Name"]?.toLowerCase().includes(search.toLowerCase())
        );
    });
  }, [payments, search, activeTab]);

  const openApproveModal = (p) => {
    setSelectedPayment(p);
    setComment(p["Approver Remarks"] || p["Checker Remarks"] || '');
    setError('');
    setIsOpen(true);
  };

  const handleWorkflowAction = async (nextStatus, isRejection = false) => {
    if (isRejection && !comment.trim()) {
      setError("Rejection remarks are required.");
      return;
    }

    setActionLoading(true);
    setError('');

    const res = await updatePaymentWorkflow(
      selectedPayment["Payment Number"],
      nextStatus,
      comment || (isRejection ? "Rejected" : "Approved")
    );

    if (res.success) {
      setIsOpen(false);
    } else {
      setError(res.error || "Workflow update failed.");
    }
    setActionLoading(false);
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const statusStyles = (status) => {
    switch (status) {
      case "Draft":
      case "No":
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-350 dark:border-slate-750";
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
    <div className="space-y-4 fade-in text-xs">
      <div className="border-b pb-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-indigo-500" />
          Payment Approval
        </h1>
        <p className="text-xs text-slate-500 mt-1">Audit verification logs, check funding codes, and sign off disbursements.</p>
      </div>

      {/* Premium Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 rounded-lg border shadow-sm">
        <button
          onClick={() => {
            setActiveTab('active');
          }}
          className={`flex-1 sm:flex-initial text-center px-6 py-2 rounded-md font-bold text-xs transition-all flex items-center justify-center gap-2 ${
            activeTab === 'active'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
          }`}
        >
          <span>Active Payments</span>
          <span className={`inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-semibold rounded-full ${
            activeTab === 'active' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-350'
          }`}>
            {payments.filter(p => p.Status === 'Channel Funded').length}
          </span>
        </button>
        <button
          onClick={() => {
            setActiveTab('history');
          }}
          className={`flex-1 sm:flex-initial text-center px-6 py-2 rounded-md font-bold text-xs transition-all flex items-center justify-center gap-2 ${
            activeTab === 'history'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
          }`}
        >
          <span>History</span>
          <span className={`inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-semibold rounded-full ${
            activeTab === 'history' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-350'
          }`}>
            {payments.filter(p => ['Approved', 'Posted', 'Payment Completed', 'Rejected'].includes(p.Status)).length}
          </span>
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
          <Search className="h-4 w-4" />
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Payment ID, Vendor, or Category..."
          className="w-full bg-white dark:bg-slate-900 border rounded pl-9 pr-4 py-2 text-xs outline-none"
        />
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
            {pendingApprovals.length === 0 ? (
              <tr>
                <td colSpan={activeTab === 'history' ? 9 : 10} className="text-center py-12 text-slate-400 italic">
                  No payment entries found matching your parameters.
                </td>
              </tr>
            ) : (
              pendingApprovals.map(p => (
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
                    {p["Firm Name"] || 'PMMPL'}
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
                        onClick={() => openApproveModal(p)}
                        className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 px-2.5 py-1 rounded font-bold shadow-sm transition-all"
                      >
                        <Eye className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                        <span>Action</span>
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Review Dialog */}
      {isOpen && selectedPayment && (
        <Dialog
          isOpen={isOpen}
          onClose={() => !actionLoading && setIsOpen(false)}
          title={`Payment Review & Action - ${selectedPayment["Payment Number"]}`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4">
            {error && (
              <div className="bg-rose-50 border border-rose-250 text-rose-600 p-3 rounded flex gap-2 text-xs">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Detail Grid */}
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 bg-slate-50 dark:bg-slate-950 p-3.5 border rounded-lg text-xs">
              <div>
                <span className="text-slate-400 font-medium">Payment ID:</span>
                <p className="font-mono font-bold text-blue-600 mt-0.5">{selectedPayment["Payment Number"]}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Status:</span>
                <p className="mt-0.5">
                  <span className={`inline-flex px-2 py-0.5 rounded border text-[10px] font-bold tracking-wide uppercase ${statusStyles(selectedPayment.Status)}`}>
                    {selectedPayment.Status}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Firm Name:</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{selectedPayment["Firm Name"] || 'PMMPL'}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Unique Number:</span>
                <p className="font-mono text-slate-700 dark:text-slate-300 mt-0.5">{selectedPayment["Unique Number"]}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">FMS Name:</span>
                <p className="font-medium mt-0.5">{selectedPayment["FMS Name"]}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Pay To (Vendor):</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{selectedPayment["Pay To"]}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Amount:</span>
                <p className="font-bold text-slate-900 dark:text-slate-50 text-sm mt-0.5">{formatCurrency(selectedPayment.Amount)}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Maker / Created By:</span>
                <p className="font-medium text-slate-700 dark:text-slate-300 mt-0.5">{selectedPayment.Maker || '-'}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Funding Channel:</span>
                <p className="font-semibold text-blue-650 mt-0.5">{selectedPayment["Type of funding"] || selectedPayment["Funding Channel"] || 'Direct Fund'}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Planned Date:</span>
                <p className="font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                  {selectedPayment["Planned Date"] ? formatDate(selectedPayment["Planned Date"]) : '-'}
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 font-medium">Remarks:</span>
                <p className="italic text-slate-600 dark:text-slate-455 mt-0.5">{selectedPayment.Remarks || "No remarks entered."}</p>
              </div>
              {selectedPayment["Attachment URL"] && (
                <div className="col-span-2 border-t pt-2 mt-1">
                  <span className="text-slate-400 font-medium">Attachment:</span>
                  <p className="mt-1">
                    <a 
                      href={selectedPayment["Attachment URL"]} 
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

            {/* Action Section */}
            {activeTab === 'active' ? (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-850">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-350 font-medium">
                    Approval / Rejection Comments *
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={2}
                    className="w-full rounded border px-3 py-2 text-xs outline-none bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    placeholder="Enter audit check marks, codes or reasons for rejection..."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleWorkflowAction('Rejected', true)}
                    disabled={actionLoading}
                    className="px-4 py-2 border border-rose-250 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded font-semibold flex items-center gap-1 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWorkflowAction('Approved', false)}
                    disabled={actionLoading}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold flex items-center gap-1 shadow-sm transition-colors"
                  >
                    {actionLoading && <Spinner className="h-3 w-3" />}
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-850">
                <div className="bg-slate-50 dark:bg-slate-950 p-3 border rounded-lg text-xs space-y-2">
                  <div>
                    <span className="text-slate-400 font-semibold font-medium">Checker Verification:</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{selectedPayment.Checker || "N/A"}</p>
                    <p className="italic text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">{selectedPayment["Checker Remarks"] || "No checker remarks."}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold font-medium">Approver Verification:</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{selectedPayment.Approver || "N/A"}</p>
                    <p className="italic text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">{selectedPayment["Approver Remarks"] || "No approver remarks."}</p>
                  </div>
                  {(selectedPayment["Actual 2"] || selectedPayment["Status2"] || selectedPayment["Remarks 2"]) && (
                    <div className="border-t pt-2 mt-2">
                      <span className="text-slate-400 font-semibold font-medium">FMS Sheet Payment Approval (Col T, V, W):</span>
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        <div>
                          <span className="text-[10px] text-slate-405 font-medium">Actual 2 (Date):</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{formatDate(selectedPayment["Actual 2"])}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-405 font-medium">Status2:</span>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedPayment["Status2"]}</p>
                        </div>
                      </div>
                      <div className="mt-1">
                        <span className="text-[10px] text-slate-405 font-medium">Remarks 2:</span>
                        <p className="italic text-slate-600 dark:text-slate-400 text-[11px]">{selectedPayment["Remarks 2"] || "No remarks."}</p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold shadow-sm"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </Dialog>
      )}

    </div>
  );
};

export default PaymentApproval;
