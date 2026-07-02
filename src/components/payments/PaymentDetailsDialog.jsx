import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Dialog, Spinner } from '../ui/Dialogs';
import { 
  FileText, Clock, CheckCircle2, AlertTriangle, ShieldCheck, 
  MessageSquare, History, Calendar, DollarSign, Tag, User, 
  ArrowRight, Download, Send, Check, X
} from 'lucide-react';
import { formatCurrency, formatDate, formatDateTime, getStatusColor } from '../../utils/helpers';

export const PaymentDetailsDialog = ({ isOpen, onClose, payment }) => {
  if (!payment) return null;

  const { user, canPerformAction } = useAuth();
  const { updatePaymentWorkflow, activities } = useData();

  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Finance input fields
  const [actualDate, setActualDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState(payment["Payment Mode"] || 'NEFT');

  // Multi-step Timeline loading
  const timeline = useMemo(() => {
    try {
      return JSON.parse(payment["Approval History"] || '[]');
    } catch (e) {
      return [];
    }
  }, [payment]);

  // General comments from database or simulated comments
  const [generalComments, setGeneralComments] = useState([
    { id: 1, user: payment.Maker, role: 'Maker', text: `Initiated payment request for ${payment["Pay To"]}. Reference details attached.`, timestamp: payment["Created At"] }
  ]);
  
  const [newGeneralComment, setNewGeneralComment] = useState('');

  const handleAddGeneralComment = (e) => {
    e.preventDefault();
    if (!newGeneralComment.trim()) return;
    setGeneralComments(prev => [
      ...prev,
      {
        id: Date.now(),
        user: user.name,
        role: user.role,
        text: newGeneralComment.trim(),
        timestamp: new Date().toISOString()
      }
    ]);
    setNewGeneralComment('');
  };

  // Filter activities corresponding to this specific payment
  const paymentLogs = useMemo(() => {
    return activities.filter(act => 
      act.Details?.includes(payment["Payment Number"]) || 
      act.Action?.includes(payment["Payment Number"])
    );
  }, [activities, payment]);

  // Perform Workflow Action (Approve/Reject)
  const handleAction = async (nextStatus, isRejection = false) => {
    if (isRejection && !comment.trim()) {
      setError("Please add remarks justifying the rejection.");
      return;
    }

    setLoading(true);
    setError('');

    const financeDetails = nextStatus === "Payment Completed" ? {
      actualDate: new Date(actualDate).toISOString(),
      paymentMode: paymentMode
    } : {};

    const res = await updatePaymentWorkflow(
      payment["Payment Number"],
      nextStatus,
      comment || (isRejection ? "Rejected" : "Approved"),
      financeDetails
    );

    if (res.success) {
      setComment('');
      onClose();
    } else {
      setError(res.error || "Action failed.");
    }
    setLoading(false);
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={`Payment Request - ${payment["Payment Number"]}`} maxWidth="max-w-4xl">
      <div className="space-y-6 text-slate-700 dark:text-slate-300">
        
        {/* Error Notification */}
        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-250 dark:border-rose-900/30 text-rose-600 dark:text-rose-455 p-3 rounded-md text-xs flex gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. TOP SUMMARY BLOCK */}
        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg border flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-blue-50 dark:bg-blue-950/20 text-blue-650 rounded-full flex items-center justify-center">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Requested Amount</p>
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{formatCurrency(payment.Amount)}</p>
            </div>
          </div>

          <div className="flex gap-4 text-xs">
            <div>
              <p className="text-slate-400 font-semibold">Priority</p>
              <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold mt-1 ${
                payment.Priority === 'Urgent' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400' :
                payment.Priority === 'High' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400' :
                payment.Priority === 'Medium' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400' : 'bg-slate-100 text-slate-700 dark:bg-slate-800'
              }`}>
                {payment.Priority || 'Medium'}
              </span>
            </div>
            <div>
              <p className="text-slate-400 font-semibold">Status</p>
              <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold mt-1 border ${getStatusColor(payment.Status)}`}>
                {payment.Status}
              </span>
            </div>
          </div>
        </div>

        {/* 2. GRID SECTIONS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* LEFT 2 COLUMNS: INFO & TIMELINE & COMMENTS */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Payment Information */}
            <div className="bg-white dark:bg-slate-900 border rounded-lg p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                <FileText className="h-4 w-4" />
                Payment Information
              </h3>
              
              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                <div>
                  <p className="text-slate-400">Pay To Vendor</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{payment["Pay To"]}</p>
                </div>
                <div>
                  <p className="text-slate-400">FMS Category</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{payment["FMS Name"]}</p>
                </div>
                <div>
                  <p className="text-slate-400">Requesting Dept</p>
                  <p className="font-semibold text-slate-850 dark:text-slate-200 mt-0.5">{payment.Department || '-'}</p>
                </div>
                <div>
                  <p className="text-slate-400">Payment Mode</p>
                  <p className="font-semibold text-slate-850 dark:text-slate-200 mt-0.5">{payment["Payment Mode"]}</p>
                </div>
                <div>
                  <p className="text-slate-400">Planned Date</p>
                  <p className="font-semibold text-slate-850 dark:text-slate-200 mt-0.5">{formatDate(payment["Planned Date"])}</p>
                </div>
                <div>
                  <p className="text-slate-400">Required Date</p>
                  <p className="font-semibold text-slate-850 dark:text-slate-200 mt-0.5">{formatDate(payment["Required Date"])}</p>
                </div>
                <div>
                  <p className="text-slate-400">Actual Date</p>
                  <p className="font-semibold text-slate-850 dark:text-slate-200 mt-0.5">{formatDate(payment["Actual Date"])}</p>
                </div>
                <div>
                  <p className="text-slate-400">Delay Days</p>
                  <p className={`font-bold mt-0.5 ${Number(payment["Delay Days"]) > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                    {payment["Delay Days"] || 0} Days
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-400">Supporting Checklist</p>
                  <p className="font-semibold text-slate-850 dark:text-slate-200 mt-0.5">{payment["Supporting Documents"] || "None listed"}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-400">Remarks / Justification</p>
                  <p className="mt-1 bg-slate-50 dark:bg-slate-950 p-2.5 rounded border border-slate-100 dark:border-slate-850 text-slate-650 dark:text-slate-350 italic leading-relaxed">
                    {payment.Remarks || "No remarks entered."}
                  </p>
                </div>
              </div>
            </div>

            {/* Document Attachments */}
            <div className="bg-white dark:bg-slate-900 border rounded-lg p-5 space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                <Download className="h-4 w-4" />
                Supporting Attachments
              </h3>
              
              {payment["Attachment URL"] ? (
                <div className="flex items-center justify-between p-2.5 border rounded-lg bg-slate-50 dark:bg-slate-950 hover:bg-slate-100/50 transition-colors text-xs">
                  <div className="flex items-center gap-2 overflow-hidden mr-3">
                    <FileText className="h-4 w-4 text-red-500 flex-shrink-0" />
                    <span className="font-mono text-slate-600 dark:text-slate-300 truncate">Supporting_Document.pdf</span>
                  </div>
                  <a 
                    href={payment["Attachment URL"]} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                  >
                    Download <Download className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <p className="text-xs text-slate-450 italic py-2">No documents attached to this payment request.</p>
              )}
            </div>

            {/* Comments Board Section */}
            <div className="bg-white dark:bg-slate-900 border rounded-lg p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                <MessageSquare className="h-4 w-4" />
                Comments Board
              </h3>
              
              <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                {generalComments.map(com => (
                  <div key={com.id} className="text-xs flex gap-2.5 items-start">
                    <div className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-650 dark:text-slate-350 font-bold flex items-center justify-center capitalize shrink-0">
                      {com.user?.[0] || 'U'}
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-150 dark:border-slate-850 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{com.user} <span className="text-[10px] text-slate-400 font-bold">({com.role})</span></span>
                        <span className="text-[9px] text-slate-400">{formatDate(com.timestamp)}</span>
                      </div>
                      <p className="text-slate-650 dark:text-slate-350 leading-relaxed">{com.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <form onSubmit={handleAddGeneralComment} className="flex gap-2 text-xs pt-2 border-t">
                <input
                  type="text"
                  value={newGeneralComment}
                  onChange={(e) => setNewGeneralComment(e.target.value)}
                  placeholder="Post comment to this request thread..."
                  className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-850 rounded px-3 py-2 outline-none focus:border-blue-500"
                />
                <button 
                  type="submit" 
                  className="px-3 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700 flex items-center gap-1"
                >
                  Post <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>

          </div>

          {/* RIGHT 1 COLUMN: WORKFLOW TIMELINE & AUDIT LOGS */}
          <div className="space-y-6">
            
            {/* Workflow Approval Timeline */}
            <div className="bg-white dark:bg-slate-900 border rounded-lg p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                <ShieldCheck className="h-4 w-4" />
                Approval History Timeline
              </h3>
              
              <div className="relative pl-4 space-y-4 border-l border-slate-155 dark:border-slate-800 text-xs">
                {timeline.map((event, idx) => (
                  <div key={idx} className="relative">
                    {/* Timeline Node dot */}
                    <div className="absolute -left-[20.5px] top-1.5 h-3.5 w-3.5 rounded-full border bg-white dark:bg-slate-900 border-blue-600 flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-650" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-850 dark:text-slate-200">{event.title}</p>
                      <p className="text-[10px] text-slate-450 mt-0.5">{event.user}</p>
                      {event.comment && (
                        <p className="text-[10px] bg-slate-50 dark:bg-slate-950 p-1.5 border rounded mt-1.5 italic text-slate-550 dark:text-slate-400">
                          "{event.comment}"
                        </p>
                      )}
                      <p className="text-[9px] text-slate-400 mt-1">{formatDateTime(event.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Logs */}
            <div className="bg-white dark:bg-slate-900 border rounded-lg p-5 space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                <History className="h-4 w-4" />
                Action Audit Logs
              </h3>
              
              <div className="space-y-3 max-h-48 overflow-y-auto pr-1 text-[10px] text-slate-500">
                {paymentLogs.length === 0 ? (
                  <p className="italic text-slate-400 py-1">No specific audit logs found.</p>
                ) : (
                  paymentLogs.map(log => (
                    <div key={log.id} className="border-b pb-2 last:border-b-0 last:pb-0">
                      <p className="text-slate-700 dark:text-slate-300 font-semibold">{log.Action}</p>
                      <p className="mt-0.5">{log.Details}</p>
                      <p className="text-[9px] text-slate-400 mt-1">{formatDateTime(log.Timestamp)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

        {/* 3. DYNAMIC ACTIONS ROW BASED ON ROLE & STATUS */}
        <div className="pt-5 border-t border-slate-100 dark:border-slate-850/60">
          
          {/* Operational Action Form */}
          {canPerformAction('check_payment', payment) || 
           canPerformAction('approve_payment', payment) || 
           canPerformAction('process_payment', payment) || 
           canPerformAction('edit_payment', payment) ? (
            
            <div className="bg-slate-50 dark:bg-slate-950 p-4 border rounded-lg flex flex-col gap-4 text-xs">
              
              <div className="flex flex-col gap-1">
                <h4 className="font-bold text-slate-800 dark:text-slate-200">
                  {user.role} Action Console
                </h4>
                <p className="text-slate-450">Review the payment details and submit your approval status.</p>
              </div>

              {/* Finance Processing Fields */}
              {canPerformAction('process_payment', payment) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-slate-900 p-3 rounded border">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-650 dark:text-slate-350">Actual Disbursed Date</label>
                    <input
                      type="date"
                      value={actualDate}
                      onChange={(e) => setActualDate(e.target.value)}
                      className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-650 dark:text-slate-350">Final Payment Mode</label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value)}
                      className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs outline-none"
                    >
                      <option value="NEFT">NEFT</option>
                      <option value="RTGS">RTGS</option>
                      <option value="IMPS">IMPS</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Remarks/Justification Input */}
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Approval Remarks / Audit Comments <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={2}
                  className="rounded border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-blue-500"
                  placeholder="Enter remarks detailing this verification status..."
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2.5">
                <button
                  onClick={() => handleAction("Rejected", true)}
                  disabled={loading}
                  className="px-4 py-2 border border-rose-250 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-semibold rounded flex items-center gap-1.5 shadow-sm"
                >
                  {loading ? <Spinner className="h-3 w-3 text-rose-600" /> : <X className="h-3.5 w-3.5" />}
                  Reject / Return Request
                </button>
                
                {canPerformAction('check_payment', payment) && (
                  <button
                    onClick={() => handleAction("Checker Review")}
                    disabled={loading}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded flex items-center gap-1.5 shadow-md shadow-indigo-500/10"
                  >
                    {loading ? <Spinner className="h-3 w-3" /> : <Check className="h-3.5 w-3.5" />}
                    Approve Verification
                  </button>
                )}

                {canPerformAction('approve_payment', payment) && (
                  <button
                    onClick={() => handleAction("Approver Review")}
                    disabled={loading}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded flex items-center gap-1.5 shadow-md shadow-purple-500/10"
                  >
                    {loading ? <Spinner className="h-3 w-3" /> : <Check className="h-3.5 w-3.5" />}
                    Approve Authorization
                  </button>
                )}

                {canPerformAction('process_payment', payment) && (
                  <button
                    onClick={() => handleAction("Payment Completed")}
                    disabled={loading}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded flex items-center gap-1.5 shadow-md shadow-emerald-500/10"
                  >
                    {loading ? <Spinner className="h-3 w-3" /> : <Check className="h-3.5 w-3.5" />}
                    Mark Payment Completed
                  </button>
                )}

                {canPerformAction('edit_payment', payment) && payment.Status === 'Rejected' && (
                  <button
                    onClick={() => handleAction("Submitted")}
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded flex items-center gap-1.5 shadow-md shadow-blue-500/10"
                  >
                    {loading ? <Spinner className="h-3 w-3" /> : <Send className="h-3.5 w-3.5" />}
                    Resubmit Request
                  </button>
                )}

              </div>

            </div>
          ) : (
            <div className="text-center text-slate-400 text-xs italic py-2">
              You do not have active workflow permissions on this request in its current status.
            </div>
          )}

        </div>

      </div>
    </Dialog>
  );
};
export default PaymentDetailsDialog;
