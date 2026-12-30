# Orchestration Directive: Unbiased Bob — 16-Bit Pixel Art & `tmux` TUI Overhaul

## Mission
Transform the playable **Unbiased Bob: Super LLM** prototype from its current rounded web-GUI look into a crisp, ultra-readable **16-bit pixel art + `tmux` terminal TUI** experience that feels unmistakably like a cozy late-night homelab livestream terminal.

**Golden Rule:** Preserve **100%** of the working game simulation, data, audio, and persistence (`localStorage`). Focus this pass on **visual identity, 16-bit pixel art graphics, `tmux` layout craft, keyboard accessibility, and radical UX clarity** (eliminating the "obtuse / noisy dashboard" feel).

---

## 1. What Already Works (DO NOT Break or Rewrite From Scratch)
- **Core Game Data (`src/game/data.ts`)**:
  - 5 base elements (`Base Weights`, `Quant`, `KV Cache`, `MTP Drafter`, `Calibration Data`) + 13 order-independent recipes culminating in `Super LLM`.
  - 6 adjacent Rack Synergy rules (`Zero-Drift Tune`, `Tamed Gremlin`, `Paged Speculation`, `Local Escape Hatch`, `Dual-Engine Harmony`, `S+ Dream Stack`).
  - 6 VRAM hardware tiers (`Loyal 6 GB` → `Homelab · 96 GB`).
  - Cloud (`51`) and Open Weights (`47`) baselines for Bob-Bench, stream prompts, gibberish outputs, and authentic YouTube/Twitch chat lines.
- **Simulation Engine (`src/game/engine.ts`)**:
  - Derived stats (`tokensPerSec`, `viewsPerSec`, `kld`, `isOffloaded`, `activeSynergies`, `immunities`, `benchScore`, `benchGrade`), smart recipe partner lookup, and number formatting.
- **Audio & Persistence (`src/game/audio.ts`, `src/game/storage.ts`)**:
  - Zero-dependency Web Audio synthesizer (`synth`) with mute toggle.
  - Safe `localStorage` autosave (`unbiased_bob_super_llm_v2`) + capped offline resume gains.
- **Existing Real Assets (`public/assets/aistudio/`)**:
  - `image_83faa684.png` — Unbiased Bob's real portrait (reference for the 16-bit pixel-art Bob character sprites!).
  - `Screenshot_From_2026-12-29_19-07-28_88fbe88e.png` — The iconic **flaming pixel-art dual-fan GPU "UNBIASED BOB" logo** (anchor visual style for ALL new sprites, frames, and flames!).
  - `Screenshot_From_2026-12-29_19-07-58_2995f145.png` — Bob's real 3-column livestream composition (benchmark graph, dual chat, webcam + sub count).
  - `Screenshot_From_2026-12-29_19-06-15_33ec6bf1.png` — Real YouTube thumbnail colors/moods (bold yellow/white/cyan, pixel dungeon purples).

---

## 2. Diagnosis: Why the Current UI Feels "Obtuse" & "Too Web-GUI"
1. **Card soup & rounded SaaS geometry**: Too many `rounded-xl` bordered boxes nested inside rounded bordered columns compete for attention.
2. **Micro-text density on boot**: Element tiles show `name + tier + vram + +Xt +Yv +Zk + match/immunity` all at once in tiny text, making the tray hard to scan.
3. **Unclear first-action hierarchy**: New players have to read prose to figure out the loop (`Combine → Equip → Run Prompt → Run Bench → Beat Cloud 51`).
4. **Thin SVG line icons vs. chunky pixel logo**: The iconic flaming pixel-art GPU logo clashes with sleek modern thin-stroke UI icons and Bob's photographic portrait.

---

## 3. Overhaul Blueprint

### A. 16-Bit Pixel Art Graphics Pass
- **Unbiased Bob 16-Bit Character Portraits**:
  - Create **3 cohesive 16-bit pixel-art mood portraits** (or crisp animated canvas/pixel-sprite sheets) modeled directly on `public/assets/aistudio/image_83faa684.png` (long brown hair, beard, floral Hawaiian shirt, headphones, thinking hand-on-chin silhouette, expressive eyes) in the exact **flaming GPU logo palette** (midnight indigo background, cyan/violet/gold dithering, crisp dark pixel outlines):
    - `bob_chill` — relaxed smirk / hand on chin, gentle head bob or blink animation.
    - `bob_hyped` — wide grin, cyan-violet flame aura, headphones pulsing slightly.
    - `bob_panic` — wide eyes, sweat drop, warm amber/coral warning tint.
  - Render all pixel artwork with `image-rendering: pixelated; image-rendering: crisp-edges;`.
- **16-Bit Pixel-Art Icons for All 18 Elements** (`src/components/ElementIcon.tsx`):
  - Replace the current thin line-art SVGs with sharp **16×16 pixel-grid SVG sprites** (integer `<rect>` pixels, dark outline, 3–4 shaded colors per sprite, matching SNES/GBA/retro-PC crispness).
  - Examples: glowing neural weight matrix (`Base Weights`), stepped bit-press (`Quant`), twin memory blocks (`KV Cache`), laughing horned pixel imp (`1-Bit Gremlin`), bonsai pixel tree (`Bonsai Quant`), pocket handheld GPU (`Pocket Model`), flaming crown GPU (`Super LLM`).
- **Pixel VRAM Blocks & Rack Cables**:
  - Render the VRAM gauge as chunky discrete **pixel memory segments** (cyan = filled, amber/red blinking = RAM offload spillover!).
  - Render adjacent **Rack Synergies** as glowing pixel bus traces connecting Slot 1↔2, 2↔3, or 3↔4.
- **Pixel Art Bob-Bench Chart (`src/components/BobBenchChart.tsx`)**:
  - Upgrade to a crisp CRT/pixel oscilloscope or stepped ASCII/pixel-plot chart with glowing yellow `CLOUD 51`, amber `OPEN 47`, and cyan `LOCAL` pixel squares/lines.

### B. Authentic `tmux` Terminal TUI Layout
- **Kill Rounded SaaS Chrome**: Replace `rounded-xl`/`rounded-2xl` soft web boxes with **razor-sharp `0px`–`2px` corners**, flat `1px` crisp borders (`#2A3352`), and active-pane highlighting (`#22D3EE` cyan or `#A855F7` violet with a classic `tmux` title tab sitting cleanly on the top border edge!).
- **Single-Window `tmux` Workspace Shell**:
  - **Pane `[0:bob-bench]` (Left)** — Rig hardware tier (`$842 3090`), pixel VRAM block bar, pixel Bob-Bench plot, compact 4-slot horizontal/vertical rack, clean `> run_prompt` & `> run_bench` command buttons.
  - **Pane `[1:workbench]` (Center)** — Focused **2-slot Fusion Chamber** with chunky pixel arrows (`[ A ] + [ B ] => [ ??? ]`), clean uncluttered Element Inventory grid (pixel icon + short label only), and a **single-line Inspector Bar** at the bottom of the pane showing full stats & Bob's tip for whichever element is hovered/focused!
  - **Pane `[2:stream-chat]` (Right)** — Top split: **16-bit Bob Sprite Cam** + sub counter (`SUBS: 00060`) echoing his real stream overlay. Bottom split: **authentic IRC/terminal chat stream** (`<@livenapalm> Loyal 6GB trust me bro`) + inline TUI crisis interrupt bars (`[!] 5HR LIMIT HIT -> [S] SWITCH TO LOCAL`).
- **Classic Bottom `tmux` Status Bar** (compact, ~28px, strictly real live data—no fake telemetry):
  - Left: `[0] bench*  [1] lab  [2] chat  [R] recipes`
  - Right: `VRAM 6/6G | KLD 100% | 0/13 | [Space] PAUSE | [M] SFX`
- **Typography Pairing**:
  - Headings / pane tabs / pixel logo / numbers: `Silkscreen` or `Press Start 2P` (sparingly on crisp short headers/badges) OR `VT323` paired cleanly with `JetBrains Mono` for ultra-legible body text, chat, tips, and numbers (`tabular-nums`). Ensure body copy stays crisp and readable ($\ge 12$–$13\text{px}$, WCAG AA contrast).
- **Optional CRT Effect Toggle**: Subtle scanlines + faint vignette, toggleable (`CRT: ON/OFF`) inside the top/status bar; respect `prefers-reduced-motion`.

### C. Radical UX Simplification (Fix "A Bit Obtuse")
1. **Unclutter Element Tiles**: Show ONLY **[16-bit Sprite] + [Name] + [tiny VRAM badge or green/cyan match pip]**. Move detailed `+tok/s`, `+views/s`, `KLD`, and immunity details into a crisp **TUI Inspector Footer** on hover/focus/selection! Instant massive readability jump.
2. **Guided First-3-Step Loop**:
   - Step 1: Highlight `Base Weights` + `Quant` with a crisp blinking pixel arrow (`►`) until the player places them and hits **Combine!**
   - Step 2: Briefly pulse the open **Rig Slot** to invite equipping `4-Bit Quant`.
   - Step 3: Highlight `> run_bench` once the player can afford their first evaluation so they watch their cyan dot climb toward `Cloud 51`.
3. **Full Keyboard-First Controls (coexisting with drag/drop & clicks)**:
   - `P`: Run Prompt
   - `B`: Run Bob-Bench
   - `Enter` / `C`: Combine Workbench slots
   - `R`: Toggle Recipe Book TUI overlay
   - `H`: Toggle Hint Match pips
   - `S`: Switch to Local (during 5-Hour Limit)
   - `F`: Flush KV Cache (during Cache Poisoning)
   - `Space`: Pause / Resume
   - `M`: Mute / Unmute SFX
   - `Esc`: Close modals / Clear workbench selection
4. **Crisp TUI Modals**: Restyle **Recipe Book**, **Synergy Table**, **Victory Celebration**, and **Welcome Back** as sharp `tmux` popup panes (`display-popup` aesthetic with ASCII-inspired double/single headers and hotkey footers like `[ESC] close`).

---

## 4. Suggested Execution Order
1. **Fonts & Design Tokens (`index.html`, `src/index.css`)**: Load pixel display font (`Silkscreen` + `VT323` alongside `JetBrains Mono`), add sharp pixel rendering utilities (`.pixelated`), `tmux` pane title borders, blinking cursor keyframes, and CRT toggle class.
2. **16-Bit Art Generation / Sprite Sheet**: Produce or hand-craft crisp pixel-art Bob mood frames (`chill`, `hyped`, `panicking`) referencing `public/assets/aistudio/image_83faa684.png` and upgrade `src/components/ElementIcon.tsx` to true 16×16 pixel-grid SVG sprites for all 18 elements.
3. **`tmux` Shell & Status Bar (`src/App.tsx`, `src/components/TopBar.tsx`)**: Convert the outer shell to a single-viewport desktop `tmux` session (gracefully stacked/tabbed on mobile!) with real keyboard shortcut handlers and a clean bottom status bar.
4. **De-Clutter Workbench & Inspector (`src/components/WorkbenchColumn.tsx`)**: Simplify tiles to icon + name + cue, add bottom TUI inspector strip, guided onboarding `►` pointer, and chunky pixel fusion slots.
5. **Restyle Stream Rig & Chat Panes (`src/components/StreamRigColumn.tsx`, `src/components/BobBenchChart.tsx`, `src/components/ChatCamColumn.tsx`)**: Discrete pixel VRAM blocks, pixel bus synergy connectors, pixel oscilloscope bench chart, 16-bit Bob webcam card, and IRC-styled chat stream with `[S]`/`[F]` crisis bars.
6. **Restyle TUI Modals (`RecipeBookModal`, `VictoryModal`, `OfflineModal`)**: Sharp `tmux` popup frames with crisp hotkey hints.
7. **Verify**: Run `npx tsc --noEmit` and `npm run build`, verify desktop (1440px) and mobile layouts, confirm zero console/runtime errors, zero broken images, and intact `localStorage` save compatibility.

---

## 5. Acceptance Criteria
- [ ] Zero rounded web-card/SaaS clutter; reads unmistakably as a cohesive **16-bit retro game + `tmux` terminal UI**.
- [ ] **Unbiased Bob** renders in authentic **16-bit pixel art** across all 3 moods (`chill`, `hyped`, `panicking`), visibly recognizable from `image_83faa684.png` and harmonized with the flaming pixel GPU logo.
- [ ] All 18 LLM elements have distinct, legible **16×16 pixel-art icons**.
- [ ] Element tray feels immediately scannable—full stat math lives in the focused TUI Inspector bar instead of crowding every tile.
- [ ] First-time player knows *instantly* what to click on Turn 1 without reading a paragraph.
- [ ] All existing features preserved: 13 recipes, 6 synergies, 6 VRAM brackets, RAM Offload, Bob-Bench chart, KLD gibberish, turn-paced crises, Web Audio synth, mute/pause/hints/CRT toggles, `localStorage` autosave, endless mode victory flow.
- [ ] `npm run build` and `tsc --noEmit` pass cleanly.
