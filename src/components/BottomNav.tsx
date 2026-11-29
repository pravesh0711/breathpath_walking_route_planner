import React from 'react';

interface BottomNavProps {
  onOpenExplainer: () => void;
  onOpenInMaps: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  onOpenExplainer,
  onOpenInMaps,
}) => {
  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-100 px-8 py-2.5 pb-safe z-40 shadow-nav flex items-center justify-around max-w-xl mx-auto"
    >
      {/* Routes Tab */}
      <button
        type="button"
        className="flex flex-col items-center gap-0.5 text-[#ff682b] active:scale-95 transition-all"
      >
        <span
          className="material-symbols-outlined text-[23px]"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          alt_route
        </span>
        <span className="text-[10px] font-extrabold uppercase tracking-wider">Routes</span>
      </button>

      {/* Center Floating Action Button (Vibrant Orange Gradient Squircle) */}
      <div className="relative -top-4">
        <button
          type="button"
          onClick={onOpenInMaps}
          title="Start walking directions in maps"
          aria-label="Start Walking Navigation"
          className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-[#ff682b] via-[#ff7836] to-[#ffa05c] text-white flex items-center justify-center shadow-orange-btn border-4 border-white active:scale-90 transition-all hover:brightness-105"
        >
          <span className="material-symbols-outlined text-[28px]">directions_walk</span>
        </button>
      </div>

      {/* Health / Clean Air Info Tab */}
      <button
        type="button"
        onClick={onOpenExplainer}
        className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-slate-700 active:scale-95 transition-all"
      >
        <span className="material-symbols-outlined text-[23px]">spa</span>
        <span className="text-[10px] font-bold uppercase tracking-wider">Health</span>
      </button>
    </nav>
  );
};
