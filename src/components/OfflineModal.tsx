import React from 'react';
import { Coffee } from 'lucide-react';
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
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome Back"
    >
      <div className="w-full max-w-sm bg-[#0E1120] border border-[#28304A] rounded-2xl p-5 anim-pop space-y-3">
        <div className="flex items-center gap-2 text-[#22D3EE]">
          <Coffee className="w-5 h-5" />
          <h2 className="font-display font-bold text-lg text-white">Welcome Back</h2>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          Your local rig hummed safely for <strong className="text-white">{mins} min</strong> while
          you stepped away—no crises triggered and KLD stayed untouched.
        </p>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="bg-[#141828] border border-[#232A42] rounded-lg p-2.5">
            <div className="text-[10px] font-mono text-slate-400">Safe Tokens</div>
            <div className="font-mono font-bold text-[#22D3EE] tabular-nums">
              +{formatNumber(Math.floor(tokensEarned))}
            </div>
          </div>
          <div className="bg-[#141828] border border-[#232A42] rounded-lg p-2.5">
            <div className="text-[10px] font-mono text-slate-400">Safe Views</div>
            <div className="font-mono font-bold text-[#FACC15] tabular-nums">
              +{formatNumber(Math.floor(viewsEarned))}
            </div>
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="w-full py-2.5 rounded-lg bg-[#22D3EE] hover:bg-[#38bdf8] text-[#080914] font-display font-bold text-sm cursor-pointer transition-colors"
        >
          Resume Stream
        </button>
      </div>
    </div>
  );
};
