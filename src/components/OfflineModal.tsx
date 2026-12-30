import React from 'react';
import { formatNumber } from '../game/engine';

interface OfflineModalProps {
  seconds: number;
  tokensEarned: number;
  viewsEarned: number;
  onDismiss: () => void;
}

export const OfflineModal: React.FC<OfflineModalProps> = ({
  seconds,
  tokensEarned,
  viewsEarned,
  onDismiss,
}) => {
  const mins = Math.max(1, Math.round(seconds / 60));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/78 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome Back"
    >
      <div className="w-full max-w-sm bg-[#0B0F1F] border-2 border-[#22D3EE] anim-pop shadow-[6px_6px_0px_#050712] font-mono">
        <div className="px-3 py-2 bg-[#090D1C] border-b border-[#2A3352] flex items-center justify-between text-[11px]">
          <span className="bg-[#22D3EE] text-[#050712] font-bold px-1.5 py-0.5">
            display-popup
          </span>
          <span className="font-pixel text-[10px] text-white">
            SESSION RESUMED
          </span>
        </div>

        <div className="p-4 space-y-3">
          <p className="text-[12px] text-slate-300 leading-relaxed">
            Your local rig hummed safely for{' '}
            <strong className="text-white">{mins} min</strong> while you stepped away — zero
            crises triggered and KLD stayed untouched.
          </p>

          <div className="grid grid-cols-2 gap-1.5 text-center tabular-nums">
            <div className="bg-[#060914] border border-[#2A3352] p-2">
              <div className="text-[9px] text-slate-400">SAFE TOKENS</div>
              <div className="font-bold text-sm text-[#22D3EE]">
                +{formatNumber(Math.floor(tokensEarned))}
              </div>
            </div>
            <div className="bg-[#060914] border border-[#2A3352] p-2">
              <div className="text-[9px] text-slate-400">SAFE SUBS</div>
              <div className="font-bold text-sm text-[#FACC15]">
                +{formatNumber(Math.floor(viewsEarned))}
              </div>
            </div>
          </div>

          <button
            onClick={onDismiss}
            className="pixel-btn w-full py-2 bg-[#22D3EE] hover:bg-[#38BDF8] border border-[#67E8F9] text-[#050712] font-bold text-[11px] cursor-pointer"
          >
            &gt; RESUME STREAM [ESC]
          </button>
        </div>
      </div>
    </div>
  );
};
