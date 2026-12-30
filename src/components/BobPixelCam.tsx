import React from 'react';
import { BOB_GPU_LOGO_URL, BOB_PIXEL_PORTRAITS, MILESTONE_SUB_LABELS } from '../game/data';
import { formatNumber } from '../game/engine';
import { BobMood } from '../game/types';

interface BobPixelCamProps {
  mood: BobMood;
  views: number;
  kldDegraded: boolean;
}

export const BobPixelCam: React.FC<BobPixelCamProps> = React.memo(({ mood, views, kldDegraded }) => {
  const currentMilestone =
    [...MILESTONE_SUB_LABELS].reverse().find((m) => views >= m.count) ?? MILESTONE_SUB_LABELS[0];

  const wholeViews = Math.floor(views);
  const subCounterDisplay =
    wholeViews < 10000 ? String(wholeViews).padStart(5, '0') : formatNumber(wholeViews);

  const moodConfig =
    mood === 'hyped'
      ? {
          tag: 'HYPED',
          tagClass: 'text-[#FACC15] border-[#A855F7] bg-[#0B0F1F]/90',
          frameClass: 'border-[#A855F7]',
          animClass: 'anim-bob-hyped',
          caption: 'THIS MODEL IS INSANE!',
          captionClass: 'text-[#FACC15]',
        }
      : mood === 'panicking'
      ? {
          tag: 'PANIC',
          tagClass: 'text-[#F87171] border-[#F87171] bg-[#0B0F1F]/90',
          frameClass: 'border-[#F87171]',
          animClass: 'anim-bob-panic',
          caption: kldDegraded ? 'KLD FELL OFF A CLIFF' : 'WAIT -- STREAM CRISIS!!',
          captionClass: 'text-[#F87171]',
        }
      : {
          tag: 'CHILL',
          tagClass: 'text-[#22D3EE] border-[#22D3EE]/70 bg-[#0B0F1F]/90',
          frameClass: 'border-[#2A3352]',
          animClass: '',
          caption: 'Allergic to hype',
          captionClass: 'text-[#22D3EE]',
        };

  return (
    <div className={`border ${moodConfig.frameClass} bg-[#060914] shrink-0 overflow-hidden`}>
      {/* 16-Bit Pixel-Art Webcam Frame */}
      <div className="relative h-40 sm:h-44 bg-[#060914] overflow-hidden">
        <img
          src={BOB_PIXEL_PORTRAITS[mood]}
          alt={`Unbiased Bob 16-bit portrait (${mood})`}
          className={`w-full h-full object-cover object-center pixelated ${moodConfig.animClass}`}
        />
        <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-25" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060914] via-transparent to-[#060914]/35" />

        {/* Top-left LIVE + Mood Badge */}
        <div className="absolute top-1.5 left-1.5 flex items-center gap-1.5 font-mono text-[10px]">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#060914]/90 border border-[#F87171]/80 text-[#F87171] font-bold">
            <span className="w-1.5 h-1.5 bg-[#F87171] anim-blink inline-block" aria-hidden="true" />
            LIVE
          </span>
          <span className={`px-1.5 py-0.5 border font-bold ${moodConfig.tagClass}`}>
            {moodConfig.tag}
          </span>
        </div>

        {/* Bottom Caption Bar */}
        <div className="absolute bottom-0 inset-x-0 px-2 py-1.5 bg-[#060914]/88 border-t border-[#1F2744]">
          <div className={`font-mono text-[11px] font-bold truncate ${moodConfig.captionClass}`}>
            &gt; {moodConfig.caption}
          </div>
        </div>
      </div>

      {/* Lower-Third Overlay Echoing Bob's Real Stream Layout */}
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 bg-[#090D1C] border-t border-[#2A3352]">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={BOB_GPU_LOGO_URL}
            alt="Unbiased Bob GPU emblem"
            className="w-9 h-6 object-cover border border-[#2A3352] pixelated shrink-0"
          />
          <div className="min-w-0">
            <div className="font-pixel text-[10px] text-white leading-tight truncate">
              UNBIASED BOB
            </div>
            <div className="text-[10px] font-mono text-slate-400 truncate">
              {currentMilestone.label}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0 border-l border-[#2A3352] pl-2.5">
          <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400 leading-none">
            SUBS
          </div>
          <div className="font-vt text-2xl leading-none text-[#FACC15] tabular-nums tracking-wider mt-0.5">
            {subCounterDisplay}
          </div>
        </div>
      </div>
    </div>
  );
});
BobPixelCam.displayName = 'BobPixelCam';
