import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/helpers'; // We can write a tiny cn helper

// Custom styled dialog component
export const Dialog = ({ isOpen, onClose, title, children, maxWidth = "max-w-md" }) => {
  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(val) => !val && onClose && onClose()}>
      <DialogPrimitive.Portal>
        {/* Backdrop */}
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        
        {/* Container */}
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <DialogPrimitive.Content 
            className={cn(
              "relative w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg p-6 focus:outline-none fade-in max-h-[90vh] overflow-y-auto",
              maxWidth
            )}
          >
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-850">
              {title && (
                <DialogPrimitive.Title className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  {title}
                </DialogPrimitive.Title>
              )}
              <DialogPrimitive.Close 
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-250 transition-colors"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>
            </div>
            
            <div className="mt-2 text-slate-600 dark:text-slate-355 text-sm">
              {children}
            </div>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

// Custom styled confirmation dialog
export const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirm", cancelText = "Cancel", type = "primary" }) => {
  const getButtonStyles = () => {
    switch (type) {
      case 'danger':
        return "bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-500";
      case 'warning':
        return "bg-amber-600 hover:bg-amber-700 text-white focus:ring-amber-500";
      default:
        return "bg-blue-650 hover:bg-blue-755 text-white focus:ring-blue-500";
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex flex-col gap-4">
        <div className="flex gap-3">
          {type === 'warning' || type === 'danger' ? (
            <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full bg-amber-50 dark:bg-amber-950/20 text-amber-650">
              <AlertTriangle className="h-5 w-5" />
            </div>
          ) : null}
          <div>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              {message}
            </p>
          </div>
        </div>
        
        <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            className="px-4 py-2 border border-slate-250 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-md text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            onClick={onClose}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2",
              getButtonStyles()
            )}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Dialog>
  );
};

// Styled selector dropdown input (similar to Shadcn Select)
export const CustomSelect = ({ label, value, onChange, options = [], error, placeholder = "Select an option", required = false }) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full rounded-md border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 outline-none transition-shadow focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30",
          error ? "border-rose-500 focus:border-rose-500 focus:ring-rose-100 dark:focus:ring-rose-900/20" : "",
          !value ? "text-slate-400 dark:text-slate-500" : ""
        )}
      >
        <option value="" disabled hidden>{placeholder}</option>
        {options.map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={val} value={val} className="text-slate-850 dark:text-slate-150">
              {lbl}
            </option>
          );
        })}
      </select>
      {error && <span className="text-xs text-rose-500 mt-0.5">{error}</span>}
    </div>
  );
};

// Spinner Component
export const Spinner = ({ className = "h-4 w-4", color = "text-white" }) => {
  return (
    <svg 
      className={cn("animate-spin", className, color)} 
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24"
    >
      <circle 
        className="opacity-25" 
        cx="12" 
        cy="12" 
        r="10" 
        stroke="currentColor" 
        strokeWidth="4"
      />
      <path 
        className="opacity-75" 
        fill="currentColor" 
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
};
