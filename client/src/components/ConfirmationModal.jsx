import React from 'react';
import { AlertTriangle, Info, CheckCircle2 } from 'lucide-react';

export const ConfirmationModal = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "info"
}) => {
  if (!isOpen) return null;

  let Icon = Info;
  let iconBg = "bg-blue-50 text-blue-600 border-blue-100";
  let confirmBtnClass = "bg-govblue-600 hover:bg-govblue-700 text-white focus:ring-govblue-500";

  if (type === "danger") {
    Icon = AlertTriangle;
    iconBg = "bg-rose-50 text-rose-600 border-rose-100";
    confirmBtnClass = "bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-500";
  } else if (type === "success") {
    Icon = CheckCircle2;
    iconBg = "bg-emerald-50 text-emerald-600 border-emerald-100";
    confirmBtnClass = "bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div 
        className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-fade-in"
        role="dialog"
      >
        <div className="p-6 flex gap-4">
          <div className={`flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-full border ${iconBg}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold text-slate-800">{title}</h3>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">{message}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-end gap-2 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-150 active:bg-slate-200 rounded-lg transition"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-xs font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition ${confirmBtnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
