import React, { useEffect, useRef } from 'react';
import { AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { BOB_GPU_LOGO_URL, BOB_PORTRAIT_URL, MILESTONE_SUB_LABELS } from '../game/data';
import { formatNumber } from '../game/engine';
import { BobMood, ChatMessage, CrisisState, DerivedRigStats } from '../game/types';

interface ChatCamColumnProps {
  mood: BobMood;
  views: number;
  stats: DerivedRigStats;
  crisis: CrisisState;
  messages: ChatMessage[];
  onSwitchToLocal: () => void;
  onFlushCache: () => void;
}

export const ChatCamColumn: React.FC<ChatCamColumnProps> = ({
  mood,
  views,
  stats,
  crisis,
  messages,
  onSwitchToLocal,
  onFlushCache,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const currentMilestone =
    [...MILESTONE_SUB_LABELS].reverse().find((m) => views >= m.count) ?? MILESTONE_SUB_LABELS[0];

  const moodConfig =
    mood === 'hyped'
      ? {
          label: 'HYPED',
          caption: 'THIS MODEL IS INSANE',
          frameClass: 'border-[#A855F7] shadow-[0_0_24px_rgba(168,85,247,0.28)] anim-mood-hyped',
          captionClass: 'text-[#FACC15]',
        }
      : mood === 'panicking'
      ? {
          label: 'PANICKING',
          caption: stats.kldDegraded ? 'KLD FELL OFF A CLIFF' : 'WAIT — STREAM CRISIS?!',
          frameClass: 'border-[#F87171] shadow-[0_0_22px_rgba(248,113,113,0.25)] anim-mood-panic',
          captionClass: 'text-[#F87171]',
        }
      : {
          label: 'CHILL',
          caption: 'Allergic to hype',
          frameClass: 'border-[#28304A]',
          captionClass: 'text-[#22D3EE]',
        };

  const hasActiveLimit = crisis.limitActive && !stats.immunities.noFiveHrLimit;
  const hasActivePoison = crisis.poisonActive && !stats.immunities.blockPoison;

  return (
    <aside className="flex flex-col gap-3 bg-[#0E1120] border border-[#232A42] rounded-xl p-4 h-full min-w-0">
      {/* Unbiased Bob Streamer Cam Card */}
      <div className={`rounded-xl overflow-hidden border bg-[#080914] transition-all ${moodConfig.frameClass}`}>
        <div className="relative h-44 bg-[#0D1021] overflow-hidden">
          <img
            src={BOB_PORTRAIT_URL}
            alt="Unbiased Bob portrait"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
          {/* Subtle CRT scanline sheen matching portrait aesthetic */}
          <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-30" />
          {/* Measured scrim for legible bottom caption */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080914] via-[#080914]/25 to-transparent" />

          <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-300">
                Mood · <span className={moodConfig.captionClass}>{moodConfig.label}</span>
              </div>
              <div className={`font-display font-bold text-sm leading-tight ${moodConfig.captionClass}`}>
                {moodConfig.caption}
              </div>
            </div>
          </div>
        </div>

        {/* Lower overlay echoing Bob's real stream sub count bar */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#0B0E1D] border-t border-[#232A42]">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={BOB_GPU_LOGO_URL}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-9 h-6 rounded object-cover border border-[#28304A] shrink-0"
            />
            <div className="min-w-0">
              <div className="font-display font-bold text-xs text-white truncate">Unbiased Bob</div>
              <div className="text-[10px] font-mono text-slate-400 truncate">
                {currentMilestone.label}
              </div>
            </div>
          </div>
          <div className="text-right shrink-0 border-l border-[#232A42] pl-2.5">
            <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
              Views/Subs
            </div>
            <div className="font-mono font-bold text-sm text-[#FACC15] tabular-nums leading-tight">
              {formatNumber(Math.floor(views))}
            </div>
          </div>
        </div>
      </div>

      {/* Antagonist Crisis Alert Banners (Wait patiently — zero AFK punishment!) */}
      {(hasActiveLimit || hasActivePoison || stats.kldDegraded) && (
        <div className="space-y-2 anim-slide-fade">
          {hasActiveLimit && (
            <div className="rounded-lg border border-[#F87171]/60 bg-[#F87171]/12 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[#F87171]">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    5-Hour Cloud Limit!
                  </div>
                  <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">
                    Tokens/s cut by 70% ({Math.ceil(crisis.limitRemaining)}s left). Craft Pocket Model for immunity.
                  </p>
                </div>
              </div>
              <button
                onClick={onSwitchToLocal}
                className="mt-2 w-full py-1.5 px-3 rounded-md bg-[#22D3EE] hover:bg-[#38bdf8] text-[#080914] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Zap className="w-3.5 h-3.5" />
                Switch to Local (-4s)
              </button>
            </div>
          )}

          {hasActivePoison && (
            <div className="rounded-lg border border-[#F59E0B]/60 bg-[#F59E0B]/12 p-3">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[#FACC15]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                KV Cache Poisoned!
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">
                Draining KLD (-{Math.round(crisis.poisonPenalty)}% penalty). Equip Clean Context to block permanently.
              </p>
              <button
                onClick={onFlushCache}
                className="mt-2 w-full py-1.5 px-3 rounded-md bg-[#FACC15] hover:bg-[#fde047] text-[#080914] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Flush KV Cache
              </button>
            </div>
          )}

          {stats.kldDegraded && (
            <div className="rounded-lg border border-[#A855F7]/60 bg-[#A855F7]/12 p-3">
              <div className="text-xs font-display font-bold text-[#C084FC]">
                KLD Degradation ({stats.kld}%)
              </div>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">
                View growth paused and prompts turned to gibberish. Add Calibration Data, Clean Context, or unequip the Gremlin.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Dual-Platform Live Chat Feed */}
      <div className="flex flex-col flex-1 min-h-[220px] bg-[#0B0D1A] border border-[#232A42] rounded-xl overflow-hidden">
        <div className="px-3 py-2 border-b border-[#232A42] flex items-center justify-between bg-[#101426]">
          <span className="font-display font-bold text-xs text-white">Live chat</span>
          <span className="text-[10px] font-mono text-slate-400">
            <span className="text-[#F87171]">YouTube</span>
            <span className="text-slate-600 mx-1">·</span>
            <span className="text-[#C084FC]">Twitch</span>
          </span>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2 text-[12px] leading-snug"
        >
          {messages.map((msg) => (
            <div key={msg.id} className="anim-slide-fade break-words">
              {msg.platform === 'system' ? (
                <div className="text-[11px] font-mono text-[#22D3EE] py-0.5">
                  {msg.text}
                </div>
              ) : (
                <div>
                  <span
                    className="font-mono font-semibold text-[11px] mr-1.5"
                    style={{ color: msg.color }}
                  >
                    {msg.author}
                  </span>
                  <span className={msg.isBob ? 'text-[#FACC15] font-medium' : 'text-slate-200'}>
                    {msg.text}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
