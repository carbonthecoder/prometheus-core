# Apple Design System & Fluid Motion Guide
Command: `npx getdesign@latest add apple`

## Core Principles (WWDC 2018 - 2026)
- **Response**: Respond on pointer-down immediately, not on release (`scale(0.97)` instant active state).
- **Direct Manipulation**: 1:1 tracking with Pointer Events and `setPointerCapture`.
- **Interruptibility**: Animate from presentation/live value; all transitions interruptible and redirectable mid-flight.
- **Springs over Fixed Curves**:
  - Default UI spring: Critically damped, damping `1.0`, response `0.3–0.4` (no overshoot).
  - Momentum / flick spring: Under-damped, damping `~0.8`, response `0.3–0.4` (subtle bounce on flick only).
- **Velocity Handoff**: Project momentum via exponential decay: `current + (v/1000) * d / (1 - d)` where `d ≈ 0.998`.
- **Materials & Depth**: Translucent layers (`backdrop-filter: blur(20px) saturate(180%)`), subtle border highlight (`1px solid rgba(255,255,255,0.1)`), scroll-under chrome.
- **Typography**: Size-specific optical tracking (tighten large headings `-0.02em`, body `0`).
- **Performance**: Compositor-only properties (`transform`, `opacity`), 60fps/120fps display-synced rendering, zero lag on potato devices.
