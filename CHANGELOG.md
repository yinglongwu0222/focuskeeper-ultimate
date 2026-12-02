# Changelog

## v4.0.0 (2026-12-02)
- **Global Open-Source Release**: Complete English localization and global-first curated distraction packs & surgical CSS feed-purifier presets (YouTube, X/Twitter, Reddit, Instagram, LinkedIn, Bilibili).
- **0ms Zero-Flicker Armor & Anti-Tamper Engine**:
  - Synchronous `document-start` pre-paint cloak hides distracting pages before first paint inside a `mode: 'closed'` Shadow DOM.
  - Self-healing DOM sentinel automatically rebuilds the shield if deleted or hidden (`display:none` / `hidden`) via DevTools.
  - Capture-phase HTML5 `<video>`/`<audio>` blocker + `AudioContext` proxy silencer prevents background audio leaks while shielded.
  - Tab title cloaking hides unread badge temptations (e.g. `(9) New Messages`) on blocked tabs and restores the original title upon release.
  - 0ms SPA navigation interception (`Navigation API` + `history.pushState`/`replaceState`) with demand-driven idle scheduling (**0 background timers / 0% idle CPU** on unblocked pages).
- **6-Type Pre-Compiled Rule Engine & 5 Action Modes**:
  - Supports Root Domain (multi-part TLD aware), Exact Host (`!host`), URL Glob (`*`), Regex (`re:` and `/pattern/flags` with ReDoS nested-quantifier guard), Keyword (URL + Title), Surgical CSS Purify, and Priority Whitelist.
  - Per-rule actions: **Full Shield**, **One Sec Breathing Gate**, **Daily Time Quota** (cross-tab lease prevents multi-tab double-counting), **Productivity Redirect** (with self-loop protection), and **Dopamine-Detox Grayscale**.
  - Interactive **Visual Element Picker** (uBlock-style hover highlighter, parent walk `↑`, instant CSS rule creation with one-click Undo).
  - Built-in **Live Rule Tester Sandbox** and **Multi-Profile Focus Workspaces** (`Daily Focus`, `Deep Work`, `Study Mode`, `Night Wind-Down`, plus custom profiles).
- **Psychology-First Discipline & Focus Suite**:
  - **5-Level Friction Gates**: Guided Breathing Pause, Focus-Aware Cool-Down Timer (pauses if tab loses focus), Anti-Paste Mindful Pledge, Mental Math Challenge (Easy / Medium / Hard), and Instant.
  - **Pomodoro Timer + Irrevocable Deep Focus Lock + Nuclear Whitelist-Only Mode**: Pure Web Audio synthesized chime, optional lock linkage, daily snooze budgets & cooldowns, and multi-slot cross-midnight schedules.
- **Commercial-Grade Control Center & Analytics**:
  - 5-tab sidebar app shell (`Alt + Shift + F`, customizable via interactive Hotkey Recorder) + `Cmd/Ctrl + K` Command Palette + 4 themes (`System Auto`, `Clean Light`, `Deep Dark`, `OLED Black`).
  - Draggable Smart Floating Status Dock, pure SVG 14-day block trend & 24-hour distraction peak charts, Top 8 distractors, Intention & Audit Journal, Smart-Merge / Full-Replace JSON backup, and lossless migration from legacy v1/v2 storage.
  - **100% Pure DOM (Zero `innerHTML` / Zero `eval`)**: Immune to strict CSP and `require-trusted-types-for 'script'` policies on YouTube, Google, and GitHub.
