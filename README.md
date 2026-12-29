<div align="center">

<img src="./assets/banner.svg" alt="FocusKeeper Ultimate" width="100%" />

<br />

# FocusKeeper Ultimate

**Take back your browser from infinite feeds, compulsive tab-switching, and algorithmic rabbit holes.**

0ms Zero-Flicker Shield · 5 Action Modes · Visual Element Picker · Irrevocable Focus Lock & Pomodoro · Pure DOM CSP-Safe

<br />

[![Install Userscript](https://img.shields.io/badge/⚡_One--Click_Install-v4.3.0-3b82f6?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/yinglongwu0222/focuskeeper-ultimate/main/focuskeeper-ultimate.user.js)
&nbsp;
[![License](https://img.shields.io/badge/License-Non--Commercial_Open_Source-f59e0b?style=for-the-badge)](#-license--non-commercial-terms)
&nbsp;
[![Zero Dependencies](https://img.shields.io/badge/Zero_Dependencies-Pure_DOM-10b981?style=for-the-badge)](#)
&nbsp;
[![CSP & Trusted Types Safe](https://img.shields.io/badge/Trusted_Types-100%25_Safe-8b5cf6?style=for-the-badge)](#)

<br />

[✨ Why FocusKeeper](#-why-focuskeeper-ultimate) ·
[🚀 30-Second Install](#-30-second-install) ·
[⚙️ Architecture](#️-architecture-overview) ·
[🧠 Core Features](#-core-capabilities) ·
[⌨️ Hotkeys](#️-keyboard-shortcuts--menu-commands) ·
[🔒 Privacy](#-privacy--security-guarantee) ·
[⚖️ Non-Commercial License](#-license--non-commercial-terms)

</div>

---

## ✨ Why FocusKeeper Ultimate?

Most browser-based site blockers are either bloated paid subscriptions or fragile userscripts that fail the moment you need them:

- They rely on `innerHTML`, which **crashes silently** on YouTube, Google, and GitHub under strict `require-trusted-types-for 'script'` CSP policies.
- They wait for `DOMContentLoaded` or poll every 500ms forever — letting the distracting site flash on screen, autoplay audio, and drain background tab CPU.
- They offer only a binary "block everything" switch, with no nuance for daily time budgets, mindful breathing pauses, or surgical feed hiding.

**FocusKeeper Ultimate brings desktop-blocker caliber engineering into a single, zero-dependency, 100% local userscript:**

| Dimension | Typical Blocker Userscripts | Paid Desktop Blockers | 🛡️ FocusKeeper Ultimate v4.1 |
| :--- | :--- | :--- | :--- |
| **Strict CSP / Trusted Types** | Crashes on YouTube / Google (`innerHTML`) | Browser extension required | **100% Pure DOM (`zero innerHTML / zero eval`)** |
| **Pre-Paint & SPA Speed** | Visible page flash + 500ms polling lag | Native | **0ms Pre-Paint Cloak + `Navigation API` & `pushState` hooks** |
| **Tamper & Audio Armor** | Delete overlay in DevTools; WebAudio leaks | OS-level | **Closed Shadow DOM + Self-Healing Sentinel + Media/WebAudio Silencer** |
| **Rule Nuance** | Basic domain block only | Varies | **6 Rule Types × 5 Actions (`Block` / `One Sec` / `Quota` / `Redirect` / `Grayscale`)** |
| **Feed Purification** | None | Separate extension | **Built-in uBlock-style Visual Element Picker + Curated Presets** |
| **Anti-Impulsivity** | Easy to disable in 1 click | Strict lock | **5 Friction Gates + Daily Snooze Cap + Irrevocable & Nuclear Whitelist Lock** |
| **Idle Overhead & Privacy** | Constant timers / telemetry | Cloud account required | **0 Idle Timers (0% CPU) · 100% Local · Zero Network Calls** |

---

## ⚙️ Architecture Overview

```mermaid
flowchart LR
    A["0ms document-start<br/>+ SPA Navigation Hooks"] --> B["Pre-Compiled Rule Engine<br/>(ReDoS Guard + Profile + Schedule)"]
    B --> C{"Priority Resolver"}
    C -- "1. Whitelist Match" --> D["Allow Immediately<br/>Restore Title & Audio"]
    C -- "2. Nuclear Lock" --> E["Full Focus Shield"]
    C -- "3. Domain / URL / Keyword" --> F{"Per-Rule Action Mode"}
    F -- "Block / Quota Exhausted" --> E
    F -- "One Sec" --> G["Mindful Breathing Gate<br/>(SVG Ring + Intention Log)"]
    F -- "Daily Quota" --> H["Cross-Tab Lease Timer<br/>+ Floating Quota Dock"]
    F -- "Redirect" --> I["Loop-Safe Productivity Redirect"]
    F -- "Grayscale" --> J["Dopamine-Detox Grayscale Filter"]
    E --> K["Closed Shadow DOM Shield<br/>Self-Healing + Media/WebAudio Mute + Tab Cloak"]
    K --> L["5-Level Friction Gate<br/>Breathing / Focus Timer / Pledge / Math"]
    D & H & J --> M["Surgical CSS Purifier<br/>(Visual Picker & Site Presets)"]
```

---

## 🧠 Core Capabilities

### 1. 🛡️ 0ms Armor, Anti-Tamper Self-Healing & Audio Silencing
- **Zero-Flicker Pre-Paint Shield**: Runs synchronously at `document-start` and cloaks `html > body` before first paint so tempting feeds never flash on screen.
- **Closed Shadow DOM + Self-Healing Sentinel**: Mounts inside a `mode: 'closed'` ShadowRoot and watches for node removal or `display:none` / `hidden` attribute tampering, rebuilding the shield instantaneously.
- **Deep Media & WebAudio Silencer**: Captures HTML5 `<video>`/`<audio>` `play` events and wraps `AudioContext` to suspend active audio graphs while shielded, restoring them cleanly on release.
- **Tab Title Cloaking**: Replaces distracting tab titles like `(9) New Messages` with `🛡️ Blocked · FocusKeeper` while blocked and restores the live title when unblocked.
- **Demand-Driven Zero-Idle Engine**: Runs **zero background intervals** on unblocked idle tabs and pauses all ticks automatically when tabs are hidden.

### 2. 🧩 6-Type Compiled Rule Engine × 5 Action Modes
- **Six Rule Types**:
  - **Root Domain** (`youtube.com` matches all subdomains with multi-part TLD awareness like `.co.uk`, `.com.au`, `.co.jp`)
  - **Exact Host** (`!live.example.com` blocks only that exact host)
  - **URL Path / Glob** (`*.reddit.com/r/gaming/*`, decoded URL matching)
  - **Keywords & Regex** (`re:pattern` or `/pattern/i` against URL + Page Title, protected by a ReDoS nested-quantifier guard)
  - **Surgical CSS Purify** (hide specific feeds/sidebars without blocking the domain)
  - **Priority Whitelist** (always wins — e.g. block `youtube.com` but allow `/watch?v=...` or `re:lecture|tutorial`)
- **Five Per-Rule Action Modes** *(click any action badge in Rules Studio to cycle)*:
  1. **Full Shield (`block`)**: Immersive aurora Focus Shield showing your personal North Star Goal, streak, and hit stats.
  2. **One Sec Breathing Gate (`onesec`)**: Forces a guided breathing pause before letting you choose "Close & Stay Focused" or "Continue anyway".
  3. **Daily Quota (`quota`)**: Grants a daily minute budget (e.g. `15m/day`), tracked across tabs with a single-tab lease so 5 open tabs never double-count; auto-locks at `00:00`.
  4. **Productivity Redirect (`redirect`)**: Instantly redirects distracting visits to a productive URL (Notion, Anki, docs, or `about:blank`) with self-loop protection.
  5. **Dopamine-Detox Grayscale (`grayscale`)**: Strips color saturation from addictive sites to dull visual triggers without hard-blocking.
- **Built-In Global Curated Packs & Live Rule Tester Sandbox**: Import 6 truly global distraction packs (Video, Social, Gaming, Shopping, News, Work-Adjacent Sinks) or 6 surgical CSS feed-purifier presets (YouTube, X, Reddit, Instagram, LinkedIn, Facebook) with live already-added tracking, strict canonical & cross-category deduplication, Whitelist-conflict badges, Action Mode filters, and a live URL/Title Rule Tester Sandbox.

### 3. 🎯 uBlock-Style Visual Element Picker
Don't want to block an entire platform? Launch the **Visual Element Picker** from the Dashboard, Command Palette, or Tampermonkey menu:
- Hover over any distracting module (Home feed, Trending rail, Shorts shelf, Comments).
- Press **`↑`** (or click **↑ Parent**) to expand to the enclosing container.
- Click **Hide Element** to generate a clean, resilient CSS selector rule immediately — complete with a hover-pause **Undo** toast.

### 4. 🧘 Psychology-First Friction, Pomodoro & Irrevocable Focus Lock
- **5-Level Friction Gates**:
  - **Guided Breathing Pause** *(default)*: Animated SVG breathing ring (`Inhale · Hold · Exhale`).
  - **Focus-Aware Cool-Down Timer**: Automatically pauses if you switch tabs or unfocus the window.
  - **Type Mindful Pledge**: Paste- and drag-disabled manual typing challenge.
  - **Mental Math Challenge**: Three difficulty levels (`Easy`, `Medium`, `Hard`) to engage deliberate reasoning.
  - **No Friction**: Instant access when desired.
- **Snooze Budget & Intention Audit**: Enforce a daily snooze cap and cooldown, and optionally capture a 1-line intention whenever you snooze or pass a One Sec gate.
- **Pomodoro Timer + Irrevocable Deep Focus Lock + Nuclear Mode**:
  - Built-in Pomodoro engine (`25 / 45 / 60m` focus, `5m` short break, `15m` long break) with a pure Web Audio synthesized chime and optional Focus Lock linkage.
  - **Deep Focus Lock** disables rule deletion, toggling off, friction lowering, config overwrites, and snoozing until the countdown completes.
  - **Nuclear Whitelist-Only Mode** locks down the entire internet except your explicit whitelist during a focus sprint.
- **Multi-Slot Schedule Matrix & Profiles**: Create multiple schedules (including cross-midnight windows like `23:00` to `07:00`) that automatically switch between **Focus Profiles** (`Daily Focus`, `Deep Work`, `Study Mode`, `Night Wind-Down`, or custom profiles).

### 5. 📊 Commercial-Grade Control Center, SVG Analytics & Portability
- **5-Tab App Shell + `Cmd/Ctrl + K` Command Palette**: Crisp sidebar navigation with **4 themes** (`System Auto`, `Clean Light`, `Deep Dark`, `OLED Black`) and an interactive **Hotkey Recorder**.
- **Pure SVG Analytics**: 14-day block trend bar chart, 24-hour distraction peak chart, Top 8 Attention Thieves breakdown, and filterable Audit & Intention Journal.
- **Draggable Smart Floating Status Dock**: Appears contextually during active Quota, Snooze (with one-click **Relock**), One Sec Pass, Pomodoro, or Focus Lock, and persists its dragged screen position.
- **Live Dashboard Timers, Editable Profiles & Custom Shield Quotes**: Monitor active Snoozes (with one-click **Relock**) and Daily Quota progress bars right from the Dashboard, create or delete custom Focus Profiles, and personalize the rotating quotes on your Focus Shield.
- **Smart-Merge Backup & Lossless Migration**: Export full JSON backups or shareable rule-only JSON; import using **Smart Merge** or **Full Replace**. Automatically migrates legacy `v1` and `v2` FocusKeeper storage without losing a single rule or stat.

---

## 🚀 30-Second Install

### Prerequisites
Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/) in Chrome, Edge, Arc, Brave, Firefox, or Safari.

### Option 1: One-Click Install *(Recommended — Automatic Updates)*
Click the link below and confirm **Install** in your userscript manager:

👉 **[⚡ Install focuskeeper-ultimate.user.js (v4.3.0)](https://raw.githubusercontent.com/yinglongwu0222/focuskeeper-ultimate/main/focuskeeper-ultimate.user.js)**

### Option 2: Manual Install
1. Open [`focuskeeper-ultimate.user.js`](./focuskeeper-ultimate.user.js) and copy the full source.
2. In Tampermonkey, click **Create a new script**, paste, and press `Cmd/Ctrl + S`.
3. Press **`Alt + Shift + F`** on any website to open the Control Center.

> **Upgrading from an earlier FocusKeeper release?** Simply install v4.3.0 and disable any older version — all existing rules, hit counters, schedules, and statistics migrate automatically (with automatic duplicate merging) while keeping legacy storage intact as a read-only backup.

---

## ⌨️ Keyboard Shortcuts & Menu Commands

| Shortcut | Context | Action |
| :--- | :--- | :--- |
| **`Alt + Shift + F`** | Anywhere *(customizable)* | Open / close the FocusKeeper Control Center |
| **`Cmd / Ctrl + K`** | Inside Control Center | Open the Quick Command Palette |
| **`Esc`** | Modal / Picker / Palette | Close active overlay or cancel Element Picker |
| **`↑` (Arrow Up)** | Inside Element Picker | Expand selection to parent DOM container |

You can also trigger quick actions anytime from the Tampermonkey toolbar menu:
- Open Control Center · Block Current Site · Set 15m Daily Quota · Visual Element Picker · Quick Start 25m Deep Focus Lock · Start 25m Pomodoro Focus Session.

---

## 🔒 Privacy & Security Guarantee

- **100% Local-Only Storage**: Every rule, quota counter, schedule, and journal entry stays strictly inside your browser's local userscript storage (`GM_getValue` / `GM_setValue`).
- **Zero Network Requests & Zero Telemetry**: The script makes **0** outbound HTTP calls, loads **0** external fonts/scripts/audio files, and tracks nothing.
- **Zero `innerHTML` / Zero `eval`**: Every UI element and SVG chart is constructed via native DOM APIs (`createElement` / `createElementNS` / `textContent`), preventing XSS and Trusted Types violations across strict websites.

---

## ⚖️ License & Non-Commercial Terms

This project is released under a **Non-Commercial Open Source License** — free to use, study, modify, and share for personal, educational, and research purposes. Commercial resale, paid redistribution, or building commercial SaaS/services on top of this code is prohibited without prior written permission.

See [`LICENSE`](./LICENSE) for full legal terms.

Copyright © 2026 [yinglongwu0222](https://github.com/yinglongwu0222)
