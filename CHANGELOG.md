# Changelog

## v4.3.0 (2026-12-29)
- **On-Demand GitHub Update Check**:
  - Added a bilingual userscript menu command (`🔄 Check for Updates` / `🔄 检查更新`) that checks `raw.githubusercontent.com` strictly on user request (zero background polling) and displays a native Shadow DOM toast with a one-click **Update Now** action button when a newer version is available.

## v4.2.0 (2026-12-27)
- **Unified EN/ZH Bilingual Interface (System Default)**:
  - Added a complete English & Simplified Chinese (`I18N`) engine (`512` keys) with `uiLang: 'auto'` defaulting to the OS/browser preferred language (`navigator.languages` / `navigator.language`) and reactive `languagechange` updates.
  - Added an in-panel **Language** switcher (`Auto` / `English` / `简体中文`) inside **System & Backup → Appearance & Experience**, live-refreshing the 5-Tab Control Center (preserving open state & active tab), Command Palette, Floating Status Dock, Focus Shield, One Sec Breathing Gate, 5-Level Friction Gates, Visual Element Picker, SVG analytics charts, curated pack/preset labels, default rotating quotes, and cross-tab sessions.
  - Added localized userscript metadata (`@name:zh-CN`, `@name:zh`, `@description:zh-CN`, `@description:zh`) and `@grant GM_unregisterMenuCommand` for live Tampermonkey menu re-registration on language switches.
  - Preserved all v1/v2/v4 storage keys, rule normalizers, ReDoS guard, domain/CSS rule patterns, JSON backup interoperability, and 100% pure-DOM CSP/TrustedTypes safety.

## v4.1.0 (2026-12-15)
- **Airtight Canonical & Cross-Category Deduplication**:
  - Unified canonical normalizer (`normalizeRuleValue` + `getRuleDedupeKey`) eliminates duplicates across case, Unicode NFKC fullwidth variants, invisible zero-width chars, redundant whitespace, `http(s)://`, leading `www.`, trailing `/`, `?query`/`#hash` tails, and equivalent regex formats (`re:foo` vs `/foo/i`).
  - Blocks duplicate creation across **every** entry point: Add Rule form (including same-batch duplicates like `youtube.com, www.youtube.com`), cross-blocking-category duplicates (`Domains` ↔ `URLs` ↔ `Keywords`), inline rule editing, Visual Element Picker, Curated Pack import, and Smart-Merge JSON import.
  - Automatic self-healing deduplication on load/upgrade cleanly merges any legacy duplicate rules while preserving combined hit counts and enabled state.
  - Persistent Add Rule form state (no longer snaps back to `Domain` after adding a keyword/URL) + real-time inline duplicate, syntax, and normalization feedback bar.
- **100% Global Curated Rule Packs & CSS Purifier Presets**:
  - Replaced regional domestic sites with 6 truly global packs: **Video & Short-Form Detox**, **Social Media & Endless Feeds**, **Gaming & Live Streams**, **Impulse Shopping Guard**, **News & Rabbit Holes**, and **Work-Adjacent Time Sinks**.
  - Updated all 6 surgical CSS feed-purifier presets for top global platforms: **YouTube**, **X / Twitter**, **Reddit**, **Instagram**, **LinkedIn**, and **Facebook**.
  - Curated Pack & CSS Preset buttons now display live already-added counts (`Import N new (M added)` / `✓ All Added`) to prevent repeat-import noise.
- **Product & UX Upgrades**:
  - **Dashboard Live Timers & Daily Quotas Card**: Displays active snoozes / One Sec passes with one-click **Relock**, plus real-time Daily Quota progress bars.
  - **Custom Profile Management**: Prevents duplicate profile names and adds one-click deletion (`✕`) for custom profiles (safely disabled during Deep Focus Lock).
  - **Rules Studio Power Controls**: Added Action Mode filter dropdown (`All Actions / Block / One Sec / Quota / Redirect / Grayscale`) and amber `Whitelisted` conflict badges when an active whitelist entry overrides a blocking rule.
  - **Customizable Focus Shield Quotes**: Add, remove, or reset rotating Focus Shield reminder quotes inside Discipline settings.
  - **Live Focus Shield Cooldown Ticking**: Snooze cooldown countdown now ticks down smoothly every second on the Focus Shield and automatically re-enables at `00:00`.

## v4.0.0 (2026-12-02)
- **Global Open-Source Release**: Complete English localization and curated distraction packs & surgical CSS feed-purifier presets.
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
