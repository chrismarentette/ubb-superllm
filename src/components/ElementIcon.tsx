import React from 'react';
import { ElementId } from '../game/types';

interface ElementIconProps {
  id: ElementId;
  className?: string;
}

// Shared 16-bit palette anchored to the flaming dual-fan GPU logo
const P: Record<string, string> = {
  '.': '', // transparent
  k: '#050712', // dark pixel outline
  // Cyans
  c: '#22D3EE',
  C: '#67E8F9',
  b: '#0E7490',
  // Violets
  v: '#A855F7',
  V: '#D8B4FE',
  p: '#6B21A8',
  // Gold / Amber
  y: '#FACC15',
  Y: '#FEF08A',
  a: '#D97706',
  // Emerald
  g: '#34D399',
  G: '#A7F3D0',
  d: '#059669',
  // Coral / Red
  r: '#F87171',
  R: '#FCA5A5',
  m: '#B91C1C',
  // Wood / Brown (bonsai trunk)
  n: '#92400E',
  N: '#B45309',
  // Neutrals / Steel
  w: '#F8FAFC',
  s: '#CBD5E1',
  t: '#64748B',
  e: '#1E293B',
  i: '#0F172A',
};

// Strictly 16x16 pixel matrices for every element
const SPRITES: Record<ElementId, readonly string[]> = {
  base_weights: [
    '................',
    '.kkkkkkkkkkkkkk.',
    'kbbccccccccccbbk',
    'kbiCCiiiiiiCCibk',
    'kbiCCbbbbbCCbibk',
    'kbiiibiiiibiiibk',
    'kbiiibkbbkbiiibk',
    'kbiiibkCCkbiiibk',
    'kbiiibkCCkbiiibk',
    'kbiiibkbbkbiiibk',
    'kbiiibiiiibiiibk',
    'kbiwwbbbbbbCCibk',
    'kbiCCiiiiiiwwibk',
    'kbbccccccccccbbk',
    '.kkkkkkkkkkkkkk.',
    '................',
  ],
  quant: [
    '...kkkkkkkkkk...',
    '..kYYYYyyyyyyk..',
    '..kyyaaaaaayyk..',
    '...kkkkyykkkk...',
    '.....kkyykk.....',
    '.kkkkkkYYkkkkkk.',
    'kssssssssssssssk',
    'kttCCCCCCCCCCttk',
    '.kkbbccccccbbkk.',
    '..kbbbbbbbbbbk..',
    '..kbiiwbbwiiwk..',
    'kssbbccbbccbbssk',
    'kttttttttttttttk',
    'keeeeeeeeeeeeeek',
    '.kkkkkkkkkkkkkk.',
    '................',
  ],
  kv_cache: [
    '................',
    '.kkkkkk..kkkkkk.',
    'kGGGGGGkkggggggk',
    'kgwGddgkkdGGwddk',
    'kgddGGgkkdddGddk',
    'kddddddkkddddddk',
    '.kkkkkk..kkkkkk.',
    '.kcccckkkkcccck.',
    '.keeeee..eeeeek.',
    '.kkkkkk..kkkkkk.',
    'kggggggkkGGGGGGk',
    'kdGGwddkkgwGddgk',
    'kdddGddkkgddGGgk',
    'kddddddkkddddddk',
    '.kkkkkkkkkkkkkk.',
    '................',
  ],
  mtp_drafter: [
    '................',
    '..kkk...kkk..kk.',
    '.kpVpk.kpcCk.kCk',
    '.kkvVpk.kCCckkCk',
    '..kkvVpk.kCckkCk',
    '...kkvVpk.kckkCk',
    '....kkvVkkcckkck',
    '.....kvVkkCCkcck',
    '.....kvVkkCCkcck',
    '....kkvVkkcckkck',
    '...kkvVpk.kckkCk',
    '..kkvVpk.kCckkCk',
    '.kkvVpk.kCCckkCk',
    '.kpVpk.kpcCk.kCk',
    '..kkk...kkk..kk.',
    '................',
  ],
  calibration_data: [
    '................',
    '.kkkkkkkkkkkkkk.',
    'kiiiiiiYYiiiiiik',
    'kiiiiiiyyiiiiiik',
    'kiiiiiGggGiiiiik',
    'kiiiiiGyygiiiiik',
    'kiiiiGGyyGGiiiik',
    'kiiiiGGyyGGiiiik',
    'kiiiGGGyyGGGiiik',
    'kiiGGggyyggGGiik',
    'kiGGgggYYgggGGik',
    'kGGggggYYggggGGk',
    'kssssssYYssssssk',
    'keeeeeeeeeeeeeek',
    '.kkkkkkkkkkkkkk.',
    '................',
  ],
  four_bit_quant: [
    '....k.k..k.k....',
    '..kkkkkkkkkkkk..',
    '.kCCccccccccCCk.',
    'kcciwwwwwwwwicck',
    'kcciwiwiiwwiicck',
    '.kciwiwiiwiwicck',
    'kcciwwwiiwwiicck',
    'kcciiiwiiwiwicck',
    '.kciiiwiiwwiicck',
    'kcciiiiiiiiiicck',
    'kbbccccccccccbbk',
    '.kkyykkyykkyykk.',
    '..kaa..aa..aa...',
    '..kYY..YY..YY...',
    '...kk..kk..kk...',
    '................',
  ],
  one_bit_gremlin: [
    '.kk..........kk.',
    'kRRk........kRRk',
    'krrmk.kkkk.kmrrk',
    '.krmkrrrrrrkmrk.',
    '..kRRRRrrrrRRk..',
    '..krrrrrrrrrrk..',
    '.krrkYYkkYYkrrk.',
    '.krrkyykkYYkrrk.',
    '.krrmrrrrrrmrrk.',
    '.krrkwkwkwkwrrk.',
    '.krmkwwwwwwkmrk.',
    '..kmmkmmmmkmmk..',
    '...kmrrmmrrmk...',
    '..kmmk.kk.kmmk..',
    '..kkk......kkk..',
    '................',
  ],
  flash_attention: [
    '.......kkkkkk...',
    '......kVCCCCk...',
    '.....kVCwwwCk...',
    '....kVCwwCCk....',
    '...kVCwwCCk.....',
    '..kVCwwCCkkkkkk.',
    '..kCwwwwCCCCCck.',
    '..kkkkkwwCCcck..',
    '......kwwCCck...',
    '.....kCwCCck....',
    '....kVCwCck.....',
    '...kVCwCck......',
    '..kVCcCck.......',
    '..kVbbck........',
    '...kkkk.........',
    '................',
  ],
  clean_context: [
    '......kkkk......',
    '...kkkGGGGkkk...',
    '.kkGGggggggGGkk.',
    '.kggdggggggdggk.',
    '.kgdgggggggwdgk.',
    '.kgdggggggwwdgk.',
    '.kgdgwwggwwgdgk.',
    '.kgdggwwwwgdggk.',
    '..kgdggwwgdggk..',
    '..kgdgggggdggk..',
    '...kgdgggdggk...',
    '....kggggggk....',
    '.....kddddk.....',
    '......kddk......',
    '.......kk.......',
    '................',
  ],
  speculative_engine: [
    '.......kk.......',
    '......kVVk......',
    '.....kVvvVk.....',
    '.....kvwwvk.....',
    '....kvpCCpvk....',
    '....kvpCCpvk....',
    '...kppvvvvppk...',
    '..kpVVvvvvVVpk..',
    '.kpVVkppppkVVpk.',
    '.kppk.kCCk.kppk.',
    '..kk.kCwwCk.kk..',
    '.....kCYYCk.....',
    '......kCCk......',
    '......kcck......',
    '.......kk.......',
    '................',
  ],
  calibrated_q4: [
    '......kkkk......',
    '....kkdGGdkk....',
    '...kdggYYggdk...',
    '..kdgiiyyiidgk..',
    '.kdgiigyygiigdk.',
    '.kdgiggyyggigdk.',
    'kGYygYYwwYYgyYGk',
    'kggyyyywwyyyyggk',
    'kGYygYYwwYYgyYGk',
    '.kdgiggyyggigdk.',
    '.kdgiigyygiigdk.',
    '..kdgiiyyiidgk..',
    '...kdggYYggdk...',
    '....kkdGGdkk....',
    '......kkkk......',
    '................',
  ],
  bonsai_quant: [
    '....kkkkkk......',
    '..kkGGGGGGkkk...',
    '.kGGggGGgCGGgk..',
    '.kgggdggGggCgck.',
    '..kkkggdnnkCCck.',
    'kkkkkddnnk.kkk..',
    'kGGggkknnk......',
    'kggdgknnNnk.....',
    '.kkkkkNnnnk.....',
    '......kNNnk.....',
    '...kkknNNnkkk...',
    '..kssssssssssk..',
    '..kttttttttttk..',
    '...keeeeeeeeek..',
    '....kkkkkkkkk...',
    '................',
  ],
  pocket_model: [
    '...kkkkkkkkkk...',
    '..kYYYYyyyyyyk..',
    '..kyeeeeeeeeeyk.',
    '..kyekCCCCkeyk..',
    '..kyekCwwCkeyk..',
    '..kyekcCCckeyk..',
    '..kyekcccckeyk..',
    '..kyeeeeeeeeeyk.',
    '..kyyttaaayyyk..',
    '..kykckaaagkyk..',
    '..kykkkaaakkyk..',
    '..kyyyaaaaryyk..',
    '..kyaaaaaaaayk..',
    '..kssssssssssk..',
    '...kkkkkkkkkk...',
    '................',
  ],
  turbo_pipeline: [
    '................',
    '.kkkkkkkkkkkkkk.',
    'kpVVVVVVVVVVVVpk',
    'kvppppppppppppvk',
    'kpeeeCCeCCeeCcpk',
    'kpweCCCCCCCwCCpk',
    'kpewCCCCwwwCCwpk',
    'kpweCCCCCCCwCCpk',
    'kpeeeCCeCCeeCcpk',
    'kvppppppppppppvk',
    'kppVVvvvvvvVVppk',
    '.kkkkkkkkkkkkkk.',
    '..kcck....kcck..',
    '..kCCk....kCCk..',
    '...kk......kk...',
    '................',
  ],
  verified_drafter: [
    '................',
    '..kkkkkkkkkkkk..',
    '.kCCccccccccCCk.',
    'kcciiiiiiiiiiick',
    'kcbiwwwwwwggwick',
    'kcbiwwwwggGgwcck',
    'kbbiwGGggGgwickk',
    'kbbiwwgGggwick..',
    'kbbiwwwggwick...',
    'kbbiiiiiiiiik...',
    'kbbccccccccck...',
    '.kbbccccccbbk...',
    '.kCCbb..bbCCk...',
    '..kkk....kkk....',
    '................',
    '................',
  ],
  homelab_workhorse: [
    '................',
    '.kkkkkkkkkkkkkk.',
    'kssssssssssssssk',
    'keggeeeeeeeeeegk',
    'keggewwwwwwweyak',
    'ketttttttttttttk',
    '.kkkkkkkkkkkkkk.',
    'kssssssssssssssk',
    'keCCeeeeeeeeeeCk',
    'keCCewwwwwwweyak',
    'ketttttttttttttk',
    'keeeeeeeeeeeeeek',
    'kYYyeeeeeeeeeyYk',
    '.kk..kkkkkk..kk.',
    '................',
    '................',
  ],
  speedrun_stack: [
    '......kkkk......',
    '....kkYYYYkk....',
    '..kkYyttttyYkk..',
    '.kyytiiiiiiityk.',
    '.kytiiiiiivvtyk.',
    'kyytiiiiivVityyk',
    'kytiiiiivViiityk',
    'kytiiiiVViiiityk',
    'kyyiiiVViiiiiyyk',
    '.kytiiCCiiiiytk.',
    '.kyytiCCiiiytkk.',
    '..kyttttttttyk..',
    '...kyaaaaaayk...',
    '....kYYYYYYk....',
    '.....kkkkkk.....',
    '................',
  ],
  super_llm: [
    '..k...k..k...k..',
    '.kYk.kYkkYk.kYk.',
    '.kyYkyyYYyykyYk.',
    '..kYYYYYYYYYYk..',
    '..kppvvvvvvppk..',
    '.kvVVccccccVVvk.',
    'kvVVCCwwwwCCVVvk',
    'ksskksssssskkssk',
    'kskCCksssskCCksk',
    'kskcCksssskcCksk',
    'ksskksssssskkssk',
    'keeeeeeeeeeeeeek',
    '.kkaaYYaaYYaakk.',
    '..kYYaaYYaaYYk..',
    '...kkkkkkkkkk...',
    '................',
  ],
};

function renderPixelGrid(grid: readonly string[]) {
  const rects: React.ReactElement[] = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = P[ch];
      if (!fill) {
        x++;
        continue;
      }
      let runEnd = x + 1;
      while (runEnd < row.length && row[runEnd] === ch) {
        runEnd++;
      }
      rects.push(
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={runEnd - x}
          height={1}
          fill={fill}
        />
      );
      x = runEnd;
    }
  }
  return rects;
}

const SPRITE_RECTS: Record<ElementId, React.ReactElement[]> = (
  Object.keys(SPRITES) as ElementId[]
).reduce((acc, id) => {
  acc[id] = renderPixelGrid(SPRITES[id]);
  return acc;
}, {} as Record<ElementId, React.ReactElement[]>);

export const ElementIcon: React.FC<ElementIconProps> = React.memo(
  ({ id, className = 'w-6 h-6' }) => {
    const rects = SPRITE_RECTS[id];
    if (!rects) return null;
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className={`${className} pixelated shrink-0`}
        aria-hidden="true"
      >
        {rects}
      </svg>
    );
  }
);
ElementIcon.displayName = 'ElementIcon';
