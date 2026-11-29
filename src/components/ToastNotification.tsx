import React from 'react';

interface ToastNotificationProps {
  message: string | null;
  onClose: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="fixed top-4 inset-x-0 flex justify-center z-50 pointer-events-none px-4">
      <div className="bg-slate-900/90 backdrop-blur-md text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 pointer-events-auto border border-white/10 animate-in slide-in-from-top duration-200">
        <span className="material-symbols-outlined text-[18px] text-[#ff682b]">
          check_circle
        </span>
        <span>{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="ml-2 text-white/60 hover:text-white"
        >
          <span className="material-symbols-outlined text-[15px]">close</span>
        </button>
      </div>
    </div>
  );
};
