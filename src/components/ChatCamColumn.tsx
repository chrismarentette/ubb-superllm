import React, { useEffect, useRef } from 'react';
import { BobMood, ChatMessage, CrisisState, DerivedRigStats } from '../game/types';
import { BobPixelCam } from './BobPixelCam';

interface ChatCamColumnProps {
  isActivePane: boolean;
  mood: BobMood;
  views: number;
  stats: DerivedRigStats;
  crisis: CrisisState;
  messages: ChatMessage[];
  onFocusPane: () => void;
  onSwitchToLocal: () => void;
  onFlushCache: () => void;
}

export const ChatCamColumn: React.FC<ChatCamColumnProps> = React.memo(({
  isActivePane,
  mood,
  views,
  stats,
  crisis,
  messages,
  onFocusPane,
  onSwitchToLocal,
  onFlushCache,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const hasActiveLimit = crisis.limitActive && !stats.immunities.noFiveHrLimit;
  const hasActivePoison = crisis.poisonActive && !stats.immunities.blockPoison;
  const hasCrisis = hasActiveLimit || hasActivePoison || stats.kldDegraded;

  return (
    <aside
      id="pane-2"
      onClickCapture={onFocusPane}
      className={`scroll-mt-24 tmux-pane ${
        hasCrisis ? 'tmux-pane-crisis' : isActivePane ? 'tmux-pane-active' : ''
      } flex flex-col min-h-0 min-w-0 pt-2.5`}
    >
      {/* Classic tmux top-border pane title tab */}
      <div
        className={`absolute -top-2.5 left-2.5 px-1.5 font-mono text-[11px] leading-tight z-10 ${
          hasCrisis
            ? 'bg-[#F87171] text-[#050712] font-bold'
            : isActivePane
            ? 'bg-[#22D3EE] text-[#050712] font-bold'
            : 'bg-[#0B0F1F] text-slate-400 border border-[#2A3352]'
        }`}
      >
        [2:stream-chat]{hasCrisis ? ' !' : ''}
      </div>

      <div className="flex flex-col gap-2.5 p-2.5 flex-1 min-h-0">
        {/* 16-Bit Pixel-Art Bob Webcam Card */}
        <BobPixelCam mood={mood} views={views} kldDegraded={stats.kldDegraded} />

        {/* Inline TUI Crisis Interrupt Bars */}
        {hasCrisis && (
          <div className="space-y-1.5 shrink-0 anim-slide-fade font-mono">
            {hasActiveLimit && (
              <div className="border border-[#F87171] bg-[#F87171]/12 p-2">
                <div className="text-[11px] font-bold text-[#F87171]">
                  [!] 5HR CLOUD LIMIT ({Math.ceil(crisis.limitRemaining)}s) · -70% tok/s
                </div>
                <div className="text-[10px] text-slate-200 mt-0.5 leading-snug">
                  Craft Pocket Model for permanent immunity.
                </div>
                <button
                  onClick={onSwitchToLocal}
                  className="pixel-btn mt-1.5 w-full py-1.5 px-2 bg-[#22D3EE] hover:bg-[#38BDF8] border border-[#67E8F9] text-[#050712] font-bold text-[11px] cursor-pointer"
                >
                  [S] SWITCH TO LOCAL (-4s)
                </button>
              </div>
            )}

            {hasActivePoison && (
              <div className="border border-[#F59E0B] bg-[#F59E0B]/12 p-2">
                <div className="text-[11px] font-bold text-[#FACC15]">
                  [!] KV CACHE POISONED (-{Math.round(crisis.poisonPenalty)}% KLD)
                </div>
                <div className="text-[10px] text-slate-200 mt-0.5 leading-snug">
                  Equip Clean Context to block permanently.
                </div>
                <button
                  onClick={onFlushCache}
                  className="pixel-btn mt-1.5 w-full py-1.5 px-2 bg-[#FACC15] hover:bg-[#FDE047] border border-[#FEF08A] text-[#050712] font-bold text-[11px] cursor-pointer"
                >
                  [F] FLUSH KV CACHE
                </button>
              </div>
            )}

            {stats.kldDegraded && (
              <div className="border border-[#A855F7] bg-[#A855F7]/15 p-2">
                <div className="text-[11px] font-bold text-[#D8B4FE]">
                  [!] KLD DEGRADED ({stats.kld}%) — GIBBERISH
                </div>
                <div className="text-[10px] text-slate-200 mt-0.5 leading-snug">
                  Subs paused. Add Calibration Data, Clean Context, or unequip Gremlin.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Authentic IRC / Terminal Dual-Platform Chat Stream */}
        <div className="flex flex-col flex-1 min-h-[160px] bg-[#060914] border border-[#2A3352] overflow-hidden">
          <div className="px-2 py-1 border-b border-[#2A3352] bg-[#090D1C] flex items-center justify-between font-mono text-[10px] shrink-0">
            <span className="text-slate-200 font-bold">#unbiased-bob-live</span>
            <span>
              <span className="text-[#F87171]">[YT]</span>
              <span className="text-slate-600 mx-1">·</span>
              <span className="text-[#C084FC]">[TW]</span>
            </span>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-2 py-2 space-y-1.5 font-mono text-[12px] leading-snug"
          >
            {messages.map((msg) => (
              <div key={msg.id} className="anim-slide-fade break-words">
                {msg.platform === 'system' ? (
                  <div className="text-[11px] text-[#22D3EE]">
                    <span className="text-[#67E8F9] font-bold">[SYS]</span> {msg.text}
                  </div>
                ) : msg.isBob ? (
                  <div className="text-[#FACC15]">
                    <span className="font-bold">[BOB] &lt;{msg.author}&gt;</span>{' '}
                    <span>{msg.text}</span>
                  </div>
                ) : (
                  <div>
                    <span
                      className={`text-[10px] mr-1 ${
                        msg.platform === 'youtube' ? 'text-[#F87171]' : 'text-[#C084FC]'
                      }`}
                    >
                      {msg.platform === 'youtube' ? '[YT]' : '[TW]'}
                    </span>
                    <span className="font-semibold mr-1" style={{ color: msg.color }}>
                      &lt;{msg.author}&gt;
                    </span>
                    <span className="text-slate-200">{msg.text}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
});
ChatCamColumn.displayName = 'ChatCamColumn';
