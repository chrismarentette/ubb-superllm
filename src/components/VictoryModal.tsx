import React from 'react';
import { Trophy } from 'lucide-react';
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
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Super LLM Complete"
    >
      <div className="w-full max-w-lg bg-[#0E1120] border border-[#A855F7]/60 rounded-2xl overflow-hidden anim-pop shadow-2xl shadow-[#A855F7]/20">
        <div className="relative h-40 overflow-hidden">
          <img
            src={BOB_GPU_LOGO_URL}
            alt="Unbiased Bob flaming GPU emblem"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1120] via-[#0E1120]/30 to-transparent" />
          <div className="absolute bottom-3 left-5 right-5 flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-[#FACC15]" />
            <h2 className="font-display font-extrabold text-2xl text-white">
              Super LLM Complete!
            </h2>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            You discovered all <strong className="text-white">13 recipes</strong> live on stream.
            Zero hype, full local weights, and chat is going wild. Keep streaming in endless mode to
            beat the <span className="text-[#FACC15] font-mono">Cloud ({CLOUD_BASELINE})</span> line on tighter VRAM brackets!
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="bg-[#141828] border border-[#232A42] rounded-lg p-2.5">
              <div className="text-[10px] font-mono text-slate-400">Best Bench</div>
              <div className="font-mono font-bold text-base text-[#22D3EE] tabular-nums">
                {bestOverall} ({grade})
              </div>
            </div>
            <div className="bg-[#141828] border border-[#232A42] rounded-lg p-2.5">
              <div className="text-[10px] font-mono text-slate-400">Tokens</div>
              <div className="font-mono font-bold text-base text-white tabular-nums">
                {formatNumber(Math.floor(totalTokensEarned))}
              </div>
            </div>
            <div className="bg-[#141828] border border-[#232A42] rounded-lg p-2.5">
              <div className="text-[10px] font-mono text-slate-400">Views/Subs</div>
              <div className="font-mono font-bold text-base text-[#FACC15] tabular-nums">
                {formatNumber(Math.floor(views))}
              </div>
            </div>
            <div className="bg-[#141828] border border-[#232A42] rounded-lg p-2.5">
              <div className="text-[10px] font-mono text-slate-400">Crises Fixed</div>
              <div className="font-mono font-bold text-base text-[#34D399] tabular-nums">
                {crisesCleared}
              </div>
            </div>
          </div>

          <div className="text-[11px] font-mono text-slate-400">
            Prompts run: <span className="text-slate-200 tabular-nums">{totalPromptsRun}</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              onClick={onContinue}
              className="flex-1 py-2.5 px-4 rounded-lg bg-[#22D3EE] hover:bg-[#38bdf8] text-[#080914] font-display font-bold text-sm cursor-pointer transition-colors"
            >
              Continue Endless Stream
            </button>
            <button
              onClick={onNewStream}
              className="py-2.5 px-4 rounded-lg bg-[#141828] hover:bg-[#1C2135] border border-[#28304A] text-slate-200 font-medium text-sm cursor-pointer transition-colors"
            >
              New Stream
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
