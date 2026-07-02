import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Utility Helper Functions

export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return "₹0.00";
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatDate = (dateString) => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch (e) {
    return "-";
  }
};

export const formatDateTime = (dateString) => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return "-";
  }
};

export const generatePaymentNumber = (existingPayments = []) => {
  const prefix = "AP-";
  const apPayments = existingPayments.filter(p => p["Payment Number"]?.startsWith(prefix));
  
  let nextNum = 1;
  if (apPayments.length > 0) {
    const nums = apPayments.map(p => {
      const numPart = parseInt(p["Payment Number"].substring(prefix.length), 10);
      return isNaN(numPart) ? 0 : numPart;
    });
    nextNum = Math.max(...nums) + 1;
  }
  
  return `${prefix}${String(nextNum).padStart(2, '0')}`;
};

export const calculateDelayDays = (plannedDateString, actualDateString) => {
  if (!plannedDateString) return 0;
  
  const planned = new Date(plannedDateString);
  const actual = actualDateString ? new Date(actualDateString) : new Date();
  
  if (isNaN(planned.getTime()) || isNaN(actual.getTime())) return 0;
  
  const diffTime = actual.getTime() - planned.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays > 0 ? diffDays : 0;
};

export const getStatusColor = (status) => {
  switch (status) {
    case "Draft":
    case "No":
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    case "Submitted":
    case "Yes":
      return "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-800";
    case "Checker Review":
      return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800";
    case "Approver Review":
      return "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800";
    case "Finance Processing":
      return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800";
    case "Payment Completed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800";
    case "Rejected":
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
  }
};
