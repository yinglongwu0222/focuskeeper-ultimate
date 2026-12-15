// ==UserScript==
// @name         FocusKeeper Ultimate — Attention Firewall & Distraction Blocker
// @namespace    https://github.com/yinglongwu0222/focuskeeper-ultimate
// @version      4.1.0
// @description  Production-grade universal attention firewall & distraction blocker: 0ms zero-flicker shield, DOM anti-tamper self-healing, HTML5 media & WebAudio silencer, 6-type compiled rule engine (root domain, exact host, URL glob, regex with ReDoS guard, keyword, surgical CSS element purifier, whitelist), 5 action modes (Full Shield, One Sec Breathing Gate, Daily Time Quota, Productivity Redirect, Dopamine-Detox Grayscale), visual element picker, Pomodoro timer + irrevocable Deep Focus Lock + Nuclear Whitelist-Only mode, 5-level friction gates, multi-slot schedules, cross-tab active-time tracking & sync, 14-day & 24h SVG analytics, 100% pure DOM zero-innerHTML CSP/TrustedTypes safety, and lossless v1/v2 migration.
// @author       yinglongwu0222
// @license      Non-Commercial Open Source (Personal Use Only; see LICENSE)
// @homepageURL  https://github.com/yinglongwu0222/focuskeeper-ultimate
// @supportURL   https://github.com/yinglongwu0222/focuskeeper-ultimate/issues
// @downloadURL  https://raw.githubusercontent.com/yinglongwu0222/focuskeeper-ultimate/main/focuskeeper-ultimate.user.js
// @updateURL    https://raw.githubusercontent.com/yinglongwu0222/focuskeeper-ultimate/main/focuskeeper-ultimate.user.js
// @match        *://*/*
// @noframes
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_addValueChangeListener
// @grant        unsafeWindow
// ==/UserScript==

(function () {
    'use strict';

    // Run only in the top-level window to prevent iframe pollution
    if (window.top !== window.self) return;

    // Guard against duplicate injection in unusual environments
    const INSTANCE_FLAG = '__FK_ULTIMATE_V4_BOOTED__';
    if (window[INSTANCE_FLAG]) return;
    window[INSTANCE_FLAG] = true;

    const win = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;

    /* =========================================================================
     * 1. Constants, Pristine Primitives & Zero-innerHTML DOM/SVG Engine
     * ========================================================================= */
    const VERSION = '4.1.0';
    const STORAGE_KEY = 'focus_keeper_ultimate_v4';
    const LEASE_KEY = 'focus_keeper_ult4_lease';
    const LEGACY_V2_KEY = 'focus_keeper_pro_v2';
    const LEGACY_V1_KEY = 'focus_keeper_data_v1';
    const MIGRATION_BACKUP_KEY = 'focus_keeper_ult4_v2_backup';
    const STORAGE_MISSING = '__FK_MISSING_SENTINEL__';
    const TAB_ID = 't_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);

    const VALID_ACTIONS = new Set(['block', 'onesec', 'quota', 'redirect', 'grayscale']);
    const VALID_FRICTIONS = new Set(['none', 'breathing', 'countdown', 'type', 'math']);
    const VALID_THEMES = new Set(['auto', 'light', 'dark', 'oled']);
    const VALID_DOCK_MODES = new Set(['smart', 'always', 'never']);
    const VALID_MATH_LEVELS = new Set(['easy', 'medium', 'hard']);
    const MAX_JOURNAL_ENTRIES = 160;
    const MAX_REGEX_CACHE = 600;
    const DAILY_RETENTION_DAYS = 90;

    const MULTI_PART_TLDS = new Set([
        'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'me.uk',
        'com.cn', 'net.cn', 'org.cn', 'gov.cn', 'edu.cn', 'ac.cn',
        'com.hk', 'edu.hk', 'gov.hk', 'org.hk',
        'com.tw', 'edu.tw', 'gov.tw', 'org.tw', 'idv.tw',
        'co.jp', 'ne.jp', 'or.jp', 'ac.jp', 'go.jp',
        'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au',
        'co.kr', 'or.kr', 'go.kr', 'ac.kr',
        'com.sg', 'edu.sg', 'gov.sg', 'com.my',
        'com.br', 'com.mx', 'co.in', 'co.nz', 'co.za',
        'com.tr', 'com.vn', 'com.ua', 'com.ar', 'com.ph', 'co.id', 'co.th'
    ]);

    const SVG_NS = 'http://www.w3.org/2000/svg';

    // Crisp inline SVG icon library (Lucide-inspired, zero external dependencies)
    const ICONS = {
        shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'],
        shieldAlert: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M12 8v4', 'M12 16h.01'],
        shieldCheck: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'],
        lock: [{ tag: 'rect', x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 }, 'M7 11V7a5 5 0 0 1 10 0v4'],
        unlock: [{ tag: 'rect', x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 }, 'M7 11V7a5 5 0 0 1 9.9-1'],
        flame: ['M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z'],
        clock: [{ tag: 'circle', cx: 12, cy: 12, r: 10 }, 'M12 6v6l4 2'],
        target: [{ tag: 'circle', cx: 12, cy: 12, r: 10 }, { tag: 'circle', cx: 12, cy: 12, r: 6 }, { tag: 'circle', cx: 12, cy: 12, r: 2 }],
        sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
        barChart: ['M18 20V10', 'M12 20V4', 'M6 20v-6'],
        settings: [
            { tag: 'circle', cx: 12, cy: 12, r: 3 },
            'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'
        ],
        plus: ['M12 5v14', 'M5 12h14'],
        trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
        edit: ['M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7', 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'],
        search: [{ tag: 'circle', cx: 11, cy: 11, r: 8 }, 'M21 21l-4.35-4.35'],
        check: ['M20 6L9 17l-5-5'],
        x: ['M18 6L6 18', 'M6 6l12 12'],
        zap: ['M13 2L3 14h9l-1 8 10-12h-9l1-8z'],
        wind: ['M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2'],
        layers: ['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'],
        download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
        upload: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'],
        copy: [{ tag: 'rect', x: 9, y: 9, width: 13, height: 13, rx: 2, ry: 2 }, 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
        crosshair: [{ tag: 'circle', cx: 12, cy: 12, r: 10 }, 'M22 12h-4', 'M6 12H2', 'M12 6V2', 'M12 22v-4'],
        calendar: [{ tag: 'rect', x: 3, y: 4, width: 18, height: 18, rx: 2, ry: 2 }, 'M16 2v4', 'M8 2v4', 'M3 10h18'],
        sparkles: ['M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z'],
        rotateCcw: ['M1 4v6h6', 'M3.51 15a9 9 0 1 0 2.13-9.36L1 10'],
        arrowLeft: ['M19 12H5', 'M12 19l-7-7 7-7'],
        externalLink: ['M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6', 'M15 3h6v6', 'M10 14L21 3'],
        moon: ['M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z'],
        sun: [{ tag: 'circle', cx: 12, cy: 12, r: 5 }, 'M12 1v2', 'M12 21v2', 'M4.22 4.22l1.42 1.42', 'M18.36 18.36l1.42 1.42', 'M1 12h2', 'M21 12h2', 'M4.22 19.78l1.42-1.42', 'M18.36 5.64l1.42-1.42'],
        play: ['M5 3l14 9-14 9V3z'],
        pause: [{ tag: 'rect', x: 6, y: 4, width: 4, height: 16 }, { tag: 'rect', x: 14, y: 4, width: 4, height: 16 }],
        ban: [{ tag: 'circle', cx: 12, cy: 12, r: 10 }, 'M4.93 4.93l14.14 14.14'],
        eyeOff: ['M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94', 'M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19', 'M1 1l22 22'],
        globe: [{ tag: 'circle', cx: 12, cy: 12, r: 10 }, 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'],
        command: ['M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z'],
        package: ['M16.5 9.4l-9-5.19', 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z', 'M3.27 6.96L12 12.01l8.73-5.05', 'M12 22.08V12'],
        flask: ['M10 2v7.31', 'M14 9.3V1.99', 'M8.5 2h7', 'M14 9.3a6.5 6.5 0 1 1-4 0'],
        keyboard: [{ tag: 'rect', x: 2, y: 4, width: 20, height: 16, rx: 2, ry: 2 }, 'M6 8h.001', 'M10 8h.001', 'M14 8h.001', 'M18 8h.001', 'M8 12h.001', 'M12 12h.001', 'M16 12h.001', 'M7 16h10']
    };

    function svgIcon(name, size = 15, strokeWidth = 2) {
        const specs = ICONS[name] || ICONS.shield;
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', String(strokeWidth));
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        svg.style.flexShrink = '0';
        for (const spec of specs) {
            if (typeof spec === 'string') {
                const p = document.createElementNS(SVG_NS, 'path');
                p.setAttribute('d', spec);
                svg.appendChild(p);
            } else if (spec && spec.tag) {
                const n = document.createElementNS(SVG_NS, spec.tag);
                for (const [k, v] of Object.entries(spec)) {
                    if (k !== 'tag') n.setAttribute(k, String(v));
                }
                svg.appendChild(n);
            }
        }
        return svg;
    }

    function svgEl(tag, attrs = {}, children = []) {
        const node = document.createElementNS(SVG_NS, tag);
        for (const [k, v] of Object.entries(attrs)) {
            if (v !== null && v !== undefined && v !== false) {
                node.setAttribute(k, String(v));
            }
        }
        for (const child of children) {
            if (typeof child === 'string') node.appendChild(document.createTextNode(child));
            else if (child) node.appendChild(child);
        }
        return node;
    }

    // 100% Trusted Types safe pure DOM builder (zero innerHTML anywhere)
    function el(tag, props = {}, children = []) {
        const node = document.createElement(tag);
        if (props && typeof props === 'object') {
            for (const [k, v] of Object.entries(props)) {
                if (v === null || v === undefined || v === false) continue;
                if (k === 'className') node.className = String(v);
                else if (k === 'textContent') node.textContent = String(v);
                else if (k === 'value') node.value = String(v);
                else if (k === 'checked') node.checked = Boolean(v);
                else if (k === 'disabled') node.disabled = Boolean(v);
                else if (k === 'selected') node.selected = Boolean(v);
                else if (k === 'style') {
                    if (typeof v === 'object') Object.assign(node.style, v);
                    else node.setAttribute('style', String(v));
                } else if (k === 'dataset' && typeof v === 'object') {
                    for (const [dk, dv] of Object.entries(v)) {
                        if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
                    }
                } else if (k === 'ref' && typeof v === 'function') {
                    v(node);
                } else if (k.startsWith('on') && typeof v === 'function') {
                    node.addEventListener(k.slice(2).toLowerCase(), v);
                } else {
                    node.setAttribute(k, v === true ? '' : String(v));
                }
            }
        }
        const list = Array.isArray(children) ? children : [children];
        for (const c of list) {
            if (c === null || c === undefined || c === false) continue;
            if (typeof c === 'string' || typeof c === 'number') {
                node.appendChild(document.createTextNode(String(c)));
            } else if (c instanceof Node) {
                node.appendChild(c);
            }
        }
        return node;
    }

    function clearNode(node) {
        while (node && node.firstChild) {
            node.removeChild(node.firstChild);
        }
    }

    function createStyleNode(cssText) {
        const s = document.createElement('style');
        s.textContent = cssText;
        return s;
    }

    function uid(prefix = 'r') {
        return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    }

    function clamp(val, min, max, fallback = min) {
        const n = Number(val);
        if (!Number.isFinite(n)) return fallback;
        return Math.max(min, Math.min(max, n));
    }

    function getLocalDateKey(d = new Date()) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function getPastDateKey(daysAgo) {
        const d = new Date();
        d.setHours(12, 0, 0, 0);
        d.setDate(d.getDate() - daysAgo);
        return getLocalDateKey(d);
    }

    function safeDecode(str) {
        try {
            return decodeURIComponent(String(str || ''));
        } catch (_) {
            return String(str || '');
        }
    }

    function extractRootDomain(hostname) {
        const host = String(hostname || '').toLowerCase().replace(/^www\./, '').replace(/:\d+$/, '');
        if (!host || host === 'localhost' || /^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(':')) {
            return host;
        }
        const parts = host.split('.').filter(Boolean);
        if (parts.length <= 2) return host;
        const lastTwo = parts.slice(-2).join('.');
        if (MULTI_PART_TLDS.has(lastTwo) && parts.length >= 3) {
            return parts.slice(-3).join('.');
        }
        return lastTwo;
    }

    function formatDuration(ms) {
        const totalSec = Math.max(0, Math.ceil(ms / 1000));
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        const pad = (n) => String(n).padStart(2, '0');
        return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
    }

    function formatSeconds(sec) {
        return formatDuration(Math.max(0, sec) * 1000);
    }

    function formatMinutesHuman(totalMins) {
        const m = Math.max(0, Math.round(totalMins));
        if (m >= 60) {
            const h = (m / 60).toFixed(1).replace(/\.0$/, '');
            return `${h}h`;
        }
        return `${m}m`;
    }

    function formatTimeAgo(ts) {
        const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
        if (diffSec < 60) return 'just now';
        if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
        if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
        const d = new Date(ts);
        return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    function formatHotkey(hk) {
        if (!hk || !hk.code) return 'Alt + Shift + F';
        const parts = [];
        if (hk.ctrl) parts.push('Ctrl');
        if (hk.alt) parts.push('Alt');
        if (hk.shift) parts.push('Shift');
        if (hk.meta) parts.push('Cmd');
        let keyName = hk.code;
        if (keyName.startsWith('Key')) keyName = keyName.slice(3);
        else if (keyName.startsWith('Digit')) keyName = keyName.slice(5);
        parts.push(keyName);
        return parts.join(' + ');
    }

    function eventMatchesHotkey(e, hk) {
        if (!hk || !hk.code) return false;
        return Boolean(e.altKey) === Boolean(hk.alt)
            && Boolean(e.shiftKey) === Boolean(hk.shift)
            && Boolean(e.ctrlKey) === Boolean(hk.ctrl)
            && Boolean(e.metaKey) === Boolean(hk.meta)
            && e.code === hk.code;
    }

    function isEditableTarget(elNode) {
        if (!elNode || !(elNode instanceof Element)) return false;
        const tag = elNode.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || elNode.isContentEditable;
    }

    function copyText(text) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
        }
        return Promise.resolve(fallbackCopy(text));
    }

    function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
        (document.body || document.documentElement).appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        ta.remove();
    }

    function downloadJson(filename, obj) {
        const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    /* =========================================================================
     * 2. Curated Global Rule Packs & Surgical Feed-Purifier Presets
     * ========================================================================= */
    const RULE_PACKS = [
        {
            id: 'pack_video',
            name: 'Video & Short-Form Detox',
            desc: 'YouTube, TikTok, Netflix, Twitch, Disney+, Prime Video, Hulu, Vimeo',
            action: 'onesec',
            type: 'domains',
            items: ['youtube.com', 'tiktok.com', 'netflix.com', 'twitch.tv', 'disneyplus.com', 'primevideo.com', 'hulu.com', 'vimeo.com']
        },
        {
            id: 'pack_social',
            name: 'Social Media & Endless Feeds',
            desc: 'X/Twitter, Instagram, Reddit, Facebook, Threads, Bluesky, Pinterest, Tumblr',
            action: 'block',
            type: 'domains',
            items: ['x.com', 'twitter.com', 'instagram.com', 'reddit.com', 'facebook.com', 'threads.net', 'bsky.app', 'pinterest.com', 'tumblr.com']
        },
        {
            id: 'pack_gaming',
            name: 'Gaming & Live Streams',
            desc: 'Twitch, Kick, Steam Store, Discord, IGN, Kotaku, PC Gamer, Chess.com',
            action: 'block',
            type: 'domains',
            items: ['twitch.tv', 'kick.com', 'store.steampowered.com', 'discord.com', 'ign.com', 'kotaku.com', 'pcgamer.com', 'chess.com']
        },
        {
            id: 'pack_shopping',
            name: 'Impulse Shopping Guard',
            desc: 'Amazon, eBay, Etsy, AliExpress, Walmart, Target, Best Buy, Temu, Shein',
            action: 'quota',
            quotaMinutes: 10,
            type: 'domains',
            items: ['amazon.com', 'ebay.com', 'etsy.com', 'aliexpress.com', 'walmart.com', 'target.com', 'bestbuy.com', 'temu.com', 'shein.com']
        },
        {
            id: 'pack_news',
            name: 'News & Rabbit Holes',
            desc: 'Hacker News, CNN, BBC, NYTimes, The Guardian, The Verge, BuzzFeed, 9GAG',
            action: 'grayscale',
            type: 'domains',
            items: ['news.ycombinator.com', 'cnn.com', 'bbc.com', 'nytimes.com', 'theguardian.com', 'theverge.com', 'buzzfeed.com', '9gag.com']
        },
        {
            id: 'pack_work_sinks',
            name: 'Work-Adjacent Time Sinks',
            desc: 'LinkedIn, Product Hunt, Medium, Substack, Quora, Goodreads',
            action: 'quota',
            quotaMinutes: 15,
            type: 'domains',
            items: ['linkedin.com', 'producthunt.com', 'medium.com', 'substack.com', 'quora.com', 'goodreads.com']
        }
    ];

    const CSS_PURIFY_PRESETS = [
        {
            id: 'css_yt_feed',
            label: 'YouTube — Hide Home Feed, Shorts & Sidebar',
            val: 'youtube.com',
            selector: 'ytd-browse[page-subtype="home"] #contents, ytd-reel-shelf-renderer, ytd-rich-section-renderer, #secondary ytd-watch-next-secondary-results-renderer'
        },
        {
            id: 'css_x_explore',
            label: 'X / Twitter — Hide Trending & Who to Follow',
            val: 'x.com',
            selector: '[data-testid="sidebarColumn"] [aria-label*="Timeline"], [data-testid="sidebarColumn"] aside'
        },
        {
            id: 'css_reddit_feed',
            label: 'Reddit — Hide Home & Popular Feeds',
            val: 'reddit.com',
            selector: 'shreddit-feed[feed-type="home"], shreddit-feed[feed-type="popular"], aside[aria-label*="Popular"]'
        },
        {
            id: 'css_ig_reels',
            label: 'Instagram — Hide Explore & Reels Nav',
            val: 'instagram.com',
            selector: 'a[href="/explore/"], a[href="/reels/"], [aria-label="Reels"]'
        },
        {
            id: 'css_linkedin_feed',
            label: 'LinkedIn — Hide Home Feed & News Rail',
            val: 'linkedin.com',
            selector: '.scaffold-finite-scroll__content, #feed-news-module, aside.scaffold-layout__aside'
        },
        {
            id: 'css_fb_feed',
            label: 'Facebook — Hide News Feed, Stories & Reels',
            val: 'facebook.com',
            selector: '[role="feed"], [aria-label="Stories"], [aria-label="Reels"]'
        }
    ];

    const ACTION_META = {
        block: { label: 'Full Shield', short: 'Block', color: 'danger', desc: 'Immediately display full-screen Focus Shield and silence media' },
        onesec: { label: 'One Sec Gate', short: 'One Sec', color: 'info', desc: 'Force a mindful breathing pause before deciding to enter' },
        quota: { label: 'Daily Quota', short: 'Quota', color: 'warn', desc: 'Cap daily active minutes and auto-lock when exhausted' },
        redirect: { label: 'Redirect', short: 'Redirect', color: 'accent', desc: 'Instantly redirect to a productive destination URL' },
        grayscale: { label: 'Grayscale', short: 'Grayscale', color: 'muted', desc: 'Strip color saturation to reduce dopamine pull without blocking' }
    };

    const TYPE_META = {
        domains: { label: 'Domain', cls: 'tag-domains' },
        urls: { label: 'URL Path', cls: 'tag-urls' },
        keywords: { label: 'Keyword', cls: 'tag-keywords' },
        css: { label: 'CSS Purify', cls: 'tag-css' },
        whitelist: { label: 'Whitelist', cls: 'tag-whitelist' }
    };

    /* =========================================================================
     * 3. Data Schema v4, Strict Sanitization, Persistence & Lossless v1/v2 Migration
     * ========================================================================= */
    function createDefaultState() {
        return {
            version: 4,
            activeProfileId: 'default',
            profiles: [
                { id: 'default', name: 'Daily Focus', icon: 'shield', color: '#3b82f6', builtin: true },
                { id: 'deepwork', name: 'Deep Work', icon: 'zap', color: '#8b5cf6', builtin: true },
                { id: 'study', name: 'Study Mode', icon: 'target', color: '#10b981', builtin: true },
                { id: 'night', name: 'Night Wind-Down', icon: 'moon', color: '#f59e0b', builtin: true }
            ],
            rules: {
                domains: [],
                urls: [],
                keywords: [],
                css: [],
                whitelist: []
            },
            settings: {
                masterEnabled: true,
                theme: 'auto',
                hotkey: { alt: true, shift: true, ctrl: false, meta: false, code: 'KeyF' },
                frictionMode: 'breathing',
                breathingSec: 8,
                countdownSec: 10,
                pledgeText: 'I acknowledge I am breaking my focus',
                mathDifficulty: 'medium',
                snoozeMinutes: 5,
                snoozeDailyLimit: 5,
                snoozeCooldownMin: 2,
                requireIntention: true,
                oneSecHoldSec: 8,
                oneSecPassMin: 10,
                defaultRedirectUrl: 'about:blank',
                cloakTab: true,
                antiTamper: true,
                showFloatingDock: 'smart',
                dockPos: { right: 20, bottom: 20 },
                soundChime: true,
                northStarGoal: 'Protect my attention for work that truly compounds',
                quotes: [
                    'You set this boundary for a reason. Close the tab and return to work that compounds.',
                    'Discipline is not deprivation — it is refusing to let algorithms rent your mind for free.',
                    'Every urge you decline right now is a vote for the person you want to become.',
                    'It takes one second to get distracted and twenty minutes to rebuild deep flow.',
                    'You are not scrolling away boredom; you are spending your rarest creative hours.'
                ],
                scheduleMode: 'always',
                schedules: [
                    {
                        id: 'sched_workday',
                        name: 'Workday Focus',
                        enabled: true,
                        days: [1, 2, 3, 4, 5],
                        start: '09:00',
                        end: '18:00',
                        profileId: ''
                    }
                ]
            },
            focusLock: {
                until: 0,
                nuclearWhitelistOnly: false,
                startedAt: 0,
                durationMin: 0
            },
            pomodoro: {
                phase: 'idle',
                until: 0,
                pausedRemainMs: 0,
                focusMin: 25,
                shortBreakMin: 5,
                longBreakMin: 15,
                completedCycles: 0,
                autoLockOnFocus: true
            },
            runtime: {
                dateKey: getLocalDateKey(),
                snoozeCountToday: 0,
                lastSnoozeAt: 0,
                quotaUsedSec: {},
                oneSecPassUntil: {}
            },
            stats: {
                totalBlocks: 0,
                totalFocusMinutes: 0,
                daily: {},
                hourly: {},
                focusDaily: {},
                streakDays: 0,
                lastActiveDate: '',
                journal: []
            }
        };
    }

    function normalizeRuleItem(item, type) {
        if (typeof item === 'string') {
            const val = normalizeRuleValue(item, type);
            if (!val) return null;
            if (type === 'whitelist') {
                return { id: uid('w'), val, enabled: true, profiles: [], note: '', createdAt: Date.now() };
            }
            if (type === 'css') return null;
            return {
                id: uid('r'),
                val,
                enabled: true,
                action: 'block',
                quotaMinutes: 15,
                redirectUrl: '',
                profiles: [],
                note: '',
                hits: 0,
                snoozeUntil: 0,
                createdAt: Date.now()
            };
        }
        if (!item || typeof item !== 'object') return null;
        const val = typeof item.val === 'string' ? normalizeRuleValue(item.val, type) : '';
        if (!val) return null;

        const profiles = Array.isArray(item.profiles)
            ? Array.from(new Set(item.profiles.filter((p) => typeof p === 'string' && p.trim())))
            : [];

        if (type === 'whitelist') {
            return {
                id: typeof item.id === 'string' && item.id ? item.id : uid('w'),
                val,
                enabled: item.enabled !== false,
                profiles,
                note: typeof item.note === 'string' ? item.note.slice(0, 120) : '',
                createdAt: Number(item.createdAt) || Date.now()
            };
        }

        if (type === 'css') {
            const selector = typeof item.selector === 'string' ? normalizeCssSelector(item.selector) : '';
            if (!selector) return null;
            return {
                id: typeof item.id === 'string' && item.id ? item.id : uid('c'),
                val,
                selector,
                label: typeof item.label === 'string' && item.label.trim() ? item.label.trim().slice(0, 80) : selector.slice(0, 48),
                enabled: item.enabled !== false,
                profiles,
                createdAt: Number(item.createdAt) || Date.now()
            };
        }

        const action = VALID_ACTIONS.has(item.action) ? item.action : 'block';
        return {
            id: typeof item.id === 'string' && item.id ? item.id : uid('r'),
            val,
            enabled: item.enabled !== false,
            action,
            quotaMinutes: clamp(item.quotaMinutes, 1, 720, 15),
            redirectUrl: typeof item.redirectUrl === 'string' ? item.redirectUrl.trim().slice(0, 500) : '',
            profiles,
            note: typeof item.note === 'string' ? item.note.slice(0, 120) : '',
            hits: Math.max(0, Math.round(Number(item.hits) || 0)),
            snoozeUntil: Math.max(0, Number(item.snoozeUntil) || 0),
            createdAt: Number(item.createdAt) || Date.now()
        };
    }

    function normalizeRuleList(list, type) {
        if (!Array.isArray(list)) return [];
        const byKey = new Map();
        const out = [];
        for (const raw of list) {
            const norm = normalizeRuleItem(raw, type);
            if (!norm) continue;
            const dedupeKey = getRuleDedupeKey(type, norm.val, norm.selector || '');
            const prev = byKey.get(dedupeKey);
            if (prev) {
                // Merge duplicates cleanly without losing hit counts or enabled state
                prev.enabled = prev.enabled || norm.enabled;
                if ('hits' in prev && 'hits' in norm) prev.hits += norm.hits;
                if ('snoozeUntil' in prev && 'snoozeUntil' in norm) {
                    prev.snoozeUntil = Math.max(prev.snoozeUntil, norm.snoozeUntil);
                }
                continue;
            }
            byKey.set(dedupeKey, norm);
            out.push(norm);
        }
        return out;
    }

    function dedupeBlockingRulesAcrossCategories(rulesObj) {
        // Priority: domains > urls > keywords — eliminate accidental cross-category duplicates
        const seen = new Map();
        for (const cat of ['domains', 'urls', 'keywords']) {
            const kept = [];
            for (const rule of rulesObj[cat]) {
                const key = getRuleDedupeKey(cat, rule.val);
                const prev = seen.get(key);
                if (prev) {
                    prev.enabled = prev.enabled || rule.enabled;
                    prev.hits = (prev.hits || 0) + (rule.hits || 0);
                    continue;
                }
                seen.set(key, rule);
                kept.push(rule);
            }
            rulesObj[cat] = kept;
        }
    }

    function normalizeSchedules(list) {
        if (!Array.isArray(list)) return [];
        const out = [];
        const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/;
        for (const s of list) {
            if (!s || typeof s !== 'object') continue;
            const days = Array.isArray(s.days)
                ? Array.from(new Set(s.days.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))).sort()
                : [1, 2, 3, 4, 5];
            out.push({
                id: typeof s.id === 'string' && s.id ? s.id : uid('sch'),
                name: typeof s.name === 'string' && s.name.trim() ? s.name.trim().slice(0, 40) : 'Custom Focus Slot',
                enabled: s.enabled !== false,
                days,
                start: timeRe.test(s.start) ? s.start : '09:00',
                end: timeRe.test(s.end) ? s.end : '18:00',
                profileId: typeof s.profileId === 'string' ? s.profileId : ''
            });
        }
        return out;
    }

    function normalizeProfiles(list, defaults) {
        if (!Array.isArray(list) || !list.length) return defaults;
        const map = new Map();
        for (const d of defaults) map.set(d.id, { ...d });
        for (const p of list) {
            if (!p || typeof p !== 'object' || typeof p.id !== 'string' || !p.id.trim()) continue;
            const name = typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 24) : p.id;
            map.set(p.id, {
                id: p.id,
                name,
                icon: ICONS[p.icon] ? p.icon : 'shield',
                color: typeof p.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(p.color) ? p.color : '#3b82f6',
                builtin: Boolean(p.builtin || map.get(p.id)?.builtin)
            });
        }
        return Array.from(map.values());
    }

    function sanitizeState(parsed) {
        const base = createDefaultState();
        if (!parsed || typeof parsed !== 'object') return base;

        base.profiles = normalizeProfiles(parsed.profiles, base.profiles);
        if (typeof parsed.activeProfileId === 'string' && base.profiles.some((p) => p.id === parsed.activeProfileId)) {
            base.activeProfileId = parsed.activeProfileId;
        }

        const r = parsed.rules || {};
        base.rules.domains = normalizeRuleList(r.domains, 'domains');
        base.rules.urls = normalizeRuleList(r.urls, 'urls');
        base.rules.keywords = normalizeRuleList(r.keywords, 'keywords');
        dedupeBlockingRulesAcrossCategories(base.rules);
        base.rules.css = normalizeRuleList(r.css, 'css');
        base.rules.whitelist = normalizeRuleList(r.whitelist, 'whitelist');

        if (parsed.settings && typeof parsed.settings === 'object') {
            const ps = parsed.settings;
            const bs = base.settings;
            bs.masterEnabled = ps.masterEnabled !== false;
            bs.theme = VALID_THEMES.has(ps.theme) ? ps.theme : bs.theme;
            if (ps.hotkey && typeof ps.hotkey === 'object' && typeof ps.hotkey.code === 'string' && ps.hotkey.code) {
                bs.hotkey = {
                    alt: Boolean(ps.hotkey.alt),
                    shift: Boolean(ps.hotkey.shift),
                    ctrl: Boolean(ps.hotkey.ctrl),
                    meta: Boolean(ps.hotkey.meta),
                    code: ps.hotkey.code
                };
            }
            bs.frictionMode = VALID_FRICTIONS.has(ps.frictionMode) ? ps.frictionMode : bs.frictionMode;
            bs.breathingSec = clamp(ps.breathingSec, 4, 30, bs.breathingSec);
            bs.countdownSec = clamp(ps.countdownSec, 3, 180, bs.countdownSec);
            bs.pledgeText = typeof ps.pledgeText === 'string' && ps.pledgeText.trim() ? ps.pledgeText.trim().slice(0, 120) : bs.pledgeText;
            bs.mathDifficulty = VALID_MATH_LEVELS.has(ps.mathDifficulty) ? ps.mathDifficulty : bs.mathDifficulty;
            bs.snoozeMinutes = clamp(ps.snoozeMinutes, 1, 60, bs.snoozeMinutes);
            bs.snoozeDailyLimit = clamp(ps.snoozeDailyLimit, 0, 50, bs.snoozeDailyLimit);
            bs.snoozeCooldownMin = clamp(ps.snoozeCooldownMin, 0, 60, bs.snoozeCooldownMin);
            bs.requireIntention = ps.requireIntention !== false;
            bs.oneSecHoldSec = clamp(ps.oneSecHoldSec, 4, 30, bs.oneSecHoldSec);
            bs.oneSecPassMin = clamp(ps.oneSecPassMin, 1, 120, bs.oneSecPassMin);
            bs.defaultRedirectUrl = typeof ps.defaultRedirectUrl === 'string' && ps.defaultRedirectUrl.trim() ? ps.defaultRedirectUrl.trim().slice(0, 500) : bs.defaultRedirectUrl;
            bs.cloakTab = ps.cloakTab !== false;
            bs.antiTamper = ps.antiTamper !== false;
            bs.showFloatingDock = VALID_DOCK_MODES.has(ps.showFloatingDock) ? ps.showFloatingDock : bs.showFloatingDock;
            if (ps.dockPos && typeof ps.dockPos === 'object') {
                bs.dockPos = {
                    right: clamp(ps.dockPos.right, 8, 4000, 20),
                    bottom: clamp(ps.dockPos.bottom, 8, 4000, 20)
                };
            }
            bs.soundChime = ps.soundChime !== false;
            bs.northStarGoal = typeof ps.northStarGoal === 'string' && ps.northStarGoal.trim() ? ps.northStarGoal.trim().slice(0, 160) : bs.northStarGoal;
            if (Array.isArray(ps.quotes) && ps.quotes.length) {
                const cleanQuotes = ps.quotes.map((q) => String(q || '').trim()).filter(Boolean).slice(0, 20);
                if (cleanQuotes.length) bs.quotes = cleanQuotes;
            }
            bs.scheduleMode = ps.scheduleMode === 'scheduled' ? 'scheduled' : 'always';
            if (Array.isArray(ps.schedules)) {
                bs.schedules = normalizeSchedules(ps.schedules);
            }
        }

        if (parsed.focusLock && typeof parsed.focusLock === 'object') {
            base.focusLock.until = Math.max(0, Number(parsed.focusLock.until) || 0);
            base.focusLock.nuclearWhitelistOnly = base.focusLock.until > Date.now()
                ? Boolean(parsed.focusLock.nuclearWhitelistOnly)
                : false;
            base.focusLock.startedAt = Math.max(0, Number(parsed.focusLock.startedAt) || 0);
            base.focusLock.durationMin = Math.max(0, Number(parsed.focusLock.durationMin) || 0);
        }

        if (parsed.pomodoro && typeof parsed.pomodoro === 'object') {
            const pp = parsed.pomodoro;
            const validPhases = new Set(['idle', 'focus', 'shortBreak', 'longBreak']);
            base.pomodoro.phase = validPhases.has(pp.phase) ? pp.phase : 'idle';
            base.pomodoro.until = Math.max(0, Number(pp.until) || 0);
            base.pomodoro.pausedRemainMs = Math.max(0, Number(pp.pausedRemainMs) || 0);
            base.pomodoro.focusMin = clamp(pp.focusMin, 5, 180, 25);
            base.pomodoro.shortBreakMin = clamp(pp.shortBreakMin, 1, 60, 5);
            base.pomodoro.longBreakMin = clamp(pp.longBreakMin, 5, 90, 15);
            base.pomodoro.completedCycles = Math.max(0, Math.round(Number(pp.completedCycles) || 0));
            base.pomodoro.autoLockOnFocus = pp.autoLockOnFocus !== false;
        }

        if (parsed.runtime && typeof parsed.runtime === 'object') {
            base.runtime.dateKey = typeof parsed.runtime.dateKey === 'string' ? parsed.runtime.dateKey : getLocalDateKey();
            base.runtime.snoozeCountToday = Math.max(0, Math.round(Number(parsed.runtime.snoozeCountToday) || 0));
            base.runtime.lastSnoozeAt = Math.max(0, Number(parsed.runtime.lastSnoozeAt) || 0);
            if (parsed.runtime.quotaUsedSec && typeof parsed.runtime.quotaUsedSec === 'object') {
                for (const [k, v] of Object.entries(parsed.runtime.quotaUsedSec)) {
                    const sec = Math.max(0, Math.round(Number(v) || 0));
                    if (sec > 0) base.runtime.quotaUsedSec[k] = sec;
                }
            }
            if (parsed.runtime.oneSecPassUntil && typeof parsed.runtime.oneSecPassUntil === 'object') {
                const now = Date.now();
                for (const [k, v] of Object.entries(parsed.runtime.oneSecPassUntil)) {
                    const ts = Number(v) || 0;
                    if (ts > now) base.runtime.oneSecPassUntil[k] = ts;
                }
            }
        }

        if (parsed.stats && typeof parsed.stats === 'object') {
            const pst = parsed.stats;
            base.stats.totalBlocks = Math.max(0, Math.round(Number(pst.totalBlocks) || 0));
            base.stats.totalFocusMinutes = Math.max(0, Math.round(Number(pst.totalFocusMinutes) || 0));
            base.stats.streakDays = Math.max(0, Math.round(Number(pst.streakDays) || 0));
            base.stats.lastActiveDate = typeof pst.lastActiveDate === 'string' ? pst.lastActiveDate : '';
            if (pst.daily && typeof pst.daily === 'object') {
                for (const [k, v] of Object.entries(pst.daily)) {
                    if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
                        base.stats.daily[k] = Math.max(0, Math.round(Number(v) || 0));
                    }
                }
            }
            if (pst.hourly && typeof pst.hourly === 'object') {
                for (const [k, v] of Object.entries(pst.hourly)) {
                    const hr = Number(k);
                    if (Number.isInteger(hr) && hr >= 0 && hr <= 23) {
                        base.stats.hourly[String(hr)] = Math.max(0, Math.round(Number(v) || 0));
                    }
                }
            }
            if (pst.focusDaily && typeof pst.focusDaily === 'object') {
                for (const [k, v] of Object.entries(pst.focusDaily)) {
                    if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
                        base.stats.focusDaily[k] = Math.max(0, Math.round(Number(v) || 0));
                    }
                }
            }
            if (Array.isArray(pst.journal)) {
                base.stats.journal = pst.journal
                    .filter((j) => j && typeof j === 'object' && Number(j.ts))
                    .slice(0, MAX_JOURNAL_ENTRIES)
                    .map((j) => ({
                        ts: Number(j.ts),
                        type: String(j.type || 'snooze').slice(0, 16),
                        target: String(j.target || '').slice(0, 100),
                        reason: String(j.reason || '').slice(0, 140),
                        minutes: Math.max(0, Number(j.minutes) || 0)
                    }));
            }
        }

        rolloverRuntimeIfNeeded(base);
        pruneOldDailyStats(base);
        return base;
    }

    function rolloverRuntimeIfNeeded(state) {
        const today = getLocalDateKey();
        if (state.runtime.dateKey !== today) {
            // Update consecutive focus streak
            const yesterday = getPastDateKey(1);
            if (state.stats.lastActiveDate === yesterday) {
                state.stats.streakDays = Math.max(1, (state.stats.streakDays || 0) + 1);
            } else if (state.stats.lastActiveDate !== today) {
                state.stats.streakDays = state.stats.lastActiveDate ? 1 : (state.stats.streakDays || 1);
            }
            state.stats.lastActiveDate = today;
            state.runtime.dateKey = today;
            state.runtime.snoozeCountToday = 0;
            state.runtime.quotaUsedSec = {};
            const now = Date.now();
            for (const k of Object.keys(state.runtime.oneSecPassUntil)) {
                if (state.runtime.oneSecPassUntil[k] <= now) {
                    delete state.runtime.oneSecPassUntil[k];
                }
            }
            return true;
        }
        if (!state.stats.lastActiveDate) {
            state.stats.lastActiveDate = today;
            state.stats.streakDays = Math.max(1, state.stats.streakDays || 1);
        }
        return false;
    }

    function pruneOldDailyStats(state) {
        const cutoff = getPastDateKey(DAILY_RETENTION_DAYS);
        for (const key of Object.keys(state.stats.daily)) {
            if (key < cutoff) delete state.stats.daily[key];
        }
        for (const key of Object.keys(state.stats.focusDaily)) {
            if (key < cutoff) delete state.stats.focusDaily[key];
        }
    }

    function migrateFromLegacyV2(rawV2) {
        const old = typeof rawV2 === 'string' ? JSON.parse(rawV2) : rawV2;
        const next = createDefaultState();
        if (!old || typeof old !== 'object') return next;

        const r = old.rules || {};
        next.rules.domains = normalizeRuleList(r.domains, 'domains');
        next.rules.urls = normalizeRuleList(r.urls, 'urls');
        next.rules.keywords = normalizeRuleList(r.keywords, 'keywords');
        next.rules.whitelist = normalizeRuleList(r.whitelist, 'whitelist');

        if (old.settings && typeof old.settings === 'object') {
            const os = old.settings;
            if (VALID_FRICTIONS.has(os.frictionMode)) next.settings.frictionMode = os.frictionMode;
            if (os.countdownSec) next.settings.countdownSec = clamp(os.countdownSec, 3, 180, 10);
            if (os.pledgeText) next.settings.pledgeText = String(os.pledgeText).trim();
            if (os.snoozeMinutes) next.settings.snoozeMinutes = clamp(os.snoozeMinutes, 1, 60, 5);
            if (VALID_THEMES.has(os.theme)) next.settings.theme = os.theme;
            if (os.scheduleEnabled) {
                next.settings.scheduleMode = 'scheduled';
                next.settings.schedules = [{
                    id: 'sched_migrated_v2',
                    name: 'Migrated v2 Schedule',
                    enabled: true,
                    days: Array.isArray(os.scheduleDays) ? os.scheduleDays : [1, 2, 3, 4, 5],
                    start: os.scheduleStart || '09:00',
                    end: os.scheduleEnd || '18:00',
                    profileId: ''
                }];
            }
        }
        if (old.focusLock && Number(old.focusLock.until) > Date.now()) {
            next.focusLock.until = Number(old.focusLock.until);
        }
        if (old.stats && typeof old.stats === 'object') {
            next.stats.totalBlocks = Math.max(0, Number(old.stats.totalBlocks) || 0);
            if (old.stats.daily && typeof old.stats.daily === 'object') {
                next.stats.daily = { ...old.stats.daily };
            }
        }
        return sanitizeState(next);
    }

    function migrateFromLegacyV1(rawV1) {
        const old = typeof rawV1 === 'string' ? JSON.parse(rawV1) : rawV1;
        const next = createDefaultState();
        if (!old || typeof old !== 'object') return next;
        next.rules.domains = normalizeRuleList(old.domains, 'domains');
        next.rules.urls = normalizeRuleList(old.urls, 'urls');
        next.rules.keywords = normalizeRuleList(old.keywords, 'keywords');
        return sanitizeState(next);
    }

    let stateCache = null;
    let migratedNotice = '';

    function gmGetSafe(key, fallback) {
        try {
            return GM_getValue(key, fallback);
        } catch (_) {
            return fallback;
        }
    }

    function gmSetSafe(key, val) {
        try {
            GM_setValue(key, val);
        } catch (_) {}
    }

    function loadState(forceReload = false) {
        if (stateCache && !forceReload) {
            if (rolloverRuntimeIfNeeded(stateCache)) {
                saveState(stateCache);
            }
            return stateCache;
        }

        const rawV4 = gmGetSafe(STORAGE_KEY, STORAGE_MISSING);
        if (rawV4 !== STORAGE_MISSING && rawV4 !== null && rawV4 !== undefined) {
            try {
                const parsed = typeof rawV4 === 'string' ? JSON.parse(rawV4) : rawV4;
                stateCache = sanitizeState(parsed);
                return stateCache;
            } catch (_) {
                stateCache = createDefaultState();
                return stateCache;
            }
        }

        // Lossless migration from v2.0.0 (preserves legacy key as a read-only backup)
        const rawV2 = gmGetSafe(LEGACY_V2_KEY, STORAGE_MISSING);
        if (rawV2 !== STORAGE_MISSING && rawV2) {
            try {
                gmSetSafe(MIGRATION_BACKUP_KEY, typeof rawV2 === 'string' ? rawV2 : JSON.stringify(rawV2));
                stateCache = migrateFromLegacyV2(rawV2);
                migratedNotice = 'Losslessly migrated FocusKeeper Pro v2 rules and stats';
                saveState(stateCache);
                return stateCache;
            } catch (_) {}
        }

        // Lossless migration from v1.x
        const rawV1 = gmGetSafe(LEGACY_V1_KEY, STORAGE_MISSING);
        if (rawV1 !== STORAGE_MISSING && rawV1) {
            try {
                stateCache = migrateFromLegacyV1(rawV1);
                migratedNotice = 'Losslessly migrated FocusKeeper v1 rules';
                saveState(stateCache);
                return stateCache;
            } catch (_) {}
        }

        stateCache = createDefaultState();
        saveState(stateCache);
        return stateCache;
    }

    function saveState(nextState) {
        stateCache = nextState;
        gmSetSafe(STORAGE_KEY, JSON.stringify(nextState));
    }

    function pushJournal(state, entry) {
        state.stats.journal.unshift({
            ts: Date.now(),
            type: entry.type || 'info',
            target: String(entry.target || '').slice(0, 100),
            reason: String(entry.reason || '').slice(0, 140),
            minutes: Math.max(0, Number(entry.minutes) || 0)
        });
        if (state.stats.journal.length > MAX_JOURNAL_ENTRIES) {
            state.stats.journal.length = MAX_JOURNAL_ENTRIES;
        }
    }

    /* =========================================================================
     * 4. Pre-Compiled Rule Engine, ReDoS Guard, Multi-Slot Schedules & Evaluator
     * ========================================================================= */
    const compiledPatternCache = new Map();
    const REGEX_LITERAL_RE = /^\/(.+)\/([gimsuy]*)$/;
    const REDOS_NESTED_QUANTIFIER_RE = /\([^)]*[+*][^)]*\)[+*?]|\([^)]*\|[^)]*\)[+*]{2}/;

    function validatePatternSyntax(raw) {
        const pat = String(raw || '').trim();
        if (!pat) return { ok: false, error: 'Pattern cannot be empty' };
        let body = null;
        let flags = 'i';
        if (pat.startsWith('re:')) {
            body = pat.slice(3);
            if (!body) return { ok: false, error: 'Missing regular expression after re:' };
        } else {
            const m = pat.match(REGEX_LITERAL_RE);
            if (m) {
                body = m[1];
                flags = m[2] || 'i';
            }
        }
        if (body !== null) {
            if (REDOS_NESTED_QUANTIFIER_RE.test(body)) {
                return { ok: false, error: 'Unsafe nested-quantifier regex (ReDoS risk) rejected; please simplify' };
            }
            try {
                new RegExp(body, flags.replace(/g/g, ''));
                return { ok: true, kind: 'regex' };
            } catch (err) {
                return { ok: false, error: `Invalid regex syntax: ${err.message}` };
            }
        }
        if (pat.includes('*')) return { ok: true, kind: 'glob' };
        return { ok: true, kind: 'substring' };
    }

    function compilePattern(raw) {
        const key = String(raw || '').trim();
        if (!key) return null;
        const cached = compiledPatternCache.get(key);
        if (cached !== undefined) return cached;

        if (compiledPatternCache.size >= MAX_REGEX_CACHE) {
            const firstKey = compiledPatternCache.keys().next().value;
            compiledPatternCache.delete(firstKey);
        }

        let matcher = null;
        const valid = validatePatternSyntax(key);
        if (!valid.ok) {
            matcher = { kind: 'invalid', test: () => false };
        } else if (valid.kind === 'regex') {
            let body = key.startsWith('re:') ? key.slice(3) : key.match(REGEX_LITERAL_RE)[1];
            let flags = key.startsWith('re:') ? 'i' : (key.match(REGEX_LITERAL_RE)[2] || 'i').replace(/g/g, '');
            const re = new RegExp(body, flags);
            matcher = { kind: 'regex', test: (s) => re.test(s) };
        } else if (valid.kind === 'glob') {
            const escaped = key.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
            const re = new RegExp(escaped, 'i');
            matcher = { kind: 'glob', test: (s) => re.test(s) };
        } else {
            const lower = key.toLowerCase();
            matcher = { kind: 'substring', test: (s) => String(s || '').toLowerCase().includes(lower) };
        }

        compiledPatternCache.set(key, matcher);
        return matcher;
    }

    function matchPattern(pattern, targetStr) {
        if (!pattern || !targetStr) return false;
        const m = compilePattern(pattern);
        return m ? m.test(targetStr) : false;
    }

    const INVISIBLE_CHARS_RE = /[\u200B-\u200D\uFEFF\u00AD\u2060]/g;

    function cleanText(raw) {
        let s = String(raw || '').replace(INVISIBLE_CHARS_RE, '');
        if (typeof s.normalize === 'function') {
            try { s = s.normalize('NFKC'); } catch (_) {}
        }
        return s.replace(/\s+/g, ' ').trim();
    }

    function normalizeDomainInput(raw) {
        let val = cleanText(raw);
        if (!val) return '';
        if (val.startsWith('re:') || REGEX_LITERAL_RE.test(val)) return val;
        const exact = val.startsWith('!');
        if (exact) val = val.slice(1).trim();
        val = val.toLowerCase()
            .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
            .replace(/[/?#].*$/, '')
            .replace(/:\d+$/, '')
            .replace(/^\.+|\.+$/g, '');
        // Strip www. for standard root-domain matching unless user explicitly requested !exact or wildcard
        if (!exact && !val.includes('*')) {
            val = val.replace(/^www\./, '');
        }
        if (!val) return '';
        return exact ? `!${val}` : val;
    }

    function normalizeUrlInput(raw) {
        let val = cleanText(raw);
        if (!val) return '';
        if (val.startsWith('re:') || REGEX_LITERAL_RE.test(val)) return val;
        val = safeDecode(val).replace(INVISIBLE_CHARS_RE, '').replace(/\s+/g, ' ').trim();
        val = val.replace(/^https?:\/\//i, '').replace(/^www\./i, '');
        if (val.length > 1 && val.endsWith('/') && !val.endsWith('*/')) {
            val = val.replace(/\/+$/, '');
        }
        return val;
    }

    function normalizeCssSelector(raw) {
        return cleanText(raw).replace(/\s*,\s*/g, ', ').replace(/\s*>\s*/g, ' > ');
    }

    function normalizeRuleValue(raw, type) {
        if (type === 'domains') return normalizeDomainInput(raw);
        if (type === 'css') {
            const cleaned = cleanText(raw);
            return cleaned === '*' ? '*' : normalizeDomainInput(cleaned);
        }
        if (type === 'urls') return normalizeUrlInput(raw);
        if (type === 'whitelist') {
            const cleaned = cleanText(raw);
            if (!cleaned) return '';
            if (cleaned.startsWith('re:') || REGEX_LITERAL_RE.test(cleaned)) return cleaned;
            if (/^https?:\/\//i.test(cleaned) || /^www\./i.test(cleaned)) {
                return normalizeUrlInput(cleaned);
            }
            return cleaned;
        }
        return cleanText(raw);
    }

    function getRuleDedupeKey(type, val, selector = '') {
        const normVal = normalizeRuleValue(val, type);
        if (type === 'css') {
            return `${normVal.toLowerCase()}||${normalizeCssSelector(selector)}`;
        }
        if (normVal.startsWith('re:')) {
            return `regex:i:${normVal.slice(3)}`;
        }
        const reMatch = normVal.match(REGEX_LITERAL_RE);
        if (reMatch) {
            const flags = Array.from(new Set((reMatch[2] || 'i').replace(/g/g, '').split(''))).sort().join('');
            return `regex:${flags}:${reMatch[1]}`;
        }
        return normVal.toLowerCase();
    }

    const BLOCKING_CATEGORIES = ['domains', 'urls', 'keywords'];

    function findDuplicateRule(state, type, rawVal, options = {}) {
        const excludeId = options.excludeId || null;
        const selector = options.selector || '';
        const normVal = normalizeRuleValue(rawVal, type);
        if (!normVal) return null;
        const targetKey = getRuleDedupeKey(type, normVal, selector);

        // 1. Check same category first
        for (const r of state.rules[type] || []) {
            if (excludeId && r.id === excludeId) continue;
            if (getRuleDedupeKey(type, r.val, r.selector || '') === targetKey) {
                return { matchType: type, rule: r, sameCategory: true };
            }
        }

        // 2. For blocking categories (domains / urls / keywords), prevent accidental cross-category duplicates
        if (BLOCKING_CATEGORIES.includes(type)) {
            for (const otherType of BLOCKING_CATEGORIES) {
                if (otherType === type) continue;
                for (const r of state.rules[otherType] || []) {
                    if (excludeId && r.id === excludeId) continue;
                    const otherKey = getRuleDedupeKey(otherType, r.val);
                    if (otherKey === targetKey) {
                        return { matchType: otherType, rule: r, sameCategory: false };
                    }
                }
            }
        }

        return null;
    }

    function matchDomain(pattern, host) {
        const h = String(host || '').toLowerCase();
        const p = String(pattern || '').trim();
        if (!p || !h) return false;
        if (p.startsWith('re:') || REGEX_LITERAL_RE.test(p) || p.includes('*')) {
            return matchPattern(p, h);
        }
        if (p.startsWith('!')) {
            const exactHost = p.slice(1).toLowerCase();
            return h === exactHost;
        }
        const d = normalizeDomainInput(p);
        if (!d) return false;
        return h === d || h.endsWith('.' + d);
    }

    function isFocusLocked(state, now = Date.now()) {
        return (state.focusLock.until || 0) > now;
    }

    function isRuleActiveForProfile(rule, effectiveProfileId) {
        if (!rule.profiles || rule.profiles.length === 0) return true;
        return rule.profiles.includes(effectiveProfileId);
    }

    function isTimeSlotActive(slot, dateObj = new Date()) {
        if (!slot || !slot.enabled) return false;
        const day = dateObj.getDay();
        const curMin = dateObj.getHours() * 60 + dateObj.getMinutes();
        const [sh, sm] = String(slot.start || '09:00').split(':').map(Number);
        const [eh, em] = String(slot.end || '18:00').split(':').map(Number);
        const startMin = sh * 60 + sm;
        const endMin = eh * 60 + em;

        if (startMin <= endMin) {
            return slot.days.includes(day) && curMin >= startMin && curMin < endMin;
        }
        // Cross-midnight slot (e.g. 23:00–07:00): evening uses today, early morning uses previous day
        if (curMin >= startMin) {
            return slot.days.includes(day);
        }
        if (curMin < endMin) {
            const prevDay = (day + 6) % 7;
            return slot.days.includes(prevDay);
        }
        return false;
    }

    function getProtectionContext(state, nowDate = new Date()) {
        const now = nowDate.getTime();
        const locked = isFocusLocked(state, now);
        if (locked) {
            return {
                active: true,
                locked: true,
                nuclear: Boolean(state.focusLock.nuclearWhitelistOnly),
                reason: state.focusLock.nuclearWhitelistOnly ? 'Nuclear Whitelist Lock Active' : 'Deep Focus Lock Active',
                effectiveProfileId: state.activeProfileId,
                activeSchedule: null
            };
        }
        if (!state.settings.masterEnabled) {
            return {
                active: false,
                locked: false,
                nuclear: false,
                reason: 'Protection Paused',
                effectiveProfileId: state.activeProfileId,
                activeSchedule: null
            };
        }
        if (state.settings.scheduleMode === 'scheduled') {
            for (const slot of state.settings.schedules) {
                if (isTimeSlotActive(slot, nowDate)) {
                    return {
                        active: true,
                        locked: false,
                        nuclear: false,
                        reason: `Schedule Active: ${slot.name}`,
                        effectiveProfileId: slot.profileId || state.activeProfileId,
                        activeSchedule: slot
                    };
                }
            }
            return {
                active: false,
                locked: false,
                nuclear: false,
                reason: 'Outside Scheduled Hours',
                effectiveProfileId: state.activeProfileId,
                activeSchedule: null
            };
        }
        return {
            active: true,
            locked: false,
            nuclear: false,
            reason: '24/7 Protection Active',
            effectiveProfileId: state.activeProfileId,
            activeSchedule: null
        };
    }

    function collectMatchingCssRules(state, host, href, effectiveProfileId) {
        const matched = [];
        for (const item of state.rules.css) {
            if (!item.enabled || !isRuleActiveForProfile(item, effectiveProfileId)) continue;
            if (item.val === '*' || matchDomain(item.val, host) || matchPattern(item.val, href)) {
                matched.push(item);
            }
        }
        return matched;
    }

    function resolveRuleDisposition(state, ctx, typeKey, label, rule, now) {
        const action = rule.action || 'block';
        const locked = ctx.locked;

        if (action === 'grayscale') {
            return { status: 'grayscale', typeKey, label: `${label} · Grayscale Detox`, rule };
        }

        if (action === 'redirect') {
            if (!locked && rule.snoozeUntil > now) {
                return { status: 'snoozed', typeKey, label, rule };
            }
            const targetUrl = rule.redirectUrl || state.settings.defaultRedirectUrl || 'about:blank';
            return { status: 'redirect', typeKey, label: `${label} · Productivity Redirect`, rule, redirectUrl: targetUrl };
        }

        if (action === 'quota') {
            if (locked) {
                return { status: 'block', typeKey, label: `${label} · Quota Frozen by Focus Lock`, rule, quotaFrozen: true };
            }
            const totalSec = Math.max(60, (rule.quotaMinutes || 15) * 60);
            const usedSec = state.runtime.quotaUsedSec[rule.id] || 0;
            const remainSec = Math.max(0, totalSec - usedSec);
            if (remainSec > 0) {
                return { status: 'quota_active', typeKey, label: `${label} · Daily Quota`, rule, remainSec, totalSec };
            }
            if (rule.snoozeUntil > now) {
                return { status: 'snoozed', typeKey, label, rule };
            }
            return { status: 'block', typeKey, label: `${label} · Daily Quota Exhausted`, rule, quotaExhausted: true };
        }

        if (action === 'onesec') {
            if (locked) {
                return { status: 'block', typeKey, label: `${label} · Blocked by Focus Lock`, rule };
            }
            const passUntil = state.runtime.oneSecPassUntil[rule.id] || 0;
            if (passUntil > now) {
                return { status: 'onesec_passed', typeKey, label: `${label} · One Sec Pass Active`, rule, passUntil };
            }
            return { status: 'onesec', typeKey, label: `${label} · One Sec Breathing Gate`, rule };
        }

        // Default action: block
        if (!locked && rule.snoozeUntil > now) {
            return { status: 'snoozed', typeKey, label, rule };
        }
        return { status: 'block', typeKey, label: `${label} Blocked`, rule };
    }

    // Pure evaluator serving both real-time enforcement and the Rule Tester Sandbox
    function evaluateTarget(state, target = null, nowDate = new Date()) {
        const href = safeDecode(target ? target.href : location.href);
        let host = '';
        if (target && target.hostname !== undefined) {
            host = String(target.hostname || '').toLowerCase();
        } else if (target && target.href) {
            try { host = new URL(target.href).hostname.toLowerCase(); } catch (_) { host = ''; }
        } else {
            host = location.hostname.toLowerCase();
        }
        const title = target ? String(target.title || '') : (document.title || '');
        const ctx = getProtectionContext(state, nowDate);
        const now = nowDate.getTime();

        if (!ctx.active) {
            return { status: 'allow', ctx, cssRules: [], reason: ctx.reason };
        }

        // 1. Whitelist takes highest priority
        for (const item of state.rules.whitelist) {
            if (!item.enabled || !isRuleActiveForProfile(item, ctx.effectiveProfileId)) continue;
            if (matchDomain(item.val, host) || matchPattern(item.val, href) || (title && matchPattern(item.val, title))) {
                return { status: 'allow', ctx, whitelistedBy: item.val, cssRules: [], reason: `Whitelisted by: ${item.val}` };
            }
        }

        // 2. Nuclear Whitelist-Only mode (active only during Deep Focus Lock)
        if (ctx.nuclear) {
            return {
                status: 'block',
                ctx,
                typeKey: 'nuclear',
                label: 'Nuclear Whitelist-Only Mode',
                rule: { id: '__nuclear__', val: 'Only whitelisted sites are accessible during this lock', action: 'block', hits: 0 },
                cssRules: []
            };
        }

        const cssRules = collectMatchingCssRules(state, host, href, ctx.effectiveProfileId);
        let softResult = null; // snoozed / quota_active / onesec_passed / grayscale

        const scanCategory = (typeKey, label, testFn) => {
            for (const item of state.rules[typeKey]) {
                if (!item.enabled || !isRuleActiveForProfile(item, ctx.effectiveProfileId)) continue;
                if (!testFn(item)) continue;
                const disp = resolveRuleDisposition(state, ctx, typeKey, label, item, now);
                if (disp.status === 'block' || disp.status === 'redirect' || disp.status === 'onesec') {
                    return { ...disp, ctx, cssRules };
                }
                if (!softResult) {
                    softResult = { ...disp, ctx, cssRules };
                }
            }
            return null;
        };

        const domainHit = scanCategory('domains', 'Domain', (item) => matchDomain(item.val, host));
        if (domainHit) return domainHit;

        const urlHit = scanCategory('urls', 'URL Path', (item) => matchPattern(item.val, href));
        if (urlHit) return urlHit;

        const kwHit = scanCategory('keywords', 'Keyword', (item) => matchPattern(item.val, href) || (title && matchPattern(item.val, title)));
        if (kwHit) return kwHit;

        if (softResult) return softResult;

        return { status: 'allow', ctx, cssRules, reason: cssRules.length ? `Allowed with ${cssRules.length} CSS purifiers` : 'Allowed' };
    }


    /* =========================================================================
     * 5. Low-Level Armor: 0ms Pre-Paint Cloak, Anti-Tamper, Media/WebAudio Silencer & SPA Hooks
     * ========================================================================= */
    let blockHost = null;
    let blockShadow = null;
    let currentShieldKey = '';
    let currentShieldRes = null;
    let isShieldActive = false;

    let managerHost = null;
    let managerShadow = null;
    let dockHost = null;
    let dockShadow = null;
    let pickerHost = null;
    let toastHost = null;
    let toastTimer = null;

    let lastEvalResult = null;
    let lastRecordedHitKey = '';
    let prevOverflow = null;
    let savedOriginalTitle = null;
    let isCloakingTitle = false;

    const trackedAudioContexts = new Set();
    let audioCtxHookInstalled = false;

    function installAudioContextTracker() {
        if (audioCtxHookInstalled) return;
        audioCtxHookInstalled = true;
        const wrapCtor = (prop) => {
            try {
                const Orig = win[prop];
                if (typeof Orig !== 'function') return;
                const Wrapped = new Proxy(Orig, {
                    construct(target, args, newTarget) {
                        const ctx = Reflect.construct(target, args, newTarget);
                        trackedAudioContexts.add(ctx);
                        if (isShieldActive && typeof ctx.suspend === 'function') {
                            try { ctx.suspend().catch(() => {}); } catch (_) {}
                        }
                        return ctx;
                    }
                });
                win[prop] = Wrapped;
            } catch (_) {}
        };
        wrapCtor('AudioContext');
        wrapCtor('webkitAudioContext');
    }

    function suspendPageAudio() {
        try {
            document.querySelectorAll('video, audio').forEach((m) => {
                if (!m.paused) m.pause();
                if (!m.muted) m.muted = true;
            });
        } catch (_) {}
        trackedAudioContexts.forEach((ctx) => {
            try {
                if (ctx && ctx.state === 'running' && typeof ctx.suspend === 'function') {
                    ctx.suspend().catch(() => {});
                }
            } catch (_) {}
        });
    }

    function resumePageAudio() {
        trackedAudioContexts.forEach((ctx) => {
            try {
                if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
                    ctx.resume().catch(() => {});
                }
            } catch (_) {}
        });
    }

    // Capture-phase media playback blocker (zero polling overhead)
    window.addEventListener('play', (e) => {
        if (isShieldActive && e.target && typeof e.target.pause === 'function') {
            try {
                e.target.pause();
                e.target.muted = true;
            } catch (_) {}
        }
    }, true);

    // Pure Web Audio synthesized gentle chime (zero external audio URLs, strict CSP safe)
    function playGentleChime(kind = 'done') {
        const state = loadState();
        if (!state.settings.soundChime) return;
        try {
            const Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor) return;
            const ctx = new Ctor();
            const now = ctx.currentTime;
            const freqs = kind === 'done' ? [523.25, 659.25, 783.99] : [440, 554.37];
            freqs.forEach((f, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(f, now + idx * 0.11);
                gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
                gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.11 + 0.04);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.85);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + idx * 0.11);
                osc.stop(now + idx * 0.11 + 0.9);
            });
            setTimeout(() => { try { ctx.close(); } catch (_) {} }, 1500);
        } catch (_) {}
    }

    function mountToRoot(node) {
        const target = document.documentElement || document.body;
        if (target) {
            target.appendChild(node);
            return;
        }
        const obs = new MutationObserver(() => {
            if (document.documentElement) {
                obs.disconnect();
                document.documentElement.appendChild(node);
            }
        });
        obs.observe(document, { childList: true });
    }

    function lockPageScroll() {
        if (!document.documentElement) return;
        if (prevOverflow === null) {
            prevOverflow = document.documentElement.style.overflow || '';
        }
        document.documentElement.style.setProperty('overflow', 'hidden', 'important');
    }

    function unlockPageScroll() {
        if (!document.documentElement || prevOverflow === null) return;
        if (prevOverflow) document.documentElement.style.overflow = prevOverflow;
        else document.documentElement.style.removeProperty('overflow');
        prevOverflow = null;
    }

    // Style injection manager (CSS Purify + Grayscale Detox + 0ms Pre-Paint Cloak)
    let purifyStyleEl = null;
    let grayscaleStyleEl = null;
    let prePaintStyleEl = null;

    function syncPrePaintCloak(enable) {
        if (enable) {
            if (!prePaintStyleEl) {
                prePaintStyleEl = createStyleNode(
                    'html > body { visibility: hidden !important; pointer-events: none !important; }'
                );
                prePaintStyleEl.setAttribute('data-fk-prepaint', '1');
                mountToRoot(prePaintStyleEl);
            }
        } else if (prePaintStyleEl) {
            prePaintStyleEl.remove();
            prePaintStyleEl = null;
        }
    }

    function syncCssPurifier(cssRules) {
        if (!cssRules || !cssRules.length) {
            if (purifyStyleEl) {
                purifyStyleEl.remove();
                purifyStyleEl = null;
            }
            return;
        }
        const validSelectors = [];
        for (const r of cssRules) {
            try {
                // Probe selector validity so a single malformed selector cannot break the entire sheet
                document.createDocumentFragment().querySelector(r.selector);
                validSelectors.push(r.selector);
            } catch (_) {}
        }
        if (!validSelectors.length) {
            if (purifyStyleEl) {
                purifyStyleEl.remove();
                purifyStyleEl = null;
            }
            return;
        }
        const cssText = validSelectors.map((sel) => `${sel} { display: none !important; visibility: hidden !important; }`).join('\n');
        if (!purifyStyleEl) {
            purifyStyleEl = createStyleNode(cssText);
            purifyStyleEl.setAttribute('data-fk-purify', '1');
            mountToRoot(purifyStyleEl);
        } else if (purifyStyleEl.textContent !== cssText) {
            purifyStyleEl.textContent = cssText;
        }
    }

    function syncGrayscaleDetox(enable) {
        if (enable) {
            if (!grayscaleStyleEl) {
                grayscaleStyleEl = createStyleNode(
                    'html { filter: grayscale(100%) contrast(0.95) !important; transition: filter 0.35s ease !important; }'
                );
                grayscaleStyleEl.setAttribute('data-fk-grayscale', '1');
                mountToRoot(grayscaleStyleEl);
            }
        } else if (grayscaleStyleEl) {
            grayscaleStyleEl.remove();
            grayscaleStyleEl = null;
        }
    }

    // Tab title cloaking (hides unread counters like "(9) New Messages" on the tab bar)
    const CLOAK_TITLE = '🛡️ Blocked · FocusKeeper';
    function applyTabCloak(enable) {
        const state = loadState();
        if (enable && state.settings.cloakTab) {
            if (document.title !== CLOAK_TITLE) {
                savedOriginalTitle = document.title;
                isCloakingTitle = true;
                try { document.title = CLOAK_TITLE; } catch (_) {}
                isCloakingTitle = false;
            }
        } else if (savedOriginalTitle !== null) {
            if (document.title === CLOAK_TITLE) {
                isCloakingTitle = true;
                try { document.title = savedOriginalTitle; } catch (_) {}
                isCloakingTitle = false;
            }
            savedOriginalTitle = null;
        }
    }

    // DOM Anti-Tamper self-healing sentinel: restores shield if deleted or hidden via DevTools
    let antiTamperObserver = null;
    let hostAttrObserver = null;

    function healShieldIfTampered() {
        if (!isShieldActive || !currentShieldRes) return;
        const hostDetached = !blockHost || !blockHost.isConnected;
        let hostTampered = false;
        if (blockHost && blockHost.isConnected) {
            const st = blockHost.style;
            if (
                blockHost.hidden
                || blockHost.hasAttribute('hidden')
                || st.display === 'none'
                || st.visibility === 'hidden'
                || st.opacity === '0'
            ) {
                hostTampered = true;
            }
        }
        if (hostDetached || hostTampered) {
            const res = currentShieldRes;
            currentShieldKey = '';
            if (blockHost) {
                try { blockHost.remove(); } catch (_) {}
                blockHost = null;
                blockShadow = null;
            }
            showShieldOverlay(res);
        }
    }

    function watchShieldHostAttributes() {
        if (hostAttrObserver) {
            hostAttrObserver.disconnect();
            hostAttrObserver = null;
        }
        const state = loadState();
        if (!state.settings.antiTamper || !blockHost) return;
        hostAttrObserver = new MutationObserver(healShieldIfTampered);
        hostAttrObserver.observe(blockHost, {
            attributes: true,
            attributeFilter: ['style', 'class', 'hidden']
        });
    }

    function startAntiTamperSentinel() {
        const state = loadState();
        if (!state.settings.antiTamper || !document.documentElement) return;
        if (!antiTamperObserver) {
            antiTamperObserver = new MutationObserver(healShieldIfTampered);
            antiTamperObserver.observe(document.documentElement, { childList: true });
        }
    }

    function stopAntiTamperSentinel() {
        if (antiTamperObserver) {
            antiTamperObserver.disconnect();
            antiTamperObserver = null;
        }
        if (hostAttrObserver) {
            hostAttrObserver.disconnect();
            hostAttrObserver = null;
        }
    }

    // 0ms SPA route-change interceptor (Navigation API + history.pushState/replaceState)
    let spaHooksInstalled = false;
    function installSpaHooks(onRouteChange) {
        if (spaHooksInstalled) return;
        spaHooksInstalled = true;

        try {
            if (win.navigation && typeof win.navigation.addEventListener === 'function') {
                win.navigation.addEventListener('navigatesuccess', () => onRouteChange('navigation'));
            }
        } catch (_) {}

        try {
            const hist = win.history;
            if (hist && typeof hist.pushState === 'function') {
                const origPush = hist.pushState;
                const origReplace = hist.replaceState;
                hist.pushState = function (...args) {
                    const ret = origPush.apply(this, args);
                    queueMicrotask(() => onRouteChange('pushState'));
                    return ret;
                };
                hist.replaceState = function (...args) {
                    const ret = origReplace.apply(this, args);
                    queueMicrotask(() => onRouteChange('replaceState'));
                    return ret;
                };
            }
        } catch (_) {}

        window.addEventListener('popstate', () => onRouteChange('popstate'));
        window.addEventListener('hashchange', () => onRouteChange('hashchange'));
    }

    /* =========================================================================
     * 6. Interactive Visual Element Picker (uBlock-style point-and-hide CSS rule creator)
     * ========================================================================= */
    let pickerActive = false;
    let pickerHoveredEl = null;
    let pickerCleanups = [];

    function generateSmartSelector(target) {
        if (!target || !(target instanceof Element)) return '';
        const esc = (s) => (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
            ? CSS.escape(s)
            : String(s).replace(/([^\w-])/g, '\\$1');

        if (target.id && !/^\d/.test(target.id) && target.id.length <= 48 && !/[0-9a-f]{8,}/i.test(target.id)) {
            return `#${esc(target.id)}`;
        }
        const testId = target.getAttribute('data-testid') || target.getAttribute('data-e2e') || target.getAttribute('data-component');
        if (testId && testId.length <= 48) {
            const attr = target.hasAttribute('data-testid') ? 'data-testid'
                : (target.hasAttribute('data-e2e') ? 'data-e2e' : 'data-component');
            return `${target.tagName.toLowerCase()}[${attr}="${esc(testId)}"]`;
        }

        const segments = [];
        let cur = target;
        let depth = 0;
        while (cur && cur.nodeType === 1 && cur !== document.body && cur !== document.documentElement && depth < 4) {
            let seg = cur.tagName.toLowerCase();
            if (cur.id && !/^\d/.test(cur.id) && !/[0-9a-f]{8,}/i.test(cur.id)) {
                segments.unshift(`#${esc(cur.id)}`);
                break;
            }
            const stableClasses = Array.from(cur.classList || [])
                .filter((c) => c.length >= 2 && c.length <= 36 && !/^(css-|sc-|emotion-|jsx-|_?[a-f0-9]{6,}$)/i.test(c))
                .slice(0, 2);
            if (stableClasses.length) {
                seg += stableClasses.map((c) => `.${esc(c)}`).join('');
            } else if (cur.parentElement) {
                const siblings = Array.from(cur.parentElement.children).filter((ch) => ch.tagName === cur.tagName);
                if (siblings.length > 1) {
                    seg += `:nth-of-type(${siblings.indexOf(cur) + 1})`;
                }
            }
            segments.unshift(seg);
            const candidate = segments.join(' > ');
            try {
                if (document.querySelectorAll(candidate).length <= 3) break;
            } catch (_) {}
            cur = cur.parentElement;
            depth++;
        }
        return segments.join(' > ');
    }

    function stopElementPicker() {
        if (!pickerActive) return;
        pickerActive = false;
        pickerHoveredEl = null;
        pickerCleanups.forEach((fn) => { try { fn(); } catch (_) {} });
        pickerCleanups = [];
        if (pickerHost) {
            pickerHost.remove();
            pickerHost = null;
        }
    }

    function startElementPicker() {
        if (pickerActive) return;
        closeManagerModal();
        pickerActive = true;

        pickerHost = document.createElement('div');
        pickerHost.setAttribute('data-fk-picker', '1');
        const shadow = pickerHost.attachShadow({ mode: 'closed' });

        shadow.appendChild(createStyleNode(`
            * { box-sizing: border-box; }
            .hl-box {
                position: fixed;
                pointer-events: none;
                z-index: 2147483646;
                border: 2px solid #3b82f6;
                background: rgba(59, 130, 246, 0.16);
                border-radius: 6px;
                box-shadow: 0 0 0 9999px rgba(2, 6, 23, 0.28);
                transition: all 0.06s ease-out;
                display: none;
            }
            .hud {
                position: fixed;
                left: 50%;
                bottom: 24px;
                transform: translateX(-50%);
                z-index: 2147483647;
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 10px 14px;
                border-radius: 14px;
                background: rgba(15, 23, 42, 0.94);
                border: 1px solid rgba(148, 163, 184, 0.25);
                color: #f8fafc;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                font-size: 12.5px;
                box-shadow: 0 20px 45px rgba(0, 0, 0, 0.55);
                backdrop-filter: blur(14px);
                max-width: 92vw;
            }
            .sel-preview {
                font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
                font-size: 11.5px;
                color: #93c5fd;
                background: rgba(59, 130, 246, 0.14);
                border: 1px solid rgba(59, 130, 246, 0.3);
                padding: 4px 8px;
                border-radius: 6px;
                max-width: 340px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .hud-btn {
                border: 1px solid rgba(255, 255, 255, 0.14);
                background: rgba(255, 255, 255, 0.08);
                color: #f1f5f9;
                padding: 5px 10px;
                border-radius: 8px;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                white-space: nowrap;
            }
            .hud-btn:hover { background: rgba(255, 255, 255, 0.16); }
            .hud-btn.primary { background: #3b82f6; border-color: #3b82f6; color: #fff; }
            .hud-btn.primary:hover { background: #2563eb; }
        `));

        const hlBox = el('div', { className: 'hl-box' });
        const selPreview = el('span', { className: 'sel-preview', textContent: 'Hover any distracting page module to hide it...' });
        let currentSelector = '';

        const updateHighlight = (node) => {
            if (!node || !(node instanceof Element) || node === document.documentElement || node === document.body) {
                hlBox.style.display = 'none';
                pickerHoveredEl = null;
                currentSelector = '';
                return;
            }
            pickerHoveredEl = node;
            const rect = node.getBoundingClientRect();
            hlBox.style.display = 'block';
            hlBox.style.left = `${rect.left}px`;
            hlBox.style.top = `${rect.top}px`;
            hlBox.style.width = `${rect.width}px`;
            hlBox.style.height = `${rect.height}px`;
            currentSelector = generateSmartSelector(node);
            selPreview.textContent = currentSelector || node.tagName.toLowerCase();
            selPreview.title = currentSelector;
        };

        const commitSelection = () => {
            if (!currentSelector) return;
            const rootDomain = normalizeDomainInput(extractRootDomain(location.hostname) || location.hostname) || location.hostname;
            const normSel = normalizeCssSelector(currentSelector);
            const state = loadState(true);
            const dup = findDuplicateRule(state, 'css', rootDomain, { selector: normSel });
            if (dup) {
                const wasDisabled = !dup.rule.enabled;
                dup.rule.enabled = true;
                saveState(state);
                stopElementPicker();
                runGuard();
                showToast(
                    wasDisabled
                        ? `Re-enabled existing CSS purifier on ${rootDomain}`
                        : `Already hidden on ${rootDomain} (duplicate skipped)`,
                    'info'
                );
                return;
            }
            const newRule = {
                id: uid('c'),
                val: rootDomain,
                selector: normSel,
                label: `Picked element (${rootDomain})`,
                enabled: true,
                profiles: [],
                createdAt: Date.now()
            };
            state.rules.css.unshift(newRule);
            saveState(state);
            stopElementPicker();
            runGuard();
            showToast(`Hidden selected element on ${rootDomain}`, 'success', {
                actionLabel: 'Undo',
                onAction: () => {
                    const st = loadState(true);
                    st.rules.css = st.rules.css.filter((r) => r.id !== newRule.id);
                    saveState(st);
                    runGuard();
                    showToast('Reverted CSS hide rule', 'info');
                }
            });
        };

        const hud = el('div', { className: 'hud' }, [
            svgIcon('crosshair', 16),
            selPreview,
            el('button', {
                className: 'hud-btn',
                textContent: '↑ Parent',
                onClick: (e) => {
                    e.stopPropagation();
                    if (pickerHoveredEl && pickerHoveredEl.parentElement && pickerHoveredEl.parentElement !== document.body) {
                        updateHighlight(pickerHoveredEl.parentElement);
                    }
                }
            }),
            el('button', {
                className: 'hud-btn primary',
                textContent: 'Hide Element',
                onClick: (e) => {
                    e.stopPropagation();
                    commitSelection();
                }
            }),
            el('button', {
                className: 'hud-btn',
                textContent: 'Cancel (Esc)',
                onClick: (e) => {
                    e.stopPropagation();
                    stopElementPicker();
                }
            })
        ]);

        shadow.appendChild(hlBox);
        shadow.appendChild(hud);
        mountToRoot(pickerHost);

        const onMouseMove = (e) => {
            if (!pickerActive) return;
            const path = e.composedPath ? e.composedPath() : [];
            if (path.includes(pickerHost)) return;
            const target = document.elementFromPoint(e.clientX, e.clientY);
            if (target && target !== pickerHost && target !== pickerHoveredEl) {
                updateHighlight(target);
            }
        };

        const onClick = (e) => {
            if (!pickerActive) return;
            const path = e.composedPath ? e.composedPath() : [];
            if (path.includes(pickerHost)) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            commitSelection();
        };

        const onKeyDown = (e) => {
            if (!pickerActive) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopImmediatePropagation();
                stopElementPicker();
            } else if (e.key === 'ArrowUp' && pickerHoveredEl && pickerHoveredEl.parentElement) {
                e.preventDefault();
                updateHighlight(pickerHoveredEl.parentElement);
            }
        };

        window.addEventListener('mousemove', onMouseMove, true);
        window.addEventListener('click', onClick, true);
        window.addEventListener('keydown', onKeyDown, true);
        pickerCleanups.push(
            () => window.removeEventListener('mousemove', onMouseMove, true),
            () => window.removeEventListener('click', onClick, true),
            () => window.removeEventListener('keydown', onKeyDown, true)
        );
    }

    /* =========================================================================
     * 7. Hover-Pause Toast System (Progress Bar + Undo Action)
     * ========================================================================= */
    function showToast(message, tone = 'info', opts = {}) {
        if (toastHost) {
            toastHost.remove();
            toastHost = null;
        }
        clearTimeout(toastTimer);

        const duration = clamp(opts.duration, 1500, 10000, opts.actionLabel ? 4600 : 2800);
        toastHost = document.createElement('div');
        toastHost.setAttribute('data-fk-toast', '1');
        const shadow = toastHost.attachShadow({ mode: 'closed' });

        shadow.appendChild(createStyleNode(`
            @keyframes fkToastIn {
                from { opacity: 0; transform: translate(-50%, 14px) scale(0.96); }
                to { opacity: 1; transform: translate(-50%, 0) scale(1); }
            }
            @keyframes fkShrink {
                from { transform: scaleX(1); }
                to { transform: scaleX(0); }
            }
            .toast {
                position: fixed;
                left: 50%;
                bottom: 26px;
                transform: translateX(-50%);
                z-index: 2147483647;
                display: inline-flex;
                align-items: center;
                gap: 10px;
                padding: 10px 16px 12px;
                border-radius: 12px;
                overflow: hidden;
                background: rgba(15, 23, 42, 0.94);
                border: 1px solid rgba(148, 163, 184, 0.22);
                color: #f8fafc;
                font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
                font-size: 13px;
                font-weight: 500;
                box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
                backdrop-filter: blur(14px);
                animation: fkToastIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
                max-width: 90vw;
            }
            .toast.tone-success { border-color: rgba(16, 185, 129, 0.45); }
            .toast.tone-warn { border-color: rgba(245, 158, 11, 0.5); color: #fde68a; }
            .toast.tone-danger { border-color: rgba(239, 68, 68, 0.5); color: #fecaca; }
            .dot { width: 7px; height: 7px; border-radius: 50%; background: #3b82f6; flex-shrink: 0; }
            .toast.tone-success .dot { background: #10b981; }
            .toast.tone-warn .dot { background: #f59e0b; }
            .toast.tone-danger .dot { background: #ef4444; }
            .act {
                border: none;
                border-radius: 7px;
                padding: 4px 10px;
                background: rgba(59, 130, 246, 0.24);
                color: #93c5fd;
                font-size: 12px;
                font-weight: 700;
                cursor: pointer;
                font-family: inherit;
            }
            .act:hover { background: rgba(59, 130, 246, 0.42); color: #fff; }
            .prog {
                position: absolute;
                left: 0;
                right: 0;
                bottom: 0;
                height: 2.5px;
                background: linear-gradient(90deg, #3b82f6, #8b5cf6);
                transform-origin: left center;
                animation: fkShrink ${duration}ms linear forwards;
            }
            .toast.tone-success .prog { background: linear-gradient(90deg, #10b981, #34d399); }
            .toast.tone-warn .prog { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
            .toast.tone-danger .prog { background: linear-gradient(90deg, #ef4444, #f87171); }
            .toast.paused .prog { animation-play-state: paused; }
        `));

        let remain = duration;
        let startedAt = Date.now();
        const dismiss = () => {
            clearTimeout(toastTimer);
            if (toastHost) {
                toastHost.remove();
                toastHost = null;
            }
        };

        const children = [
            el('span', { className: 'dot' }),
            el('span', { textContent: message })
        ];
        if (opts.actionLabel && typeof opts.onAction === 'function') {
            children.push(el('button', {
                className: 'act',
                textContent: opts.actionLabel,
                onClick: () => {
                    dismiss();
                    opts.onAction();
                }
            }));
        }
        children.push(el('div', { className: 'prog' }));

        const box = el('div', { className: `toast tone-${tone}` }, children);
        box.addEventListener('mouseenter', () => {
            box.classList.add('paused');
            remain = Math.max(400, remain - (Date.now() - startedAt));
            clearTimeout(toastTimer);
        });
        box.addEventListener('mouseleave', () => {
            box.classList.remove('paused');
            startedAt = Date.now();
            toastTimer = setTimeout(dismiss, remain);
        });

        shadow.appendChild(box);
        mountToRoot(toastHost);
        toastTimer = setTimeout(dismiss, remain);
    }

    /* =========================================================================
     * 8. Full-Screen Focus Shield, One Sec Breathing Gate & 5-Level Friction Gates
     * ========================================================================= */
    let shieldTimer = null;
    let shieldRefs = null;

    function generateMathChallenge(difficulty = 'medium') {
        const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
        if (difficulty === 'easy') {
            const a = rand(14, 48);
            const b = rand(13, 39);
            return { expr: `${a} + ${b}`, answer: a + b };
        }
        if (difficulty === 'hard') {
            const a = rand(17, 39);
            const b = rand(12, 27);
            const c = rand(15, 89);
            return { expr: `${a} × ${b} - ${c}`, answer: a * b - c };
        }
        const a = rand(12, 26);
        const b = rand(6, 14);
        const c = rand(10, 45);
        return { expr: `${a} × ${b} + ${c}`, answer: a * b + c };
    }

    function canSnoozeNow(state) {
        if (isFocusLocked(state)) {
            return { ok: false, reason: 'Snooze is disabled during Deep Focus Lock' };
        }
        const limit = state.settings.snoozeDailyLimit || 0;
        if (limit > 0 && state.runtime.snoozeCountToday >= limit) {
            return { ok: false, reason: `Daily snooze limit reached (${state.runtime.snoozeCountToday}/${limit})` };
        }
        const cdMin = state.settings.snoozeCooldownMin || 0;
        if (cdMin > 0 && state.runtime.lastSnoozeAt > 0) {
            const waitMs = state.runtime.lastSnoozeAt + cdMin * 60 * 1000 - Date.now();
            if (waitMs > 0) {
                return { ok: false, reason: `Snooze cooldown: wait ${formatDuration(waitMs)}` };
            }
        }
        return { ok: true, remainToday: limit > 0 ? Math.max(0, limit - state.runtime.snoozeCountToday) : null };
    }

    function recordBlockHit(res) {
        if (!res || !res.rule || res.rule.id === '__nuclear__') {
            if (res && res.typeKey === 'nuclear') {
                const hitKey = `nuclear|${location.origin}${location.pathname}`;
                if (hitKey === lastRecordedHitKey) return;
                lastRecordedHitKey = hitKey;
                const st = loadState();
                const today = getLocalDateKey();
                const hr = String(new Date().getHours());
                st.stats.totalBlocks += 1;
                st.stats.daily[today] = (st.stats.daily[today] || 0) + 1;
                st.stats.hourly[hr] = (st.stats.hourly[hr] || 0) + 1;
                saveState(st);
            }
            return;
        }
        const hitKey = `${res.status}|${res.rule.id}|${location.origin}${location.pathname}`;
        if (hitKey === lastRecordedHitKey) return;
        lastRecordedHitKey = hitKey;

        const st = loadState();
        const today = getLocalDateKey();
        const hr = String(new Date().getHours());
        st.stats.totalBlocks += 1;
        st.stats.daily[today] = (st.stats.daily[today] || 0) + 1;
        st.stats.hourly[hr] = (st.stats.hourly[hr] || 0) + 1;
        const target = st.rules[res.typeKey]?.find((r) => r.id === res.rule.id);
        if (target) target.hits = (target.hits || 0) + 1;
        saveState(st);
    }

    function grantSnooze(typeKey, ruleId, minutes, reason = '') {
        const st = loadState();
        const check = canSnoozeNow(st);
        if (!check.ok) {
            showToast(check.reason, 'warn');
            return;
        }
        const target = st.rules[typeKey]?.find((r) => r.id === ruleId);
        if (!target) return;
        target.snoozeUntil = Date.now() + minutes * 60 * 1000;
        st.runtime.snoozeCountToday += 1;
        st.runtime.lastSnoozeAt = Date.now();
        pushJournal(st, {
            type: 'snooze',
            target: target.val,
            reason: reason || 'No reason provided',
            minutes
        });
        saveState(st);
        lastRecordedHitKey = '';
        showToast(`Snoozed for ${minutes} min — will auto-relock on expiry`, 'warn');
        runGuard();
    }

    function grantOneSecPass(rule, reason = '') {
        const st = loadState();
        const passMin = st.settings.oneSecPassMin || 10;
        st.runtime.oneSecPassUntil[rule.id] = Date.now() + passMin * 60 * 1000;
        pushJournal(st, {
            type: 'onesec',
            target: rule.val,
            reason: reason || 'Proceeded after breathing pause',
            minutes: passMin
        });
        saveState(st);
        lastRecordedHitKey = '';
        showToast(`Breathing gate passed — unlocked for ${passMin} min`, 'info');
        runGuard();
    }

    function leaveBlockedPage() {
        if (history.length > 1) {
            history.back();
            setTimeout(() => {
                if (isShieldActive) {
                    try { location.replace('about:blank'); } catch (_) {}
                }
            }, 350);
        } else {
            try { window.close(); } catch (_) {}
            try { location.replace('about:blank'); } catch (_) {}
        }
    }

    const SHIELD_CSS = `
        * { box-sizing: border-box; }
        @keyframes fkFloatOrb {
            0%, 100% { transform: translate(0, 0) scale(1); }
            50% { transform: translate(18px, -16px) scale(1.08); }
        }
        @keyframes fkBreathe {
            0%, 100% { transform: scale(0.76); opacity: 0.55; }
            45% { transform: scale(1.06); opacity: 0.96; }
            62% { transform: scale(1.06); opacity: 0.92; }
        }
        .overlay {
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100vh;
            z-index: 2147483646;
            background: #060913;
            color: #f8fafc;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            overflow-y: auto;
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif;
            user-select: none;
        }
        .aurora {
            position: fixed;
            inset: 0;
            pointer-events: none;
            overflow: hidden;
        }
        .orb {
            position: absolute;
            border-radius: 50%;
            filter: blur(88px);
            opacity: 0.32;
            animation: fkFloatOrb 14s ease-in-out infinite;
        }
        .orb-1 { width: 460px; height: 460px; background: #2563eb; top: -120px; left: -90px; }
        .orb-2 { width: 420px; height: 420px; background: #7c3aed; bottom: -130px; right: -80px; animation-delay: -5s; }
        .overlay.mode-onesec .orb-1 { background: #0d9488; }
        .overlay.mode-onesec .orb-2 { background: #2563eb; }
        .overlay.mode-locked .orb-1 { background: #d97706; }
        .overlay.mode-locked .orb-2 { background: #dc2626; }

        .card {
            position: relative;
            z-index: 2;
            width: 100%;
            max-width: 560px;
            padding: 36px 40px 30px;
            border-radius: 24px;
            background: rgba(15, 23, 42, 0.72);
            border: 1px solid rgba(148, 163, 184, 0.16);
            box-shadow: 0 32px 70px -15px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.06);
            backdrop-filter: blur(22px);
            text-align: center;
        }
        .status-row {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
            margin-bottom: 20px;
        }
        .pill {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 5px 12px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
            background: rgba(16, 185, 129, 0.14);
            border: 1px solid rgba(16, 185, 129, 0.34);
            color: #6ee7b7;
        }
        .pill.warn {
            background: rgba(245, 158, 11, 0.16);
            border-color: rgba(245, 158, 11, 0.42);
            color: #fcd34d;
        }
        .pill.info {
            background: rgba(56, 189, 248, 0.14);
            border-color: rgba(56, 189, 248, 0.34);
            color: #7dd3fc;
        }
        .pill.danger {
            background: rgba(239, 68, 68, 0.15);
            border-color: rgba(239, 68, 68, 0.36);
            color: #fca5a5;
        }
        .emblem {
            width: 58px;
            height: 58px;
            margin: 0 auto 16px;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.22), rgba(139, 92, 246, 0.22));
            border: 1px solid rgba(148, 163, 184, 0.22);
            color: #93c5fd;
        }
        .overlay.mode-locked .emblem {
            background: linear-gradient(135deg, rgba(245, 158, 11, 0.22), rgba(239, 68, 68, 0.22));
            color: #fcd34d;
        }
        .overlay.mode-onesec .emblem {
            background: linear-gradient(135deg, rgba(20, 184, 166, 0.24), rgba(59, 130, 246, 0.22));
            color: #5eead4;
        }
        h1 {
            margin: 0 0 8px;
            font-size: 24px;
            font-weight: 750;
            letter-spacing: -0.025em;
            color: #f8fafc;
        }
        .north-star {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 12px;
            border-radius: 10px;
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid rgba(255, 255, 255, 0.08);
            color: #cbd5e1;
            font-size: 12.5px;
            margin: 4px 0 14px;
        }
        .quote {
            margin: 0 0 20px;
            font-size: 14px;
            line-height: 1.65;
            color: #94a3b8;
        }
        .evidence {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 11px 15px;
            border-radius: 12px;
            background: rgba(239, 68, 68, 0.09);
            border: 1px solid rgba(239, 68, 68, 0.24);
            text-align: left;
            margin-bottom: 24px;
        }
        .overlay.mode-onesec .evidence {
            background: rgba(20, 184, 166, 0.1);
            border-color: rgba(20, 184, 166, 0.28);
        }
        .ev-label { font-size: 11.5px; color: #94a3b8; margin-bottom: 2px; }
        .ev-val { font-size: 13.5px; font-weight: 700; color: #f8fafc; word-break: break-all; }
        .ev-hits { font-size: 11.5px; color: #fca5a5; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .overlay.mode-onesec .ev-hits { color: #5eead4; }

        .btn-row {
            display: flex;
            justify-content: center;
            gap: 10px;
            flex-wrap: wrap;
        }
        button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 7px;
            padding: 10px 18px;
            border-radius: 11px;
            font-size: 13.5px;
            font-weight: 600;
            cursor: pointer;
            border: 1px solid transparent;
            transition: all 0.16s ease;
            font-family: inherit;
        }
        .btn-primary {
            background: linear-gradient(135deg, #3b82f6, #2563eb);
            color: #fff;
            box-shadow: 0 8px 20px -6px rgba(37, 99, 235, 0.65);
        }
        .btn-primary:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.08); }
        .btn-snooze {
            background: rgba(245, 158, 11, 0.13);
            border-color: rgba(245, 158, 11, 0.36);
            color: #fcd34d;
        }
        .btn-snooze:hover:not(:disabled) { background: rgba(245, 158, 11, 0.24); }
        .btn-ghost {
            background: rgba(255, 255, 255, 0.05);
            border-color: rgba(255, 255, 255, 0.12);
            color: #cbd5e1;
        }
        .btn-ghost:hover:not(:disabled) { background: rgba(255, 255, 255, 0.11); color: #fff; }
        button:disabled { opacity: 0.42; cursor: not-allowed; transform: none; }

        /* Breathing ring animation (One Sec & Breathing Friction Gate) */
        .breathe-stage {
            margin: 10px auto 18px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
        }
        .breathe-ring-wrap {
            position: relative;
            width: 128px;
            height: 128px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .breathe-orb {
            position: absolute;
            width: 92px;
            height: 92px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(45, 212, 191, 0.55) 0%, rgba(37, 99, 235, 0.18) 72%, transparent 100%);
            animation: fkBreathe 6s ease-in-out infinite;
        }
        .breathe-num {
            position: relative;
            z-index: 2;
            font-size: 28px;
            font-weight: 800;
            font-variant-numeric: tabular-nums;
            color: #f8fafc;
        }
        .breathe-cue {
            font-size: 13px;
            font-weight: 600;
            color: #5eead4;
            letter-spacing: 0.04em;
        }

        /* Friction Gate panel */
        .friction-box {
            margin-top: 20px;
            padding: 18px 20px;
            border-radius: 14px;
            background: rgba(15, 23, 42, 0.88);
            border: 1px solid rgba(148, 163, 184, 0.24);
            text-align: left;
            display: none;
        }
        .friction-box.open { display: block; }
        .fr-head {
            font-size: 13px;
            font-weight: 700;
            color: #e2e8f0;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }
        .fr-sub {
            font-size: 12px;
            color: #94a3b8;
            margin-bottom: 10px;
            line-height: 1.5;
        }
        .pledge-target {
            padding: 9px 12px;
            border-radius: 9px;
            background: rgba(56, 189, 248, 0.1);
            border: 1px solid rgba(56, 189, 248, 0.28);
            color: #7dd3fc;
            font-size: 14px;
            font-weight: 700;
            margin-bottom: 10px;
            user-select: none;
        }
        .math-expr {
            padding: 10px 14px;
            border-radius: 10px;
            background: rgba(139, 92, 246, 0.14);
            border: 1px solid rgba(139, 92, 246, 0.32);
            color: #ddd6fe;
            font-size: 20px;
            font-weight: 800;
            text-align: center;
            letter-spacing: 0.05em;
            margin-bottom: 10px;
            font-variant-numeric: tabular-nums;
        }
        .fr-input {
            width: 100%;
            padding: 10px 12px;
            border-radius: 9px;
            border: 1px solid rgba(148, 163, 184, 0.28);
            background: #060b16;
            color: #f8fafc;
            font-size: 13.5px;
            outline: none;
            margin-bottom: 10px;
            font-family: inherit;
        }
        .fr-input:focus { border-color: #3b82f6; }
        .fr-actions {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            margin-top: 4px;
        }
        .footer {
            margin-top: 22px;
            padding-top: 14px;
            border-top: 1px solid rgba(148, 163, 184, 0.12);
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 11.5px;
            color: #64748b;
            gap: 10px;
            flex-wrap: wrap;
        }
    `;

    function buildBreathingVisual(totalSec) {
        const radius = 54;
        const circumference = 2 * Math.PI * radius;
        const circleProg = svgEl('circle', {
            cx: 64, cy: 64, r: radius,
            fill: 'none',
            stroke: '#2dd4bf',
            'stroke-width': 4,
            'stroke-linecap': 'round',
            'stroke-dasharray': circumference.toFixed(2),
            'stroke-dashoffset': circumference.toFixed(2),
            transform: 'rotate(-90 64 64)'
        });
        const svg = svgEl('svg', { width: 128, height: 128, viewBox: '0 0 128 128' }, [
            svgEl('circle', {
                cx: 64, cy: 64, r: radius,
                fill: 'none',
                stroke: 'rgba(148, 163, 184, 0.2)',
                'stroke-width': 4
            }),
            circleProg
        ]);
        const numEl = el('div', { className: 'breathe-num', textContent: String(totalSec) });
        const cueEl = el('div', { className: 'breathe-cue', textContent: 'Inhale slowly...' });
        const wrap = el('div', { className: 'breathe-stage' }, [
            el('div', { className: 'breathe-ring-wrap' }, [
                el('div', { className: 'breathe-orb' }),
                svg,
                numEl
            ]),
            cueEl
        ]);
        const update = (remainSec) => {
            const elapsed = Math.max(0, totalSec - remainSec);
            const ratio = Math.min(1, elapsed / Math.max(1, totalSec));
            circleProg.setAttribute('stroke-dashoffset', (circumference * (1 - ratio)).toFixed(2));
            numEl.textContent = String(Math.max(0, Math.ceil(remainSec)));
            const phase = elapsed % 6;
            cueEl.textContent = remainSec <= 0
                ? 'Breathing complete — make a conscious choice'
                : (phase < 2.6 ? 'Inhale slowly · notice the urge' : (phase < 3.6 ? 'Hold gently · slow down' : 'Exhale slowly · return to calm'));
        };
        return { wrap, update };
    }

    function openFrictionPanel(actionLabel, opts, onPass) {
        const state = loadState();
        const mode = state.settings.frictionMode;
        const needReason = Boolean(opts.askIntention && state.settings.requireIntention);

        if (mode === 'none' && !needReason) {
            onPass('');
            return;
        }
        if (!shieldRefs || !shieldRefs.frictionBox) {
            onPass('');
            return;
        }

        clearInterval(shieldTimer);
        const box = shieldRefs.frictionBox;
        clearNode(box);
        box.classList.add('open');

        let reasonInput = null;
        const buildIntentionField = () => {
            if (!needReason) return null;
            reasonInput = el('input', {
                type: 'text',
                className: 'fr-input',
                placeholder: 'Log your intention (e.g. checking API docs) — saved to Audit Journal...',
                maxlength: '120',
                autocomplete: 'off'
            });
            return reasonInput;
        };

        const cancelBtn = el('button', {
            className: 'btn-ghost',
            textContent: 'Never mind, stay focused',
            onClick: () => {
                clearInterval(shieldTimer);
                box.classList.remove('open');
            }
        });

        const getReason = () => (reasonInput ? reasonInput.value.trim() : '');

        if (mode === 'none') {
            const confirmBtn = el('button', {
                className: 'btn-snooze',
                textContent: `Confirm: ${actionLabel}`,
                onClick: () => {
                    box.classList.remove('open');
                    onPass(getReason());
                }
            });
            box.appendChild(el('div', { className: 'fr-head', textContent: `Confirm "${actionLabel}"?` }));
            const rf = buildIntentionField();
            if (rf) box.appendChild(rf);
            box.appendChild(el('div', { className: 'fr-actions' }, [cancelBtn, confirmBtn]));
            if (rf) rf.focus();
            return;
        }

        if (mode === 'breathing') {
            const total = clamp(state.settings.breathingSec, 4, 30, 8);
            let remain = total;
            const bv = buildBreathingVisual(total);
            const confirmBtn = el('button', {
                className: 'btn-snooze',
                disabled: true,
                textContent: `Breathing (${total}s)`
            });
            const rf = buildIntentionField();
            box.appendChild(el('div', { className: 'fr-head', textContent: `Mindful Breathing · ${actionLabel}` }));
            box.appendChild(bv.wrap);
            if (rf) box.appendChild(rf);
            box.appendChild(el('div', { className: 'fr-actions' }, [cancelBtn, confirmBtn]));

            shieldTimer = setInterval(() => {
                if (document.hidden) return;
                remain -= 0.25;
                bv.update(remain);
                if (remain <= 0) {
                    clearInterval(shieldTimer);
                    confirmBtn.disabled = false;
                    confirmBtn.textContent = `Confirm: ${actionLabel}`;
                    confirmBtn.onclick = () => {
                        box.classList.remove('open');
                        onPass(getReason());
                    };
                } else {
                    confirmBtn.textContent = `Breathing (${Math.ceil(remain)}s)`;
                }
            }, 250);
            return;
        }

        if (mode === 'countdown') {
            let remain = clamp(state.settings.countdownSec, 3, 180, 10);
            const statusHint = el('div', { className: 'fr-sub', textContent: 'Countdown pauses automatically if you switch tabs or lose focus.' });
            const confirmBtn = el('button', {
                className: 'btn-snooze',
                disabled: true,
                textContent: `Stay calm (${remain}s)`
            });
            const rf = buildIntentionField();
            box.appendChild(el('div', { className: 'fr-head', textContent: `Cool-Down Timer · ${actionLabel}` }));
            box.appendChild(statusHint);
            if (rf) box.appendChild(rf);
            box.appendChild(el('div', { className: 'fr-actions' }, [cancelBtn, confirmBtn]));

            shieldTimer = setInterval(() => {
                if (document.hidden || !document.hasFocus()) {
                    statusHint.textContent = 'Paused — keep this tab focused while the timer counts down.';
                    return;
                }
                statusHint.textContent = 'Countdown pauses automatically if you switch tabs or lose focus.';
                remain--;
                if (remain <= 0) {
                    clearInterval(shieldTimer);
                    confirmBtn.disabled = false;
                    confirmBtn.textContent = `Confirm: ${actionLabel}`;
                    confirmBtn.onclick = () => {
                        box.classList.remove('open');
                        onPass(getReason());
                    };
                } else {
                    confirmBtn.textContent = `Stay calm (${remain}s)`;
                }
            }, 1000);
            return;
        }

        if (mode === 'type') {
            const pledge = state.settings.pledgeText || 'I acknowledge I am breaking my focus';
            const input = el('input', {
                type: 'text',
                className: 'fr-input',
                placeholder: 'Type the pledge above word-for-word (paste & drop disabled)...',
                autocomplete: 'off'
            });
            input.addEventListener('paste', (e) => e.preventDefault());
            input.addEventListener('drop', (e) => e.preventDefault());

            const confirmBtn = el('button', {
                className: 'btn-snooze',
                disabled: true,
                textContent: `Confirm: ${actionLabel}`,
                onClick: () => {
                    if (input.value.trim() === pledge.trim()) {
                        box.classList.remove('open');
                        onPass(getReason());
                    }
                }
            });
            input.addEventListener('input', () => {
                confirmBtn.disabled = input.value.trim() !== pledge.trim();
            });
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !confirmBtn.disabled) confirmBtn.click();
            });

            const rf = buildIntentionField();
            box.appendChild(el('div', { className: 'fr-head', textContent: `Mindful Pledge · ${actionLabel}` }));
            box.appendChild(el('div', { className: 'pledge-target', textContent: pledge }));
            box.appendChild(input);
            if (rf) box.appendChild(rf);
            box.appendChild(el('div', { className: 'fr-actions' }, [cancelBtn, confirmBtn]));
            input.focus();
            return;
        }

        if (mode === 'math') {
            let challenge = generateMathChallenge(state.settings.mathDifficulty);
            const exprEl = el('div', { className: 'math-expr', textContent: `${challenge.expr} = ?` });
            const errHint = el('div', { className: 'fr-sub', textContent: 'Solve the equation below to engage deliberate thinking.' });
            const input = el('input', {
                type: 'number',
                className: 'fr-input',
                placeholder: 'Enter your answer...',
                autocomplete: 'off'
            });
            const rf = buildIntentionField();
            const confirmBtn = el('button', {
                className: 'btn-snooze',
                textContent: 'Verify & Continue',
                onClick: () => {
                    if (Number(input.value.trim()) === challenge.answer) {
                        box.classList.remove('open');
                        onPass(getReason());
                    } else {
                        challenge = generateMathChallenge(state.settings.mathDifficulty);
                        exprEl.textContent = `${challenge.expr} = ?`;
                        input.value = '';
                        errHint.textContent = 'Incorrect answer — a new problem has been generated. Take a breath and try again.';
                        input.focus();
                    }
                }
            });
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') confirmBtn.click();
            });

            box.appendChild(el('div', { className: 'fr-head', textContent: `Mental Math Challenge · ${actionLabel}` }));
            box.appendChild(errHint);
            box.appendChild(exprEl);
            box.appendChild(input);
            if (rf) box.appendChild(rf);
            box.appendChild(el('div', { className: 'fr-actions' }, [cancelBtn, confirmBtn]));
            input.focus();
        }
    }

    function showShieldOverlay(res) {
        const isOneSec = res.status === 'onesec';
        const state = loadState();
        const locked = isFocusLocked(state);
        const key = `${res.status}|${res.rule?.id || ''}|${locked ? 'L' : 'U'}|${res.quotaExhausted ? 'Q' : ''}`;

        isShieldActive = true;
        currentShieldRes = res;
        syncPrePaintCloak(true);
        suspendPageAudio();
        lockPageScroll();
        applyTabCloak(true);
        recordBlockHit(res);
        startAntiTamperSentinel();

        if (blockHost && currentShieldKey === key) {
            updateShieldDynamicClock();
            return;
        }

        removeShieldOverlay(false);
        isShieldActive = true;
        currentShieldRes = res;
        currentShieldKey = key;

        blockHost = document.createElement('div');
        blockHost.setAttribute('data-fk-shield', '1');
        blockShadow = blockHost.attachShadow({ mode: 'closed' });
        blockShadow.appendChild(createStyleNode(SHIELD_CSS));

        const todayCount = state.stats.daily[getLocalDateKey()] || 1;
        const streak = Math.max(1, state.stats.streakDays || 1);
        const quotes = state.settings.quotes;
        const quoteText = quotes[Math.floor((Date.now() / 60000) % quotes.length)] || quotes[0];
        const snoozeMins = state.settings.snoozeMinutes || 5;
        const snoozeCheck = canSnoozeNow(state);

        const overlayModeClass = isOneSec ? 'mode-onesec' : (locked ? 'mode-locked' : 'mode-block');
        let lockClockEl = null;

        const statusPills = [];
        if (locked) {
            lockClockEl = el('span', { textContent: formatDuration(state.focusLock.until - Date.now()) });
            statusPills.push(el('span', { className: 'pill warn' }, [
                svgIcon('lock', 13),
                state.focusLock.nuclearWhitelistOnly ? 'Nuclear Whitelist Lock · ' : 'Deep Focus Lock · ',
                lockClockEl
            ]));
        } else if (isOneSec) {
            statusPills.push(el('span', { className: 'pill info' }, [
                svgIcon('wind', 13),
                'One Sec Mindful Gate'
            ]));
        } else if (res.quotaExhausted) {
            statusPills.push(el('span', { className: 'pill danger' }, [
                svgIcon('clock', 13),
                `Daily ${res.rule.quotaMinutes}m quota exhausted`
            ]));
        } else {
            statusPills.push(el('span', { className: 'pill' }, [
                svgIcon('shieldCheck', 13),
                `${todayCount} distraction${todayCount === 1 ? "" : "s"} blocked today`
            ]));
        }
        statusPills.push(el('span', { className: 'pill info' }, [
            svgIcon('flame', 13),
            `${streak}-day streak`
        ]));

        const frictionBox = el('div', { className: 'friction-box' });
        shieldRefs = { frictionBox, lockClockEl, snoozeBtn: null, snoozeTextEl: null };

        const cardChildren = [
            el('div', { className: 'status-row' }, statusPills),
            el('div', { className: 'emblem' }, [
                svgIcon(isOneSec ? 'wind' : (locked ? 'lock' : 'shieldAlert'), 28, 1.9)
            ]),
            el('h1', {
                textContent: isOneSec
                    ? 'Take a breath. Do you really want to open this?'
                    : (res.quotaExhausted ? 'Your daily time allowance is up.' : 'Pause. Is this worth breaking your focus?')
            }),
            state.settings.northStarGoal
                ? el('div', { className: 'north-star' }, [
                    svgIcon('target', 13),
                    `North Star: ${state.settings.northStarGoal}`
                ])
                : null,
            el('p', { className: 'quote', textContent: quoteText }),
            el('div', { className: 'evidence' }, [
                el('div', {}, [
                    el('div', { className: 'ev-label', textContent: res.label || 'Rule Matched' }),
                    el('div', { className: 'ev-val', textContent: res.rule?.val || location.hostname })
                ]),
                res.rule && res.rule.hits > 0
                    ? el('div', { className: 'ev-hits', textContent: `${res.rule.hits} total hits` })
                    : null
            ])
        ];

        if (isOneSec) {
            const holdSec = clamp(state.settings.oneSecHoldSec, 4, 30, 8);
            let remain = holdSec;
            const bv = buildBreathingVisual(holdSec);
            const passMin = state.settings.oneSecPassMin || 10;
            const reasonInput = state.settings.requireIntention
                ? el('input', {
                    type: 'text',
                    className: 'fr-input',
                    style: { maxWidth: '380px', margin: '0 auto 14px', display: 'block' },
                    placeholder: 'Optional: jot down why you are opening this...',
                    maxlength: '120'
                })
                : null;
            const continueBtn = el('button', {
                className: 'btn-ghost',
                disabled: true,
                textContent: `Follow your breath (${holdSec}s)`
            });
            const backBtn = el('button', {
                className: 'btn-primary',
                onClick: leaveBlockedPage
            }, [svgIcon('arrowLeft', 15), 'Close & Stay Focused']);
            const manageBtn = el('button', {
                className: 'btn-ghost',
                onClick: () => showManagerModal('rules')
            }, [svgIcon('settings', 15), 'Manage Rules']);

            cardChildren.push(bv.wrap);
            if (reasonInput) cardChildren.push(reasonInput);
            cardChildren.push(el('div', { className: 'btn-row' }, [backBtn, continueBtn, manageBtn]));

            clearInterval(shieldTimer);
            shieldTimer = setInterval(() => {
                if (document.hidden) return;
                remain -= 0.25;
                bv.update(remain);
                if (remain <= 0) {
                    clearInterval(shieldTimer);
                    continueBtn.disabled = false;
                    continueBtn.textContent = `Continue anyway (${passMin}m)`;
                    continueBtn.onclick = () => grantOneSecPass(res.rule, reasonInput ? reasonInput.value.trim() : '');
                } else {
                    continueBtn.textContent = `Follow your breath (${Math.ceil(remain)}s)`;
                }
            }, 250);
        } else {
            const btns = [
                el('button', { className: 'btn-primary', onClick: leaveBlockedPage }, [
                    svgIcon('arrowLeft', 15),
                    'Go Back'
                ])
            ];

            if (!locked && res.typeKey !== 'nuclear') {
                const remainTag = snoozeCheck.ok && snoozeCheck.remainToday !== null
                    ? ` (${snoozeCheck.remainToday} left)`
                    : '';
                const snoozeTextEl = el('span', {
                    textContent: snoozeCheck.ok ? `Snooze ${snoozeMins}m${remainTag}` : snoozeCheck.reason
                });
                const snoozeBtn = el('button', {
                    className: 'btn-snooze',
                    disabled: !snoozeCheck.ok,
                    title: snoozeCheck.ok ? `Snooze for ${snoozeMins} minutes` : snoozeCheck.reason,
                    onClick: () => {
                        const fresh = canSnoozeNow(loadState());
                        if (!fresh.ok) {
                            showToast(fresh.reason, 'warn');
                            return;
                        }
                        openFrictionPanel(`Snooze ${snoozeMins}m`, { askIntention: true }, (reason) => {
                            grantSnooze(res.typeKey, res.rule.id, snoozeMins, reason);
                        });
                    }
                }, [svgIcon('clock', 15), snoozeTextEl]);
                shieldRefs.snoozeBtn = snoozeBtn;
                shieldRefs.snoozeTextEl = snoozeTextEl;
                btns.push(snoozeBtn);
            }

            btns.push(el('button', {
                className: 'btn-ghost',
                onClick: () => {
                    const st = loadState();
                    if (isFocusLocked(st)) {
                        showManagerModal('dashboard');
                    } else {
                        openFrictionPanel('Open Control Center', { askIntention: false }, () => showManagerModal('dashboard'));
                    }
                }
            }, [svgIcon('settings', 15), 'Control Center']));

            cardChildren.push(el('div', { className: 'btn-row' }, btns));
            cardChildren.push(frictionBox);
        }

        cardChildren.push(el('div', { className: 'footer' }, [
            el('span', { textContent: `FocusKeeper Ultimate v${VERSION} · ${state.stats.totalBlocks} total blocks` }),
            el('span', { textContent: `Hotkey: ${formatHotkey(state.settings.hotkey)}` })
        ]));

        const overlay = el('div', { className: `overlay ${overlayModeClass}` }, [
            el('div', { className: 'aurora' }, [
                el('div', { className: 'orb orb-1' }),
                el('div', { className: 'orb orb-2' })
            ]),
            el('div', { className: 'card' }, cardChildren)
        ]);

        blockShadow.appendChild(overlay);
        mountToRoot(blockHost);
        watchShieldHostAttributes();
    }

    function updateShieldDynamicClock() {
        if (!isShieldActive || !shieldRefs) return;
        const state = loadState();
        if (shieldRefs.lockClockEl) {
            if (isFocusLocked(state)) {
                shieldRefs.lockClockEl.textContent = formatDuration(state.focusLock.until - Date.now());
            } else {
                // Focus Lock just expired — rebuild shield to restore controls
                currentShieldKey = '';
                runGuard();
                return;
            }
        }
        if (shieldRefs.snoozeBtn && shieldRefs.snoozeTextEl) {
            const check = canSnoozeNow(state);
            const mins = state.settings.snoozeMinutes || 5;
            const remainTag = check.ok && check.remainToday !== null ? ` (${check.remainToday} left)` : '';
            shieldRefs.snoozeBtn.disabled = !check.ok;
            shieldRefs.snoozeBtn.title = check.ok ? `Snooze for ${mins} minutes` : check.reason;
            shieldRefs.snoozeTextEl.textContent = check.ok ? `Snooze ${mins}m${remainTag}` : check.reason;
        }
    }

    function removeShieldOverlay(fullCleanup = true) {
        clearInterval(shieldTimer);
        if (blockHost) {
            blockHost.remove();
            blockHost = null;
            blockShadow = null;
        }
        shieldRefs = null;
        currentShieldKey = '';
        if (fullCleanup) {
            isShieldActive = false;
            currentShieldRes = null;
            stopAntiTamperSentinel();
            syncPrePaintCloak(false);
            unlockPageScroll();
            applyTabCloak(false);
            resumePageAudio();
        }
    }


    /* =========================================================================
     * 9. Pomodoro Timer Engine & Deep Focus Lock Controller
     * ========================================================================= */
    function startFocusLock(minutes, nuclear = false) {
        const m = clamp(minutes, 1, 720, 25);
        const st = loadState();
        const now = Date.now();
        const wasLocked = isFocusLocked(st, now);
        st.focusLock.until = Math.max(now, st.focusLock.until) + m * 60 * 1000;
        if (!wasLocked) {
            st.focusLock.startedAt = now;
            st.focusLock.durationMin = m;
        } else {
            st.focusLock.durationMin = (st.focusLock.durationMin || 0) + m;
        }
        if (nuclear) st.focusLock.nuclearWhitelistOnly = true;
        // Revoke all active snoozes and One Sec passes
        ['domains', 'urls', 'keywords'].forEach((k) => {
            st.rules[k].forEach((r) => { r.snoozeUntil = 0; });
        });
        st.runtime.oneSecPassUntil = {};
        pushJournal(st, {
            type: 'lock',
            target: st.focusLock.nuclearWhitelistOnly ? 'Nuclear Whitelist Lock' : 'Deep Focus Lock',
            reason: wasLocked ? `Extended lock by +${m}m` : `Started ${m}m deep focus lock`,
            minutes: m
        });
        saveState(st);
        showToast(
            st.focusLock.nuclearWhitelistOnly
                ? `Nuclear Whitelist Lock active (${m}m)`
                : `Deep Focus Lock ${wasLocked ? 'extended by' : 'active for'} ${m}m`,
            'success'
        );
        runGuard();
        if (managerHost) renderManagerBody();
    }

    function getPomodoroRemainMs(pomo, now = Date.now()) {
        if (!pomo || pomo.phase === 'idle') return 0;
        if (pomo.pausedRemainMs > 0) return pomo.pausedRemainMs;
        return Math.max(0, (pomo.until || 0) - now);
    }

    function startPomodoro(phase = 'focus', customMinutes = null) {
        const st = loadState();
        const p = st.pomodoro;
        const mins = customMinutes
            ? clamp(customMinutes, 1, 180, 25)
            : (phase === 'focus' ? p.focusMin : (phase === 'longBreak' ? p.longBreakMin : p.shortBreakMin));
        p.phase = phase;
        p.pausedRemainMs = 0;
        p.until = Date.now() + mins * 60 * 1000;

        if (phase === 'focus' && p.autoLockOnFocus) {
            st.focusLock.until = Math.max(st.focusLock.until || 0, p.until);
            ['domains', 'urls', 'keywords'].forEach((k) => {
                st.rules[k].forEach((r) => { r.snoozeUntil = 0; });
            });
            st.runtime.oneSecPassUntil = {};
        }
        saveState(st);
        showToast(
            phase === 'focus'
                ? `Pomodoro focus started: ${mins}m${p.autoLockOnFocus ? ' (Focus Lock engaged)' : ''}`
                : `Break started: ${mins}m — stretch and recharge`,
            phase === 'focus' ? 'success' : 'info'
        );
        runGuard();
        if (managerHost) renderManagerBody();
    }

    function togglePomodoroPause() {
        const st = loadState();
        const p = st.pomodoro;
        if (p.phase === 'idle') return;
        if (p.phase === 'focus' && p.autoLockOnFocus && isFocusLocked(st)) {
            showToast('Cannot pause Pomodoro while linked to Deep Focus Lock', 'warn');
            return;
        }
        if (p.pausedRemainMs > 0) {
            p.until = Date.now() + p.pausedRemainMs;
            p.pausedRemainMs = 0;
            showToast('Pomodoro resumed', 'info');
        } else {
            p.pausedRemainMs = Math.max(1000, p.until - Date.now());
            p.until = 0;
            showToast('Pomodoro paused', 'info');
        }
        saveState(st);
        updateFloatingDock();
        if (managerHost) renderManagerBody();
    }

    function resetPomodoro() {
        const st = loadState();
        if (st.pomodoro.phase === 'focus' && st.pomodoro.autoLockOnFocus && isFocusLocked(st)) {
            showToast('Cannot reset Pomodoro while Deep Focus Lock is active', 'warn');
            return;
        }
        st.pomodoro.phase = 'idle';
        st.pomodoro.until = 0;
        st.pomodoro.pausedRemainMs = 0;
        saveState(st);
        showToast('Pomodoro reset', 'info');
        updateFloatingDock();
        if (managerHost) renderManagerBody();
    }

    function checkPomodoroCompletion() {
        const st = loadState();
        const p = st.pomodoro;
        if (p.phase === 'idle' || p.pausedRemainMs > 0 || !p.until) return false;
        if (Date.now() < p.until) return false;

        const finishedPhase = p.phase;
        if (finishedPhase === 'focus') {
            p.completedCycles = (p.completedCycles || 0) + 1;
            const today = getLocalDateKey();
            st.stats.totalFocusMinutes = (st.stats.totalFocusMinutes || 0) + p.focusMin;
            st.stats.focusDaily[today] = (st.stats.focusDaily[today] || 0) + p.focusMin;
            pushJournal(st, {
                type: 'pomo',
                target: `Pomodoro #${p.completedCycles}`,
                reason: `Completed ${p.focusMin}m deep focus session`,
                minutes: p.focusMin
            });
            const nextPhase = p.completedCycles % 4 === 0 ? 'longBreak' : 'shortBreak';
            const breakMin = nextPhase === 'longBreak' ? p.longBreakMin : p.shortBreakMin;
            p.phase = nextPhase;
            p.until = Date.now() + breakMin * 60 * 1000;
            if (st.focusLock.until <= Date.now()) {
                st.focusLock.nuclearWhitelistOnly = false;
            }
            saveState(st);
            playGentleChime('done');
            showToast(`Session complete (${p.focusMin}m)! Starting ${breakMin}m break`, 'success', { duration: 5500 });
        } else {
            p.phase = 'idle';
            p.until = 0;
            saveState(st);
            playGentleChime('break');
            showToast('Break complete — ready for your next focus session!', 'info', { duration: 4500 });
        }
        runGuard();
        if (managerHost) renderManagerBody();
        return true;
    }

    /* =========================================================================
     * 10. Smart Draggable Floating Status Dock (Quota / Snooze / Pomodoro / Lock / Purifier)
     * ========================================================================= */
    let dockRefs = null;
    let dockDragging = false;

    function computeDockState(state, evalRes) {
        if (isShieldActive) return null;
        const mode = state.settings.showFloatingDock;
        if (mode === 'never') return null;

        const now = Date.now();
        const locked = isFocusLocked(state, now);
        const pomo = state.pomodoro;
        const pomoActive = pomo.phase !== 'idle';

        // Priority: Snooze > One Sec Pass > Active Quota > Pomodoro > Deep Lock > Grayscale/Purify > Always-On
        if (evalRes && evalRes.status === 'snoozed') {
            const rem = Math.max(0, evalRes.rule.snoozeUntil - now);
            return {
                kind: 'snoozed',
                tone: 'warn',
                icon: 'clock',
                label: 'Snoozed',
                time: formatDuration(rem),
                relockAction: () => {
                    const st = loadState();
                    const r = st.rules[evalRes.typeKey]?.find((x) => x.id === evalRes.rule.id);
                    if (r) { r.snoozeUntil = 0; saveState(st); }
                    showToast('Protection restored immediately', 'success');
                    runGuard();
                }
            };
        }

        if (evalRes && evalRes.status === 'onesec_passed') {
            const rem = Math.max(0, evalRes.passUntil - now);
            return {
                kind: 'onesec_passed',
                tone: 'info',
                icon: 'wind',
                label: 'One Sec Pass',
                time: formatDuration(rem),
                relockAction: () => {
                    const st = loadState();
                    delete st.runtime.oneSecPassUntil[evalRes.rule.id];
                    saveState(st);
                    showToast('One Sec pass ended early', 'success');
                    runGuard();
                }
            };
        }

        if (evalRes && evalRes.status === 'quota_active') {
            const totalSec = evalRes.totalSec || 900;
            const usedSec = state.runtime.quotaUsedSec[evalRes.rule.id] || 0;
            const remainSec = Math.max(0, totalSec - usedSec);
            return {
                kind: 'quota',
                tone: remainSec <= 120 ? 'danger' : 'warn',
                icon: 'clock',
                label: 'Quota left',
                time: formatSeconds(remainSec),
                progress: Math.max(0, Math.min(1, remainSec / totalSec))
            };
        }

        if (pomoActive) {
            const rem = getPomodoroRemainMs(pomo, now);
            const isFocus = pomo.phase === 'focus';
            return {
                kind: 'pomo',
                tone: isFocus ? 'accent' : 'success',
                icon: isFocus ? 'zap' : 'sparkles',
                label: pomo.pausedRemainMs > 0 ? 'Paused' : (isFocus ? 'Focus' : 'Break'),
                time: formatDuration(rem)
            };
        }

        if (locked) {
            return {
                kind: 'lock',
                tone: 'warn',
                icon: 'lock',
                label: state.focusLock.nuclearWhitelistOnly ? 'Nuclear Lock' : 'Focus Lock',
                time: formatDuration(state.focusLock.until - now)
            };
        }

        if (evalRes && (evalRes.status === 'grayscale' || (evalRes.cssRules && evalRes.cssRules.length > 0))) {
            if (mode === 'always' || evalRes.status === 'grayscale') {
                const count = evalRes.cssRules ? evalRes.cssRules.length : 0;
                return {
                    kind: 'purify',
                    tone: 'info',
                    icon: 'sparkles',
                    label: evalRes.status === 'grayscale' ? 'Grayscale Detox' : `Purified ${count}`, 
                    time: ''
                };
            }
        }

        if (mode === 'always') {
            const prof = state.profiles.find((p) => p.id === state.activeProfileId);
            return {
                kind: 'idle',
                tone: state.settings.masterEnabled ? 'success' : 'muted',
                icon: 'shield',
                label: state.settings.masterEnabled ? (prof ? prof.name : 'Active') : 'Paused',
                time: ''
            };
        }

        return null;
    }

    function removeFloatingDock() {
        if (dockHost) {
            dockHost.remove();
            dockHost = null;
            dockShadow = null;
            dockRefs = null;
        }
    }

    function updateFloatingDock() {
        const state = loadState();
        const spec = computeDockState(state, lastEvalResult);
        if (!spec) {
            removeFloatingDock();
            return;
        }

        if (!dockHost) {
            dockHost = document.createElement('div');
            dockHost.setAttribute('data-fk-dock', '1');
            dockShadow = dockHost.attachShadow({ mode: 'closed' });
            dockShadow.appendChild(createStyleNode(`
                * { box-sizing: border-box; }
                .dock {
                    position: fixed;
                    z-index: 2147483644;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 7px 12px;
                    border-radius: 999px;
                    background: rgba(15, 23, 42, 0.9);
                    border: 1px solid rgba(148, 163, 184, 0.25);
                    color: #f8fafc;
                    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
                    font-size: 12px;
                    font-weight: 600;
                    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.38);
                    backdrop-filter: blur(12px);
                    cursor: grab;
                    user-select: none;
                    overflow: hidden;
                    transition: border-color 0.2s, box-shadow 0.2s;
                }
                .dock:hover { border-color: rgba(148, 163, 184, 0.48); box-shadow: 0 16px 36px rgba(0, 0, 0, 0.48); }
                .dock.dragging { cursor: grabbing; opacity: 0.92; }
                .dock.tone-warn { border-color: rgba(245, 158, 11, 0.55); }
                .dock.tone-danger { border-color: rgba(239, 68, 68, 0.65); }
                .dock.tone-accent { border-color: rgba(139, 92, 246, 0.6); }
                .dock.tone-success { border-color: rgba(16, 185, 129, 0.5); }
                .dock.tone-info { border-color: rgba(56, 189, 248, 0.5); }
                .icon-slot { display: inline-flex; color: #93c5fd; }
                .dock.tone-warn .icon-slot { color: #fcd34d; }
                .dock.tone-danger .icon-slot { color: #fca5a5; }
                .dock.tone-success .icon-slot { color: #6ee7b7; }
                .dock.tone-accent .icon-slot { color: #c4b5fd; }
                .time { font-variant-numeric: tabular-nums; color: #fcd34d; font-weight: 700; }
                .dock.tone-accent .time { color: #ddd6fe; }
                .dock.tone-success .time { color: #6ee7b7; }
                .dock.tone-info .time { color: #7dd3fc; }
                .dock.tone-danger .time { color: #fca5a5; }
                .relock {
                    border: 1px solid rgba(239, 68, 68, 0.45);
                    background: rgba(239, 68, 68, 0.2);
                    color: #fecaca;
                    padding: 2px 8px;
                    border-radius: 999px;
                    font-size: 11px;
                    font-weight: 700;
                    cursor: pointer;
                    font-family: inherit;
                }
                .relock:hover { background: rgba(239, 68, 68, 0.42); color: #fff; }
                .bar {
                    position: absolute;
                    left: 0;
                    bottom: 0;
                    height: 2.5px;
                    background: linear-gradient(90deg, #f59e0b, #ef4444);
                    transition: width 0.5s linear;
                }
            `));

            const iconSlot = el('span', { className: 'icon-slot' });
            const labelEl = el('span', { className: 'lbl' });
            const timeEl = el('span', { className: 'time' });
            const relockBtn = el('button', { className: 'relock', textContent: 'Relock', style: { display: 'none' } });
            const progBar = el('div', { className: 'bar', style: { width: '0%', display: 'none' } });
            const dock = el('div', { className: 'dock', title: 'Click to open FocusKeeper Control Center · Drag to reposition' }, [
                iconSlot, labelEl, timeEl, relockBtn, progBar
            ]);

            const pos = state.settings.dockPos || { right: 20, bottom: 20 };
            dock.style.right = `${clamp(pos.right, 8, Math.max(8, window.innerWidth - 140), 20)}px`;
            dock.style.bottom = `${clamp(pos.bottom, 8, Math.max(8, window.innerHeight - 50), 20)}px`;

            // Smooth pointer dragging (distinguishes click vs drag)
            let startX = 0, startY = 0, initRight = 20, initBottom = 20, moved = false;
            dock.addEventListener('pointerdown', (e) => {
                if (e.target === relockBtn) return;
                dockDragging = true;
                moved = false;
                startX = e.clientX;
                startY = e.clientY;
                initRight = parseFloat(dock.style.right) || 20;
                initBottom = parseFloat(dock.style.bottom) || 20;
                dock.classList.add('dragging');
                try { dock.setPointerCapture(e.pointerId); } catch (_) {}
            });
            dock.addEventListener('pointermove', (e) => {
                if (!dockDragging) return;
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
                const maxRight = Math.max(8, window.innerWidth - dock.offsetWidth - 8);
                const maxBottom = Math.max(8, window.innerHeight - dock.offsetHeight - 8);
                dock.style.right = `${clamp(initRight - dx, 8, maxRight, 20)}px`;
                dock.style.bottom = `${clamp(initBottom - dy, 8, maxBottom, 20)}px`;
            });
            const endDrag = (e) => {
                if (!dockDragging) return;
                dockDragging = false;
                dock.classList.remove('dragging');
                try { dock.releasePointerCapture(e.pointerId); } catch (_) {}
                if (moved) {
                    const st = loadState();
                    st.settings.dockPos = {
                        right: Math.round(parseFloat(dock.style.right) || 20),
                        bottom: Math.round(parseFloat(dock.style.bottom) || 20)
                    };
                    saveState(st);
                } else if (e.target !== relockBtn) {
                    showManagerModal('dashboard');
                }
            };
            dock.addEventListener('pointerup', endDrag);
            dock.addEventListener('pointercancel', endDrag);

            dockShadow.appendChild(dock);
            mountToRoot(dockHost);
            dockRefs = { dock, iconSlot, labelEl, timeEl, relockBtn, progBar, lastIcon: '', relockFn: null };
            relockBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (dockRefs && typeof dockRefs.relockFn === 'function') dockRefs.relockFn();
            });
        }

        dockRefs.dock.className = `dock tone-${spec.tone}${dockDragging ? ' dragging' : ''}`;
        if (dockRefs.lastIcon !== spec.icon) {
            clearNode(dockRefs.iconSlot);
            dockRefs.iconSlot.appendChild(svgIcon(spec.icon, 14));
            dockRefs.lastIcon = spec.icon;
        }
        dockRefs.labelEl.textContent = spec.label;
        dockRefs.timeEl.textContent = spec.time || '';
        dockRefs.timeEl.style.display = spec.time ? '' : 'none';

        if (spec.relockAction) {
            dockRefs.relockFn = spec.relockAction;
            dockRefs.relockBtn.style.display = '';
        } else {
            dockRefs.relockFn = null;
            dockRefs.relockBtn.style.display = 'none';
        }

        if (typeof spec.progress === 'number') {
            dockRefs.progBar.style.display = '';
            dockRefs.progBar.style.width = `${Math.round(spec.progress * 100)}%`;
        } else {
            dockRefs.progBar.style.display = 'none';
        }
    }

    /* =========================================================================
     * 11. Control Center Design System, SVG Charts & Command Palette
     * ========================================================================= */
    const MODAL_CSS = `
        * { box-sizing: border-box; }
        .theme-light {
            --bg: #ffffff;
            --bg-rail: #f8fafc;
            --bg-card: #f8fafc;
            --bg-elev: #ffffff;
            --bg-hover: #f1f5f9;
            --border: #e2e8f0;
            --border-strong: #cbd5e1;
            --text: #0f172a;
            --text-sub: #475569;
            --text-muted: #64748b;
            --accent: #2563eb;
            --accent-hover: #1d4ed8;
            --accent-soft: #eff6ff;
            --accent-border: #bfdbfe;
            --success: #059669;
            --success-soft: #ecfdf5;
            --warn: #d97706;
            --warn-soft: #fffbeb;
            --danger: #dc2626;
            --danger-soft: #fef2f2;
            --info: #0284c7;
            --info-soft: #f0f9ff;
            --purple: #7c3aed;
            --purple-soft: #f5f3ff;
            --input-bg: #ffffff;
            --shadow: 0 28px 70px -15px rgba(15, 23, 42, 0.32);
        }
        .theme-dark {
            --bg: #0b1120;
            --bg-rail: #0f172a;
            --bg-card: #131d33;
            --bg-elev: #1a2640;
            --bg-hover: #1e2c49;
            --border: rgba(148, 163, 184, 0.16);
            --border-strong: rgba(148, 163, 184, 0.28);
            --text: #f8fafc;
            --text-sub: #cbd5e1;
            --text-muted: #94a3b8;
            --accent: #3b82f6;
            --accent-hover: #60a5fa;
            --accent-soft: rgba(59, 130, 246, 0.16);
            --accent-border: rgba(59, 130, 246, 0.36);
            --success: #10b981;
            --success-soft: rgba(16, 185, 129, 0.15);
            --warn: #fbbf24;
            --warn-soft: rgba(245, 158, 11, 0.16);
            --danger: #f87171;
            --danger-soft: rgba(239, 68, 68, 0.16);
            --info: #38bdf8;
            --info-soft: rgba(56, 189, 248, 0.15);
            --purple: #a78bfa;
            --purple-soft: rgba(139, 92, 246, 0.16);
            --input-bg: #080d1a;
            --shadow: 0 32px 80px -16px rgba(0, 0, 0, 0.78);
        }
        .theme-oled {
            --bg: #000000;
            --bg-rail: #070709;
            --bg-card: #0d0e12;
            --bg-elev: #15171e;
            --bg-hover: #1c1f29;
            --border: rgba(255, 255, 255, 0.11);
            --border-strong: rgba(255, 255, 255, 0.22);
            --text: #fafafa;
            --text-sub: #d4d4d8;
            --text-muted: #a1a1aa;
            --accent: #3b82f6;
            --accent-hover: #60a5fa;
            --accent-soft: rgba(59, 130, 246, 0.18);
            --accent-border: rgba(59, 130, 246, 0.4);
            --success: #10b981;
            --success-soft: rgba(16, 185, 129, 0.16);
            --warn: #fbbf24;
            --warn-soft: rgba(245, 158, 11, 0.16);
            --danger: #f87171;
            --danger-soft: rgba(239, 68, 68, 0.16);
            --info: #38bdf8;
            --info-soft: rgba(56, 189, 248, 0.16);
            --purple: #a78bfa;
            --purple-soft: rgba(139, 92, 246, 0.18);
            --input-bg: #040406;
            --shadow: 0 32px 85px -16px rgba(0, 0, 0, 0.95);
        }

        .backdrop {
            position: fixed;
            inset: 0;
            background: rgba(2, 6, 23, 0.7);
            backdrop-filter: blur(6px);
            z-index: 2147483647;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif;
            color: var(--text);
        }
        .shell {
            position: relative;
            width: 100%;
            max-width: 960px;
            height: 85vh;
            max-height: 780px;
            background: var(--bg);
            border: 1px solid var(--border-strong);
            border-radius: 18px;
            box-shadow: var(--shadow);
            display: grid;
            grid-template-columns: 238px 1fr;
            overflow: hidden;
        }
        @media (max-width: 740px) {
            .shell { grid-template-columns: 1fr; grid-template-rows: auto 1fr; height: 92vh; }
            .rail { border-right: none !important; border-bottom: 1px solid var(--border); padding: 10px 14px !important; }
            .rail-nav { flex-direction: row !important; overflow-x: auto; gap: 4px !important; }
            .rail-footer { display: none !important; }
        }

        /* Left Navigation Rail */
        .rail {
            background: var(--bg-rail);
            border-right: 1px solid var(--border);
            padding: 18px 12px 14px;
            display: flex;
            flex-direction: column;
            gap: 14px;
            min-height: 0;
        }
        .brand {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 2px 8px;
        }
        .brand-logo {
            width: 32px;
            height: 32px;
            border-radius: 10px;
            background: linear-gradient(135deg, #2563eb, #7c3aed);
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            box-shadow: 0 6px 16px -4px rgba(37, 99, 235, 0.55);
        }
        .brand-title { font-size: 14.5px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; }
        .brand-ver { font-size: 10.5px; font-weight: 700; color: var(--accent); letter-spacing: 0.04em; }

        .rail-nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
        .nav-item {
            display: flex;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding: 9px 11px;
            border-radius: 10px;
            border: 1px solid transparent;
            background: transparent;
            color: var(--text-sub);
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            text-align: left;
            font-family: inherit;
            transition: all 0.14s;
            white-space: nowrap;
        }
        .nav-item:hover { background: var(--bg-hover); color: var(--text); }
        .nav-item.active {
            background: var(--accent-soft);
            color: var(--accent);
            border-color: var(--accent-border);
        }
        .nav-badge {
            margin-left: auto;
            font-size: 11px;
            font-weight: 700;
            padding: 1px 6px;
            border-radius: 999px;
            background: var(--bg-hover);
            color: var(--text-muted);
            font-variant-numeric: tabular-nums;
        }
        .nav-item.active .nav-badge { background: var(--accent); color: #fff; }

        .rail-footer {
            border-top: 1px solid var(--border);
            padding-top: 12px;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .master-box {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8px 10px;
            border-radius: 10px;
            background: var(--bg-card);
            border: 1px solid var(--border);
            font-size: 12px;
            font-weight: 600;
        }
        .cmd-hint {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            padding: 7px 10px;
            border-radius: 9px;
            border: 1px solid var(--border);
            background: var(--bg-card);
            color: var(--text-muted);
            font-size: 11.5px;
            cursor: pointer;
            font-family: inherit;
        }
        .cmd-hint:hover { color: var(--text); border-color: var(--border-strong); }
        .kbd {
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 10.5px;
            padding: 1px 5px;
            border-radius: 4px;
            background: var(--bg-hover);
            border: 1px solid var(--border);
            color: var(--text-sub);
        }

        /* Right Workspace Area */
        .main-col {
            display: flex;
            flex-direction: column;
            min-width: 0;
            min-height: 0;
        }
        .topbar {
            padding: 14px 22px;
            border-bottom: 1px solid var(--border);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-shrink: 0;
        }
        .topbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .topbar-title { margin: 0; font-size: 16px; font-weight: 750; letter-spacing: -0.02em; }
        .status-chip {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 3px 9px;
            border-radius: 999px;
            font-size: 11.5px;
            font-weight: 700;
            background: var(--success-soft);
            color: var(--success);
            white-space: nowrap;
        }
        .status-chip.warn { background: var(--warn-soft); color: var(--warn); }
        .status-chip.danger { background: var(--danger-soft); color: var(--danger); }
        .status-chip.muted { background: var(--bg-hover); color: var(--text-muted); }

        .lock-bar {
            background: var(--warn-soft);
            color: var(--warn);
            border-bottom: 1px solid var(--border);
            padding: 8px 22px;
            font-size: 12px;
            font-weight: 700;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            flex-shrink: 0;
        }
        .workspace {
            flex: 1;
            overflow-y: auto;
            padding: 18px 22px 28px;
        }
        .workspace::-webkit-scrollbar { width: 6px; }
        .workspace::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 999px; }

        /* Cards, Grids & Controls */
        .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 14px; }
        .grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }
        @media (max-width: 640px) {
            .grid-2 { grid-template-columns: 1fr; }
            .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        .card {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 16px 18px;
            margin-bottom: 14px;
        }
        .grid-2 .card { margin-bottom: 0; }
        .card-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-bottom: 6px;
        }
        .card-title {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 750;
            margin: 0;
        }
        .card-sub {
            font-size: 12px;
            color: var(--text-muted);
            line-height: 1.55;
            margin: 0 0 12px;
        }

        .row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .row-between { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
        .spacer { flex: 1; }

        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 7.5px 12px;
            border-radius: 9px;
            border: 1px solid var(--border);
            background: var(--bg-elev);
            color: var(--text);
            font-size: 12.5px;
            font-weight: 600;
            cursor: pointer;
            font-family: inherit;
            transition: all 0.14s;
            white-space: nowrap;
        }
        .btn:hover:not(:disabled) { background: var(--bg-hover); border-color: var(--border-strong); }
        .btn:disabled { opacity: 0.42; cursor: not-allowed; }
        .btn-sm { padding: 5px 9px; font-size: 11.5px; border-radius: 7px; }
        .btn-accent { background: var(--accent); border-color: var(--accent); color: #fff; }
        .btn-accent:hover:not(:disabled) { background: var(--accent-hover); border-color: var(--accent-hover); }
        .btn-soft { background: var(--accent-soft); color: var(--accent); border-color: var(--accent-border); }
        .btn-soft:hover:not(:disabled) { filter: brightness(1.06); }
        .btn-success { background: var(--success-soft); color: var(--success); border-color: transparent; }
        .btn-warn { background: var(--warn-soft); color: var(--warn); border-color: transparent; }
        .btn-danger { background: var(--danger-soft); color: var(--danger); border-color: transparent; }
        .btn-icon {
            padding: 6px;
            border-radius: 8px;
            border: 1px solid transparent;
            background: transparent;
            color: var(--text-muted);
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }
        .btn-icon:hover { background: var(--bg-hover); color: var(--text); }

        input[type="text"], input[type="number"], input[type="time"], input[type="url"], select, textarea {
            padding: 7.5px 10px;
            border-radius: 9px;
            border: 1px solid var(--border);
            background: var(--input-bg);
            color: var(--text);
            font-size: 12.5px;
            outline: none;
            font-family: inherit;
            transition: border-color 0.14s;
        }
        input:focus, select:focus, textarea:focus { border-color: var(--accent); }
        input:disabled, select:disabled, textarea:disabled { opacity: 0.5; cursor: not-allowed; }
        .field-label { font-size: 12px; font-weight: 600; color: var(--text-sub); }
        .muted-text { font-size: 11.5px; color: var(--text-muted); }

        /* Switch */
        .switch { position: relative; display: inline-block; width: 38px; height: 21px; flex-shrink: 0; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider {
            position: absolute; cursor: pointer; inset: 0;
            background: var(--border-strong); border-radius: 999px; transition: 0.18s;
        }
        .slider::before {
            content: ""; position: absolute; width: 15px; height: 15px;
            left: 3px; top: 3px; background: #fff; border-radius: 50%; transition: 0.18s;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
        }
        .switch input:checked + .slider { background: var(--success); }
        .switch input:checked + .slider::before { transform: translateX(17px); }
        .switch input:disabled + .slider { opacity: 0.45; cursor: not-allowed; }

        /* Tags & Rule Rows */
        .pills { display: flex; gap: 6px; flex-wrap: wrap; }
        .pill-tab {
            padding: 5px 10px;
            border-radius: 999px;
            border: 1px solid var(--border);
            background: transparent;
            color: var(--text-muted);
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            font-family: inherit;
        }
        .pill-tab.active { background: var(--accent-soft); color: var(--accent); border-color: var(--accent-border); }

        .tag {
            font-size: 10.5px;
            font-weight: 700;
            padding: 2px 7px;
            border-radius: 6px;
            white-space: nowrap;
            flex-shrink: 0;
        }
        .tag-domains { background: var(--accent-soft); color: var(--accent); }
        .tag-urls { background: rgba(236, 72, 153, 0.15); color: #f472b6; }
        .tag-keywords { background: var(--purple-soft); color: var(--purple); }
        .tag-css { background: var(--info-soft); color: var(--info); }
        .tag-whitelist { background: var(--success-soft); color: var(--success); }

        .act-badge {
            font-size: 10.5px;
            font-weight: 700;
            padding: 2px 7px;
            border-radius: 6px;
            border: 1px solid transparent;
            cursor: pointer;
            font-family: inherit;
            flex-shrink: 0;
        }
        .act-danger { background: var(--danger-soft); color: var(--danger); }
        .act-info { background: var(--info-soft); color: var(--info); }
        .act-warn { background: var(--warn-soft); color: var(--warn); }
        .act-accent { background: var(--accent-soft); color: var(--accent); }
        .act-muted { background: var(--bg-hover); color: var(--text-muted); }

        .rule-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 10px 12px;
            border-radius: 11px;
            background: var(--bg-elev);
            border: 1px solid var(--border);
            margin-bottom: 7px;
            transition: border-color 0.14s;
        }
        .rule-row:hover { border-color: var(--border-strong); }
        .rule-row.off { opacity: 0.58; }
        .rule-main { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; flex-wrap: wrap; }
        .rule-val { font-size: 13px; font-weight: 650; word-break: break-all; }
        .rule-row.off .rule-val { text-decoration: line-through; }
        .rule-sub { font-size: 11px; color: var(--text-muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .rule-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

        .btn-del {
            background: transparent;
            border: none;
            color: var(--text-muted);
            font-size: 11.5px;
            font-weight: 700;
            padding: 4px 7px;
            border-radius: 6px;
            cursor: pointer;
            font-family: inherit;
        }
        .btn-del:hover:not(:disabled) { background: var(--danger-soft); color: var(--danger); }
        .btn-del.confirming { background: var(--danger); color: #fff; }

        /* Profile Cards */
        .profile-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(152px, 1fr)); gap: 8px; }
        .prof-card {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 9px 11px;
            border-radius: 11px;
            border: 1px solid var(--border);
            background: var(--bg-elev);
            cursor: pointer;
            font-family: inherit;
            color: var(--text);
            font-size: 12.5px;
            font-weight: 650;
            transition: all 0.14s;
        }
        .prof-card:hover { border-color: var(--border-strong); }
        .prof-card.active { background: var(--accent-soft); border-color: var(--accent); color: var(--accent); }
        .prof-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
        .prof-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
        .prof-del {
            border: none;
            background: transparent;
            color: var(--text-muted);
            font-size: 11px;
            font-weight: 700;
            padding: 2px 5px;
            border-radius: 5px;
            cursor: pointer;
            line-height: 1;
        }
        .prof-del:hover:not(:disabled) { background: var(--danger-soft); color: var(--danger); }

        /* Live input feedback, active quotas & conflict badges */
        .live-hint {
            margin-top: 7px;
            font-size: 11.5px;
            font-weight: 600;
            padding: 6px 10px;
            border-radius: 8px;
            display: none;
        }
        .live-hint.show { display: block; }
        .live-hint.tone-info { background: var(--info-soft); color: var(--info); }
        .live-hint.tone-warn { background: var(--warn-soft); color: var(--warn); }
        .live-hint.tone-danger { background: var(--danger-soft); color: var(--danger); }
        .conflict-pill {
            font-size: 10.5px;
            font-weight: 700;
            padding: 2px 6px;
            border-radius: 5px;
            background: var(--warn-soft);
            color: var(--warn);
            flex-shrink: 0;
        }
        .quota-row {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 8px 11px;
            border-radius: 10px;
            background: var(--bg-elev);
            border: 1px solid var(--border);
            margin-bottom: 6px;
            font-size: 12px;
        }
        .quota-track { flex: 1; height: 6px; border-radius: 999px; background: var(--border); overflow: hidden; min-width: 70px; }
        .quota-fill { height: 100%; border-radius: 999px; background: var(--warn); transition: width 0.3s ease; }
        .quota-fill.exhausted { background: var(--danger); }
        .quote-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 7px 10px;
            border-radius: 9px;
            background: var(--bg-elev);
            border: 1px solid var(--border);
            margin-bottom: 6px;
            font-size: 12px;
            color: var(--text-sub);
        }

        /* Pomodoro Display */
        .pomo-clock {
            font-size: 32px;
            font-weight: 850;
            letter-spacing: -0.02em;
            font-variant-numeric: tabular-nums;
            line-height: 1.1;
            margin: 6px 0 10px;
        }

        /* Weekday Buttons */
        .day-btn {
            min-width: 40px;
            height: 30px;
            padding: 0 7px;
            border-radius: 8px;
            border: 1px solid var(--border);
            background: var(--bg-elev);
            color: var(--text-muted);
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            font-family: inherit;
        }
        .day-btn.active { background: var(--accent); border-color: var(--accent); color: #fff; }

        /* KPIs & Charts */
        .kpi {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: 13px;
            padding: 13px 14px;
        }
        .kpi-num { font-size: 24px; font-weight: 850; color: var(--accent); line-height: 1.15; font-variant-numeric: tabular-nums; }
        .kpi-lbl { font-size: 11.5px; color: var(--text-muted); margin-top: 3px; }
        .bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font-size: 12px; }
        .bar-name { width: 185px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
        .bar-track { flex: 1; height: 7px; border-radius: 999px; background: var(--border); overflow: hidden; }
        .bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--accent), var(--purple)); }
        .bar-val { width: 62px; text-align: right; color: var(--text-muted); font-variant-numeric: tabular-nums; }

        .journal-item {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 10px;
            padding: 9px 11px;
            border-radius: 10px;
            background: var(--bg-elev);
            border: 1px solid var(--border);
            margin-bottom: 6px;
            font-size: 12px;
        }
        .empty { text-align: center; padding: 28px 12px; color: var(--text-muted); font-size: 12.5px; }

        /* Collapsible Drawers (Packs / Tester) */
        .drawer {
            padding: 14px;
            border-radius: 12px;
            background: var(--bg-elev);
            border: 1px solid var(--accent-border);
            margin-bottom: 14px;
        }
        .pack-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 9px; margin-top: 10px; }
        .pack-card {
            padding: 11px 12px;
            border-radius: 10px;
            border: 1px solid var(--border);
            background: var(--bg-card);
            display: flex;
            flex-direction: column;
            gap: 5px;
        }

        /* Command Palette (Cmd+K) */
        .cmd-overlay {
            position: absolute;
            inset: 0;
            background: rgba(2, 6, 23, 0.56);
            backdrop-filter: blur(3px);
            z-index: 50;
            display: flex;
            align-items: flex-start;
            justify-content: center;
            padding-top: 64px;
        }
        .cmd-box {
            width: 90%;
            max-width: 480px;
            background: var(--bg-elev);
            border: 1px solid var(--border-strong);
            border-radius: 14px;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
            overflow: hidden;
        }
        .cmd-input {
            width: 100%;
            border: none !important;
            border-bottom: 1px solid var(--border) !important;
            border-radius: 0 !important;
            padding: 13px 16px !important;
            font-size: 13.5px !important;
            background: transparent !important;
        }
        .cmd-list { max-height: 290px; overflow-y: auto; padding: 6px; }
        .cmd-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            padding: 9px 11px;
            border-radius: 8px;
            border: none;
            background: transparent;
            color: var(--text);
            font-size: 12.5px;
            font-weight: 600;
            cursor: pointer;
            font-family: inherit;
            text-align: left;
        }
        .cmd-item:hover, .cmd-item.selected { background: var(--accent-soft); color: var(--accent); }
    `;

    function makeSwitch(checked, disabled, onChange, title = '') {
        const input = el('input', {
            type: 'checkbox',
            checked,
            disabled,
            onChange: (e) => onChange(e.target.checked, e)
        });
        return el('label', { className: 'switch', title }, [
            input,
            el('span', { className: 'slider' })
        ]);
    }

    // Pure SVG 14-day block trend bar chart
    function buildTrendChartSvg(dailyMap) {
        const days = [];
        let maxVal = 1;
        for (let i = 13; i >= 0; i--) {
            const key = getPastDateKey(i);
            const count = Number(dailyMap[key]) || 0;
            if (count > maxVal) maxVal = count;
            days.push({ key, short: key.slice(5), count });
        }

        const W = 560, H = 136, padL = 10, padR = 10, padT = 18, padB = 24;
        const chartW = W - padL - padR;
        const chartH = H - padT - padB;
        const step = chartW / days.length;
        const barW = Math.max(12, step - 10);

        const nodes = [
            svgEl('line', { x1: padL, y1: padT + chartH, x2: W - padR, y2: padT + chartH, stroke: 'currentColor', 'stroke-opacity': '0.16', 'stroke-width': 1 })
        ];

        days.forEach((d, idx) => {
            const h = d.count > 0 ? Math.max(5, Math.round((d.count / maxVal) * chartH)) : 2;
            const x = padL + idx * step + (step - barW) / 2;
            const y = padT + chartH - h;
            const isToday = idx === days.length - 1;
            const rect = svgEl('rect', {
                x: x.toFixed(1),
                y: y.toFixed(1),
                width: barW.toFixed(1),
                height: h.toFixed(1),
                rx: 4,
                fill: isToday ? '#3b82f6' : (d.count > 0 ? '#60a5fa' : 'currentColor'),
                'fill-opacity': d.count > 0 ? (isToday ? '1' : '0.68') : '0.12'
            }, [svgEl('title', {}, `${d.key}: ${d.count} blocks`)]);
            nodes.push(rect);

            if (d.count > 0) {
                nodes.push(svgEl('text', {
                    x: (x + barW / 2).toFixed(1),
                    y: (y - 4).toFixed(1),
                    'text-anchor': 'middle',
                    'font-size': 9.5,
                    fill: 'currentColor',
                    'fill-opacity': '0.72'
                }, String(d.count)));
            }
            if (idx % 2 === 1 || isToday) {
                nodes.push(svgEl('text', {
                    x: (x + barW / 2).toFixed(1),
                    y: H - 6,
                    'text-anchor': 'middle',
                    'font-size': 9.5,
                    fill: 'currentColor',
                    'fill-opacity': isToday ? '0.95' : '0.52'
                }, isToday ? 'Today' : d.short));
            }
        });

        return svgEl('svg', { viewBox: `0 0 ${W} ${H}`, style: 'width:100%;height:auto;display:block;' }, nodes);
    }

    // Pure SVG 24-hour distraction temptation distribution
    function buildHourlyChartSvg(hourlyMap) {
        const hours = [];
        let maxVal = 1;
        for (let h = 0; h < 24; h++) {
            const count = Number(hourlyMap[String(h)]) || 0;
            if (count > maxVal) maxVal = count;
            hours.push({ h, count });
        }

        const W = 560, H = 96, padL = 8, padR = 8, padT = 10, padB = 22;
        const chartW = W - padL - padR;
        const chartH = H - padT - padB;
        const step = chartW / 24;
        const barW = Math.max(8, step - 5);
        const nodes = [];

        hours.forEach(({ h, count }) => {
            const ratio = count / maxVal;
            const bh = count > 0 ? Math.max(5, Math.round(ratio * chartH)) : 3;
            const x = padL + h * step + (step - barW) / 2;
            const y = padT + chartH - bh;
            const fill = ratio >= 0.7 ? '#ef4444' : (ratio >= 0.35 ? '#f59e0b' : '#8b5cf6');
            nodes.push(svgEl('rect', {
                x: x.toFixed(1),
                y: y.toFixed(1),
                width: barW.toFixed(1),
                height: bh.toFixed(1),
                rx: 3,
                fill: count > 0 ? fill : 'currentColor',
                'fill-opacity': count > 0 ? '0.88' : '0.12'
            }, [svgEl('title', {}, `${String(h).padStart(2, '0')}:00 - ${String(h).padStart(2, '0')}:59 · ${count} blocks`)]));

            if (h % 3 === 0) {
                nodes.push(svgEl('text', {
                    x: (x + barW / 2).toFixed(1),
                    y: H - 5,
                    'text-anchor': 'middle',
                    'font-size': 9.5,
                    fill: 'currentColor',
                    'fill-opacity': '0.56'
                }, `${String(h).padStart(2, '0')}h`));
            }
        });

        return svgEl('svg', { viewBox: `0 0 ${W} ${H}`, style: 'width:100%;height:auto;display:block;' }, nodes);
    }


    /* =========================================================================
     * 12. 5-Tab Control Center (Dashboard, Rules, Discipline, Analytics, System)
     * ========================================================================= */
    const uiState = {
        activeTab: 'dashboard',      // 'dashboard' | 'rules' | 'discipline' | 'analytics' | 'system'
        ruleSubTab: 'all',           // 'all' | 'domains' | 'urls' | 'keywords' | 'css' | 'whitelist'
        actionFilter: 'all',         // 'all' | 'block' | 'onesec' | 'quota' | 'redirect' | 'grayscale'
        addRuleType: 'domains',      // persisted across re-renders so multi-rule entry never resets dropdown!
        addRuleAction: 'block',
        addRuleProfile: '',
        searchQuery: '',
        pendingDeleteId: null,
        editingRuleKey: null,        // `${type}:${id}`
        showPacksDrawer: false,
        showTesterDrawer: false,
        testerUrl: '',
        testerTitle: '',
        journalFilter: 'all',
        cmdOpen: false,
        cmdQuery: '',
        recordingHotkey: false,
        importMode: 'merge',         // 'merge' | 'replace'
        confirmResetArmed: false
    };

    let modalRefs = null;

    function resolveThemeClass(theme) {
        if (theme === 'oled') return 'theme-oled';
        if (theme === 'dark') return 'theme-dark';
        if (theme === 'light') return 'theme-light';
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'theme-dark'
            : 'theme-light';
    }

    function addRulesBatch(type, rawText, options = {}) {
        const state = loadState(true);
        const trimmedRaw = String(rawText || '').trim();
        const isRegexSingle = trimmedRaw.startsWith('re:') || REGEX_LITERAL_RE.test(trimmedRaw);
        const parts = (type === 'css' || isRegexSingle)
            ? [trimmedRaw]
            : trimmedRaw.split(/[,，\n]+/).map((s) => s.trim()).filter(Boolean);

        const seenInBatch = new Set();
        let added = 0;
        let reactivated = 0;
        let updated = 0;
        let duplicates = 0;
        let crossDupSample = null;
        let sameDupSample = null;
        const errors = [];

        for (const rawItem of parts) {
            const val = normalizeRuleValue(rawItem, type);
            if (!val) continue;

            const selector = type === 'css' ? normalizeCssSelector(options.selector || '') : '';
            if (type === 'css' && !selector) {
                errors.push('CSS Purify rules require a CSS selector');
                continue;
            }
            if (type !== 'css') {
                const check = validatePatternSyntax(val);
                if (!check.ok) {
                    errors.push(`${val}: ${check.error}`);
                    continue;
                }
            }

            // Deduplicate within the same batch input (e.g. "youtube.com, www.youtube.com")
            const batchKey = getRuleDedupeKey(type, val, selector);
            if (seenInBatch.has(batchKey)) {
                duplicates++;
                continue;
            }
            seenInBatch.add(batchKey);

            // Check existing rules in same category AND across blocking categories (domains/urls/keywords)
            const dup = findDuplicateRule(state, type, val, { selector });
            if (dup) {
                if (!dup.sameCategory) {
                    duplicates++;
                    if (!crossDupSample) {
                        crossDupSample = { val: dup.rule.val, catLabel: TYPE_META[dup.matchType]?.label || dup.matchType };
                    }
                    continue;
                }

                const existing = dup.rule;
                if (options.skipIfExists) {
                    duplicates++;
                    if (!sameDupSample) sameDupSample = existing.val;
                    continue;
                }

                const wasInactive = !existing.enabled || (existing.snoozeUntil && existing.snoozeUntil > Date.now());
                const wantsActionChange = Boolean(
                    type !== 'whitelist'
                    && type !== 'css'
                    && options.action
                    && VALID_ACTIONS.has(options.action)
                    && existing.action !== options.action
                );
                const wantsQuotaChange = Boolean(
                    type !== 'whitelist'
                    && type !== 'css'
                    && options.action === 'quota'
                    && options.quotaMinutes
                    && existing.quotaMinutes !== clamp(options.quotaMinutes, 1, 720, 15)
                );

                if (wasInactive || wantsActionChange || wantsQuotaChange) {
                    existing.enabled = true;
                    if ('snoozeUntil' in existing) existing.snoozeUntil = 0;
                    if (wantsActionChange) existing.action = options.action;
                    if (wantsQuotaChange) existing.quotaMinutes = clamp(options.quotaMinutes, 1, 720, 15);
                    if (wasInactive) reactivated++;
                    else updated++;
                } else {
                    duplicates++;
                    if (!sameDupSample) sameDupSample = existing.val;
                }
                continue;
            }

            if (type === 'css') {
                state.rules.css.unshift({
                    id: uid('c'),
                    val,
                    selector,
                    label: options.label || `${val} CSS purifier`,
                    enabled: true,
                    profiles: options.profileId ? [options.profileId] : [],
                    createdAt: Date.now()
                });
                added++;
            } else if (type === 'whitelist') {
                state.rules.whitelist.unshift({
                    id: uid('w'),
                    val,
                    enabled: true,
                    profiles: options.profileId ? [options.profileId] : [],
                    note: '',
                    createdAt: Date.now()
                });
                added++;
            } else {
                state.rules[type].unshift({
                    id: uid('r'),
                    val,
                    enabled: true,
                    action: VALID_ACTIONS.has(options.action) ? options.action : 'block',
                    quotaMinutes: clamp(options.quotaMinutes, 1, 720, 15),
                    redirectUrl: String(options.redirectUrl || '').trim(),
                    profiles: options.profileId ? [options.profileId] : [],
                    note: '',
                    hits: 0,
                    snoozeUntil: 0,
                    createdAt: Date.now()
                });
                added++;
            }
        }

        if (added > 0 || reactivated > 0 || updated > 0) {
            saveState(state);
        }

        if (errors.length) {
            showToast(errors[0], 'danger', { duration: 4000 });
        } else if (added > 0) {
            const notes = [];
            if (reactivated) notes.push(`${reactivated} reactivated`);
            if (updated) notes.push(`${updated} updated`);
            if (duplicates) notes.push(`${duplicates} duplicate${duplicates === 1 ? '' : 's'} skipped`);
            showToast(`Added ${added} rule${added === 1 ? '' : 's'}${notes.length ? ` (${notes.join(', ')})` : ''}`, 'success');
        } else if (reactivated > 0) {
            showToast(`Reactivated ${reactivated} paused rule${reactivated === 1 ? '' : 's'}`, 'info');
        } else if (updated > 0) {
            showToast(`Updated ${updated} existing rule${updated === 1 ? '' : 's'}`, 'info');
        } else if (crossDupSample) {
            showToast(`Already exists in ${crossDupSample.catLabel}: "${crossDupSample.val}" (duplicate skipped)`, 'warn');
        } else if (duplicates > 0) {
            showToast(
                sameDupSample
                    ? `Already exists: "${sameDupSample}" (duplicate skipped)`
                    : `Skipped ${duplicates} duplicate rule${duplicates === 1 ? '' : 's'}`,
                'warn'
            );
        }

        if (managerHost) renderManagerBody();
        runGuard();
    }

    function closeManagerModal() {
        uiState.cmdOpen = false;
        uiState.recordingHotkey = false;
        uiState.pendingDeleteId = null;
        uiState.editingRuleKey = null;
        uiState.confirmResetArmed = false;
        if (managerHost) {
            managerHost.remove();
            managerHost = null;
            managerShadow = null;
            modalRefs = null;
            runGuard();
        }
    }

    function showManagerModal(initialTab = null) {
        if (initialTab) uiState.activeTab = initialTab;
        if (managerHost) {
            renderManagerBody();
            return;
        }

        managerHost = document.createElement('div');
        managerHost.setAttribute('data-fk-manager', '1');
        managerShadow = managerHost.attachShadow({ mode: 'closed' });
        managerShadow.appendChild(createStyleNode(MODAL_CSS));

        const state = loadState();
        const backdrop = el('div', {
            className: `backdrop ${resolveThemeClass(state.settings.theme)}`,
            onClick: (e) => {
                if (e.target === backdrop) closeManagerModal();
            }
        });

        const navSlot = el('div', { className: 'rail-nav' });
        const railFooter = el('div', { className: 'rail-footer' });
        const topTitle = el('h2', { className: 'topbar-title' });
        const topStatus = el('span', { className: 'status-chip' });
        const lockBarSlot = el('div');
        const workspace = el('div', { className: 'workspace' });
        const cmdSlot = el('div');

        const shell = el('div', { className: 'shell', role: 'dialog', 'aria-modal': 'true' }, [
            el('aside', { className: 'rail' }, [
                el('div', { className: 'brand' }, [
                    el('div', { className: 'brand-logo' }, [svgIcon('shield', 18, 2.2)]),
                    el('div', {}, [
                        el('div', { className: 'brand-title', textContent: 'FocusKeeper' }),
                        el('div', { className: 'brand-ver', textContent: `ULTIMATE v${VERSION}` })
                    ])
                ]),
                navSlot,
                railFooter
            ]),
            el('section', { className: 'main-col' }, [
                el('header', { className: 'topbar' }, [
                    el('div', { className: 'topbar-left' }, [topTitle, topStatus]),
                    el('div', { className: 'row' }, [
                        el('button', {
                            className: 'btn btn-sm',
                            title: 'Open Command Palette (Cmd/Ctrl + K)',
                            onClick: () => { uiState.cmdOpen = true; uiState.cmdQuery = ''; renderCommandPalette(); }
                        }, [svgIcon('command', 13), 'Commands']),
                        el('button', {
                            className: 'btn-icon',
                            title: 'Close (Esc)',
                            onClick: closeManagerModal
                        }, [svgIcon('x', 18)])
                    ])
                ]),
                lockBarSlot,
                workspace
            ]),
            cmdSlot
        ]);

        backdrop.appendChild(shell);
        managerShadow.appendChild(backdrop);
        mountToRoot(managerHost);

        modalRefs = { backdrop, navSlot, railFooter, topTitle, topStatus, lockBarSlot, workspace, cmdSlot, liveLockClock: null, livePomoClock: null };
        renderManagerBody();
        ensureTickScheduler();
    }

    function renderCommandPalette() {
        if (!modalRefs) return;
        clearNode(modalRefs.cmdSlot);
        if (!uiState.cmdOpen) return;

        const state = loadState();
        const rootDomain = extractRootDomain(location.hostname) || location.hostname;
        const commands = [
            { label: 'Go to · Dashboard & Focus', hint: 'Tab', run: () => { uiState.activeTab = 'dashboard'; } },
            { label: 'Go to · Rules Studio', hint: 'Tab', run: () => { uiState.activeTab = 'rules'; } },
            { label: 'Go to · Discipline & Schedules', hint: 'Tab', run: () => { uiState.activeTab = 'discipline'; } },
            { label: 'Go to · Analytics & Journal', hint: 'Tab', run: () => { uiState.activeTab = 'analytics'; } },
            { label: 'Go to · System & Backup', hint: 'Tab', run: () => { uiState.activeTab = 'system'; } },
            { label: `Block current site (${rootDomain})`, hint: 'Block', run: () => addRulesBatch('domains', rootDomain, { action: 'block' }) },
            { label: `Set 15m daily quota for ${rootDomain}`, hint: 'Quota', run: () => addRulesBatch('domains', rootDomain, { action: 'quota', quotaMinutes: 15 }) },
            { label: `Enable One Sec breathing gate for ${rootDomain}`, hint: 'One Sec', run: () => addRulesBatch('domains', rootDomain, { action: 'onesec' }) },
            { label: 'Whitelist current page', hint: 'Allow', run: () => addRulesBatch('whitelist', location.host + location.pathname) },
            { label: 'Launch Visual Element Picker', hint: 'Purify', run: () => startElementPicker() },
            { label: 'Start 25m Pomodoro Focus', hint: 'Timer', run: () => startPomodoro('focus', 25) },
            { label: 'Start 45m Deep Focus Lock', hint: 'Lock', run: () => startFocusLock(45, false) },
            { label: 'Start 25m Nuclear Whitelist Lock', hint: 'Nuclear', run: () => startFocusLock(25, true) },
            ...state.profiles.map((p) => ({
                label: `Switch Profile · ${p.name}`,
                hint: 'Profile',
                run: () => {
                    const st = loadState();
                    st.activeProfileId = p.id;
                    saveState(st);
                    showToast(`Switched to profile "${p.name}"`, 'info');
                    runGuard();
                }
            }))
        ];

        let selectedIdx = 0;
        const listWrap = el('div', { className: 'cmd-list' });
        const input = el('input', {
            type: 'text',
            className: 'cmd-input',
            placeholder: 'Type a command (e.g. pomodoro, quota, picker, nuclear, work)...',
            value: uiState.cmdQuery
        });

        const getFiltered = () => {
            const q = input.value.trim().toLowerCase();
            return q ? commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)) : commands;
        };

        const renderList = () => {
            clearNode(listWrap);
            const items = getFiltered();
            if (!items.length) {
                listWrap.appendChild(el('div', { className: 'empty', textContent: 'No matching commands' }));
                return;
            }
            if (selectedIdx >= items.length) selectedIdx = 0;
            items.forEach((cmd, idx) => {
                listWrap.appendChild(el('button', {
                    className: `cmd-item${idx === selectedIdx ? ' selected' : ''}`,
                    onClick: () => {
                        uiState.cmdOpen = false;
                        clearNode(modalRefs.cmdSlot);
                        cmd.run();
                        if (managerHost) renderManagerBody();
                    }
                }, [
                    el('span', { textContent: cmd.label }),
                    el('span', { className: 'kbd', textContent: cmd.hint })
                ]));
            });
        };

        input.addEventListener('input', () => {
            uiState.cmdQuery = input.value;
            selectedIdx = 0;
            renderList();
        });
        input.addEventListener('keydown', (e) => {
            const items = getFiltered();
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                uiState.cmdOpen = false;
                clearNode(modalRefs.cmdSlot);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                selectedIdx = (selectedIdx + 1) % Math.max(1, items.length);
                renderList();
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                selectedIdx = (selectedIdx - 1 + Math.max(1, items.length)) % Math.max(1, items.length);
                renderList();
            } else if (e.key === 'Enter' && items[selectedIdx]) {
                e.preventDefault();
                uiState.cmdOpen = false;
                clearNode(modalRefs.cmdSlot);
                items[selectedIdx].run();
                if (managerHost) renderManagerBody();
            }
        });

        renderList();
        const overlay = el('div', {
            className: 'cmd-overlay',
            onClick: (e) => {
                if (e.target === overlay) {
                    uiState.cmdOpen = false;
                    clearNode(modalRefs.cmdSlot);
                }
            }
        }, [el('div', { className: 'cmd-box' }, [input, listWrap])]);

        modalRefs.cmdSlot.appendChild(overlay);
        setTimeout(() => input.focus(), 0);
    }

    function renderManagerBody() {
        if (!modalRefs) return;
        const state = loadState();
        const ctx = getProtectionContext(state);
        const locked = ctx.locked;

        modalRefs.backdrop.className = `backdrop ${resolveThemeClass(state.settings.theme)}`;
        modalRefs.liveLockClock = null;
        modalRefs.livePomoClock = null;

        const totalRules = state.rules.domains.length + state.rules.urls.length + state.rules.keywords.length + state.rules.css.length + state.rules.whitelist.length;
        const navItems = [
            { id: 'dashboard', label: 'Dashboard', icon: 'zap', badge: '' },
            { id: 'rules', label: 'Rules Studio', icon: 'layers', badge: String(totalRules) },
            { id: 'discipline', label: 'Discipline', icon: 'sliders', badge: '' },
            { id: 'analytics', label: 'Analytics', icon: 'barChart', badge: String(state.stats.daily[getLocalDateKey()] || 0) },
            { id: 'system', label: 'System & Backup', icon: 'settings', badge: '' }
        ];

        clearNode(modalRefs.navSlot);
        for (const item of navItems) {
            modalRefs.navSlot.appendChild(el('button', {
                className: `nav-item${uiState.activeTab === item.id ? ' active' : ''}`,
                onClick: () => {
                    uiState.activeTab = item.id;
                    uiState.pendingDeleteId = null;
                    uiState.editingRuleKey = null;
                    uiState.recordingHotkey = false;
                    renderManagerBody();
                }
            }, [
                svgIcon(item.icon, 15),
                el('span', { textContent: item.label }),
                item.badge ? el('span', { className: 'nav-badge', textContent: item.badge }) : null
            ]));
        }

        clearNode(modalRefs.railFooter);
        modalRefs.railFooter.appendChild(el('div', { className: 'master-box' }, [
            el('span', { textContent: state.settings.masterEnabled ? 'Protection On' : 'Protection Off' }),
            makeSwitch(state.settings.masterEnabled, locked, (val) => {
                const st = loadState();
                if (isFocusLocked(st)) return;
                st.settings.masterEnabled = val;
                saveState(st);
                showToast(val ? 'Global protection enabled' : 'Global protection paused', val ? 'success' : 'warn');
                renderManagerBody();
                runGuard();
            }, locked ? 'Disabled during Deep Focus Lock' : 'Toggle global protection')
        ]));
        modalRefs.railFooter.appendChild(el('button', {
            className: 'cmd-hint',
            onClick: () => { uiState.cmdOpen = true; uiState.cmdQuery = ''; renderCommandPalette(); }
        }, [
            el('span', { textContent: 'Quick Commands' }),
            el('span', { className: 'kbd', textContent: '⌘K' })
        ]));

        const tabTitles = {
            dashboard: 'Dashboard & Focus',
            rules: 'Rules Studio',
            discipline: 'Discipline & Schedules',
            analytics: 'Analytics & Audit Journal',
            system: 'System & Backup'
        };
        modalRefs.topTitle.textContent = tabTitles[uiState.activeTab] || 'FocusKeeper';
        modalRefs.topStatus.textContent = ctx.reason;
        modalRefs.topStatus.className = `status-chip ${locked ? 'warn' : (ctx.active ? '' : 'muted')}`;

        clearNode(modalRefs.lockBarSlot);
        if (locked) {
            const clockSpan = el('span', { textContent: formatDuration(state.focusLock.until - Date.now()) });
            modalRefs.liveLockClock = clockSpan;
            modalRefs.lockBarSlot.appendChild(el('div', { className: 'lock-bar' }, [
                el('span', { className: 'row' }, [
                    svgIcon('lock', 14),
                    state.focusLock.nuclearWhitelistOnly
                        ? 'Nuclear Whitelist Lock active: only whitelisted sites are allowed; rule edits & unlocks disabled'
                        : 'Deep Focus Lock active: disabling/deleting rules, lowering friction, and config overwrites are blocked'
                ]),
                clockSpan
            ]));
        }

        clearNode(modalRefs.workspace);
        if (uiState.activeTab === 'dashboard') renderDashboardTab(modalRefs.workspace, state, ctx);
        else if (uiState.activeTab === 'rules') renderRulesTab(modalRefs.workspace, state, locked);
        else if (uiState.activeTab === 'discipline') renderDisciplineTab(modalRefs.workspace, state, locked);
        else if (uiState.activeTab === 'analytics') renderAnalyticsTab(modalRefs.workspace, state);
        else renderSystemTab(modalRefs.workspace, state, locked);

        renderCommandPalette();
    }

    /* ----- Tab 1: Dashboard & Focus ----- */
    function renderDashboardTab(container, state, ctx) {
        const locked = ctx.locked;
        const rootDomain = extractRootDomain(location.hostname) || location.hostname;
        const curEval = evaluateTarget(state);
        const statusLabels = {
            allow: curEval.whitelistedBy ? `Whitelisted (${curEval.whitelistedBy})` : (curEval.cssRules?.length ? `Purifying ${curEval.cssRules.length} elements` : 'Allowed'),
            block: `Blocked by: ${curEval.rule?.val || ''}`,
            onesec: `One Sec Gate: ${curEval.rule?.val || ''}`,
            onesec_passed: 'One Sec Pass Active',
            quota_active: `Quota Active · ${formatSeconds(curEval.remainSec || 0)} left`,
            snoozed: 'Snoozed',
            grayscale: 'Grayscale Detox Active',
            redirect: `Redirecting to ${curEval.redirectUrl}`
        };

        // 1. Current page quick actions
        container.appendChild(el('div', { className: 'card' }, [
            el('div', { className: 'card-head' }, [
                el('h3', { className: 'card-title' }, [svgIcon('globe', 15), `Current Site: ${location.hostname || 'Local Page'}`]),
                el('span', { className: 'status-chip', textContent: statusLabels[curEval.status] || 'Allowed' })
            ]),
            el('p', { className: 'card-sub', textContent: safeDecode(location.href).slice(0, 110) }),
            el('div', { className: 'row' }, [
                el('button', {
                    className: 'btn btn-danger',
                    onClick: () => addRulesBatch('domains', rootDomain, { action: 'block' })
                }, [svgIcon('ban', 13), `Block Domain (${rootDomain})`]),
                el('button', {
                    className: 'btn btn-soft',
                    onClick: () => addRulesBatch('urls', location.host + location.pathname, { action: 'block' })
                }, [svgIcon('shield', 13), 'Block Path']),
                el('button', {
                    className: 'btn btn-warn',
                    onClick: () => addRulesBatch('domains', rootDomain, { action: 'quota', quotaMinutes: 15 })
                }, [svgIcon('clock', 13), '15m Daily Quota']),
                el('button', {
                    className: 'btn',
                    onClick: () => addRulesBatch('domains', rootDomain, { action: 'onesec' })
                }, [svgIcon('wind', 13), 'One Sec Gate']),
                el('button', {
                    className: 'btn btn-success',
                    onClick: () => addRulesBatch('whitelist', location.host + location.pathname)
                }, [svgIcon('check', 13), 'Whitelist Page']),
                el('button', {
                    className: 'btn',
                    onClick: startElementPicker
                }, [svgIcon('crosshair', 13), 'Pick Element'])
            ])
        ]));

        // 2. Pomodoro Timer & Deep Focus Lock side-by-side
        const pomo = state.pomodoro;
        const pomoActive = pomo.phase !== 'idle';
        const pomoClockEl = el('div', {
            className: 'pomo-clock',
            textContent: pomoActive ? formatDuration(getPomodoroRemainMs(pomo)) : `${String(pomo.focusMin).padStart(2, '0')}:00`
        });
        modalRefs.livePomoClock = pomoClockEl;

        const pomoCard = el('div', { className: 'card' }, [
            el('div', { className: 'card-head' }, [
                el('h3', { className: 'card-title' }, [svgIcon('zap', 15), 'Pomodoro Timer']),
                el('span', { className: 'muted-text', textContent: `${pomo.completedCycles || 0} cycles done` })
            ]),
            el('div', { className: 'muted-text', textContent: pomoActive ? (pomo.phase === 'focus' ? 'Deep focus session in progress' : 'Break time — step back & recharge') : 'Plays a gentle synthesized chime on completion & logs focus time' }),
            pomoClockEl,
            pomoActive
                ? el('div', { className: 'row', style: { marginBottom: '10px' } }, [
                    el('button', { className: 'btn btn-accent', onClick: togglePomodoroPause }, [
                        svgIcon(pomo.pausedRemainMs > 0 ? 'play' : 'pause', 13),
                        pomo.pausedRemainMs > 0 ? 'Resume' : 'Pause'
                    ]),
                    el('button', { className: 'btn', onClick: resetPomodoro }, [svgIcon('rotateCcw', 13), 'Reset'])
                ])
                : el('div', { className: 'row', style: { marginBottom: '10px' } }, [
                    ...[25, 45, 60].map((m) => el('button', {
                        className: 'btn btn-accent btn-sm',
                        textContent: `${m}m Focus`,
                        onClick: () => {
                            const st = loadState();
                            st.pomodoro.focusMin = m;
                            saveState(st);
                            startPomodoro('focus', m);
                        }
                    })),
                    el('button', {
                        className: 'btn btn-sm',
                        textContent: '5m Break',
                        onClick: () => startPomodoro('shortBreak', 5)
                    })
                ]),
            el('div', { className: 'row-between' }, [
                el('span', { className: 'muted-text', textContent: 'Auto-engage Deep Focus Lock during Pomodoro' }),
                makeSwitch(pomo.autoLockOnFocus, locked, (v) => {
                    const st = loadState();
                    st.pomodoro.autoLockOnFocus = v;
                    saveState(st);
                })
            ])
        ]);

        const customLockInput = el('input', { type: 'number', min: 1, max: 720, value: 60, style: { width: '68px' } });
        const nuclearCheck = el('input', { type: 'checkbox', checked: Boolean(state.focusLock.nuclearWhitelistOnly), disabled: locked });

        const lockCard = el('div', { className: 'card' }, [
            el('div', { className: 'card-head' }, [
                el('h3', { className: 'card-title' }, [svgIcon('lock', 15), 'Irrevocable Focus Lock']),
                locked ? el('span', { className: 'status-chip warn', textContent: 'Active' }) : null
            ]),
            el('p', { className: 'card-sub', textContent: 'Prevents disabling rules, snoozing, or resetting until the timer finishes.' }),
            locked
                ? el('div', { className: 'row', style: { marginBottom: '12px' } }, [
                    el('button', { className: 'btn btn-soft', textContent: '+15 min', onClick: () => startFocusLock(15, false) }),
                    el('button', { className: 'btn btn-soft', textContent: '+30 min', onClick: () => startFocusLock(30, false) }),
                    !state.focusLock.nuclearWhitelistOnly
                        ? el('button', { className: 'btn btn-warn', textContent: 'Upgrade to Nuclear Mode', onClick: () => startFocusLock(1, true) })
                        : null
                ])
                : el('div', {}, [
                    el('div', { className: 'row', style: { marginBottom: '8px' } }, [
                        ...[25, 45, 90].map((m) => el('button', {
                            className: 'btn btn-accent btn-sm',
                            textContent: `Lock ${m}m`,
                            onClick: () => startFocusLock(m, nuclearCheck.checked)
                        })),
                        customLockInput,
                        el('button', {
                            className: 'btn btn-sm',
                            textContent: 'Lock',
                            onClick: () => startFocusLock(customLockInput.value, nuclearCheck.checked)
                        })
                    ]),
                    el('label', { className: 'row', style: { cursor: 'pointer', fontSize: '12px', color: 'var(--warn)', fontWeight: '600' } }, [
                        nuclearCheck,
                        'Nuclear Mode (block entire web except whitelist while locked)'
                    ])
                ])
        ]);

        container.appendChild(el('div', { className: 'grid-2' }, [pomoCard, lockCard]));

        // 3. Active Snoozes & Daily Quotas Live Overview
        const nowTs = Date.now();
        const activePasses = [];
        const quotaRules = [];
        for (const cat of BLOCKING_CATEGORIES) {
            for (const rule of state.rules[cat]) {
                if (!rule.enabled) continue;
                if (!locked && rule.snoozeUntil > nowTs) {
                    activePasses.push({ kind: 'snooze', cat, rule, until: rule.snoozeUntil });
                }
                const oneUntil = state.runtime.oneSecPassUntil[rule.id] || 0;
                if (!locked && oneUntil > nowTs) {
                    activePasses.push({ kind: 'onesec', cat, rule, until: oneUntil });
                }
                if (rule.action === 'quota') {
                    quotaRules.push({ cat, rule });
                }
            }
        }

        if (activePasses.length || quotaRules.length) {
            const liveRows = [];
            for (const ap of activePasses) {
                liveRows.push(el('div', { className: 'quota-row' }, [
                    el('span', { className: `act-badge ${ap.kind === 'snooze' ? 'act-warn' : 'act-info'}`, textContent: ap.kind === 'snooze' ? 'Snoozed' : 'One Sec' }),
                    el('strong', { style: { flex: '1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, textContent: ap.rule.val }),
                    el('span', { className: 'muted-text', style: { fontVariantNumeric: 'tabular-nums' }, textContent: `${formatDuration(ap.until - nowTs)} left` }),
                    el('button', {
                        className: 'btn btn-sm btn-danger',
                        textContent: 'Relock',
                        onClick: () => {
                            const st = loadState(true);
                            if (ap.kind === 'snooze') {
                                const target = st.rules[ap.cat]?.find((x) => x.id === ap.rule.id);
                                if (target) target.snoozeUntil = 0;
                            } else {
                                delete st.runtime.oneSecPassUntil[ap.rule.id];
                            }
                            saveState(st);
                            showToast(`Relocked ${ap.rule.val}`, 'success');
                            renderManagerBody();
                            runGuard();
                        }
                    })
                ]));
            }
            for (const { rule } of quotaRules.slice(0, 8)) {
                const totalSec = Math.max(60, (rule.quotaMinutes || 15) * 60);
                const usedSec = Math.min(totalSec, state.runtime.quotaUsedSec[rule.id] || 0);
                const pct = Math.min(100, Math.round((usedSec / totalSec) * 100));
                const remainSec = Math.max(0, totalSec - usedSec);
                liveRows.push(el('div', { className: 'quota-row' }, [
                    el('span', { className: 'act-badge act-warn', textContent: 'Quota' }),
                    el('strong', { style: { width: '135px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, textContent: rule.val }),
                    el('div', { className: 'quota-track' }, [
                        el('div', { className: `quota-fill${remainSec <= 0 ? ' exhausted' : ''}`, style: { width: `${pct}%` } })
                    ]),
                    el('span', {
                        className: 'muted-text',
                        style: { fontVariantNumeric: 'tabular-nums', minWidth: '86px', textAlign: 'right', color: remainSec <= 0 ? 'var(--danger)' : '' },
                        textContent: remainSec > 0 ? `${formatSeconds(remainSec)} left` : 'Exhausted'
                    })
                ]));
            }
            container.appendChild(el('div', { className: 'card' }, [
                el('div', { className: 'card-head' }, [
                    el('h3', { className: 'card-title' }, [svgIcon('clock', 15), 'Active Timers & Daily Quotas']),
                    el('span', { className: 'muted-text', textContent: 'Resets automatically at midnight' })
                ]),
                ...liveRows
            ]));
        }

        // 4. Multi-profile switcher
        const newProfInput = el('input', { type: 'text', placeholder: 'New profile (e.g. Exam Prep)', style: { width: '210px' } });
        container.appendChild(el('div', { className: 'card' }, [
            el('div', { className: 'card-head' }, [
                el('h3', { className: 'card-title' }, [svgIcon('target', 15), 'Focus Profiles']),
                el('div', { className: 'row' }, [
                    newProfInput,
                    el('button', {
                        className: 'btn btn-sm',
                        onClick: () => {
                            const name = cleanText(newProfInput.value);
                            if (!name) return;
                            const st = loadState(true);
                            if (st.profiles.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
                                showToast(`Profile "${name}" already exists`, 'warn');
                                return;
                            }
                            const palette = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];
                            const id = uid('prof');
                            st.profiles.push({
                                id,
                                name: name.slice(0, 24),
                                icon: 'target',
                                color: palette[st.profiles.length % palette.length],
                                builtin: false
                            });
                            st.activeProfileId = id;
                            saveState(st);
                            showToast(`Created and activated "${name}"`, 'success');
                            renderManagerBody();
                            runGuard();
                        }
                    }, [svgIcon('plus', 13), 'Add Profile'])
                ])
            ]),
            el('p', { className: 'card-sub', textContent: 'Rules bound to a profile activate only in that mode; unbound rules apply globally across all profiles.' }),
            el('div', { className: 'profile-grid' }, state.profiles.map((p) => {
                const isAct = p.id === state.activeProfileId;
                return el('div', {
                    className: `prof-card${isAct ? ' active' : ''}`,
                    role: 'button',
                    tabindex: '0',
                    onClick: () => {
                        if (locked && !isAct) {
                            showToast('Cannot switch profiles during Deep Focus Lock', 'warn');
                            return;
                        }
                        const st = loadState(true);
                        st.activeProfileId = p.id;
                        saveState(st);
                        showToast(`Switched to "${p.name}"`, 'info');
                        renderManagerBody();
                        runGuard();
                    }
                }, [
                    el('span', { className: 'prof-dot', style: { background: p.color } }),
                    el('span', { className: 'prof-name', textContent: p.name, title: p.name }),
                    !p.builtin
                        ? el('button', {
                            className: 'prof-del',
                            disabled: locked,
                            title: locked ? 'Locked during Deep Focus Lock' : `Delete profile "${p.name}"`,
                            textContent: '✕',
                            onClick: (e) => {
                                e.stopPropagation();
                                const st = loadState(true);
                                if (isFocusLocked(st)) return;
                                st.profiles = st.profiles.filter((x) => x.id !== p.id);
                                if (st.activeProfileId === p.id) st.activeProfileId = 'default';
                                for (const cat of ['domains', 'urls', 'keywords', 'css', 'whitelist']) {
                                    st.rules[cat].forEach((r) => {
                                        if (Array.isArray(r.profiles)) r.profiles = r.profiles.filter((pid) => pid !== p.id);
                                    });
                                }
                                st.settings.schedules.forEach((sc) => {
                                    if (sc.profileId === p.id) sc.profileId = '';
                                });
                                saveState(st);
                                showToast(`Deleted profile "${p.name}"`, 'info');
                                renderManagerBody();
                                runGuard();
                            }
                        })
                        : null
                ]);
            }))
        ]));
    }

    /* ----- Tab 2: Rules Studio ----- */
    function renderRulesTab(container, state, locked) {
        const disabledCount = ['domains', 'urls', 'keywords', 'css'].reduce(
            (sum, k) => sum + state.rules[k].filter((r) => !r.enabled).length, 0
        );

        // Toolbar (Curated Packs / Rule Tester Sandbox / Enable All)
        container.appendChild(el('div', { className: 'row-between', style: { marginBottom: '12px' } }, [
            el('div', { className: 'row' }, [
                el('button', {
                    className: `btn btn-sm ${uiState.showPacksDrawer ? 'btn-accent' : 'btn-soft'}`,
                    onClick: () => { uiState.showPacksDrawer = !uiState.showPacksDrawer; uiState.showTesterDrawer = false; renderManagerBody(); }
                }, [svgIcon('package', 13), 'Curated Packs & Presets']),
                el('button', {
                    className: `btn btn-sm ${uiState.showTesterDrawer ? 'btn-accent' : ''}`,
                    onClick: () => { uiState.showTesterDrawer = !uiState.showTesterDrawer; uiState.showPacksDrawer = false; renderManagerBody(); }
                }, [svgIcon('flask', 13), 'Rule Tester'])
            ]),
            disabledCount > 0
                ? el('button', {
                    className: 'btn btn-sm btn-success',
                    textContent: `Enable All (${disabledCount})`,
                    onClick: () => {
                        const st = loadState();
                        ['domains', 'urls', 'keywords', 'css'].forEach((k) => st.rules[k].forEach((r) => { r.enabled = true; }));
                        saveState(st);
                        showToast('Re-enabled all paused rules', 'success');
                        renderManagerBody();
                        runGuard();
                    }
                })
                : null
        ]));

        // Drawer A: Curated Rule Packs & CSS Purify Presets (with live already-added awareness)
        if (uiState.showPacksDrawer) {
            container.appendChild(el('div', { className: 'drawer' }, [
                el('div', { className: 'row-between' }, [
                    el('strong', { style: { fontSize: '13px' }, textContent: 'One-Click Curated Global Distraction Packs' }),
                    el('button', { className: 'btn-icon', onClick: () => { uiState.showPacksDrawer = false; renderManagerBody(); } }, [svgIcon('x', 15)])
                ]),
                el('div', { className: 'pack-grid' }, RULE_PACKS.map((pk) => {
                    const existingCount = pk.items.filter((d) => Boolean(findDuplicateRule(state, pk.type, d))).length;
                    const newCount = pk.items.length - existingCount;
                    const allAdded = newCount === 0;
                    const btnLabel = allAdded
                        ? `✓ All ${pk.items.length} Added`
                        : (existingCount > 0 ? `Import ${newCount} new (${existingCount} added)` : `Import ${pk.items.length} sites`);
                    return el('div', { className: 'pack-card' }, [
                        el('div', { className: 'row-between' }, [
                            el('strong', { style: { fontSize: '12.5px' }, textContent: pk.name }),
                            el('span', { className: `act-badge act-${ACTION_META[pk.action].color}`, textContent: ACTION_META[pk.action].short })
                        ]),
                        el('div', { className: 'muted-text', textContent: pk.desc }),
                        el('button', {
                            className: `btn btn-sm ${allAdded ? 'btn-success' : 'btn-soft'}`,
                            disabled: allAdded,
                            style: { marginTop: '4px' },
                            textContent: btnLabel,
                            onClick: () => addRulesBatch(pk.type, pk.items.join(','), {
                                action: pk.action,
                                quotaMinutes: pk.quotaMinutes || 15,
                                skipIfExists: true
                            })
                        })
                    ]);
                })),
                el('div', { style: { marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border)' } }, [
                    el('strong', { style: { fontSize: '13px', display: 'block', marginBottom: '8px' }, textContent: 'Surgical CSS Feed-Purifier Presets (Hide addictive feeds without blocking the site)' }),
                    el('div', { className: 'row' }, CSS_PURIFY_PRESETS.map((cp) => {
                        const already = Boolean(findDuplicateRule(state, 'css', cp.val, { selector: cp.selector }));
                        return el('button', {
                            className: `btn btn-sm ${already ? 'btn-success' : ''}`,
                            disabled: already,
                            textContent: already ? `✓ ${cp.label}` : `+ ${cp.label}`,
                            onClick: () => addRulesBatch('css', cp.val, { selector: cp.selector, label: cp.label, skipIfExists: true })
                        });
                    }))
                ])
            ]));
        }

        // Drawer B: Live Rule Tester Sandbox
        if (uiState.showTesterDrawer) {
            const urlInput = el('input', {
                type: 'text',
                placeholder: 'Enter any URL to test, e.g. https://www.youtube.com/shorts/abc...',
                value: uiState.testerUrl || location.href,
                style: { flex: '1', minWidth: '220px' }
            });
            const titleInput = el('input', {
                type: 'text',
                placeholder: 'Optional: simulated page title (for keyword rules)',
                value: uiState.testerTitle || document.title,
                style: { width: '235px' }
            });
            const resultBox = el('div', { style: { marginTop: '10px', fontSize: '12px' } });

            const runTest = () => {
                uiState.testerUrl = urlInput.value;
                uiState.testerTitle = titleInput.value;
                clearNode(resultBox);
                const res = evaluateTarget(loadState(), { href: urlInput.value.trim(), title: titleInput.value.trim() });
                resultBox.appendChild(el('div', { className: 'row', style: { padding: '8px 10px', borderRadius: '8px', background: 'var(--bg-card)', border: '1px solid var(--border)' } }, [
                    el('span', { className: `status-chip ${res.status === 'allow' ? '' : 'warn'}`, textContent: `Verdict: ${res.status.toUpperCase()}` }),
                    el('span', { textContent: res.whitelistedBy ? `Whitelisted by: ${res.whitelistedBy}` : (res.rule ? `Matched [${res.label}]: ${res.rule.val}` : (res.reason || 'Allowed')) }),
                    res.cssRules?.length ? el('span', { className: 'muted-text', textContent: `· + ${res.cssRules.length} CSS purifiers` }) : null
                ]));
            };
            urlInput.addEventListener('input', runTest);
            titleInput.addEventListener('input', runTest);
            runTest();

            container.appendChild(el('div', { className: 'drawer' }, [
                el('div', { className: 'row-between', style: { marginBottom: '8px' } }, [
                    el('strong', { style: { fontSize: '13px' }, textContent: 'Live Rule Tester Sandbox (Verify priority, wildcards & regex against any URL or title)' }),
                    el('button', { className: 'btn-icon', onClick: () => { uiState.showTesterDrawer = false; renderManagerBody(); } }, [svgIcon('x', 15)])
                ]),
                el('div', { className: 'row' }, [urlInput, titleInput]),
                resultBox
            ]));
        }

        // Add-rule form (persists chosen Type/Action/Profile & shows live dedupe/syntax validation)
        const typeSelect = el('select', {}, [
            el('option', { value: 'domains', textContent: 'Domain', selected: uiState.addRuleType === 'domains' }),
            el('option', { value: 'urls', textContent: 'URL Path', selected: uiState.addRuleType === 'urls' }),
            el('option', { value: 'keywords', textContent: 'Keyword', selected: uiState.addRuleType === 'keywords' }),
            el('option', { value: 'css', textContent: 'CSS Purify', selected: uiState.addRuleType === 'css' }),
            el('option', { value: 'whitelist', textContent: 'Whitelist', selected: uiState.addRuleType === 'whitelist' })
        ]);
        const actionSelect = el('select', {}, Object.entries(ACTION_META).map(([k, v]) => el('option', { value: k, textContent: v.label, selected: uiState.addRuleAction === k })));
        const profSelect = el('select', {}, [
            el('option', { value: '', textContent: 'All Profiles', selected: !uiState.addRuleProfile }),
            ...state.profiles.map((p) => el('option', { value: p.id, textContent: p.name, selected: uiState.addRuleProfile === p.id }))
        ]);
        const valInput = el('input', { type: 'text', placeholder: 'Domain or pattern (comma batch, !exact.host, * glob, re: or /regex/i)', style: { flex: '1', minWidth: '200px' } });
        const extraSlot = el('div', { className: 'row', style: { width: '100%' } });
        const liveHint = el('div', { className: 'live-hint' });

        let extraSelectorInput = null;
        let extraQuotaInput = null;
        let extraRedirectInput = null;

        const updateLiveHint = () => {
            const raw = valInput.value.trim();
            liveHint.className = 'live-hint';
            liveHint.textContent = '';
            if (!raw) return;

            const t = typeSelect.value;
            const isRe = raw.startsWith('re:') || REGEX_LITERAL_RE.test(raw);
            const firstPart = (t === 'css' || isRe) ? raw : (raw.split(/[,，\n]+/).map((s) => s.trim()).filter(Boolean)[0] || '');
            if (!firstPart) return;

            const norm = normalizeRuleValue(firstPart, t);
            if (!norm) return;

            if (t !== 'css') {
                const syntax = validatePatternSyntax(norm);
                if (!syntax.ok) {
                    liveHint.className = 'live-hint show tone-danger';
                    liveHint.textContent = syntax.error;
                    return;
                }
            }

            const sel = extraSelectorInput ? extraSelectorInput.value.trim() : '';
            if (t !== 'css' || sel) {
                const dup = findDuplicateRule(loadState(), t, norm, { selector: sel });
                if (dup) {
                    const catName = TYPE_META[dup.matchType]?.label || dup.matchType;
                    liveHint.className = 'live-hint show tone-warn';
                    liveHint.textContent = dup.sameCategory
                        ? `Duplicate detected: "${dup.rule.val}" already exists in ${catName}${dup.rule.enabled ? '' : ' (currently paused — adding will reactivate it)'}.`
                        : `Cross-category duplicate: "${dup.rule.val}" already exists in ${catName} — duplicate creation will be skipped.`;
                    return;
                }
            }

            if (norm.toLowerCase() !== firstPart.toLowerCase()) {
                liveHint.className = 'live-hint show tone-info';
                liveHint.textContent = `Normalized canonical pattern: ${norm}`;
            }
        };

        const syncAddExtra = () => {
            uiState.addRuleType = typeSelect.value;
            uiState.addRuleAction = actionSelect.value;
            uiState.addRuleProfile = profSelect.value;
            clearNode(extraSlot);
            extraSelectorInput = null;
            extraQuotaInput = null;
            extraRedirectInput = null;
            const t = typeSelect.value;
            const a = actionSelect.value;
            actionSelect.style.display = (t === 'css' || t === 'whitelist') ? 'none' : '';

            if (t === 'css') {
                valInput.placeholder = 'Target domain (e.g. youtube.com or * for all sites)';
                extraSelectorInput = el('input', { type: 'text', placeholder: 'CSS selector to hide (e.g. .trending-sidebar, #comments)', style: { flex: '1' } });
                extraSelectorInput.addEventListener('input', updateLiveHint);
                extraSlot.appendChild(extraSelectorInput);
            } else {
                valInput.placeholder = t === 'domains'
                    ? 'Domains (comma-separated, !exact.host for exact match, *.site.com)'
                    : 'Pattern (comma-separated, * wildcards, re:pattern, or /regex/i)';
                if (t !== 'whitelist' && a === 'quota') {
                    extraQuotaInput = el('input', { type: 'number', min: 1, max: 720, value: 15, style: { width: '80px' } });
                    extraSlot.appendChild(el('span', { className: 'field-label', textContent: 'Daily allowance (min):' }));
                    extraSlot.appendChild(extraQuotaInput);
                } else if (t !== 'whitelist' && a === 'redirect') {
                    extraRedirectInput = el('input', { type: 'url', placeholder: 'Redirect target URL (leave blank to use default redirect URL)', style: { flex: '1' } });
                    extraSlot.appendChild(extraRedirectInput);
                }
            }
            updateLiveHint();
        };
        typeSelect.addEventListener('change', syncAddExtra);
        actionSelect.addEventListener('change', syncAddExtra);
        profSelect.addEventListener('change', () => { uiState.addRuleProfile = profSelect.value; });
        valInput.addEventListener('input', updateLiveHint);
        syncAddExtra();

        const doAdd = () => {
            const raw = valInput.value.trim();
            if (!raw) return;
            addRulesBatch(typeSelect.value, raw, {
                action: actionSelect.value,
                profileId: profSelect.value,
                selector: extraSelectorInput ? extraSelectorInput.value.trim() : '',
                quotaMinutes: extraQuotaInput ? extraQuotaInput.value : 15,
                redirectUrl: extraRedirectInput ? extraRedirectInput.value.trim() : ''
            });
            valInput.value = '';
            if (extraSelectorInput) extraSelectorInput.value = '';
            updateLiveHint();
        };
        valInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doAdd(); });

        container.appendChild(el('div', { className: 'card', style: { padding: '14px' } }, [
            el('div', { className: 'row', style: { marginBottom: '8px' } }, [
                typeSelect,
                actionSelect,
                profSelect,
                valInput,
                el('button', { className: 'btn btn-accent', onClick: doAdd }, [svgIcon('plus', 14), 'Add'])
            ]),
            extraSlot,
            liveHint
        ]));

        // Filter bar + Action filter + live search (re-renders rows only to preserve input focus)
        const listContainer = el('div');
        const subTabs = [
            { id: 'all', label: 'All' },
            { id: 'domains', label: `Domains (${state.rules.domains.length})` },
            { id: 'urls', label: `URLs (${state.rules.urls.length})` },
            { id: 'keywords', label: `Keywords (${state.rules.keywords.length})` },
            { id: 'css', label: `CSS (${state.rules.css.length})` },
            { id: 'whitelist', label: `Whitelist (${state.rules.whitelist.length})` }
        ];
        const pillsWrap = el('div', { className: 'pills' });
        const actionFilterSelect = el('select', {
            title: 'Filter by action mode',
            style: { padding: '6px 8px', fontSize: '12px' }
        }, [
            el('option', { value: 'all', textContent: 'All Actions', selected: uiState.actionFilter === 'all' }),
            ...Object.entries(ACTION_META).map(([k, v]) => el('option', { value: k, textContent: v.short, selected: uiState.actionFilter === k }))
        ]);
        const searchInput = el('input', {
            type: 'text',
            placeholder: 'Search rules or selectors...',
            value: uiState.searchQuery,
            style: { width: '185px' }
        });

        const renderRuleRows = () => {
            clearNode(listContainer);
            const st = loadState();
            const isLk = isFocusLocked(st);
            const now = Date.now();
            const q = uiState.searchQuery.trim().toLowerCase();
            const af = uiState.actionFilter;
            const types = uiState.ruleSubTab === 'all'
                ? ['domains', 'urls', 'keywords', 'css', 'whitelist']
                : [uiState.ruleSubTab];

            const activeWhitelistKeys = new Set(
                st.rules.whitelist.filter((w) => w.enabled).map((w) => getRuleDedupeKey('whitelist', w.val))
            );

            const rows = [];
            for (const type of types) {
                for (const item of st.rules[type]) {
                    if (af !== 'all' && type !== 'css' && type !== 'whitelist' && (item.action || 'block') !== af) continue;
                    if (af !== 'all' && (type === 'css' || type === 'whitelist')) continue;
                    const hay = `${item.val} ${item.selector || ''} ${item.label || ''}`.toLowerCase();
                    if (q && !hay.includes(q)) continue;
                    rows.push({ type, item });
                }
            }

            if (!rows.length) {
                listContainer.appendChild(el('div', { className: 'empty', textContent: (q || af !== 'all') ? 'No matching rules found' : 'No rules in this category yet — add one above or import a Curated Pack' }));
                return;
            }

            const actionOrder = ['block', 'onesec', 'quota', 'redirect', 'grayscale'];
            for (const { type, item } of rows) {
                const tm = TYPE_META[type];
                const rowKey = `${type}:${item.id}`;
                const isEditing = uiState.editingRuleKey === rowKey;
                const isSnoozed = !isLk && item.snoozeUntil > now;
                const disableOff = isLk && item.enabled && type !== 'whitelist';
                const disableDel = isLk && type !== 'whitelist';

                if (isEditing && !disableDel) {
                    const eVal = el('input', { type: 'text', value: item.val, style: { flex: '1', minWidth: '150px' } });
                    const eAct = type !== 'css' && type !== 'whitelist'
                        ? el('select', {}, Object.entries(ACTION_META).map(([k, v]) => el('option', { value: k, textContent: v.label, selected: (item.action || 'block') === k })))
                        : null;
                    const eQuota = type !== 'css' && type !== 'whitelist'
                        ? el('input', { type: 'number', min: 1, max: 720, value: item.quotaMinutes || 15, title: 'Daily quota (minutes)', style: { width: '68px' } })
                        : null;
                    const eRedir = type !== 'css' && type !== 'whitelist'
                        ? el('input', { type: 'url', value: item.redirectUrl || '', placeholder: 'Redirect URL (optional)', style: { width: '180px' } })
                        : null;
                    const eSel = type === 'css'
                        ? el('input', { type: 'text', value: item.selector || '', placeholder: 'CSS selector', style: { flex: '1', minWidth: '180px' } })
                        : null;
                    const eProf = el('select', {}, [
                        el('option', { value: '', textContent: 'All Profiles', selected: !item.profiles || !item.profiles.length }),
                        ...st.profiles.map((p) => el('option', { value: p.id, textContent: p.name, selected: item.profiles?.includes(p.id) }))
                    ]);

                    listContainer.appendChild(el('div', { className: 'rule-row', style: { flexDirection: 'column', alignItems: 'stretch', borderColor: 'var(--accent)' } }, [
                        el('div', { className: 'row' }, [
                            el('span', { className: `tag ${tm.cls}`, textContent: tm.label }),
                            eVal,
                            eAct,
                            eProf
                        ]),
                        el('div', { className: 'row', style: { marginTop: '6px' } }, [
                            eSel,
                            eQuota ? el('span', { className: 'muted-text', textContent: 'Quota (m):' }) : null,
                            eQuota,
                            eRedir,
                            el('span', { className: 'spacer' }),
                            el('button', { className: 'btn btn-sm', textContent: 'Cancel', onClick: () => { uiState.editingRuleKey = null; renderRuleRows(); } }),
                            el('button', {
                                className: 'btn btn-sm btn-accent',
                                textContent: 'Save',
                                onClick: () => {
                                    const fresh = loadState(true);
                                    const target = fresh.rules[type]?.find((r) => r.id === item.id);
                                    if (!target) return;
                                    const nv = normalizeRuleValue(eVal.value, type);
                                    if (!nv) { showToast('Pattern cannot be empty', 'warn'); return; }
                                    const ns = eSel ? normalizeCssSelector(eSel.value) : '';
                                    if (type === 'css' && !ns) { showToast('CSS selector cannot be empty', 'warn'); return; }
                                    if (type !== 'css') {
                                        const chk = validatePatternSyntax(nv);
                                        if (!chk.ok) { showToast(chk.error, 'danger'); return; }
                                    }
                                    const dup = findDuplicateRule(fresh, type, nv, { excludeId: target.id, selector: ns });
                                    if (dup) {
                                        const catLabel = TYPE_META[dup.matchType]?.label || dup.matchType;
                                        showToast(`Duplicate rule: "${dup.rule.val}" already exists in ${catLabel}`, 'warn');
                                        return;
                                    }
                                    target.val = nv;
                                    target.profiles = eProf.value ? [eProf.value] : [];
                                    if (eAct) target.action = eAct.value;
                                    if (eQuota) target.quotaMinutes = clamp(eQuota.value, 1, 720, 15);
                                    if (eRedir) target.redirectUrl = eRedir.value.trim();
                                    if (eSel && ns) target.selector = ns;
                                    saveState(fresh);
                                    uiState.editingRuleKey = null;
                                    showToast('Rule updated', 'success');
                                    renderRuleRows();
                                    runGuard();
                                }
                            })
                        ])
                    ]));
                    continue;
                }

                const actKey = item.action || 'block';
                const am = ACTION_META[actKey] || ACTION_META.block;
                const profTag = item.profiles?.length
                    ? st.profiles.find((p) => p.id === item.profiles[0])?.name
                    : '';

                let metaText = '';
                if (isSnoozed) {
                    metaText = `Snoozed ${formatDuration(item.snoozeUntil - now)}`;
                } else if (type !== 'whitelist' && type !== 'css' && actKey === 'quota') {
                    const usedMin = Math.floor((st.runtime.quotaUsedSec[item.id] || 0) / 60);
                    metaText = `Today ${usedMin}/${item.quotaMinutes}m`;
                } else if (item.hits > 0) {
                    metaText = `${item.hits} hits`;
                }

                const isConfirming = uiState.pendingDeleteId === rowKey;
                const isWhitelistOverridden = BLOCKING_CATEGORIES.includes(type)
                    && item.enabled
                    && activeWhitelistKeys.has(getRuleDedupeKey(type, item.val));
                listContainer.appendChild(el('div', { className: `rule-row${item.enabled ? '' : ' off'}` }, [
                    el('div', { className: 'rule-main' }, [
                        el('span', { className: `tag ${tm.cls}`, textContent: tm.label }),
                        type !== 'whitelist' && type !== 'css'
                            ? el('button', {
                                className: `act-badge act-${am.color}`,
                                title: isLk ? 'Locked during Deep Focus Lock' : `Action: ${am.label} (click to cycle)`,
                                disabled: isLk,
                                textContent: actKey === 'quota' ? `${am.short} ${item.quotaMinutes}m` : am.short,
                                onClick: () => {
                                    if (isFocusLocked(loadState())) return;
                                    const fresh = loadState();
                                    const target = fresh.rules[type]?.find((r) => r.id === item.id);
                                    if (!target) return;
                                    const nextIdx = (actionOrder.indexOf(target.action || 'block') + 1) % actionOrder.length;
                                    target.action = actionOrder[nextIdx];
                                    saveState(fresh);
                                    showToast(`Action changed to "${ACTION_META[target.action].label}"`, 'info');
                                    renderRuleRows();
                                    runGuard();
                                }
                            })
                            : null,
                        el('span', { className: 'rule-val', textContent: type === 'css' ? `${item.val} · ${item.label}` : item.val }),
                        isWhitelistOverridden
                            ? el('span', { className: 'conflict-pill', title: 'An active Whitelist rule matches this exact pattern and takes priority', textContent: 'Whitelisted' })
                            : null,
                        profTag ? el('span', { className: 'kbd', textContent: profTag }) : null,
                        type === 'css' ? el('div', { className: 'rule-sub', textContent: item.selector, title: item.selector }) : null
                    ]),
                    el('div', { className: 'rule-right' }, [
                        metaText ? el('span', { className: 'muted-text', style: isSnoozed ? { color: 'var(--warn)' } : {}, textContent: metaText }) : null,
                        !disableDel
                            ? el('button', {
                                className: 'btn-icon',
                                title: 'Edit rule',
                                onClick: () => { uiState.editingRuleKey = rowKey; renderRuleRows(); }
                            }, [svgIcon('edit', 13)])
                            : null,
                        makeSwitch(item.enabled, disableOff, (checked) => {
                            const fresh = loadState();
                            if (isFocusLocked(fresh) && !checked && type !== 'whitelist') {
                                showToast('Cannot disable blocking rules during Deep Focus Lock', 'warn');
                                renderRuleRows();
                                return;
                            }
                            const target = fresh.rules[type]?.find((r) => r.id === item.id);
                            if (target) {
                                target.enabled = checked;
                                if (checked && 'snoozeUntil' in target) target.snoozeUntil = 0;
                                saveState(fresh);
                                renderRuleRows();
                                runGuard();
                            }
                        }, disableOff ? 'Locked during Deep Focus Lock' : 'Toggle rule'),
                        el('button', {
                            className: `btn-del${isConfirming ? ' confirming' : ''}`,
                            disabled: disableDel,
                            title: disableDel ? 'Locked during Deep Focus Lock' : 'Delete rule',
                            textContent: isConfirming ? 'Confirm?' : '✕',
                            onClick: () => {
                                const fresh = loadState();
                                if (isFocusLocked(fresh) && type !== 'whitelist') return;
                                if (uiState.pendingDeleteId === rowKey) {
                                    fresh.rules[type] = fresh.rules[type].filter((r) => r.id !== item.id);
                                    uiState.pendingDeleteId = null;
                                    saveState(fresh);
                                    showToast('Rule deleted', 'info');
                                    renderManagerBody();
                                    runGuard();
                                } else {
                                    uiState.pendingDeleteId = rowKey;
                                    renderRuleRows();
                                    setTimeout(() => {
                                        if (uiState.pendingDeleteId === rowKey) {
                                            uiState.pendingDeleteId = null;
                                            renderRuleRows();
                                        }
                                    }, 3000);
                                }
                            }
                        })
                    ])
                ]));
            }
        };

        for (const tab of subTabs) {
            const btn = el('button', {
                className: `pill-tab${uiState.ruleSubTab === tab.id ? ' active' : ''}`,
                textContent: tab.label,
                onClick: () => {
                    uiState.ruleSubTab = tab.id;
                    pillsWrap.querySelectorAll('.pill-tab').forEach((b) => b.classList.toggle('active', b === btn));
                    renderRuleRows();
                }
            });
            pillsWrap.appendChild(btn);
        }
        actionFilterSelect.addEventListener('change', () => {
            uiState.actionFilter = actionFilterSelect.value;
            renderRuleRows();
        });
        searchInput.addEventListener('input', () => {
            uiState.searchQuery = searchInput.value;
            renderRuleRows();
        });

        container.appendChild(el('div', { className: 'row-between', style: { marginBottom: '10px' } }, [
            pillsWrap,
            el('div', { className: 'row' }, [actionFilterSelect, searchInput])
        ]));
        container.appendChild(listContainer);
        renderRuleRows();
    }

    /* ----- Tab 3: Discipline & Schedules ----- */
    function renderDisciplineTab(container, state, locked) {
        const s = state.settings;
        const patchSetting = (patch, rerender = false) => {
            const st = loadState();
            if (isFocusLocked(st) && !patch._allowDuringLock) {
                showToast('Cannot relax discipline settings during Deep Focus Lock', 'warn');
                return;
            }
            const clean = { ...patch };
            delete clean._allowDuringLock;
            Object.assign(st.settings, clean);
            saveState(st);
            runGuard();
            if (rerender) renderManagerBody();
        };

        // 1. 5-Level Anti-Impulse Friction Gate
        const frictionSelect = el('select', { disabled: locked, onChange: (e) => patchSetting({ frictionMode: e.target.value }, true) }, [
            el('option', { value: 'breathing', textContent: 'Guided Breathing Pause (Recommended)', selected: s.frictionMode === 'breathing' }),
            el('option', { value: 'countdown', textContent: 'Focus-Aware Cool-Down Timer', selected: s.frictionMode === 'countdown' }),
            el('option', { value: 'type', textContent: 'Type Mindful Pledge (Anti-Paste)', selected: s.frictionMode === 'type' }),
            el('option', { value: 'math', textContent: 'Mental Math Challenge (High Friction)', selected: s.frictionMode === 'math' }),
            el('option', { value: 'none', textContent: 'No Friction (Instant)', selected: s.frictionMode === 'none' })
        ]);

        const mathSelect = el('select', { disabled: locked, onChange: (e) => patchSetting({ mathDifficulty: e.target.value }) }, [
            el('option', { value: 'easy', textContent: 'Easy (2-digit addition)', selected: s.mathDifficulty === 'easy' }),
            el('option', { value: 'medium', textContent: 'Medium (multiply + add)', selected: s.mathDifficulty === 'medium' }),
            el('option', { value: 'hard', textContent: 'Hard (2-digit multiply - subtract)', selected: s.mathDifficulty === 'hard' })
        ]);

        container.appendChild(el('div', { className: 'card' }, [
            el('h3', { className: 'card-title' }, [svgIcon('wind', 15), '5-Level Friction Gate']),
            el('p', { className: 'card-sub', textContent: 'Adds deliberate psychological friction before snoozing or opening settings from a blocked page.' }),
            el('div', { className: 'row', style: { marginBottom: '10px' } }, [
                el('span', { className: 'field-label', textContent: 'Friction Mode:' }),
                frictionSelect,
                el('span', { className: 'field-label', textContent: 'Breathing (s):' }),
                el('input', { type: 'number', min: 4, max: 30, value: s.breathingSec, disabled: locked, style: { width: '64px' }, onChange: (e) => patchSetting({ breathingSec: clamp(e.target.value, 4, 30, 8) }) }),
                el('span', { className: 'field-label', textContent: 'Countdown (s):' }),
                el('input', { type: 'number', min: 3, max: 180, value: s.countdownSec, disabled: locked, style: { width: '64px' }, onChange: (e) => patchSetting({ countdownSec: clamp(e.target.value, 3, 180, 10) }) })
            ]),
            el('div', { className: 'row', style: { marginBottom: '10px' } }, [
                el('span', { className: 'field-label', textContent: 'Pledge Text:' }),
                el('input', { type: 'text', value: s.pledgeText, disabled: locked, style: { flex: '1', minWidth: '180px' }, onChange: (e) => patchSetting({ pledgeText: e.target.value.trim() || 'I acknowledge I am breaking my focus' }) }),
                el('span', { className: 'field-label', textContent: 'Math Level:' }),
                mathSelect
            ]),
            el('div', { className: 'row-between' }, [
                el('span', { className: 'muted-text', textContent: 'Prompt for a 1-line intention on snooze / One Sec pass (logged to Audit Journal)' }),
                makeSwitch(s.requireIntention, locked, (v) => patchSetting({ requireIntention: v }))
            ])
        ]));

        // 2. Snooze Budget, One Sec & Redirect Defaults
        container.appendChild(el('div', { className: 'card' }, [
            el('h3', { className: 'card-title' }, [svgIcon('clock', 15), 'Snooze Budget, One Sec & Redirect']),
            el('p', { className: 'card-sub', textContent: 'Cap daily snoozes and enforce cooldowns to prevent endless "just 5 more minutes" loops.' }),
            el('div', { className: 'row', style: { marginBottom: '10px' } }, [
                el('span', { className: 'field-label', textContent: 'Snooze (m):' }),
                el('input', { type: 'number', min: 1, max: 60, value: s.snoozeMinutes, disabled: locked, style: { width: '62px' }, onChange: (e) => patchSetting({ snoozeMinutes: clamp(e.target.value, 1, 60, 5) }) }),
                el('span', { className: 'field-label', textContent: 'Daily Limit (0=∞):' }),
                el('input', { type: 'number', min: 0, max: 50, value: s.snoozeDailyLimit, disabled: locked, style: { width: '62px' }, onChange: (e) => patchSetting({ snoozeDailyLimit: clamp(e.target.value, 0, 50, 5) }) }),
                el('span', { className: 'field-label', textContent: 'Cooldown (m):' }),
                el('input', { type: 'number', min: 0, max: 60, value: s.snoozeCooldownMin, disabled: locked, style: { width: '62px' }, onChange: (e) => patchSetting({ snoozeCooldownMin: clamp(e.target.value, 0, 60, 2) }) })
            ]),
            el('div', { className: 'row', style: { marginBottom: '10px' } }, [
                el('span', { className: 'field-label', textContent: 'One Sec Pause (s):' }),
                el('input', { type: 'number', min: 4, max: 30, value: s.oneSecHoldSec, disabled: locked, style: { width: '62px' }, onChange: (e) => patchSetting({ oneSecHoldSec: clamp(e.target.value, 4, 30, 8) }) }),
                el('span', { className: 'field-label', textContent: 'One Sec Pass (m):' }),
                el('input', { type: 'number', min: 1, max: 120, value: s.oneSecPassMin, disabled: locked, style: { width: '62px' }, onChange: (e) => patchSetting({ oneSecPassMin: clamp(e.target.value, 1, 120, 10) }) })
            ]),
            el('div', { className: 'row' }, [
                el('span', { className: 'field-label', textContent: 'Default Redirect URL:' }),
                el('input', { type: 'url', value: s.defaultRedirectUrl, disabled: locked, placeholder: 'https://notion.so or about:blank', style: { flex: '1' }, onChange: (e) => patchSetting({ defaultRedirectUrl: e.target.value.trim() || 'about:blank' }) })
            ])
        ]));

        // 3. Multi-Slot Schedule Matrix
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const schedRows = s.schedules.map((slot) => el('div', {
            style: { padding: '11px 12px', borderRadius: '10px', background: 'var(--bg-elev)', border: '1px solid var(--border)', marginBottom: '8px' }
        }, [
            el('div', { className: 'row-between', style: { marginBottom: '8px' } }, [
                el('input', {
                    type: 'text',
                    value: slot.name,
                    disabled: locked,
                    style: { width: '185px', fontWeight: '600' },
                    onChange: (e) => {
                        const st = loadState();
                        const target = st.settings.schedules.find((x) => x.id === slot.id);
                        if (target) { target.name = e.target.value.trim() || 'Focus Slot'; saveState(st); }
                    }
                }),
                el('div', { className: 'row' }, [
                    el('select', {
                        disabled: locked,
                        onChange: (e) => {
                            const st = loadState();
                            const target = st.settings.schedules.find((x) => x.id === slot.id);
                            if (target) { target.profileId = e.target.value; saveState(st); runGuard(); }
                        }
                    }, [
                        el('option', { value: '', textContent: 'Keep Current Profile', selected: !slot.profileId }),
                        ...state.profiles.map((p) => el('option', { value: p.id, textContent: `Auto-Profile: ${p.name}`, selected: slot.profileId === p.id }))
                    ]),
                    makeSwitch(slot.enabled, locked, (v) => {
                        const st = loadState();
                        const target = st.settings.schedules.find((x) => x.id === slot.id);
                        if (target) { target.enabled = v; saveState(st); runGuard(); }
                    }),
                    el('button', {
                        className: 'btn-icon',
                        disabled: locked || s.schedules.length <= 1,
                        title: 'Delete schedule slot',
                        onClick: () => {
                            const st = loadState();
                            st.settings.schedules = st.settings.schedules.filter((x) => x.id !== slot.id);
                            saveState(st);
                            renderManagerBody();
                            runGuard();
                        }
                    }, [svgIcon('trash', 14)])
                ])
            ]),
            el('div', { className: 'row-between' }, [
                el('div', { className: 'row', style: { gap: '4px' } }, dayNames.map((dn, idx) => el('button', {
                    className: `day-btn${slot.days.includes(idx) ? ' active' : ''}`,
                    disabled: locked,
                    textContent: dn,
                    onClick: () => {
                        const st = loadState();
                        const target = st.settings.schedules.find((x) => x.id === slot.id);
                        if (!target) return;
                        const set = new Set(target.days);
                        if (set.has(idx)) set.delete(idx); else set.add(idx);
                        target.days = Array.from(set).sort();
                        saveState(st);
                        renderManagerBody();
                        runGuard();
                    }
                }))),
                el('div', { className: 'row' }, [
                    el('input', {
                        type: 'time', value: slot.start, disabled: locked,
                        onChange: (e) => {
                            const st = loadState();
                            const target = st.settings.schedules.find((x) => x.id === slot.id);
                            if (target) { target.start = e.target.value; saveState(st); runGuard(); }
                        }
                    }),
                    el('span', { className: 'muted-text', textContent: 'to' }),
                    el('input', {
                        type: 'time', value: slot.end, disabled: locked,
                        onChange: (e) => {
                            const st = loadState();
                            const target = st.settings.schedules.find((x) => x.id === slot.id);
                            if (target) { target.end = e.target.value; saveState(st); runGuard(); }
                        }
                    })
                ])
            ])
        ]));

        container.appendChild(el('div', { className: 'card' }, [
            el('div', { className: 'card-head' }, [
                el('h3', { className: 'card-title' }, [svgIcon('calendar', 15), 'Multi-Slot Schedule Matrix']),
                el('div', { className: 'row' }, [
                    el('span', { className: 'muted-text', textContent: s.scheduleMode === 'scheduled' ? 'Scheduled Hours Only' : '24/7 Always Active' }),
                    makeSwitch(s.scheduleMode === 'scheduled', locked, (v) => patchSetting({ scheduleMode: v ? 'scheduled' : 'always' }, true))
                ])
            ]),
            el('p', { className: 'card-sub', textContent: 'Run multiple schedules simultaneously, including cross-midnight windows (e.g. 23:00 to 07:00), with optional auto-profile switching.' }),
            ...schedRows,
            el('button', {
                className: 'btn btn-sm btn-soft',
                disabled: locked,
                onClick: () => {
                    const st = loadState();
                    st.settings.schedules.push({
                        id: uid('sch'),
                        name: `Focus Slot ${st.settings.schedules.length + 1}`,
                        enabled: true,
                        days: [0, 1, 2, 3, 4, 5, 6],
                        start: '23:00',
                        end: '07:00',
                        profileId: 'night'
                    });
                    saveState(st);
                    renderManagerBody();
                }
            }, [svgIcon('plus', 13), 'Add Schedule Slot'])
        ]));

        // 4. North Star Goal, Shield Quotes & Anti-Tamper Armor
        const newQuoteInput = el('input', {
            type: 'text',
            placeholder: 'Add a custom reminder quote shown on the Focus Shield...',
            style: { flex: '1', minWidth: '180px' }
        });
        const addQuote = () => {
            const q = cleanText(newQuoteInput.value);
            if (!q) return;
            const st = loadState(true);
            if (st.settings.quotes.some((x) => x.toLowerCase() === q.toLowerCase())) {
                showToast('Quote already exists', 'warn');
                return;
            }
            if (st.settings.quotes.length >= 20) {
                showToast('Maximum 20 custom quotes reached', 'warn');
                return;
            }
            st.settings.quotes.unshift(q.slice(0, 180));
            saveState(st);
            newQuoteInput.value = '';
            showToast('Shield quote added', 'success');
            renderManagerBody();
        };
        newQuoteInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addQuote(); });

        container.appendChild(el('div', { className: 'card' }, [
            el('h3', { className: 'card-title' }, [svgIcon('shield', 15), 'North Star Goal, Shield Quotes & Protection Armor']),
            el('div', { className: 'row', style: { margin: '10px 0 12px' } }, [
                el('span', { className: 'field-label', textContent: 'North Star Goal:' }),
                el('input', {
                    type: 'text',
                    value: s.northStarGoal,
                    placeholder: 'Displayed on your Focus Shield as a personal reminder...',
                    style: { flex: '1' },
                    onChange: (e) => patchSetting({ northStarGoal: e.target.value.trim(), _allowDuringLock: true })
                })
            ]),
            el('div', { style: { marginBottom: '12px' } }, [
                el('div', { className: 'row', style: { marginBottom: '8px' } }, [
                    newQuoteInput,
                    el('button', { className: 'btn btn-sm btn-soft', onClick: addQuote }, [svgIcon('plus', 13), 'Add Quote']),
                    el('button', {
                        className: 'btn btn-sm',
                        title: 'Restore default English quotes',
                        textContent: 'Reset Quotes',
                        onClick: () => {
                            patchSetting({ quotes: createDefaultState().settings.quotes, _allowDuringLock: true }, true);
                            showToast('Restored default shield quotes', 'info');
                        }
                    })
                ]),
                ...s.quotes.map((qText, idx) => el('div', { className: 'quote-row' }, [
                    el('span', { textContent: qText }),
                    s.quotes.length > 1
                        ? el('button', {
                            className: 'btn-icon',
                            title: 'Remove quote',
                            onClick: () => {
                                const st = loadState(true);
                                st.settings.quotes = st.settings.quotes.filter((_, i) => i !== idx);
                                if (!st.settings.quotes.length) st.settings.quotes = createDefaultState().settings.quotes;
                                saveState(st);
                                renderManagerBody();
                            }
                        }, [svgIcon('x', 13)])
                        : null
                ]))
            ]),
            el('div', { className: 'row-between', style: { marginBottom: '8px' } }, [
                el('span', { className: 'muted-text', textContent: 'Tab Title Cloaking (hides unread counters like "(9) New Messages" while blocked)' }),
                makeSwitch(s.cloakTab, locked, (v) => patchSetting({ cloakTab: v }))
            ]),
            el('div', { className: 'row-between' }, [
                el('span', { className: 'muted-text', textContent: 'DOM Anti-Tamper Self-Healing Sentinel & HTML5 Media / WebAudio Silencer' }),
                makeSwitch(s.antiTamper, locked, (v) => patchSetting({ antiTamper: v }))
            ])
        ]));
    }

    /* ----- Tab 4: Analytics & Audit Journal ----- */
    function renderAnalyticsTab(container, state) {
        const today = getLocalDateKey();
        const todayCount = state.stats.daily[today] || 0;
        const totalBlocks = state.stats.totalBlocks || 0;
        const streak = Math.max(1, state.stats.streakDays || 1);
        const estSavedMins = totalBlocks * 5 + (state.stats.totalFocusMinutes || 0);
        const snoozeLimit = state.settings.snoozeDailyLimit;

        container.appendChild(el('div', { className: 'grid-4' }, [
            el('div', { className: 'kpi' }, [
                el('div', { className: 'kpi-num', textContent: String(todayCount) }),
                el('div', { className: 'kpi-lbl', textContent: 'Blocked Today' })
            ]),
            el('div', { className: 'kpi' }, [
                el('div', { className: 'kpi-num', style: { color: 'var(--warn)' }, textContent: `${streak}d` }),
                el('div', { className: 'kpi-lbl', textContent: 'Focus Streak' })
            ]),
            el('div', { className: 'kpi' }, [
                el('div', { className: 'kpi-num', style: { color: 'var(--success)' }, textContent: formatMinutesHuman(estSavedMins) }),
                el('div', { className: 'kpi-lbl', textContent: 'Est. Saved + Focus' })
            ]),
            el('div', { className: 'kpi' }, [
                el('div', { className: 'kpi-num', style: { color: 'var(--purple)' }, textContent: snoozeLimit > 0 ? `${state.runtime.snoozeCountToday}/${snoozeLimit}` : String(state.runtime.snoozeCountToday) }),
                el('div', { className: 'kpi-lbl', textContent: 'Snoozes Today' })
            ])
        ]));

        // 14-day block trend SVG bar chart
        container.appendChild(el('div', { className: 'card' }, [
            el('div', { className: 'card-head' }, [
                el('h3', { className: 'card-title' }, [svgIcon('barChart', 15), '14-Day Block Trend']),
                el('span', { className: 'muted-text', textContent: `${totalBlocks} lifetime blocks` })
            ]),
            buildTrendChartSvg(state.stats.daily)
        ]));

        // 24-hour temptation distribution
        container.appendChild(el('div', { className: 'card' }, [
            el('div', { className: 'card-head' }, [
                el('h3', { className: 'card-title' }, [svgIcon('flame', 15), '24-Hour Distraction Peak Distribution']),
                el('span', { className: 'muted-text', textContent: 'Red bars highlight your peak distraction hours' })
            ]),
            buildHourlyChartSvg(state.stats.hourly)
        ]));

        // Top 8 distractors
        const ranked = [
            ...state.rules.domains.map((r) => ({ ...r, tag: 'Domain' })),
            ...state.rules.keywords.map((r) => ({ ...r, tag: 'Keyword' })),
            ...state.rules.urls.map((r) => ({ ...r, tag: 'URL' }))
        ].filter((r) => r.hits > 0).sort((a, b) => b.hits - a.hits).slice(0, 8);
        const maxHits = ranked.length ? ranked[0].hits : 1;

        container.appendChild(el('div', { className: 'card' }, [
            el('h3', { className: 'card-title', style: { marginBottom: '10px' } }, [svgIcon('target', 15), 'Top 8 Attention Thieves']),
            ranked.length
                ? el('div', {}, ranked.map((r) => el('div', { className: 'bar-row' }, [
                    el('span', { className: 'bar-name', title: r.val, textContent: `[${r.tag}] ${r.val}` }),
                    el('div', { className: 'bar-track' }, [
                        el('div', { className: 'bar-fill', style: { width: `${Math.max(6, Math.round((r.hits / maxHits) * 100))}%` } })
                    ]),
                    el('span', { className: 'bar-val', textContent: `${r.hits} hits` })
                ])))
                : el('div', { className: 'empty', textContent: 'No block hits recorded yet — stay focused!' })
        ]));

        // Intention & audit journal
        const jFilterLabels = { all: 'All', snooze: 'Snooze', onesec: 'One Sec', lock: 'Focus Lock', pomo: 'Pomodoro' };
        const filteredJournal = uiState.journalFilter === 'all'
            ? state.stats.journal
            : state.stats.journal.filter((j) => j.type === uiState.journalFilter);

        container.appendChild(el('div', { className: 'card' }, [
            el('div', { className: 'card-head' }, [
                el('h3', { className: 'card-title' }, [svgIcon('clock', 15), 'Audit & Intention Journal']),
                el('div', { className: 'pills' }, Object.entries(jFilterLabels).map(([k, lb]) => el('button', {
                    className: `pill-tab${uiState.journalFilter === k ? ' active' : ''}`,
                    textContent: lb,
                    onClick: () => { uiState.journalFilter = k; renderManagerBody(); }
                })))
            ]),
            filteredJournal.length
                ? el('div', { style: { marginTop: '8px' } }, filteredJournal.slice(0, 30).map((j) => {
                    const toneCls = j.type === 'pomo' || j.type === 'lock' ? 'tag-whitelist' : (j.type === 'onesec' ? 'tag-css' : 'tag-urls');
                    return el('div', { className: 'journal-item' }, [
                        el('div', { style: { minWidth: 0 } }, [
                            el('div', { className: 'row', style: { marginBottom: '3px' } }, [
                                el('span', { className: `tag ${toneCls}`, textContent: jFilterLabels[j.type] || j.type }),
                                el('strong', { textContent: j.target }),
                                j.minutes ? el('span', { className: 'muted-text', textContent: `(${j.minutes}m)` }) : null
                            ]),
                            el('div', { className: 'muted-text', textContent: j.reason || 'No note' })
                        ]),
                        el('span', { className: 'muted-text', style: { whiteSpace: 'nowrap' }, textContent: formatTimeAgo(j.ts) })
                    ]);
                }))
                : el('div', { className: 'empty', textContent: 'No journal entries yet. Pomodoros, Focus Locks, and Snooze intentions are logged automatically.' })
        ]));
    }

    /* ----- Tab 5: System Settings, Hotkey Recorder & Backup ----- */
    function renderSystemTab(container, state, locked) {
        const s = state.settings;

        // 1. Theme, Floating Dock & Sound
        const themes = [
            { id: 'auto', label: 'System Auto' },
            { id: 'light', label: 'Clean Light' },
            { id: 'dark', label: 'Deep Dark' },
            { id: 'oled', label: 'OLED Black' }
        ];
        container.appendChild(el('div', { className: 'card' }, [
            el('h3', { className: 'card-title', style: { marginBottom: '10px' } }, [svgIcon('sun', 15), 'Appearance & Experience']),
            el('div', { className: 'row', style: { marginBottom: '12px' } }, [
                el('span', { className: 'field-label', textContent: 'Theme:' }),
                ...themes.map((t) => el('button', {
                    className: `btn btn-sm ${s.theme === t.id ? 'btn-accent' : ''}`,
                    textContent: t.label,
                    onClick: () => {
                        const st = loadState();
                        st.settings.theme = t.id;
                        saveState(st);
                        renderManagerBody();
                    }
                }))
            ]),
            el('div', { className: 'row', style: { marginBottom: '10px' } }, [
                el('span', { className: 'field-label', textContent: 'Floating Status Dock:' }),
                el('select', {
                    onChange: (e) => {
                        const st = loadState();
                        st.settings.showFloatingDock = e.target.value;
                        saveState(st);
                        updateFloatingDock();
                    }
                }, [
                    el('option', { value: 'smart', textContent: 'Smart (show only during Quota / Snooze / Pomodoro / Lock)', selected: s.showFloatingDock === 'smart' }),
                    el('option', { value: 'always', textContent: 'Always visible (draggable)', selected: s.showFloatingDock === 'always' }),
                    el('option', { value: 'never', textContent: 'Hidden', selected: s.showFloatingDock === 'never' })
                ])
            ]),
            el('div', { className: 'row-between' }, [
                el('span', { className: 'muted-text', textContent: 'Play synthesized gentle chime on Pomodoro completion' }),
                makeSwitch(s.soundChime, false, (v) => {
                    const st = loadState();
                    st.settings.soundChime = v;
                    saveState(st);
                    if (v) playGentleChime('done');
                })
            ])
        ]));

        // 2. Interactive Hotkey Recorder (defaults to Alt+Shift+F to avoid conflicts)
        container.appendChild(el('div', { className: 'card' }, [
            el('h3', { className: 'card-title' }, [svgIcon('keyboard', 15), 'Global Shortcut Key']),
            el('p', { className: 'card-sub', textContent: 'Defaults to Alt + Shift + F to avoid colliding with common browser and userscript shortcuts. Click Record and press any modifier combo.' }),
            el('div', { className: 'row' }, [
                el('span', { className: 'kbd', style: { fontSize: '13px', padding: '5px 10px' }, textContent: uiState.recordingHotkey ? 'Press new key combo (e.g. Alt+Shift+F)...' : formatHotkey(s.hotkey) }),
                el('button', {
                    className: `btn btn-sm ${uiState.recordingHotkey ? 'btn-warn' : 'btn-soft'}`,
                    textContent: uiState.recordingHotkey ? 'Cancel' : 'Record New Shortcut',
                    onClick: () => {
                        uiState.recordingHotkey = !uiState.recordingHotkey;
                        renderManagerBody();
                    }
                }),
                el('button', {
                    className: 'btn btn-sm',
                    textContent: 'Reset Default',
                    onClick: () => {
                        const st = loadState();
                        st.settings.hotkey = { alt: true, shift: true, ctrl: false, meta: false, code: 'KeyF' };
                        saveState(st);
                        uiState.recordingHotkey = false;
                        showToast('Shortcut reset to Alt + Shift + F', 'info');
                        renderManagerBody();
                    }
                })
            ])
        ]));

        // 3. Backup, Smart-Merge Import & Rule Sharing
        const fileInput = el('input', {
            type: 'file',
            accept: '.json,application/json',
            style: { display: 'none' },
            onChange: (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    try {
                        const parsed = JSON.parse(String(reader.result));
                        importStatePayload(parsed, uiState.importMode);
                    } catch (_) {
                        showToast('Invalid JSON file — import aborted', 'danger');
                    }
                };
                reader.readAsText(file);
            }
        });

        const pasteArea = el('textarea', {
            rows: 3,
            placeholder: 'Paste a shared rule-pack JSON snippet here, then click "Merge from Text"...',
            style: { width: '100%', marginTop: '8px', resize: 'vertical' }
        });

        container.appendChild(el('div', { className: 'card' }, [
            el('h3', { className: 'card-title' }, [svgIcon('download', 15), 'Backup, Sync & Rule Sharing']),
            el('p', { className: 'card-sub', textContent: 'Export full JSON backups or shareable rule-only JSON. Imports support Smart Merge (keeps existing rules) or Full Replace, and remain compatible with legacy v1/v2 backups.' }),
            el('div', { className: 'row', style: { marginBottom: '10px' } }, [
                el('button', {
                    className: 'btn btn-soft',
                    onClick: () => {
                        downloadJson(`focuskeeper-ultimate-backup-${getLocalDateKey()}.json`, loadState());
                        showToast('Full JSON backup downloaded', 'success');
                    }
                }, [svgIcon('download', 14), 'Export Full JSON']),
                el('button', {
                    className: 'btn',
                    onClick: () => {
                        const st = loadState();
                        const shareObj = { version: 4, rules: st.rules };
                        copyText(JSON.stringify(shareObj, null, 2)).then(() => showToast('Copied shareable rules JSON to clipboard', 'success'));
                    }
                }, [svgIcon('copy', 14), 'Copy Shareable Rules']),
                el('select', {
                    disabled: locked,
                    onChange: (e) => { uiState.importMode = e.target.value; }
                }, [
                    el('option', { value: 'merge', textContent: 'Import Mode: Smart Merge', selected: uiState.importMode === 'merge' }),
                    el('option', { value: 'replace', textContent: 'Import Mode: Full Replace', selected: uiState.importMode === 'replace' })
                ]),
                el('button', {
                    className: 'btn',
                    disabled: locked,
                    onClick: () => fileInput.click()
                }, [svgIcon('upload', 14), 'Import JSON File']),
                fileInput
            ]),
            pasteArea,
            el('div', { className: 'row-between', style: { marginTop: '8px' } }, [
                el('button', {
                    className: 'btn btn-sm btn-soft',
                    disabled: locked,
                    textContent: 'Merge from Text',
                    onClick: () => {
                        const raw = pasteArea.value.trim();
                        if (!raw) return;
                        try {
                            importStatePayload(JSON.parse(raw), 'merge');
                            pasteArea.value = '';
                        } catch (_) {
                            showToast('Invalid JSON text', 'danger');
                        }
                    }
                }),
                el('div', { className: 'row' }, [
                    el('button', {
                        className: 'btn btn-sm',
                        disabled: locked,
                        textContent: 'Clear Stats & Journal',
                        onClick: () => {
                            const st = loadState();
                            st.stats = createDefaultState().stats;
                            saveState(st);
                            showToast('Analytics and journal cleared', 'info');
                            renderManagerBody();
                        }
                    }),
                    el('button', {
                        className: `btn btn-sm ${uiState.confirmResetArmed ? 'btn-accent' : 'btn-danger'}`,
                        disabled: locked,
                        textContent: uiState.confirmResetArmed ? 'Click Again to Confirm Reset' : 'Factory Reset',
                        onClick: () => {
                            if (isFocusLocked(loadState())) return;
                            if (!uiState.confirmResetArmed) {
                                uiState.confirmResetArmed = true;
                                renderManagerBody();
                                setTimeout(() => { uiState.confirmResetArmed = false; if (managerHost) renderManagerBody(); }, 4000);
                                return;
                            }
                            uiState.confirmResetArmed = false;
                            saveState(createDefaultState());
                            showToast('Restored factory defaults', 'warn');
                            renderManagerBody();
                            runGuard();
                        }
                    })
                ])
            ])
        ]));
    }

    function importStatePayload(parsed, mode = 'merge') {
        const cur = loadState();
        if (isFocusLocked(cur)) {
            showToast('Cannot import configuration during Deep Focus Lock', 'warn');
            return;
        }
        // Supports v1, v2, and v4 backup schemas
        let incoming;
        if (parsed && parsed.version === 2) {
            incoming = migrateFromLegacyV2(parsed);
        } else if (parsed && !parsed.rules && (parsed.domains || parsed.keywords || parsed.urls)) {
            incoming = migrateFromLegacyV1(parsed);
        } else {
            incoming = sanitizeState(parsed);
        }

        if (mode === 'replace') {
            saveState(incoming);
            showToast('Configuration restored completely!', 'success');
        } else {
            const types = ['domains', 'urls', 'keywords', 'css', 'whitelist'];
            let mergedCount = 0;
            let skippedDups = 0;
            for (const t of types) {
                for (const item of incoming.rules[t]) {
                    const dup = findDuplicateRule(cur, t, item.val, { selector: item.selector || '' });
                    if (!dup) {
                        cur.rules[t].push(item);
                        mergedCount++;
                    } else {
                        skippedDups++;
                    }
                }
            }
            saveState(cur);
            showToast(
                `Smart merge complete: added ${mergedCount} new rule${mergedCount === 1 ? '' : 's'}${skippedDups ? ` (${skippedDups} duplicates skipped)` : ''}`,
                'success'
            );
        }
        renderManagerBody();
        runGuard();
    }

    /* =========================================================================
     * 13. Guard Orchestrator, Cross-Tab Quota Tracker, Demand Scheduler & Hotkeys
     * ========================================================================= */
    let pendingQuotaSec = 0;
    let pendingQuotaRuleId = null;
    let tickInterval = null;

    function flushPendingQuota() {
        if (!pendingQuotaRuleId || pendingQuotaSec <= 0) return;
        const delta = pendingQuotaSec;
        const ruleId = pendingQuotaRuleId;
        pendingQuotaSec = 0;
        // Reload fresh persisted state first to avoid overwriting edits from other tabs
        const st = loadState(true);
        st.runtime.quotaUsedSec[ruleId] = (st.runtime.quotaUsedSec[ruleId] || 0) + delta;
        saveState(st);
    }

    function claimQuotaLease(ruleId) {
        const now = Date.now();
        try {
            const raw = gmGetSafe(LEASE_KEY, null);
            const lease = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null;
            if (lease && lease.tabId !== TAB_ID && lease.ruleId === ruleId && (now - lease.ts) < 3500) {
                return false;
            }
            gmSetSafe(LEASE_KEY, JSON.stringify({ tabId: TAB_ID, ruleId, ts: now }));
            return true;
        } catch (_) {
            return true;
        }
    }

    function isSafeRedirectTarget(targetUrl) {
        if (!targetUrl) return false;
        if (targetUrl === 'about:blank') return location.href !== 'about:blank';
        try {
            const dest = new URL(targetUrl, location.href);
            if (!/^https?:$/i.test(dest.protocol)) return false;
            return dest.href !== location.href && dest.origin + dest.pathname !== location.origin + location.pathname;
        } catch (_) {
            return false;
        }
    }

    function runGuard() {
        const state = loadState();
        const res = evaluateTarget(state);
        lastEvalResult = res;

        if (pendingQuotaRuleId && (res.status !== 'quota_active' || res.rule?.id !== pendingQuotaRuleId)) {
            flushPendingQuota(true);
            pendingQuotaRuleId = null;
        }

        if (res.status === 'redirect') {
            recordBlockHit(res);
            if (isSafeRedirectTarget(res.redirectUrl)) {
                syncPrePaintCloak(true);
                try { location.replace(res.redirectUrl); } catch (_) {}
                return;
            }
            // Fall back to Focus Shield if redirect URL is invalid or self-referential
            res.status = 'block';
        }

        if (res.status === 'block' || res.status === 'onesec') {
            syncCssPurifier([]);
            syncGrayscaleDetox(false);
            removeFloatingDock();
            showShieldOverlay(res);
        } else {
            removeShieldOverlay(true);
            syncCssPurifier(res.cssRules || []);
            syncGrayscaleDetox(res.status === 'grayscale');
            updateFloatingDock();
        }

        ensureTickScheduler();
    }

    function needsActiveTick() {
        if (document.hidden) return false;
        const st = loadState();
        if (managerHost) return true;
        if (isFocusLocked(st)) return true;
        if (st.pomodoro.phase !== 'idle' && st.pomodoro.pausedRemainMs === 0) return true;
        if (isShieldActive && st.settings.snoozeCooldownMin > 0 && st.runtime.lastSnoozeAt > 0) {
            if (st.runtime.lastSnoozeAt + st.settings.snoozeCooldownMin * 60 * 1000 > Date.now()) {
                return true;
            }
        }
        if (lastEvalResult && (
            lastEvalResult.status === 'snoozed'
            || lastEvalResult.status === 'onesec_passed'
            || lastEvalResult.status === 'quota_active'
        )) {
            return true;
        }
        return false;
    }

    function onSchedulerTick() {
        if (document.hidden) {
            flushPendingQuota(true);
            stopTickScheduler();
            return;
        }

        const st = loadState();
        let needReGuard = false;

        // 1. Check Pomodoro completion
        checkPomodoroCompletion();

        // 2. Check Deep Focus Lock expiry
        if (st.focusLock.until > 0 && st.focusLock.until <= Date.now()) {
            st.focusLock.until = 0;
            st.focusLock.nuclearWhitelistOnly = false;
            saveState(st);
            playGentleChime('done');
            showToast('Deep Focus Lock completed!', 'success');
            needReGuard = true;
        }

        // 3. Active quota site tracking (visible + focused tab only, lease prevents double-counting)
        if (lastEvalResult && lastEvalResult.status === 'quota_active' && document.hasFocus()) {
            const rule = lastEvalResult.rule;
            if (claimQuotaLease(rule.id)) {
                pendingQuotaRuleId = rule.id;
                pendingQuotaSec += 1;
                const totalSec = lastEvalResult.totalSec || (rule.quotaMinutes * 60);
                const projectedUsed = (st.runtime.quotaUsedSec[rule.id] || 0) + pendingQuotaSec;
                if (projectedUsed >= totalSec || pendingQuotaSec >= 4) {
                    flushPendingQuota(true);
                }
                if (projectedUsed >= totalSec) {
                    showToast(`Daily quota for ${rule.val} exhausted — site locked`, 'warn');
                    needReGuard = true;
                }
            }
        }

        // 4. Check snooze / One Sec pass expiry
        const now = Date.now();
        if (lastEvalResult?.status === 'snoozed' && lastEvalResult.rule.snoozeUntil <= now) {
            needReGuard = true;
        }
        if (lastEvalResult?.status === 'onesec_passed' && (lastEvalResult.passUntil || 0) <= now) {
            needReGuard = true;
        }

        if (needReGuard) {
            runGuard();
            if (managerHost) renderManagerBody();
            return;
        }

        // 5. Refresh live UI clocks
        if (isShieldActive) updateShieldDynamicClock();
        updateFloatingDock();
        if (modalRefs) {
            if (modalRefs.liveLockClock) {
                modalRefs.liveLockClock.textContent = formatDuration(Math.max(0, st.focusLock.until - now));
            }
            if (modalRefs.livePomoClock && st.pomodoro.phase !== 'idle') {
                modalRefs.livePomoClock.textContent = formatDuration(getPomodoroRemainMs(st.pomodoro, now));
            }
        }

        if (!needsActiveTick()) {
            stopTickScheduler();
        }
    }

    function ensureTickScheduler() {
        if (!needsActiveTick()) {
            stopTickScheduler();
            return;
        }
        if (!tickInterval) {
            tickInterval = setInterval(onSchedulerTick, 1000);
        }
    }

    function stopTickScheduler() {
        if (tickInterval) {
            clearInterval(tickInterval);
            tickInterval = null;
        }
    }

    // Global keyboard guard (Hotkey toggle / Recorder / Cmd+K Palette / Shield key trap)
    window.addEventListener('keydown', (e) => {
        // 1. Hotkey recording mode
        if (managerHost && uiState.recordingHotkey) {
            if (['AltLeft', 'AltRight', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'MetaLeft', 'MetaRight'].includes(e.code)) {
                return;
            }
            e.preventDefault();
            e.stopImmediatePropagation();
            if (e.key === 'Escape') {
                uiState.recordingHotkey = false;
                renderManagerBody();
                return;
            }
            if (!e.altKey && !e.ctrlKey && !e.metaKey) {
                showToast('Include at least one modifier key (Alt, Ctrl, or Cmd)', 'warn');
                return;
            }
            const nextHk = {
                alt: e.altKey,
                shift: e.shiftKey,
                ctrl: e.ctrlKey,
                meta: e.metaKey,
                code: e.code
            };
            const st = loadState();
            st.settings.hotkey = nextHk;
            saveState(st);
            uiState.recordingHotkey = false;
            showToast(`Global shortcut updated to ${formatHotkey(nextHk)}`, 'success');
            renderManagerBody();
            return;
        }

        // 2. Cmd/Ctrl + K inside Control Center toggles Command Palette
        if (managerHost && (e.metaKey || e.ctrlKey) && e.code === 'KeyK') {
            e.preventDefault();
            e.stopImmediatePropagation();
            uiState.cmdOpen = !uiState.cmdOpen;
            uiState.cmdQuery = '';
            renderCommandPalette();
            return;
        }

        // 3. Escape closes Command Palette or Control Center
        if (e.key === 'Escape' && managerHost) {
            e.preventDefault();
            e.stopPropagation();
            if (uiState.cmdOpen) {
                uiState.cmdOpen = false;
                renderCommandPalette();
            } else {
                closeManagerModal();
            }
            return;
        }

        // 4. Custom global shortcut toggles Control Center
        const st = loadState();
        if (eventMatchesHotkey(e, st.settings.hotkey)) {
            if (!managerHost && !isShieldActive && isEditableTarget(e.target)) return;
            e.preventDefault();
            e.stopPropagation();
            if (managerHost) {
                closeManagerModal();
            } else if (isShieldActive && !isFocusLocked(st) && lastEvalResult?.status === 'block') {
                openFrictionPanel('Open Control Center', { askIntention: false }, () => showManagerModal('dashboard'));
            } else {
                showManagerModal('dashboard');
            }
            return;
        }

        // 5. Trap keyboard events outside our UI while shielded (prevents spacebar media playback)
        if (isShieldActive) {
            const path = e.composedPath ? e.composedPath() : [];
            const insideOwnUi = e.target === blockHost
                || (managerHost && e.target === managerHost)
                || path.includes(blockHost)
                || (managerHost && path.includes(managerHost));
            if (!insideOwnUi) {
                e.preventDefault();
                e.stopImmediatePropagation();
            }
        }
    }, true);

    // Register Userscript Manager menu commands
    if (typeof GM_registerMenuCommand === 'function') {
        GM_registerMenuCommand('⚙️ Open FocusKeeper Ultimate Control Center', () => {
            const st = loadState();
            if (isShieldActive && !isFocusLocked(st) && lastEvalResult?.status === 'block') {
                openFrictionPanel('Open Control Center', { askIntention: false }, () => showManagerModal('dashboard'));
            } else {
                showManagerModal('dashboard');
            }
        });
        GM_registerMenuCommand('🚫 Block Current Site (Smart Root Domain)', () => {
            addRulesBatch('domains', extractRootDomain(location.hostname) || location.hostname, { action: 'block' });
        });
        GM_registerMenuCommand('⏳ Set 15m Daily Quota for Current Site', () => {
            addRulesBatch('domains', extractRootDomain(location.hostname) || location.hostname, { action: 'quota', quotaMinutes: 15 });
        });
        GM_registerMenuCommand('🎯 Visual Element Picker: Hide Distracting Module', () => startElementPicker());
        GM_registerMenuCommand('🔒 Quick Start 25m Deep Focus Lock', () => startFocusLock(25, false));
        GM_registerMenuCommand('🍅 Start 25m Pomodoro Focus Session', () => startPomodoro('focus', 25));
    }

    // Cross-tab real-time state sync (preserves input focus while editing)
    if (typeof GM_addValueChangeListener === 'function') {
        try {
            GM_addValueChangeListener(STORAGE_KEY, (_name, _oldVal, _newVal, remote) => {
                if (!remote) return;
                loadState(true);
                runGuard();
                if (managerHost && managerShadow) {
                    const activeEl = managerShadow.activeElement;
                    const userTyping = Boolean(
                        uiState.editingRuleKey
                        || uiState.recordingHotkey
                        || uiState.cmdOpen
                        || (activeEl && isEditableTarget(activeEl))
                    );
                    if (!userTyping) renderManagerBody();
                }
            });
        } catch (_) {}
    }

    // Visibility & unload lifecycle (zero background idle CPU + safe quota flush)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            flushPendingQuota(true);
            stopTickScheduler();
        } else {
            loadState(true);
            checkPomodoroCompletion();
            runGuard();
        }
    });
    window.addEventListener('pagehide', () => flushPendingQuota(true));
    window.addEventListener('beforeunload', () => flushPendingQuota(true));

    // Boot sequence
    const initialState = loadState();
    if (initialState.settings.antiTamper) {
        installAudioContextTracker();
    }

    // 1. Immediate 0ms first-frame evaluation
    runGuard();

    // 2. 0ms SPA navigation hooks
    let lastObservedHref = location.href;
    let lastObservedTitle = document.title;
    installSpaHooks(() => {
        if (location.href !== lastObservedHref) {
            lastObservedHref = location.href;
            lastRecordedHitKey = '';
            runGuard();
        }
    });

    // 3. Lightweight <head>/<title> observer (zero full-page subtree cost)
    let headObserver = null;
    function attachTitleObserver() {
        if (headObserver || !document.head) return;
        headObserver = new MutationObserver(() => {
            if (isCloakingTitle) return;
            if (document.title !== lastObservedTitle) {
                lastObservedTitle = document.title;
                if (!isShieldActive) {
                    runGuard();
                } else if (loadState().settings.cloakTab && document.title !== CLOAK_TITLE) {
                    savedOriginalTitle = document.title;
                    applyTabCloak(true);
                }
            }
        });
        headObserver.observe(document.head, { childList: true, subtree: true, characterData: true });
    }
    attachTitleObserver();

    window.addEventListener('DOMContentLoaded', () => {
        attachTitleObserver();
        runGuard();
        if (migratedNotice) {
            const msg = migratedNotice;
            migratedNotice = '';
            setTimeout(() => showToast(msg, 'success', { duration: 4800 }), 400);
        }
    });
    window.addEventListener('load', runGuard);

    // Read-only diagnostic handle for debugging/testing (exposes zero bypass controls)
    try {
        Object.defineProperty(window, '__FOCUSKEEPER_DIAG__', {
            value: Object.freeze({
                version: VERSION,
                getStatus: () => ({
                    version: VERSION,
                    shieldActive: isShieldActive,
                    lastStatus: lastEvalResult ? lastEvalResult.status : 'unknown',
                    tabId: TAB_ID
                })
            }),
            configurable: false,
            enumerable: false
        });
    } catch (_) {}
})();
