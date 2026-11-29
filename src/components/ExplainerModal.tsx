import React from 'react';

interface ExplainerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExplainerModal: React.FC<ExplainerModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#1e2532]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4 transition-all"
    >
      <div className="bg-white rounded-[32px] p-5 sm:p-6 shadow-2xl flex flex-col gap-4 max-w-lg w-full border border-slate-100 max-h-[90vh] overflow-y-auto animate-in fade-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 text-[#ff682b] flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[22px]">science</span>
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 leading-tight">
                Exposure Modeling
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">
                How BreathPath calculates air burden
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Content Cards */}
        <div className="flex flex-col gap-3 text-xs text-slate-600 leading-relaxed">
          <div className="p-3.5 bg-[#f6f8fb] rounded-2xl border border-slate-100">
            <span className="font-bold text-slate-900 block mb-1">
              Microclimate Dispersion Models
            </span>
            BreathPath combines real-time municipal sensor networks, street canyon acoustics, traffic telemetry, and tree canopy indices to compute cumulative inhaled particulate exposure.
          </div>

          <div className="p-3.5 bg-[#f6f8fb] rounded-2xl border border-slate-100">
            <span className="font-bold text-slate-900 block mb-1">
              Deterministic Cumulative Exposure Formula
            </span>
            <code className="text-[11px] text-[#ab3500] font-mono block bg-orange-50/70 p-1.5 rounded-lg border border-orange-100 my-1">
              Exposure = ∑ (Segment Pollutant Concentration × Segment Duration)
            </code>
            Route comparisons express differences relative to the direct fastest walking baseline.
          </div>

          <div className="p-3.5 bg-[#f6f8fb] rounded-2xl border border-slate-100">
            <span className="font-bold text-slate-900 block mb-1">
              Pedestrian Lung Burden
            </span>
            Calculations adjust for average respiration volume during active pedestrian travel versus lingering along congested vehicular corridors.
          </div>
        </div>

        {/* Non-medical Disclaimer */}
        <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 text-center font-medium border border-slate-100">
          ⚠️ Environmental estimates only. BreathPath does not provide individualized medical diagnosis or clinical safety guarantees.
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full h-12 bg-gradient-to-r from-[#ff682b] to-[#ff8c42] hover:from-[#f05c1e] hover:to-[#ff7b2b] text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-orange-btn active:scale-[0.99] transition-all"
        >
          Got it, Back to Route
        </button>
      </div>
    </div>
  );
};
