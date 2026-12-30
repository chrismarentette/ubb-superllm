import React from 'react';
import { CLOUD_BASELINE, OPEN_WEIGHTS_BASELINE } from '../game/data';
import { BenchRunPoint, TierGrade } from '../game/types';

interface BobBenchChartProps {
  history: BenchRunPoint[];
  projectedScore: number;
  projectedGrade: TierGrade;
}

const GRADE_STYLE: Record<TierGrade, string> = {
  'S+': 'text-[#A855F7]',
  S: 'text-[#FACC15]',
  A: 'text-[#22D3EE]',
  B: 'text-[#34D399]',
  C: 'text-[#94A3B8]',
  D: 'text-[#F59E0B]',
  F: 'text-[#F87171]',
};

export const BobBenchChart: React.FC<BobBenchChartProps> = ({
  history,
  projectedScore,
  projectedGrade,
}) => {
  const width = 300;
  const height = 112;
  const padL = 26;
  const padR = 12;
  const padT = 12;
  const padB = 20;
  const minY = 0;
  const maxY = 72;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const points = history.slice(-10);
  const count = Math.max(points.length, 2);

  const getX = (idx: number) =>
    points.length <= 1 ? padL + plotW * 0.5 : padL + (idx / (count - 1)) * plotW;
  const getY = (val: number) =>
    padT + plotH - ((Math.max(minY, Math.min(maxY, val)) - minY) / (maxY - minY)) * plotH;

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.score).toFixed(1)}`)
    .join(' ');

  const latest = points[points.length - 1];
  const ticks = [10, 30, 50, 70];

  return (
    <div className="bg-[#0B0D1A] border border-[#232A42] rounded-lg p-3">
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
          Bob-Bench · Live
        </span>
        <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
          <span className="text-slate-400">Current Est:</span>
          <span className="text-[#22D3EE] font-semibold">{projectedScore}</span>
          <span className="text-slate-600">·</span>
          <span className={`font-bold ${GRADE_STYLE[projectedGrade]}`}>{projectedGrade}</span>
        </div>
      </div>

      {/* Inline legend echoing Bob's real stream graph */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] font-mono tabular-nums mb-1">
        <span className="text-[#FACC15]">Cloud {CLOUD_BASELINE}</span>
        <span className="text-[#F59E0B]">Open {OPEN_WEIGHTS_BASELINE}</span>
        <span className="text-[#22D3EE]">
          Local {latest ? latest.score : 0}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[108px] overflow-visible" role="img" aria-label="Bob-Bench score chart comparing local rig to Cloud and Open Weights baselines">
        {/* Horizontal gridlines */}
        {ticks.map((t) => {
          const y = getY(t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#1F253A" strokeWidth="1" />
              <text
                x={padL - 5}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-500 text-[9px] font-mono"
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Cloud Baseline (Yellow) */}
        <line
          x1={padL}
          y1={getY(CLOUD_BASELINE)}
          x2={width - padR}
          y2={getY(CLOUD_BASELINE)}
          stroke="#FACC15"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.9"
        />

        {/* Open Weights Baseline (Amber) */}
        <line
          x1={padL}
          y1={getY(OPEN_WEIGHTS_BASELINE)}
          x2={width - padR}
          y2={getY(OPEN_WEIGHTS_BASELINE)}
          stroke="#F59E0B"
          strokeWidth="1.2"
          strokeDasharray="2 3"
          opacity="0.75"
        />

        {/* Local projected dotted guide */}
        <line
          x1={padL}
          y1={getY(projectedScore)}
          x2={width - padR}
          y2={getY(projectedScore)}
          stroke="#22D3EE"
          strokeWidth="1"
          strokeDasharray="2 2"
          opacity="0.35"
        />

        {/* Local History Line */}
        {points.length > 1 && (
          <path
            d={pathD}
            fill="none"
            stroke="#22D3EE"
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* History Dots */}
        {points.map((p, i) => {
          const cx = getX(i);
          const cy = getY(p.score);
          const isLast = i === points.length - 1;
          const dotFill = p.score >= CLOUD_BASELINE ? '#A855F7' : '#22D3EE';
          return (
            <g key={p.run}>
              <circle
                cx={cx}
                cy={cy}
                r={isLast ? 4 : 2.8}
                fill={dotFill}
                stroke="#080914"
                strokeWidth="1.5"
              />
              <text
                x={cx}
                y={height - 4}
                textAnchor="middle"
                className="fill-slate-500 text-[9px] font-mono"
              >
                #{p.run}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
