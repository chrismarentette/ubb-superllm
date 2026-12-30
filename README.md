# Unbiased Bob: Super LLM

A cozy 16-bit pixel-art + `tmux` terminal idle & alchemy lab where you combine local-AI concepts, tune adjacent rack synergies, handle live stream crises, and chase **Cloud (51)** on Bob-Bench.

**Play Live (GitHub Pages):** https://chrismarentette.github.io/ubb-superllm/

## Features
- **16-Bit Pixel Art + `tmux` TUI**: 3-pane workspace (`[0:bob-bench]`, `[1:workbench]`, `[2:stream-chat]`), custom 16×16 pixel-grid SVG sprites for all 18 elements, 3 pixel-art Unbiased Bob mood portraits (`chill`, `hyped`, `panicking`), optional CRT scanlines, and a bottom `[ubb]` status bar.
- **Alchemy & Rig Building**: 5 starter elements, 13 order-independent recipes culminating in **Super LLM**, 6 adjacent Rack Synergy bonuses, and 6 VRAM hardware tiers (`Loyal 6 GB` → `Homelab · 96 GB`) with RAM offload handling.
- **Live Bob-Bench & Stream Crises**: Stepped oscilloscope benchmark chart against `CLOUD 51` and `OPEN 47`, KLD fidelity meter with gibberish outputs, turn-paced crises (`5-Hour Cloud Limit`, `KV Cache Poisoning`), and IRC-styled dual-platform chat.
- **100% Client-Side**: Zero backend or API keys required. Includes a zero-dependency Web Audio synthesizer and automatic `localStorage` persistence (`unbiased_bob_super_llm_v2`).

## Keyboard Shortcuts
| Key | Action |
| --- | --- |
| `P` | Run Prompt (earn tokens & test output) |
| `B` | Run Bob-Bench evaluation |
| `C` / `Enter` | Combine Fusion Chamber slots |
| `R` | Toggle Recipe Book & Synergies popup |
| `H` | Toggle compatible pair hints |
| `S` | Switch to Local (during 5-Hour Limit) |
| `F` | Flush KV Cache (during Cache Poisoning) |
| `Space` | Pause / Resume idle ticks |
| `M` | Mute / Unmute SFX |
| `1` / `2` / `3` | Focus `[0:bob-bench]`, `[1:workbench]`, or `[2:stream-chat]` |
| `Esc` | Close popup or clear Fusion Chamber slots |

## Local Development
```bash
npm install
npm run dev
```

## Portable Static Build
```bash
npx tsc --noEmit
npm run build
```
The build outputs a fully subpath-safe static bundle in `dist/` (configured with `base: './'`). It deploys automatically to GitHub Pages on pushes to `main` via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), and can also be dropped straight onto Netlify, Cloudflare Pages, or itch.io.
