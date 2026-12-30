import React from 'react';
import { BOB_GPU_LOGO_URL, CLOUD_BASELINE } from '../game/data';
import { formatNumber, getGradeFromScore } from '../game/engine';

interface VictoryModalProps {
  totalTokensEarned: number;
  views: number;
  totalPromptsRun: number;
  crisesCleared: number;
  bestByBracket: Record<number, number>;
  onContinue: () => void;
  onNewStream: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  totalTokensEarned,
  views,
  totalPromptsRun,
  crisesCleared,
  bestByBracket,
  onContinue,
  onNewStream,
}) => {
  const bestOverall = Math.max(0, ...Object.values(bestByBracket));
  const grade = getGradeFromScore(bestOverall);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Super LLM Complete"
    >
      <div className="w-full max-w-lg bg-[#0B0F1F] border-2 border-[#A855F7] anim-pop shadow-[6px_6px_0px_#050712]">
        {/* tmux display-popup header */}
        <div className="px-3 py-2 bg-[#090D1C] border-b border-[#A855F7]/70 flex items-center justify-between font-mono text-[11px]">
          <span className="bg-[#A855F7] text-white font-bold px-1.5 py-0.5">
            display-popup
          </span>
          <span className="font-pixel text-[11px] text-[#FACC15]">
            SUPER-LLM COMPLETE
          </span>
        </div>

        <div className="relative h-36 overflow-hidden border-b border-[#2A3352] bg-[#060914]">
          <img
            src={BOB_GPU_LOGO_URL}
            alt="Unbiased Bob flaming GPU emblem"
            className="w-full h-full object-cover pixelated"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F1F] via-[#0B0F1F]/30 to-transparent" />
          <div className="absolute bottom-2.5 left-4 right-4">
            <h2 className="font-pixel text-base text-[#FACC15]">
              ★ ALL 13 RECIPES UNLOCKED ★
            </h2>
          </div>
        </div>

        <div className="p-4 space-y-3.5 font-mono">
          <p className="text-[12px] text-slate-300 leading-relaxed">
            Zero hype, full local weights, and chat is going wild. Keep streaming in endless
            mode to crush the{' '}
            <span className="text-[#FACC15] font-bold">CLOUD ({CLOUD_BASELINE})</span> line on
            tighter VRAM brackets!
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center tabular-nums">
            <div className="bg-[#060914] border border-[#2A3352] p-2">
              <div className="text-[9px] text-slate-400">BEST BENCH</div>
              <div className="font-bold text-sm text-[#22D3EE]">
                {bestOverall} [{grade}]
              </div>
            </div>
            <div className="bg-[#060914] border border-[#2A3352] p-2">
              <div className="text-[9px] text-slate-400">TOKENS</div>
              <div className="font-bold text-sm text-white">
                {formatNumber(Math.floor(totalTokensEarned))}
              </div>
            </div>
            <div className="bg-[#060914] border border-[#2A3352] p-2">
              <div className="text-[9px] text-slate-400">SUBS</div>
              <div className="font-bold text-sm text-[#FACC15]">
                {formatNumber(Math.floor(views))}
              </div>
            </div>
            <div className="bg-[#060914] border border-[#2A3352] p-2">
              <div className="text-[9px] text-slate-400">CRISES FIXED</div>
              <div className="font-bold text-sm text-[#34D399]">
                {crisesCleared}
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 tabular-nums">
            PROMPTS RUN: <span className="text-slate-200">{totalPromptsRun}</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-1 text-[11px]">
            <button
              onClick={onContinue}
              className="pixel-btn flex-1 py-2 px-3 bg-[#22D3EE] hover:bg-[#38BDF8] border border-[#67E8F9] text-[#050712] font-bold cursor-pointer"
            >
              &gt; CONTINUE ENDLESS STREAM
            </button>
            <button
              onClick={onNewStream}
              className="pixel-btn py-2 px-3 bg-[#10162B] hover:bg-[#17203C] border border-[#2A3352] text-slate-200 font-bold cursor-pointer"
            >
              &gt; NEW STREAM
            </button>
          </div>
        </div>

        <div className="px-3 py-1.5 bg-[#090D1C] border-t border-[#2A3352] font-mono text-[10px] text-slate-400">
          [ESC] continue stream
        </div>
      </div>
    </div>
  );
};
