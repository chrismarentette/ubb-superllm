import React from 'react';
import { CLOUD_BASELINE, OPEN_WEIGHTS_BASELINE } from '../game/data';
import { BenchRunPoint, TierGrade } from '../game/types';

interface BobBenchChartProps {
  history: BenchRunPoint[];
  projectedScore: number;
  projectedGrade: TierGrade;
}

const GRADE_STYLE: Record<TierGrade, string> = {
  'S+': 'text-[#D8B4FE]',
  S: 'text-[#FACC15]',
  A: 'text-[#22D3EE]',
  B: 'text-[#34D399]',
  C: 'text-[#94A3B8]',
  D: 'text-[#F59E0B]',
  F: 'text-[#F87171]',
};

export const BobBenchChart: React.FC<BobBenchChartProps> = React.memo(({
  history,
  projectedScore,
  projectedGrade,
}) => {
  const width = 300;
  const height = 96;
  const padL = 24;
  const padR = 10;
  const padT = 10;
  const padB = 18;
  const minY = 0;
  const maxY = 72;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const points = history.slice(-10);
  const count = Math.max(points.length, 2);

  const getX = (idx: number) =>
    Math.round(points.length <= 1 ? padL + plotW * 0.5 : padL + (idx / (count - 1)) * plotW);
  const getY = (val: number) =>
    Math.round(padT + plotH - ((Math.max(minY, Math.min(maxY, val)) - minY) / (maxY - minY)) * plotH);

  // Crisp stepped oscilloscope polyline
  const pathParts: string[] = [];
  points.forEach((p, i) => {
    const x = getX(i);
    const y = getY(p.score);
    if (i === 0) {
      pathParts.push(`M ${x} ${y}`);
    } else {
      const prevX = getX(i - 1);
      const midX = Math.round((prevX + x) / 2);
      const prevY = getY(points[i - 1].score);
      pathParts.push(`L ${midX} ${prevY} L ${midX} ${y} L ${x} ${y}`);
    }
  });
  const pathD = pathParts.join(' ');

  const latest = points[points.length - 1];
  const ticks = [10, 30, 50, 70];

  return (
    <div className="bg-[#060914] border border-[#2A3352] p-2.5">
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-pixel text-[10px] text-slate-300 tracking-wide">
          BOB-BENCH // LIVE
        </span>
        <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums">
          <span className="text-slate-500">EST</span>
          <span className="text-[#22D3EE] font-bold">{projectedScore}</span>
          <span className={`font-bold ${GRADE_STYLE[projectedGrade]}`}>
            [{projectedGrade}]
          </span>
        </div>
      </div>

      {/* Inline pixel square legend */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] font-mono tabular-nums mb-1">
        <span className="inline-flex items-center gap-1 text-[#FACC15]">
          <span className="w-2 h-2 bg-[#FACC15] inline-block" aria-hidden="true" />
          CLOUD {CLOUD_BASELINE}
        </span>
        <span className="inline-flex items-center gap-1 text-[#F59E0B]">
          <span className="w-2 h-2 bg-[#F59E0B] inline-block" aria-hidden="true" />
          OPEN {OPEN_WEIGHTS_BASELINE}
        </span>
        <span className="inline-flex items-center gap-1 text-[#22D3EE]">
          <span className="w-2 h-2 bg-[#22D3EE] inline-block" aria-hidden="true" />
          LOCAL {latest ? latest.score : 0}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        shapeRendering="crispEdges"
        className="w-full h-[94px] overflow-visible"
        role="img"
        aria-label="Bob-Bench score chart comparing local rig to Cloud and Open Weights baselines"
      >
        {/* Subtle CRT plot area backdrop */}
        <rect x={padL} y={padT} width={plotW} height={plotH} fill="#080C1A" stroke="#1E2744" strokeWidth="1" />

        {/* Horizontal pixel gridlines */}
        {ticks.map((t) => {
          const y = getY(t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#1B2340" strokeWidth="1" />
              <text
                x={padL - 4}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-500 text-[9px] font-mono"
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Cloud Baseline (Yellow dashed) */}
        <line
          x1={padL}
          y1={getY(CLOUD_BASELINE)}
          x2={width - padR}
          y2={getY(CLOUD_BASELINE)}
          stroke="#FACC15"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {/* Open Weights Baseline (Amber dashed) */}
        <line
          x1={padL}
          y1={getY(OPEN_WEIGHTS_BASELINE)}
          x2={width - padR}
          y2={getY(OPEN_WEIGHTS_BASELINE)}
          stroke="#F59E0B"
          strokeWidth="1"
          strokeDasharray="2 3"
          opacity="0.85"
        />

        {/* Projected current score guide */}
        <line
          x1={padL}
          y1={getY(projectedScore)}
          x2={width - padR}
          y2={getY(projectedScore)}
          stroke="#22D3EE"
          strokeWidth="1"
          strokeDasharray="2 2"
          opacity="0.4"
        />

        {/* Stepped Local History Trace */}
        {points.length > 1 && (
          <path d={pathD} fill="none" stroke="#22D3EE" strokeWidth="2" />
        )}

        {/* Square Pixel Plot Markers */}
        {points.map((p, i) => {
          const cx = getX(i);
          const cy = getY(p.score);
          const isLast = i === points.length - 1;
          const beats = p.score >= CLOUD_BASELINE;
          const size = isLast ? 6 : 4;
          const half = size / 2;
          return (
            <g key={p.run}>
              <rect
                x={cx - half}
                y={cy - half}
                width={size}
                height={size}
                fill={beats ? '#A855F7' : '#22D3EE'}
                stroke="#050712"
                strokeWidth="1"
              />
              {beats && (
                <rect x={cx - 1} y={cy - 1} width="2" height="2" fill="#FACC15" />
              )}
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
});
BobBenchChart.displayName = 'BobBenchChart';
