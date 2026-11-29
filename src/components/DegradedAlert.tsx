import React from 'react';

interface DegradedAlertProps {
  onRestore: () => void;
}

export const DegradedAlert: React.FC<DegradedAlertProps> = ({ onRestore }) => {
  return (
    <aside
      aria-label="System status alert"
      className="bg-orange-50/90 border border-orange-200/80 rounded-2xl p-3.5 flex items-start gap-3 shadow-sm"
    >
      <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 mt-0.5 text-[#ff682b]">
        <span className="material-symbols-outlined text-[19px]">sensors_off</span>
      </div>
      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-bold text-slate-900 leading-tight">
            Air sensors currently offline
          </span>
          <span className="bg-orange-100 text-[#ff682b] text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">
            Fallback
          </span>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          Live air quality telemetry unavailable. Showing reliable standard walking paths with durations and distances.
        </p>
        <button
          type="button"
          onClick={onRestore}
          className="text-[11px] font-bold text-[#ff682b] hover:underline self-start mt-1"
        >
          Restore live sensor simulation →
        </button>
      </div>
    </aside>
  );
};
