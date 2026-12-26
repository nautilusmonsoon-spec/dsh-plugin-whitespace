/**
 * Whitespace — browser half of dsh-plugin-whitespace.
 *
 * A presentation layer for DSH 0.4.0-rc.1, built on its public client seams:
 *   - a package-owned stylesheet that quiets the shipped chat surface while
 *     leaving the native left sidebar open, in flow, and fully usable;
 *   - a local-date greeting with an original mark in
 *     `conversation.hero.brand.mark`.
 *
 * Chat, composer, model and permission pickers, the workspace list, settings
 * and plugins stay inside the shipped components. No Host half or network
 * access is involved; unloading the bundle removes every rule, timer, and mark.
 */
window.__ModuleLoader__.load({
  id: 'dsh-plugin-whitespace',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const ACCENT = '#D9855F'
    const NS = 'minimalChat'

    const DICT = {
      zh: {
        'time.night': '凌晨好',
        'time.earlyMorning': '早上好',
        'time.morning': '上午好',
        'time.noon': '中午好',
        'time.afternoon': '下午好',
        'time.evening': '晚上好',

        'festival.newYear': '元旦快乐',
        'festival.valentine': '情人节快乐',
        'festival.women': '妇女节快乐',
        'festival.labour': '劳动节快乐',
        'festival.youth': '青年节快乐',
        'festival.children': '儿童节快乐',
        'festival.teachers': '教师节快乐',
        'festival.national': '国庆节快乐',
        'festival.halloween': '万圣节快乐',
        'festival.christmasEve': '平安夜快乐',
        'festival.christmas': '圣诞快乐',
        'festival.laba': '腊八节快乐',
        'festival.newYearEve': '除夕快乐',
        'festival.spring': '春节快乐',
        'festival.lantern': '元宵节快乐',
        'festival.dragonBoat': '端午安康',
        'festival.qixi': '七夕快乐',
        'festival.midAutumn': '中秋快乐',
        'festival.chongyang': '重阳安康',
      },
      en: {
        'time.night': 'Still up?',
        'time.earlyMorning': 'Good morning',
        'time.morning': 'Good morning',
        'time.noon': 'Good afternoon',
        'time.afternoon': 'Good afternoon',
        'time.evening': 'Good evening',

        'festival.newYear': 'Happy New Year',
        'festival.valentine': "Happy Valentine's Day",
        'festival.women': "Happy Women's Day",
        'festival.labour': 'Happy Labour Day',
        'festival.youth': 'Happy Youth Day',
        'festival.children': "Happy Children's Day",
        'festival.teachers': "Happy Teachers' Day",
        'festival.national': 'Happy National Day',
        'festival.halloween': 'Happy Halloween',
        'festival.christmasEve': 'Happy Christmas Eve',
        'festival.christmas': 'Merry Christmas',
        'festival.laba': 'Happy Laba Festival',
        'festival.newYearEve': "Happy Lunar New Year's Eve",
        'festival.spring': 'Happy Spring Festival',
        'festival.lantern': 'Happy Lantern Festival',
        'festival.dragonBoat': 'Peace and health this Dragon Boat Festival',
        'festival.qixi': 'Happy Qixi Festival',
        'festival.midAutumn': 'Happy Mid-Autumn Festival',
        'festival.chongyang': 'Peace and health this Double Ninth Festival',
      },
    }

    // ── Local-date greeting calendar ───────────────────────────────────────
    // A festival owns the whole local calendar day. Otherwise the clock hour
    // selects one of six salutations. All reads below use local time.
    const TIME_PERIODS = [
      { from: 0, key: 'time.night' },          // 00:00–04:59 凌晨好
      { from: 5, key: 'time.earlyMorning' },   // 05:00–08:59 早上好
      { from: 9, key: 'time.morning' },        // 09:00–11:59 上午好
      { from: 12, key: 'time.noon' },          // 12:00–13:59 中午好
      { from: 14, key: 'time.afternoon' },     // 14:00–17:59 下午好
      { from: 18, key: 'time.evening' },       // 18:00–23:59 晚上好
    ]

    const SOLAR_FESTIVALS = {
      '01-01': 'festival.newYear',
      '02-14': 'festival.valentine',
      '03-08': 'festival.women',
      '05-01': 'festival.labour',
      '05-04': 'festival.youth',
      '06-01': 'festival.children',
      '09-10': 'festival.teachers',
      '10-01': 'festival.national',
      '10-31': 'festival.halloween',
      '12-24': 'festival.christmasEve',
      '12-25': 'festival.christmas',
    }

    const LUNAR_FESTIVALS = {
      '1-1': 'festival.spring',
      '1-15': 'festival.lantern',
      '5-5': 'festival.dragonBoat',
      '7-7': 'festival.qixi',
      '8-15': 'festival.midAutumn',
      '9-9': 'festival.chongyang',
      '12-8': 'festival.laba',
    }

    const LUNAR_MONTHS = {
      '正月': 1, '一月': 1, '二月': 2, '三月': 3, '四月': 4, '五月': 5, '六月': 6,
      '七月': 7, '八月': 8, '九月': 9, '十月': 10, '冬月': 11, '十一月': 11,
      '十二月': 12, '腊月': 12,
    }

    const lunarFormatter = (() => {
      try {
        // The ICU Chinese calendar uses the browser's local time zone unless a
        // zone is given, so no zone is pinned here: 00:00 is local midnight.
        return new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
          year: 'numeric', month: 'long', day: 'numeric',
        })
      } catch {
        return null
      }
    })()

    const pad2 = value => String(value).padStart(2, '0')

    function lunarDateOf(date) {
      if (lunarFormatter === null) return null
      try {
        let rawMonth = ''
        let rawDay = ''
        for (const part of lunarFormatter.formatToParts(date)) {
          if (part.type === 'month') rawMonth = part.value
          else if (part.type === 'day') rawDay = part.value
        }
        const leap = rawMonth.startsWith('闰')
        const monthName = leap ? rawMonth.slice(1) : rawMonth
        const month = /^\d+$/.test(monthName) ? Number(monthName) : LUNAR_MONTHS[monthName]
        const day = Number.parseInt(rawDay, 10)
        if (!Number.isInteger(month) || month < 1 || month > 12) return null
        if (!Number.isInteger(day) || day < 1 || day > 30) return null
        return { month, day, leap }
      } catch {
        return null
      }
    }

    function solarFestivalKey(date) {
      return SOLAR_FESTIVALS[pad2(date.getMonth() + 1) + '-' + pad2(date.getDate())]
    }

    function lunarFestivalKey(date) {
      const lunar = lunarDateOf(date)
      if (lunar === null || lunar.leap) return undefined
      if (lunar.month === 12) {
        // 除夕 is the last day of the lunar year, whether it falls on 廿九 or 三十.
        const tomorrow = lunarDateOf(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 12))
        if (tomorrow !== null && !tomorrow.leap && tomorrow.month === 1 && tomorrow.day === 1) {
          return 'festival.newYearEve'
        }
      }
      return LUNAR_FESTIVALS[lunar.month + '-' + lunar.day]
    }

    function festivalKeyOf(date) {
      // Gregorian festivals win the rare same-day collision with a lunar one.
      return solarFestivalKey(date) ?? lunarFestivalKey(date)
    }

    function timeKeyOf(date) {
      const hour = date.getHours()
      let key = TIME_PERIODS[0].key
      for (const period of TIME_PERIODS) if (hour >= period.from) key = period.key
      return key
    }

    function greetingKeyOf(date) {
      return festivalKeyOf(date) ?? timeKeyOf(date)
    }

    /**
     * The next instant the visible greeting can change. On a festival day that
     * is the next local midnight (the greeting holds all day); otherwise it is
     * the next period boundary or midnight, whichever comes first.
     */
    function nextGreetingChangeAt(date) {
      const year = date.getFullYear()
      const month = date.getMonth()
      const day = date.getDate()
      const nextMidnight = new Date(year, month, day + 1, 0, 0, 0, 0).getTime()
      if (festivalKeyOf(date) !== undefined) return nextMidnight
      const hour = date.getHours()
      for (const period of TIME_PERIODS) {
        if (period.from > hour) return new Date(year, month, day, period.from, 0, 0, 0).getTime()
      }
      return nextMidnight
    }

    // DSH CSS Modules carry build-scoped prefixes. These rules are pinned to
    // the running engine (see engines.dsh) and key on its emitted classes and
    // semantic data attributes; colors come only from host theme tokens.
    const CSS = `
/* ── Quiet frame: native sidebar stays open and in its normal grid track ─ */
html body .mP3x-q_frame {
  background: var(--dsw-alias-bg-base) !important;
}
html[data-windows-titlebar] body .mP3x-q_frame {
  background: var(--dsw-alias-bg-base) !important;
}
html[data-windows-titlebar] body .mP3x-q_frame::before {
  background: var(--dsw-specific-sidebar-fill) !important;
}
html body .mP3x-q_sidebarCol {
  background: var(--dsw-specific-sidebar-fill) !important;
  border-right: 1px solid var(--dsw-alias-border-l1) !important;
}
html body .wtg9ga_root {
  background: transparent !important;
}
html body .mP3x-q_centerCol {
  background: var(--dsw-alias-bg-base) !important;
  border-radius: 0 !important;
  border-left: 0 !important;
}
html body .mP3x-q_rightbarCol,
html body .mP3x-q_bottomRow,
html body .mP3x-q_handle {
  display: none !important;
}
html body .an3WzG_header {
  display: none !important;
}
/* Keep the sidebar's own New chat affordance, but let it whisper instead of
   competing with the hero. The native shortcut, rows and menus stay live. */
html body .wtg9ga_newSession {
  border-color: transparent !important;
  background: transparent !important;
  color: var(--dsw-alias-label-secondary) !important;
  box-shadow: none !important;
  font-weight: 400 !important;
  transition:
    background-color 160ms var(--ds-ease-in-out),
    border-color 160ms var(--ds-ease-in-out),
    color 160ms var(--ds-ease-in-out);
}
html body .wtg9ga_newSession:hover {
  border-color: var(--dsw-alias-border-l1) !important;
  background: var(--dsw-alias-interactive-bg-hover) !important;
  color: var(--dsw-alias-label-primary) !important;
}
/* The Session panel is an inline aside beside the transcript. Its environment
   and activity cards stay one hotkey away when the bundle is disabled. */
html body [data-session-panel] {
  display: none !important;
}

/* ── Theme-aware surface language ─────────────────────────────────────── */
html body .an3WzG_root,
html body .an3WzG_body {
  background-color: var(--dsw-alias-bg-base);
}
html body .an3WzG_body {
  --dsh-chat-content-width-resolved: min(820px, calc(100vw - 56px));
  --dsh-chat-content-width: var(--dsh-chat-content-width-resolved);
  --dsh-composer-card-max-width: calc(var(--dsh-chat-content-width) + 40px);
}
html body .V4vHZW_scroll {
  padding-top: 22px;
}

/* ── Hero: a serif salutation under a small living drawing ────────────── */
html body .an3WzG_composerHero {
  gap: 20px;
  padding-bottom: 68px;
}
html body .WOwLGG_headline {
  flex-direction: column;
  flex-wrap: nowrap;
  gap: 19px;
  color: var(--dsw-alias-label-primary);
  font-family: 'Noto Serif SC', 'Songti SC', STSong, Georgia, 'Times New Roman', serif;
  font-size: 42px;
  font-weight: 400;
  line-height: 1.36;
  letter-spacing: 0.075em;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}
/* The stock headline is replaced, not restyled: the slot below renders the
   greeting from the user's own local date and clock. */
html body .WOwLGG_titleGroup {
  display: none !important;
}
html body .WOwLGG_fishHitbox {
  display: flex !important;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
  height: auto;
}
.mchat-greeting {
  display: block;
  /* Balance the trailing letter-space so the visible glyphs sit dead center. */
  padding-left: 0.075em;
  text-align: center;
  text-wrap: balance;
}
html body .an3WzG_heroWorkspaceRow {
  gap: 6px;
  margin-top: 0;
  padding: 0 12px;
  min-height: 32px;
}
html body .an3WzG_heroWorkspaceRow button {
  color: var(--dsw-alias-label-secondary);
  font-weight: 400;
}
html body .WOwLGG_workspace {
  gap: 6px;
  padding: 0 9px;
  font-weight: 400 !important;
}
html body .WOwLGG_workspace .WOwLGG_folder {
  color: var(--dsw-alias-label-tertiary);
}

/* ── Three original living drawings ───────────────────────────────────── */
/* Every blank conversation draws one of Monsoon, Nautilus, or Fafrotskies.
   Ink is the host's secondary/tertiary label token; terracotta is artwork-only.
   Monsoon and Fafrotskies are wide illustrations sized to hold the hero area
   above the greeting; the Nautilus stays a compact mathematical medallion.
   Everything animates with CSS transforms/strokes — no JS frame loop. */
.mchat-art {
  display: grid;
  place-items: center;
  color: var(--dsw-alias-label-secondary);
  pointer-events: none;
  user-select: none;
}
.mchat-art svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

/* 季风 / Monsoon — long gusts carry the first warm rain.
   Faint full-length ribbons keep the gesture readable while brighter pulses
   travel along each path and terracotta rain leans into the wind. */
.mchat-art--monsoon {
  width: clamp(340px, 66vw, 1100px);
  height: clamp(190px, 20.2vw, 340px);
  transform: translateY(-12px);
}
.monsoon-gust {
  fill: none;
  stroke: currentColor;
  stroke-width: 0.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.monsoon-gust--ghost { opacity: 0.28; }
.monsoon-gust--wave {
  stroke-dasharray: 0.34 0.66;
  animation: mchat-monsoon-gust 5.6s linear infinite;
}
.monsoon-rain {
  fill: none;
  stroke: #2B98DF;
  stroke-width: 0.62;
  stroke-linecap: round;
  animation: mchat-monsoon-rain 2.6s cubic-bezier(0.42, 0.04, 0.62, 0.94) infinite;
}
@keyframes mchat-monsoon-gust {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -1; }
}
@keyframes mchat-monsoon-rain {
  0% { transform: translate(8px, -14px); opacity: 0; }
  14% { opacity: 0.95; }
  68% { opacity: 0.88; }
  100% { transform: translate(-7px, 12px); opacity: 0; }
}

/* 鹦鹉螺 / Nautilus — three whorls of r = R·e^(−0.165(6π−θ)), with 18
   forward-curving chamber walls, 36 finer growth striae, 11 ribs on the
   middle whorl and 6 in the first coil. The faint complete shell is repeated
   by a living trace that draws from the pole out to the aperture. */
.mchat-art--nautilus {
  width: clamp(140px, 10.4vw, 178px);
  height: clamp(156px, 11.8vw, 200px);
  transform: translateY(16px);
}
.nautilus-float {
  transform-box: view-box;
  transform-origin: center;
  animation: mchat-nautilus-float 11s ease-in-out infinite;
  will-change: transform;
}
.nautilus-float path {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.nautilus-ghost {
  stroke-width: 1.1;
  opacity: 0.17;
}
.nautilus-chambers--outer {
  stroke-width: 0.96;
  opacity: 0.57;
}
.nautilus-striae {
  stroke-width: 0.48;
  opacity: 0.25;
}
.nautilus-chambers--middle {
  stroke-width: 0.69;
  opacity: 0.47;
}
.nautilus-chambers--inner {
  stroke-width: 0.56;
  opacity: 0.42;
}
.nautilus-trace {
  stroke-width: 1.95 !important;
  stroke-dasharray: 1 1;
  stroke-dashoffset: 1;
  animation: mchat-nautilus-trace 11s cubic-bezier(0.36, 0, 0.2, 1) infinite;
}
.nautilus-pearl {
  transform-box: fill-box;
  transform-origin: center;
  animation: mchat-nautilus-pearl 4.4s ease-in-out infinite;
}
@keyframes mchat-nautilus-float {
  0%, 100% { transform: translateY(1px) rotate(-1.8deg); }
  50% { transform: translateY(-1.4px) rotate(1.8deg); }
}
@keyframes mchat-nautilus-trace {
  0% { stroke-dashoffset: 1; opacity: 1; }
  8% { opacity: 1; }
  58% { stroke-dashoffset: 0; opacity: 1; }
  84% { stroke-dashoffset: 0; opacity: 1; }
  100% { stroke-dashoffset: 0; opacity: 0; }
}
@keyframes mchat-nautilus-pearl {
  0%, 100% { transform: scale(0.82); opacity: 0.58; }
  50% { transform: scale(1.14); opacity: 1; }
}

/* Fafrotskies — no cloud at all: a waterspout rises from the sea. Twelve
   helical ink streamlines and seven counter-curling fine lines wrap a swaying
   cone; four travelling currents add sky-blue water, and staggered ripples /
   spray breathe at the sea surface. Six tiny fish, leaves, pebbles and a ring
   are the small odd "rain" carried around it. All motion is pure CSS. */
.mchat-art--fafrotskies {
  width: clamp(340px, 62vw, 1040px);
  height: clamp(210px, 25vw, 416px);
}
.fafro-spout {
  transform-box: view-box;
  transform-origin: 260px 104px;
  animation: mchat-fafro-spout-sway 10s ease-in-out infinite;
  will-change: transform;
}
.fafro-spout-veil { fill: url(#fafro-spout-wash); }
/* A mist of sea-blue fading into cool graphite — mixed only from tokens + art ink. */
.fafro-spout-top { stop-color: color-mix(in srgb, var(--dsw-alias-bg-base) 96%, #2B98DF); }
.fafro-spout-mid { stop-color: color-mix(in srgb, var(--dsw-alias-bg-base) 90%, #2B98DF); }
.fafro-spout-base { stop-color: color-mix(in srgb, var(--dsw-alias-bg-base) 77%, #2B98DF); }
.fafro-stream {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fafro-stream--ink { stroke-width: 0.7; opacity: 0.4; }
.fafro-stream--near { stroke-width: 0.86; opacity: 0.64; }
.fafro-stream--back { stroke-width: 0.5; opacity: 0.19; }
.fafro-current {
  fill: none;
  stroke: #2B98DF;
  stroke-width: 1.05;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 0.33 0.67;
  animation: mchat-fafro-current 4.8s linear infinite;
}
.fafro-ripple {
  fill: none;
  stroke: #2B98DF;
  stroke-linecap: round;
  transform-box: fill-box;
  transform-origin: center;
  animation: mchat-fafro-ripple 4.8s cubic-bezier(0.2, 0.55, 0.35, 1) infinite;
}
.fafro-ripple--ink { stroke: currentColor; }
.fafro-spray {
  fill: #2B98DF;
  transform-box: fill-box;
  transform-origin: center;
  animation: mchat-fafro-spray 3.9s ease-out infinite;
}
.fafro-thing {
  animation: mchat-fafro-fall 4.6s cubic-bezier(0.4, 0.04, 0.66, 0.92) infinite;
}
.fafro-fish--warm { fill: #D9855F; }
.fafro-fish--ink {
  fill: none;
  stroke: currentColor;
  stroke-width: 0.66;
  stroke-linejoin: round;
}
.fafro-fish-eye--warm { fill: var(--dsw-alias-bg-base); stroke: none; }
.fafro-fish-eye--ink { fill: currentColor; stroke: none; }
.fafro-leaf {
  fill: color-mix(in srgb, currentColor 40%, transparent);
  stroke: currentColor;
  stroke-width: 0.62;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fafro-leaf--warm {
  fill: color-mix(in srgb, #D9855F 22%, transparent);
  stroke: #D9855F;
}
.fafro-leaf-vein { fill: none; }
.fafro-pebble {
  fill: color-mix(in srgb, currentColor 62%, transparent);
  stroke: none;
}
.fafro-ring {
  fill: none;
  stroke: currentColor;
  stroke-width: 0.7;
}
@keyframes mchat-fafro-spout-sway {
  0%, 100% { transform: translateY(1px) rotate(-1.05deg); }
  50% { transform: translateY(-1.6px) rotate(1.05deg); }
}
@keyframes mchat-fafro-current {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -1; }
}
@keyframes mchat-fafro-ripple {
  0% { transform: scale(0.58); opacity: 0; }
  12% { opacity: 0.8; }
  100% { transform: scale(1.32); opacity: 0; }
}
@keyframes mchat-fafro-spray {
  0% { transform: translate(0, 0) scale(0.5); opacity: 0; }
  14% { opacity: 0.9; }
  100% { transform: translate(var(--sx, 0px), var(--sy, -20px)) scale(1); opacity: 0; }
}
@keyframes mchat-fafro-fall {
  0% { transform: translate(0, -10px) rotate(var(--r0, 0deg)); opacity: 0; }
  10% { opacity: 1; }
  78% { opacity: 1; }
  100% { transform: translate(var(--drift, -10px), var(--fall, 52px)) rotate(var(--r1, 120deg)); opacity: 0; }
}

/* ── Composer: large radius, monochrome controls, quiet air ───────────── */
html body .GRgSLq_root {
  padding-bottom: 0;
}
html body .GRgSLq_root:not(.GRgSLq_hero) {
  padding-bottom: 22px;
}
html body [data-composer-card] {
  gap: 8px;
  padding-top: 10px;
  border-radius: 24px;
  background: var(--dsw-specific-input-major);
  font-size: calc(var(--dsh-content-font-size, 14px) + 1px);
  line-height: calc(26px + var(--dsh-content-font-delta, 0px));
  box-shadow:
    0 0 0 1px var(--dsw-alias-border-l2),
    0 2px 6px color-mix(in srgb, var(--dsw-alias-bg-mask-2) 42%, transparent),
    0 20px 46px -24px var(--dsw-alias-bg-mask-1);
  transition:
    box-shadow 180ms var(--ds-ease-in-out),
    background-color 180ms var(--ds-ease-in-out);
}
html body [data-composer-card]:focus-within {
  box-shadow:
    0 0 0 1px var(--dsw-alias-border-l4),
    0 3px 8px color-mix(in srgb, var(--dsw-alias-bg-mask-2) 48%, transparent),
    0 24px 52px -24px var(--dsw-alias-bg-mask-1);
}
html body [data-composer-card].GRgSLq_cardWorkspaceTrigger::after {
  border-radius: 24px;
}
html body .GRgSLq_input {
  min-height: 40px;
  padding: 7px 12px 0 22px;
  caret-color: var(--dsw-alias-label-primary);
}
html body .GRgSLq_hero .GRgSLq_input {
  min-height: 58px;
}
html body .GRgSLq_placeholder {
  inset: 7px 12px auto 22px;
  /* Quiet, but still >= 4.5:1 against the light input surface. */
  color: color-mix(in srgb, var(--dsw-alias-label-secondary) 72%, var(--dsw-alias-label-tertiary));
}
html body .GRgSLq_row {
  gap: 10px;
  padding: 2px 12px 12px 16px;
}
html body .GRgSLq_tools {
  gap: 5px;
}
html body .GRgSLq_trailing {
  gap: 8px;
}
html body .GRgSLq_standardControls {
  gap: 8px;
}
html body .GRgSLq_modes {
  gap: 4px;
}
html body .GRgSLq_add {
  width: 34px;
  height: 34px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  transition:
    background-color 140ms var(--ds-ease-in-out),
    color 140ms var(--ds-ease-in-out);
}
html body .GRgSLq_add svg {
  width: 18px;
  height: 18px;
}
html body .GRgSLq_add:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
html body ._86kJGG_trigger {
  gap: 5px;
  padding: 0 5px 0 8px;
  color: var(--dsw-alias-label-secondary);
  font-weight: 400;
}
html body ._86kJGG_triggerIcon {
  color: var(--dsw-alias-label-tertiary);
}
html body ._9r0rkG_trigger {
  gap: 5px;
  padding: 0 6px 0 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
}
/* DSH 0.4 renders the effort as triggerCaption and colors it with a more specific rule. */
html body ._9r0rkG_triggerCaption {
  color: var(--dsw-alias-label-tertiary) !important;
}
html body ._9r0rkG_badge {
  display: none !important;
}
html body .GRgSLq_primary {
  width: 34px;
  height: 34px;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-inverted);
  transition:
    background-color 140ms var(--ds-ease-in-out),
    transform 140ms var(--ds-ease-in-out);
}
html body .GRgSLq_primary:hover:not(:disabled) {
  background: var(--dsw-alias-button-primary-hover);
}
html body .GRgSLq_primary:not(:disabled):active {
  transform: scale(0.94);
}
html body[data-ds-dark-theme] .GRgSLq_primary:disabled {
  opacity: 1;
  background: var(--dsw-alias-button-primary-dimmed);
  color: var(--dsw-alias-label-on-color);
}
/* Ambient statistics belong to the instrumented DSH chrome, not the quiet page. */
html body .GRgSLq_dock {
  display: none !important;
}
html body .an3WzG_composerSeat {
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--dsw-alias-bg-base) 0%, transparent) 0px,
    var(--dsw-alias-bg-base) 44px
  );
}

/* ── Transcript: keep the content, soften the envelope ────────────────── */
html body [data-message-bubble] {
  padding: 10px 18px !important;
  border-radius: 22px !important;
  background: var(--dsw-alias-interactive-bg-hover-solid) !important;
  line-height: calc(23px + var(--dsh-content-font-delta, 0px)) !important;
}
html body .V4vHZW_scroll {
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent;
}

@media (max-width: 720px) {
  html body .WOwLGG_headline {
    font-size: 32px;
  }
  html body .WOwLGG_fishHitbox {
    gap: 18px;
  }
  html body [data-composer-card] {
    border-radius: 22px;
  }
}
@media (prefers-reduced-motion: reduce) {
  /* Completed stills of the three drawings. */
  .mchat-art * {
    animation: none !important;
  }
  .monsoon-gust--wave { display: none; }
  .monsoon-gust--ghost { opacity: 0.62; }
  .nautilus-trace { display: none; }
  .nautilus-ghost { opacity: 0.72; stroke-width: 1.55; }
  .nautilus-chambers--outer { opacity: 0.64; }
  .nautilus-striae { opacity: 0.32; }
  .fafro-thing {
    opacity: 1 !important;
    transform: translate(var(--rest-x, 0px), var(--rest-y, 20px)) rotate(var(--rest-r, 0deg)) !important;
  }
  html body .wtg9ga_newSession,
  html body .GRgSLq_primary,
  html body .GRgSLq_add,
  html body [data-composer-card] {
    transition: none !important;
  }
}
`

    // ── Three original hero illustrations ──────────────────────────────────
    const ARTWORKS = ['monsoon', 'nautilus', 'fafrotskies']
    const pickArtwork = () => ARTWORKS[Math.floor(Math.random() * ARTWORKS.length)]

    const MONSOON_GUSTS = [
      {
        d: 'M14 29C30 15 54 12 77 20C96 27 111 30 131 24C150 18 163 11 180 15C190 17 193 26 185 29C180 31 175 28 177 23',
        delay: '0s',
      },
      {
        d: 'M7 40C25 33 44 31 65 35C84 40 102 44 123 39C143 34 157 32 177 36C187 38 194 38 201 35',
        delay: '-2.05s',
      },
      {
        d: 'M35 49C52 45 72 45 91 48C107 51 123 50 142 46',
        delay: '-3.55s',
      },
    ]

    const MONSOON_RAIN = [
      { x: 100, y: 41, delay: '-0.25s', duration: '2.4s' },
      { x: 122, y: 38, delay: '-1.05s', duration: '2.8s' },
      { x: 143, y: 43, delay: '-1.8s', duration: '2.3s' },
      { x: 162, y: 38, delay: '-0.65s', duration: '2.7s' },
      { x: 179, y: 40, delay: '-2.15s', duration: '2.5s' },
    ]

    // Three whorls: θ ∈ [0, 6π], r = R·e^(−0.165(6π−θ)), R = 70. Every rib is a
    // forward-bowing quadratic from one whorl to the next, sampled in polar space.
    const NAUTILUS_SPIRAL = 'M95.1 92.0 L95.2 92.5 L95.1 92.9 L95.0 93.4 L94.9 93.9 L94.7 94.3 L94.4 94.7 L94.0 95.1 L93.6 95.4 L93.1 95.7 L92.6 95.9 L92.0 96.0 L91.4 96.1 L90.8 96.1 L90.2 95.9 L89.6 95.7 L89.0 95.4 L88.5 95.1 L88.0 94.6 L87.6 94.0 L87.2 93.4 L86.9 92.7 L86.8 92.0 L86.7 91.2 L86.7 90.5 L86.9 89.7 L87.2 88.9 L87.5 88.1 L88.0 87.4 L88.7 86.8 L89.4 86.2 L90.2 85.8 L91.1 85.4 L92.0 85.2 L93.0 85.1 L94.0 85.2 L95.0 85.4 L96.0 85.7 L97.0 86.2 L97.9 86.9 L98.7 87.7 L99.5 88.6 L100.1 89.6 L100.5 90.8 L100.8 92.0 L100.9 93.3 L100.9 94.6 L100.6 95.9 L100.1 97.2 L99.5 98.5 L98.6 99.7 L97.6 100.7 L96.4 101.7 L95.1 102.4 L93.6 103.0 L92.0 103.4 L90.3 103.6 L88.6 103.5 L86.9 103.1 L85.2 102.5 L83.6 101.7 L82.1 100.6 L80.7 99.3 L79.5 97.7 L78.5 96.0 L77.7 94.1 L77.2 92.0 L77.0 89.8 L77.1 87.6 L77.6 85.4 L78.3 83.2 L79.4 81.1 L80.8 79.1 L82.6 77.3 L84.6 75.8 L86.9 74.5 L89.3 73.5 L92.0 72.8 L94.8 72.6 L97.7 72.7 L100.5 73.3 L103.4 74.3 L106.1 75.7 L108.7 77.6 L111.0 79.8 L113.0 82.4 L114.7 85.3 L116.0 88.5 L116.8 92.0 L117.2 95.6 L117.0 99.3 L116.2 103.1 L114.9 106.7 L113.1 110.3 L110.7 113.6 L107.8 116.6 L104.5 119.3 L100.6 121.4 L96.5 123.1 L92.0 124.2 L87.3 124.6 L82.5 124.4 L77.7 123.4 L72.9 121.7 L68.3 119.3 L64.0 116.3 L60.1 112.5 L56.7 108.1 L53.8 103.2 L51.7 97.8 L50.3 92.0 L49.8 85.9 L50.1 79.7 L51.3 73.4 L53.5 67.2 L56.6 61.3 L60.6 55.7 L65.4 50.6 L71.1 46.2 L77.5 42.6 L84.5 39.8 L92.0 38.0 L99.9 37.3 L108.0 37.7 L116.1 39.3 L124.1 42.1 L131.8 46.1 L139.0 51.3 L145.6 57.6 L151.3 64.9 L156.1 73.2 L159.7 82.3 L162.0 92.0'
    // Outer body chamber: 18 primary septa, growing with the whorl.
    const NAUTILUS_SEPTA_OUTER = [
      'M100.9 93.6 Q104.0 107.8 117.2 96.4', 'M100.3 96.8 Q98.2 112.1 115.4 105.5', 'M98.5 99.8 Q90.9 114.2 110.4 114.0',
      'M95.7 102.1 Q82.9 113.8 102.4 120.5', 'M92.0 103.4 Q75.0 110.3 92.0 124.2', 'M87.9 103.4 Q68.5 104.1 80.3 124.0',
      'M83.8 101.8 Q64.2 95.5 68.8 119.7', 'M80.3 98.8 Q63.0 85.4 58.9 111.1', 'M77.9 94.5 Q65.5 75.0 52.1 99.0',
      'M77.0 89.4 Q71.8 65.5 49.7 84.6', 'M78.0 83.9 Q81.5 58.3 52.6 69.3', 'M81.0 78.9 Q93.8 54.6 61.1 55.1',
      'M85.8 75.0 Q107.3 55.5 74.6 44.1', 'M92.0 72.8 Q120.5 61.2 92.0 38.0', 'M98.9 72.9 Q131.5 71.7 111.6 38.2',
      'M105.8 75.5 Q138.7 86.1 131.0 45.6', 'M111.7 80.6 Q140.7 103.0 147.6 59.9', 'M115.8 87.8 Q136.4 120.6 159.0 80.2',
    ]
    // Fine growth striae interleaved between the outer septa.
    // 36 distinct fine growth lines, each midway between neighbouring major septa.
    const NAUTILUS_STRIAE_OUTER = [
      'M100.9 92.8 Q105.2 106.5 117.1 94.2', 'M100.9 94.4 Q102.7 109.0 117.0 98.7', 'M100.6 96.0 Q99.8 111.2 116.2 103.3',
      'M100.0 97.6 Q96.5 112.8 114.5 107.7', 'M99.1 99.1 Q92.9 113.9 112.0 112.0', 'M97.9 100.4 Q88.9 114.4 108.7 115.8',
      'M96.5 101.6 Q84.9 114.1 104.7 119.1', 'M94.8 102.6 Q80.9 113.2 100.0 121.8', 'M93.0 103.2 Q76.9 111.5 94.8 123.6',
      'M91.0 103.5 Q73.2 109.0 89.2 124.5', 'M88.9 103.5 Q69.9 105.9 83.3 124.4', 'M86.8 103.1 Q67.1 102.2 77.4 123.3',
      'M84.8 102.3 Q65.0 97.9 71.6 121.1', 'M82.8 101.2 Q63.6 93.1 66.1 117.9', 'M81.1 99.7 Q63.0 88.0 61.1 113.6',
      'M79.5 97.8 Q63.3 82.8 56.8 108.4', 'M78.3 95.7 Q64.6 77.6 53.4 102.3', 'M77.5 93.3 Q66.8 72.5 51.1 95.6',
      'M77.1 90.7 Q69.9 67.7 49.9 88.3', 'M77.1 88.0 Q74.0 63.4 50.0 80.7', 'M77.6 85.3 Q78.8 59.8 51.4 73.1',
      'M78.6 82.6 Q84.4 57.0 54.2 65.6', 'M80.1 80.1 Q90.6 55.2 58.4 58.4', 'M82.1 77.8 Q97.1 54.4 64.0 52.0',
      'M84.5 75.8 Q103.9 54.8 70.8 46.4', 'M87.3 74.3 Q110.7 56.4 78.6 42.0', 'M90.4 73.2 Q117.3 59.3 87.4 39.0',
      'M93.7 72.6 Q123.5 63.4 96.8 37.4', 'M97.2 72.7 Q129.1 68.6 106.6 37.5', 'M100.7 73.3 Q133.7 74.9 116.5 39.4',
      'M104.2 74.6 Q137.4 82.2 126.3 43.1', 'M107.4 76.6 Q139.7 90.1 135.5 48.5', 'M110.4 79.1 Q140.7 98.6 143.8 55.7',
      'M112.9 82.2 Q140.2 107.4 151.0 64.5', 'M115.0 85.8 Q138.1 116.3 156.8 74.6', 'M116.4 89.9 Q134.4 124.8 160.7 86.0',
    ]
    // Middle whorl: 11 finer septa.
    const NAUTILUS_SEPTA_MIDDLE = [
      'M95.1 92.9 Q96.2 97.5 100.9 94.5', 'M94.4 94.6 Q92.8 99.5 98.9 99.4', 'M92.8 95.8 Q88.5 99.5 94.2 102.8',
      'M90.6 96.0 Q84.4 97.0 88.0 103.4', 'M88.4 95.0 Q82.1 92.4 81.8 100.3', 'M86.9 92.7 Q82.5 86.7 77.7 94.0',
      'M86.9 89.8 Q86.1 81.7 77.5 85.7', 'M88.5 87.0 Q92.4 79.0 82.0 77.9', 'M91.5 85.3 Q99.8 80.1 90.7 73.1',
      'M95.4 85.5 Q106.0 85.3 101.5 73.6', 'M98.9 87.8 Q108.9 93.7 111.4 80.2',
    ]
    // First coil: six tiny inner septa around the pole.
    const NAUTILUS_SEPTA_INNER = [
      'M93.1 92.6 Q93.3 94.1 95.0 93.6', 'M92.1 93.4 Q90.8 94.6 92.3 96.0', 'M90.7 93.0 Q88.6 92.5 88.2 94.8',
      'M90.1 91.3 Q89.4 89.0 86.8 90.1', 'M91.5 89.7 Q93.3 87.5 90.5 85.6', 'M93.9 90.0 Q97.3 90.4 97.4 86.5',
    ]

    // Waterspout geometry: x(t), y(t) are a tapering cone with a subtle
    // sway; each helix is x = cx + R cos φ, y = cy + R·tilt·sin φ.
    // Main streamlines wind 2.3 turns; the thin inner family counter-curls.
    const FAFRO_SPOUT_MAIN = [
      'M406.0 24.0 L401.8 29.5 L393.7 34.7 L382.2 39.6 L367.6 44.2 L350.4 48.3 L331.2 51.8 L310.7 54.9 L289.4 57.3 L267.9 59.2 L247.0 60.5 L227.2 61.3 L209.0 61.6 L192.9 61.5 L179.3 61.0 L168.4 60.3 L160.6 59.3 L155.8 58.2 L154.3 57.1 L155.8 56.1 L160.2 55.1 L167.3 54.4 L176.8 53.9 L188.3 53.8 L201.5 54.0 L215.8 54.6 L230.7 55.6 L246.0 57.0 L261.0 58.8 L275.3 61.0 L288.7 63.6 L300.6 66.5 L310.8 69.6 L319.2 73.0 L325.4 76.5 L329.5 80.1 L331.4 83.7 L331.2 87.4 L328.8 90.9 L324.6 94.4 L318.8 97.6 L311.5 100.7 L303.0 103.5 L293.7 106.1 L283.9 108.4 L273.9 110.5 L263.9 112.3 L254.4 113.8 L245.5 115.1 L237.5 116.2 L230.5 117.1 L224.7 117.9 L220.3 118.6 L217.2 119.2 L215.4 119.8 L215.0 120.4 L215.8 121.1 L217.8 121.9 L220.7 122.7 L224.5 123.7 L228.9 124.8 L233.9 126.1 L239.1 127.5 L244.3 129.0 L249.5 130.7 L254.5 132.6 L259.1 134.5 L263.3 136.6 L266.8 138.7 L269.8 140.9 L272.1 143.1 L273.8 145.3 L274.8 147.5 L275.3 149.7 L275.3 151.9 L274.9 154.0 L274.1 156.1 L273.1 158.1 L271.9 160.0 L270.7 161.8 L269.5 163.6 L268.4 165.4 L267.5 167.1 L266.7 168.7 L266.1 170.4 L265.7 172.0 L265.4 173.7', 'M386.4 35.3 L370.8 40.0 L352.5 44.1 L332.1 47.7 L310.4 50.7 L288.0 53.2 L265.4 55.0 L243.5 56.2 L222.7 56.9 L203.7 57.1 L187.0 56.9 L172.8 56.3 L161.7 55.3 L153.7 54.2 L149.0 53.0 L147.6 51.7 L149.5 50.5 L154.5 49.4 L162.3 48.6 L172.7 48.0 L185.1 47.7 L199.2 47.9 L214.6 48.5 L230.6 49.4 L246.9 50.9 L263.0 52.7 L278.3 55.0 L292.5 57.6 L305.2 60.6 L316.1 63.9 L325.0 67.4 L331.6 71.0 L335.9 74.8 L337.9 78.6 L337.5 82.4 L334.9 86.1 L330.3 89.6 L323.9 93.0 L316.0 96.2 L306.8 99.1 L296.7 101.7 L286.1 104.0 L275.2 106.1 L264.3 107.9 L253.9 109.4 L244.2 110.6 L235.4 111.6 L227.8 112.5 L221.4 113.2 L216.5 113.7 L213.0 114.3 L211.1 114.7 L210.5 115.2 L211.4 115.8 L213.5 116.4 L216.7 117.2 L220.8 118.1 L225.7 119.1 L231.1 120.3 L236.8 121.6 L242.7 123.2 L248.5 124.9 L254.0 126.7 L259.2 128.7 L263.8 130.8 L267.8 133.0 L271.2 135.2 L273.8 137.5 L275.7 139.8 L276.8 142.1 L277.3 144.4 L277.2 146.7 L276.6 148.9 L275.6 151.0 L274.3 153.1 L272.8 155.1 L271.2 157.0 L269.5 158.8 L268.0 160.6 L266.6 162.3 L265.5 163.9 L264.6 165.5 L263.9 167.1 L263.5 168.7 L263.3 170.3 L263.3 171.9 L263.4 173.5',
      'M333.0 43.6 L310.1 46.6 L286.4 49.0 L262.8 50.8 L239.8 52.0 L218.1 52.6 L198.3 52.6 L180.9 52.2 L166.2 51.5 L154.7 50.4 L146.6 49.1 L142.0 47.7 L140.9 46.2 L143.2 44.9 L148.8 43.7 L157.3 42.7 L168.5 42.0 L181.9 41.7 L197.0 41.8 L213.4 42.3 L230.5 43.3 L247.9 44.7 L265.0 46.6 L281.3 49.0 L296.4 51.7 L309.9 54.8 L321.4 58.2 L330.8 61.8 L337.8 65.6 L342.3 69.5 L344.3 73.4 L343.8 77.4 L340.9 81.2 L335.9 84.9 L329.0 88.4 L320.4 91.6 L310.5 94.6 L299.6 97.3 L288.0 99.7 L276.3 101.8 L264.6 103.5 L253.3 105.0 L242.8 106.2 L233.3 107.1 L225.0 107.9 L218.1 108.4 L212.7 108.9 L208.9 109.3 L206.8 109.6 L206.2 110.0 L207.1 110.4 L209.4 111.0 L212.8 111.6 L217.4 112.4 L222.7 113.3 L228.7 114.5 L235.0 115.8 L241.4 117.3 L247.9 119.0 L254.0 120.8 L259.8 122.8 L264.9 125.0 L269.4 127.2 L273.1 129.5 L276.0 131.9 L278.1 134.3 L279.4 136.7 L279.8 139.1 L279.6 141.5 L278.8 143.8 L277.5 146.0 L275.8 148.2 L273.9 150.2 L271.8 152.2 L269.6 154.0 L267.6 155.8 L265.7 157.5 L264.1 159.2 L262.7 160.8 L261.7 162.3 L261.0 163.9 L260.7 165.4 L260.7 166.9 L260.9 168.4 L261.3 170.0 L261.8 171.6 L262.3 173.1', 'M260.0 46.6 L236.0 47.7 L213.3 48.2 L192.7 48.1 L174.6 47.6 L159.5 46.6 L147.7 45.4 L139.5 43.9 L135.0 42.3 L134.1 40.7 L136.9 39.2 L143.0 37.9 L152.3 36.7 L164.3 36.0 L178.7 35.6 L194.8 35.6 L212.3 36.1 L230.5 37.1 L249.0 38.6 L267.1 40.5 L284.3 42.9 L300.3 45.7 L314.5 48.9 L326.7 52.5 L336.6 56.2 L343.9 60.2 L348.6 64.2 L350.6 68.3 L349.9 72.4 L346.8 76.4 L341.3 80.2 L333.8 83.8 L324.6 87.2 L313.9 90.2 L302.1 93.0 L289.8 95.4 L277.1 97.4 L264.5 99.2 L252.4 100.6 L241.1 101.7 L230.9 102.6 L222.0 103.2 L214.6 103.7 L208.8 104.0 L204.8 104.3 L202.5 104.5 L201.9 104.8 L202.9 105.1 L205.4 105.5 L209.3 106.0 L214.2 106.7 L220.1 107.5 L226.6 108.6 L233.6 109.9 L240.7 111.4 L247.8 113.1 L254.6 114.9 L260.9 117.0 L266.6 119.2 L271.6 121.5 L275.7 123.9 L278.9 126.3 L281.1 128.8 L282.4 131.4 L282.9 133.9 L282.6 136.3 L281.5 138.7 L279.8 141.0 L277.7 143.2 L275.3 145.4 L272.6 147.4 L269.9 149.3 L267.3 151.1 L264.8 152.8 L262.6 154.5 L260.7 156.1 L259.2 157.6 L258.1 159.1 L257.5 160.5 L257.3 162.0 L257.4 163.5 L257.8 164.9 L258.6 166.4 L259.5 168.0 L260.5 169.6 L261.5 171.2 L262.4 172.8',
      'M187.0 43.6 L168.3 42.9 L152.7 41.8 L140.7 40.4 L132.3 38.7 L127.9 37.0 L127.3 35.2 L130.5 33.5 L137.3 32.0 L147.3 30.8 L160.3 29.9 L175.6 29.4 L192.8 29.4 L211.3 29.9 L230.6 30.9 L250.2 32.4 L269.3 34.4 L287.5 36.9 L304.3 39.8 L319.3 43.1 L332.1 46.8 L342.4 50.7 L350.0 54.8 L354.8 59.0 L356.7 63.3 L355.9 67.5 L352.5 71.6 L346.5 75.6 L338.4 79.3 L328.4 82.7 L317.0 85.8 L304.4 88.6 L291.2 91.0 L277.6 93.1 L264.2 94.8 L251.3 96.2 L239.2 97.3 L228.3 98.0 L218.8 98.6 L210.9 98.9 L204.8 99.2 L200.5 99.3 L198.1 99.4 L197.5 99.5 L198.7 99.7 L201.6 99.9 L205.8 100.3 L211.3 100.9 L217.7 101.7 L224.9 102.7 L232.6 104.0 L240.4 105.4 L248.2 107.1 L255.6 109.0 L262.6 111.1 L268.9 113.3 L274.3 115.7 L278.8 118.2 L282.3 120.8 L284.7 123.4 L286.1 126.0 L286.5 128.6 L286.0 131.2 L284.6 133.7 L282.6 136.1 L280.0 138.4 L277.0 140.6 L273.7 142.7 L270.4 144.6 L267.1 146.5 L263.9 148.2 L261.1 149.8 L258.6 151.4 L256.5 152.9 L255.0 154.3 L253.9 155.7 L253.4 157.1 L253.3 158.5 L253.7 159.9 L254.5 161.4 L255.5 162.8 L256.8 164.3 L258.2 165.9 L259.7 167.5 L261.2 169.1 L262.5 170.8 L263.7 172.5', 'M133.6 35.3 L125.2 33.5 L120.9 31.6 L120.6 29.6 L124.3 27.8 L131.7 26.1 L142.5 24.8 L156.4 23.8 L172.7 23.3 L190.9 23.2 L210.6 23.7 L231.0 24.6 L251.5 26.2 L271.7 28.3 L290.8 30.8 L308.5 33.9 L324.1 37.3 L337.5 41.1 L348.2 45.2 L356.1 49.4 L361.0 53.8 L362.8 58.2 L361.8 62.6 L357.9 66.9 L351.5 70.9 L342.7 74.8 L332.0 78.3 L319.8 81.5 L306.3 84.3 L292.2 86.8 L277.7 88.8 L263.4 90.5 L249.7 91.8 L236.8 92.8 L225.3 93.5 L215.2 93.9 L206.9 94.2 L200.4 94.3 L196.0 94.3 L193.6 94.2 L193.1 94.2 L194.6 94.2 L197.7 94.4 L202.5 94.7 L208.5 95.2 L215.6 95.9 L223.5 96.8 L231.9 98.0 L240.5 99.5 L249.0 101.1 L257.2 103.0 L264.8 105.2 L271.7 107.5 L277.6 109.9 L282.6 112.5 L286.3 115.2 L288.9 117.9 L290.4 120.6 L290.7 123.4 L290.0 126.0 L288.3 128.6 L285.9 131.2 L282.7 133.6 L279.1 135.8 L275.2 138.0 L271.1 140.0 L267.1 141.8 L263.2 143.6 L259.6 145.2 L256.4 146.8 L253.8 148.2 L251.7 149.6 L250.1 151.0 L249.2 152.3 L248.9 153.6 L249.1 154.9 L249.8 156.3 L250.9 157.7 L252.4 159.1 L254.1 160.6 L255.9 162.1 L257.8 163.7 L259.7 165.4 L261.5 167.1 L263.1 168.8 L264.6 170.6 L265.8 172.3',
      'M114.0 24.0 L118.2 22.0 L126.3 20.2 L137.9 18.8 L152.7 17.7 L170.0 17.1 L189.3 17.0 L210.0 17.4 L231.5 18.4 L253.2 20.0 L274.3 22.1 L294.3 24.8 L312.8 28.0 L329.1 31.5 L343.0 35.5 L354.1 39.7 L362.2 44.1 L367.1 48.7 L368.9 53.2 L367.5 57.8 L363.3 62.2 L356.2 66.4 L346.8 70.3 L335.3 73.9 L322.2 77.2 L307.9 80.0 L292.8 82.5 L277.5 84.6 L262.3 86.2 L247.7 87.5 L234.1 88.4 L221.9 89.0 L211.3 89.3 L202.5 89.4 L195.8 89.3 L191.2 89.2 L188.8 89.0 L188.5 88.8 L190.3 88.7 L193.9 88.8 L199.1 89.0 L205.8 89.4 L213.6 90.0 L222.3 90.9 L231.4 92.0 L240.8 93.5 L250.2 95.1 L259.1 97.1 L267.5 99.2 L275.0 101.6 L281.5 104.2 L286.8 106.8 L290.9 109.6 L293.7 112.4 L295.2 115.3 L295.4 118.1 L294.5 120.9 L292.5 123.7 L289.6 126.3 L285.9 128.8 L281.7 131.1 L277.1 133.3 L272.2 135.4 L267.4 137.3 L262.7 139.0 L258.3 140.7 L254.4 142.2 L251.1 143.6 L248.3 144.9 L246.3 146.2 L244.9 147.5 L244.2 148.7 L244.2 149.9 L244.8 151.2 L245.9 152.5 L247.5 153.9 L249.4 155.3 L251.6 156.8 L253.9 158.3 L256.2 159.9 L258.5 161.6 L260.7 163.3 L262.6 165.1 L264.4 166.9 L265.9 168.7 L267.1 170.5 L268.2 172.3', 'M133.6 12.7 L149.2 11.5 L167.6 10.8 L188.0 10.7 L209.8 11.1 L232.4 12.2 L255.1 13.8 L277.2 16.0 L298.1 18.8 L317.4 22.0 L334.4 25.8 L348.7 29.9 L360.1 34.2 L368.4 38.8 L373.3 43.5 L374.9 48.3 L373.2 52.9 L368.4 57.5 L360.8 61.8 L350.6 65.9 L338.3 69.6 L324.3 72.9 L309.1 75.8 L293.0 78.3 L276.8 80.3 L260.7 81.9 L245.3 83.1 L230.9 83.9 L218.0 84.4 L206.9 84.6 L197.8 84.6 L190.8 84.4 L186.2 84.1 L183.8 83.8 L183.7 83.5 L185.8 83.2 L189.9 83.1 L195.7 83.2 L203.1 83.5 L211.7 84.1 L221.2 84.9 L231.2 86.0 L241.5 87.4 L251.6 89.1 L261.4 91.1 L270.5 93.3 L278.7 95.8 L285.7 98.4 L291.5 101.2 L296.0 104.0 L298.9 107.0 L300.5 110.0 L300.6 112.9 L299.5 115.9 L297.1 118.7 L293.8 121.4 L289.5 124.0 L284.6 126.4 L279.2 128.7 L273.6 130.8 L268.0 132.7 L262.5 134.5 L257.3 136.1 L252.6 137.6 L248.4 139.0 L245.0 140.3 L242.4 141.5 L240.5 142.7 L239.5 143.8 L239.2 144.9 L239.7 146.1 L240.8 147.3 L242.4 148.6 L244.5 149.9 L246.9 151.3 L249.6 152.8 L252.4 154.4 L255.1 156.0 L257.8 157.7 L260.3 159.5 L262.6 161.3 L264.5 163.1 L266.2 165.0 L267.6 166.9 L268.6 168.8 L269.5 170.7 L270.2 172.5',
      'M187.0 4.4 L209.9 4.8 L233.6 5.9 L257.3 7.6 L280.4 9.9 L302.3 12.8 L322.2 16.2 L339.8 20.0 L354.7 24.3 L366.4 28.8 L374.7 33.6 L379.6 38.4 L380.9 43.3 L378.8 48.2 L373.5 52.9 L365.2 57.3 L354.3 61.5 L341.1 65.2 L326.1 68.6 L309.9 71.6 L292.9 74.0 L275.6 76.0 L258.7 77.6 L242.4 78.7 L227.3 79.5 L213.8 79.9 L202.1 79.9 L192.6 79.8 L185.5 79.4 L180.8 79.0 L178.5 78.5 L178.7 78.1 L181.1 77.7 L185.8 77.5 L192.3 77.4 L200.4 77.6 L209.8 78.1 L220.1 78.9 L231.1 80.0 L242.3 81.4 L253.3 83.1 L263.9 85.1 L273.8 87.4 L282.7 89.9 L290.4 92.6 L296.6 95.5 L301.4 98.5 L304.6 101.6 L306.2 104.7 L306.3 107.8 L304.9 110.8 L302.2 113.8 L298.3 116.6 L293.5 119.3 L287.9 121.8 L281.8 124.1 L275.3 126.3 L268.8 128.2 L262.4 130.0 L256.4 131.6 L250.9 133.1 L246.0 134.4 L241.9 135.6 L238.6 136.8 L236.2 137.8 L234.8 138.9 L234.2 139.9 L234.5 141.0 L235.5 142.1 L237.2 143.3 L239.5 144.5 L242.2 145.9 L245.2 147.3 L248.4 148.8 L251.6 150.4 L254.8 152.1 L257.8 153.8 L260.6 155.6 L263.1 157.5 L265.2 159.4 L267.0 161.4 L268.4 163.3 L269.5 165.2 L270.2 167.2 L270.7 169.1 L271.0 171.0 L271.3 172.9', 'M260.0 1.4 L284.1 3.8 L306.7 6.7 L327.4 10.3 L345.6 14.3 L360.9 18.7 L372.8 23.4 L381.2 28.3 L385.9 33.4 L387.0 38.4 L384.5 43.4 L378.5 48.3 L369.5 52.8 L357.7 57.1 L343.6 60.9 L327.7 64.4 L310.4 67.3 L292.4 69.8 L274.2 71.8 L256.2 73.3 L239.1 74.4 L223.3 75.0 L209.1 75.3 L196.9 75.2 L187.1 74.9 L179.7 74.5 L175.0 73.9 L172.9 73.2 L173.3 72.6 L176.2 72.1 L181.4 71.7 L188.6 71.6 L197.5 71.7 L207.8 72.1 L219.1 72.9 L231.0 73.9 L243.1 75.3 L255.1 77.1 L266.7 79.1 L277.4 81.4 L287.0 84.0 L295.3 86.8 L302.0 89.8 L307.2 93.0 L310.6 96.2 L312.3 99.4 L312.2 102.6 L310.6 105.8 L307.6 108.9 L303.2 111.8 L297.8 114.6 L291.5 117.2 L284.5 119.6 L277.3 121.8 L269.9 123.7 L262.6 125.5 L255.7 127.1 L249.4 128.5 L243.7 129.8 L238.9 131.0 L235.0 132.0 L232.1 133.0 L230.2 134.0 L229.3 134.9 L229.4 135.9 L230.3 136.9 L232.1 138.0 L234.5 139.1 L237.4 140.4 L240.8 141.7 L244.4 143.2 L248.1 144.7 L251.8 146.4 L255.4 148.1 L258.7 149.9 L261.7 151.8 L264.3 153.8 L266.5 155.7 L268.3 157.7 L269.7 159.7 L270.6 161.7 L271.3 163.7 L271.6 165.7 L271.6 167.6 L271.5 169.5 L271.3 171.4 L271.2 173.2',
      'M333.0 4.4 L351.7 8.6 L367.3 13.1 L379.5 18.0 L387.9 23.1 L392.5 28.4 L393.2 33.6 L390.2 38.7 L383.6 43.7 L373.8 48.4 L361.1 52.7 L346.0 56.7 L329.0 60.2 L310.7 63.2 L291.6 65.6 L272.4 67.6 L253.5 69.1 L235.5 70.0 L218.8 70.6 L204.0 70.7 L191.4 70.5 L181.2 70.1 L173.7 69.4 L168.9 68.7 L166.9 67.9 L167.7 67.1 L171.1 66.5 L176.9 66.0 L184.8 65.8 L194.6 65.8 L205.8 66.1 L218.0 66.8 L230.9 67.8 L244.1 69.2 L257.1 71.0 L269.5 73.1 L281.1 75.5 L291.4 78.2 L300.4 81.1 L307.6 84.2 L313.1 87.4 L316.8 90.8 L318.5 94.2 L318.4 97.5 L316.6 100.8 L313.2 104.0 L308.3 107.0 L302.2 109.9 L295.2 112.6 L287.5 115.1 L279.4 117.3 L271.2 119.3 L263.0 121.1 L255.2 122.7 L248.0 124.0 L241.5 125.3 L236.0 126.3 L231.4 127.3 L228.0 128.2 L225.7 129.1 L224.5 129.9 L224.4 130.8 L225.3 131.7 L227.1 132.6 L229.7 133.7 L232.9 134.8 L236.6 136.1 L240.6 137.5 L244.8 139.0 L249.0 140.6 L253.1 142.4 L256.9 144.2 L260.5 146.1 L263.6 148.1 L266.3 150.1 L268.5 152.1 L270.1 154.2 L271.3 156.3 L272.1 158.3 L272.5 160.4 L272.5 162.4 L272.3 164.3 L271.9 166.2 L271.4 168.1 L270.8 169.9 L270.3 171.7 L269.9 173.5', 'M386.4 12.7 L394.8 18.0 L399.2 23.4 L399.5 28.8 L395.9 34.1 L388.6 39.2 L378.0 44.0 L364.3 48.4 L348.2 52.5 L330.2 56.0 L310.8 59.0 L290.6 61.5 L270.3 63.4 L250.4 64.8 L231.5 65.7 L214.1 66.1 L198.6 66.1 L185.5 65.8 L174.9 65.2 L167.2 64.4 L162.5 63.5 L160.7 62.5 L161.8 61.6 L165.7 60.8 L172.2 60.2 L180.9 59.9 L191.5 59.8 L203.7 60.1 L216.9 60.7 L230.9 61.7 L245.0 63.1 L259.0 64.9 L272.4 67.1 L284.8 69.5 L296.0 72.3 L305.6 75.3 L313.4 78.6 L319.3 81.9 L323.1 85.4 L324.9 88.9 L324.8 92.4 L322.7 95.9 L318.9 99.2 L313.5 102.3 L306.8 105.3 L299.1 108.1 L290.6 110.6 L281.7 112.8 L272.5 114.9 L263.5 116.7 L254.8 118.2 L246.7 119.6 L239.5 120.7 L233.2 121.7 L228.0 122.6 L224.1 123.4 L221.4 124.2 L219.9 124.9 L219.6 125.6 L220.4 126.4 L222.3 127.3 L225.1 128.2 L228.5 129.3 L232.6 130.5 L237.0 131.8 L241.7 133.3 L246.5 134.8 L251.1 136.6 L255.5 138.4 L259.6 140.3 L263.2 142.3 L266.3 144.4 L268.9 146.5 L270.9 148.7 L272.4 150.8 L273.3 152.9 L273.7 155.1 L273.7 157.1 L273.4 159.2 L272.9 161.1 L272.1 163.1 L271.3 164.9 L270.4 166.8 L269.6 168.5 L268.9 170.3 L268.2 172.0 L267.7 173.7',
    ]
    const FAFRO_SPOUT_BACK = [
      'M388.4 33.2 L393.6 32.8 L396.7 32.4 L398.0 31.9 L397.4 31.5 L394.9 31.2 L390.7 31.0 L384.9 30.8 L377.6 30.8 L369.0 30.9 L359.2 31.3 L348.3 31.8 L336.7 32.4 L324.4 33.3 L311.7 34.4 L298.8 35.8 L285.8 37.3 L272.9 39.0 L260.3 40.9 L248.2 43.0 L236.8 45.3 L226.1 47.8 L216.2 50.4 L207.4 53.1 L199.6 55.9 L193.0 58.8 L187.6 61.8 L183.4 64.9 L180.5 67.9 L178.7 71.0 L178.2 74.0 L178.8 77.1 L180.5 80.0 L183.2 83.0 L186.8 85.8 L191.3 88.5 L196.5 91.2 L202.3 93.7 L208.6 96.1 L215.2 98.4 L222.2 100.5 L229.2 102.6 L236.3 104.5 L243.3 106.3 L250.1 108.0 L256.6 109.5 L262.7 111.0 L268.4 112.4 L273.6 113.7 L278.1 114.9 L282.1 116.1 L285.5 117.2 L288.2 118.3 L290.2 119.4 L291.6 120.5 L292.4 121.5 L292.6 122.6 L292.2 123.7 L291.3 124.9 L290.0 126.1 L288.3 127.3 L286.2 128.6 L283.9 129.9 L281.4 131.3 L278.7 132.8 L276.0 134.3 L273.4 135.9 L270.7 137.6 L268.2 139.2 L265.9 141.0 L263.7 142.8 L261.8 144.6 L260.2 146.5 L258.8 148.4 L257.8 150.3 L257.0 152.2 L256.6 154.2 L256.4 156.1 L256.5 158.0 L256.8 160.0 L257.3 161.9 L258.0 163.8 L258.8 165.7 L259.7 167.5 L260.6 169.4 L261.5 171.2 L262.2 173.0', 'M336.5 40.4 L349.0 40.6 L359.9 40.7 L369.1 40.7 L376.6 40.5 L382.4 40.3 L386.3 40.0 L388.3 39.7 L388.6 39.5 L387.2 39.3 L384.1 39.1 L379.4 39.1 L373.3 39.1 L365.9 39.3 L357.3 39.6 L347.7 40.1 L337.2 40.8 L326.1 41.7 L314.5 42.8 L302.6 44.0 L290.6 45.5 L278.6 47.1 L266.9 48.9 L255.5 50.9 L244.6 53.1 L234.4 55.4 L224.9 57.9 L216.4 60.5 L208.7 63.2 L202.2 66.0 L196.6 68.8 L192.2 71.7 L189.0 74.6 L186.8 77.6 L185.8 80.5 L185.8 83.4 L186.8 86.3 L188.8 89.1 L191.7 91.9 L195.3 94.6 L199.7 97.1 L204.6 99.6 L210.0 102.0 L215.8 104.3 L221.8 106.4 L228.0 108.5 L234.3 110.4 L240.5 112.2 L246.6 113.9 L252.4 115.6 L258.0 117.1 L263.1 118.5 L267.8 119.9 L272.0 121.2 L275.7 122.5 L278.9 123.7 L281.5 124.9 L283.5 126.1 L285.0 127.2 L285.9 128.4 L286.3 129.6 L286.2 130.8 L285.7 132.0 L284.8 133.3 L283.6 134.6 L282.1 135.9 L280.4 137.3 L278.5 138.8 L276.5 140.3 L274.5 141.9 L272.5 143.5 L270.5 145.1 L268.7 146.8 L267.0 148.6 L265.4 150.4 L264.1 152.2 L263.0 154.0 L262.2 155.9 L261.5 157.8 L261.1 159.6 L261.0 161.5 L261.0 163.4 L261.2 165.3 L261.5 167.2 L262.0 169.0 L262.4 170.9 L262.8 172.7',
      'M264.1 43.3 L280.6 44.5 L296.3 45.5 L311.1 46.3 L324.7 46.9 L337.1 47.3 L348.0 47.6 L357.5 47.7 L365.3 47.7 L371.5 47.7 L375.9 47.6 L378.7 47.4 L379.8 47.3 L379.2 47.2 L377.1 47.1 L373.4 47.2 L368.3 47.3 L362.0 47.5 L354.5 47.9 L346.0 48.4 L336.7 49.1 L326.7 50.0 L316.1 51.0 L305.2 52.2 L294.2 53.6 L283.1 55.2 L272.1 57.0 L261.4 58.9 L251.2 60.9 L241.5 63.2 L232.5 65.5 L224.2 68.0 L216.8 70.5 L210.3 73.2 L204.8 75.9 L200.3 78.7 L196.8 81.5 L194.4 84.3 L193.0 87.1 L192.5 89.9 L193.0 92.7 L194.4 95.4 L196.6 98.1 L199.6 100.7 L203.2 103.2 L207.3 105.7 L212.0 108.0 L217.0 110.2 L222.3 112.4 L227.7 114.4 L233.2 116.3 L238.8 118.2 L244.2 119.9 L249.4 121.6 L254.4 123.2 L259.0 124.7 L263.3 126.1 L267.2 127.5 L270.6 128.8 L273.6 130.1 L276.0 131.4 L278.0 132.7 L279.5 133.9 L280.5 135.2 L281.1 136.4 L281.3 137.7 L281.1 139.0 L280.5 140.4 L279.7 141.7 L278.7 143.2 L277.5 144.6 L276.1 146.1 L274.7 147.7 L273.2 149.3 L271.8 150.9 L270.4 152.6 L269.1 154.3 L268.0 156.1 L266.9 157.9 L266.1 159.7 L265.4 161.5 L264.9 163.3 L264.6 165.2 L264.4 167.0 L264.4 168.8 L264.4 170.7 L264.5 172.5', 'M190.6 41.0 L206.6 43.4 L223.0 45.5 L239.3 47.4 L255.5 49.0 L271.2 50.4 L286.3 51.6 L300.6 52.6 L313.9 53.3 L326.0 53.9 L336.9 54.3 L346.4 54.6 L354.4 54.8 L360.9 54.9 L365.8 54.9 L369.1 54.9 L370.8 54.9 L371.0 55.0 L369.6 55.0 L366.8 55.1 L362.7 55.4 L357.3 55.7 L350.9 56.1 L343.4 56.7 L335.1 57.4 L326.1 58.2 L316.5 59.3 L306.6 60.4 L296.4 61.8 L286.2 63.3 L276.0 65.0 L266.1 66.8 L256.5 68.8 L247.3 70.9 L238.8 73.2 L230.9 75.5 L223.8 78.0 L217.5 80.5 L212.1 83.1 L207.6 85.8 L204.1 88.4 L201.5 91.2 L199.8 93.9 L199.0 96.6 L199.1 99.2 L200.0 101.9 L201.7 104.4 L204.1 107.0 L207.1 109.4 L210.6 111.8 L214.6 114.1 L219.0 116.3 L223.6 118.4 L228.4 120.4 L233.3 122.4 L238.2 124.2 L243.0 126.0 L247.7 127.6 L252.1 129.3 L256.3 130.8 L260.2 132.3 L263.7 133.7 L266.9 135.1 L269.6 136.5 L271.9 137.9 L273.8 139.2 L275.3 140.5 L276.3 141.9 L277.0 143.2 L277.4 144.6 L277.4 146.0 L277.1 147.4 L276.7 148.8 L276.0 150.3 L275.2 151.8 L274.2 153.4 L273.2 155.0 L272.2 156.6 L271.3 158.3 L270.3 160.0 L269.5 161.7 L268.7 163.5 L268.1 165.2 L267.6 167.0 L267.2 168.8 L266.9 170.6 L266.8 172.4',
      'M135.7 34.1 L147.0 37.5 L159.6 40.6 L173.1 43.6 L187.5 46.3 L202.4 48.8 L217.6 51.0 L232.9 53.0 L248.1 54.8 L263.0 56.3 L277.4 57.6 L291.1 58.7 L304.0 59.6 L315.8 60.4 L326.5 60.9 L335.9 61.4 L343.9 61.7 L350.6 62.0 L355.8 62.2 L359.4 62.3 L361.7 62.5 L362.4 62.6 L361.7 62.8 L359.7 63.0 L356.4 63.3 L351.8 63.7 L346.3 64.2 L339.7 64.8 L332.3 65.5 L324.3 66.4 L315.7 67.4 L306.6 68.6 L297.4 69.9 L288.0 71.4 L278.6 73.0 L269.4 74.8 L260.5 76.7 L252.0 78.7 L244.0 80.9 L236.6 83.1 L229.8 85.5 L223.8 87.9 L218.6 90.4 L214.3 92.9 L210.8 95.5 L208.1 98.1 L206.3 100.7 L205.3 103.3 L205.2 105.9 L205.8 108.4 L207.1 110.9 L209.1 113.3 L211.6 115.7 L214.6 118.0 L218.1 120.3 L221.8 122.4 L225.9 124.5 L230.1 126.5 L234.4 128.4 L238.8 130.3 L243.1 132.0 L247.2 133.7 L251.2 135.4 L255.0 137.0 L258.5 138.5 L261.7 140.0 L264.5 141.5 L267.0 142.9 L269.1 144.3 L270.9 145.7 L272.3 147.1 L273.3 148.5 L274.0 150.0 L274.5 151.4 L274.6 152.8 L274.6 154.3 L274.3 155.8 L273.9 157.4 L273.3 159.0 L272.7 160.6 L272.1 162.2 L271.4 163.9 L270.8 165.6 L270.2 167.3 L269.7 169.0 L269.3 170.7 L269.1 172.5', 'M114.1 24.5 L117.7 28.4 L123.1 32.3 L130.2 35.9 L138.9 39.5 L149.0 42.8 L160.3 46.0 L172.6 48.9 L185.7 51.7 L199.4 54.2 L213.5 56.5 L227.8 58.6 L242.0 60.5 L256.0 62.1 L269.6 63.6 L282.7 64.8 L294.9 65.8 L306.3 66.7 L316.7 67.5 L325.9 68.1 L333.8 68.5 L340.5 68.9 L345.8 69.3 L349.8 69.6 L352.3 69.8 L353.5 70.1 L353.4 70.4 L351.9 70.7 L349.3 71.1 L345.5 71.6 L340.8 72.2 L335.0 72.8 L328.5 73.6 L321.3 74.5 L313.6 75.5 L305.5 76.7 L297.1 78.0 L288.5 79.5 L280.0 81.0 L271.6 82.8 L263.4 84.6 L255.5 86.6 L248.1 88.6 L241.2 90.8 L235.0 93.0 L229.4 95.4 L224.5 97.7 L220.4 100.2 L217.0 102.6 L214.5 105.1 L212.7 107.6 L211.6 110.1 L211.4 112.6 L211.8 115.0 L212.8 117.4 L214.5 119.8 L216.7 122.1 L219.3 124.3 L222.3 126.5 L225.6 128.6 L229.2 130.7 L233.0 132.7 L236.8 134.6 L240.6 136.4 L244.4 138.2 L248.1 139.9 L251.7 141.6 L255.0 143.2 L258.1 144.7 L260.9 146.3 L263.4 147.8 L265.6 149.3 L267.5 150.7 L269.1 152.2 L270.3 153.7 L271.3 155.2 L272.0 156.6 L272.4 158.1 L272.6 159.7 L272.7 161.2 L272.5 162.8 L272.3 164.4 L272.0 166.0 L271.6 167.7 L271.3 169.3 L270.9 171.0 L270.8 172.7',
      'M131.6 14.8 L126.5 18.7 L123.3 22.6 L122.1 26.5 L122.9 30.3 L125.5 34.1 L129.8 37.8 L135.8 41.4 L143.3 44.9 L152.1 48.2 L162.2 51.4 L173.2 54.4 L185.1 57.1 L197.6 59.7 L210.6 62.1 L223.7 64.2 L237.0 66.2 L250.0 67.9 L262.8 69.4 L275.1 70.8 L286.7 72.0 L297.5 73.0 L307.4 73.9 L316.3 74.6 L324.0 75.2 L330.6 75.8 L335.9 76.3 L340.0 76.7 L342.8 77.1 L344.3 77.5 L344.6 77.9 L343.7 78.3 L341.6 78.8 L338.5 79.4 L334.4 80.0 L329.5 80.8 L323.8 81.6 L317.4 82.5 L310.5 83.6 L303.3 84.8 L295.7 86.1 L288.0 87.5 L280.3 89.0 L272.7 90.7 L265.3 92.5 L258.1 94.4 L251.4 96.4 L245.1 98.5 L239.4 100.6 L234.3 102.9 L229.8 105.2 L226.1 107.5 L223.0 109.9 L220.6 112.3 L219.0 114.6 L218.0 117.0 L217.7 119.4 L218.1 121.8 L219.0 124.1 L220.4 126.4 L222.4 128.6 L224.7 130.8 L227.4 132.9 L230.4 135.0 L233.5 137.0 L236.8 138.9 L240.2 140.8 L243.6 142.6 L247.0 144.4 L250.2 146.1 L253.3 147.8 L256.2 149.4 L258.9 151.0 L261.3 152.6 L263.5 154.1 L265.3 155.7 L266.9 157.2 L268.3 158.7 L269.3 160.2 L270.1 161.8 L270.7 163.3 L271.1 164.9 L271.3 166.5 L271.4 168.1 L271.4 169.7 L271.3 171.3 L271.4 173.0',
    ]
    const FAFRO_SPOUT_VEIL = 'M114.0 24.0 L115.1 21.3 L118.2 18.6 L123.5 16.0 L130.7 13.5 L139.8 11.1 L150.7 9.0 L163.2 7.1 L177.1 5.4 L192.2 4.0 L208.2 2.8 L225.1 2.0 L242.4 1.5 L260.0 1.4 L277.6 1.5 L294.9 2.0 L311.8 2.8 L327.8 4.0 L342.9 5.4 L356.8 7.1 L369.3 9.0 L380.2 11.1 L389.3 13.5 L396.5 16.0 L401.8 18.6 L404.9 21.3 L406.0 24.0 L406.0 24.0 L401.8 27.4 L397.6 30.8 L393.6 34.2 L389.6 37.5 L385.7 40.9 L381.8 44.3 L378.0 47.7 L374.2 51.1 L370.4 54.5 L366.6 57.9 L362.8 61.2 L359.0 64.6 L355.1 68.0 L351.2 71.4 L347.3 74.8 L343.2 78.2 L339.2 81.6 L335.1 85.0 L331.0 88.3 L326.9 91.7 L322.8 95.1 L318.8 98.5 L314.8 101.9 L310.9 105.3 L307.1 108.7 L303.4 112.0 L299.9 115.4 L296.6 118.8 L293.4 122.2 L290.5 125.6 L287.8 129.0 L285.4 132.4 L283.2 135.8 L281.2 139.1 L279.4 142.5 L277.8 145.9 L276.5 149.3 L275.3 152.7 L274.2 156.1 L273.4 159.5 L272.6 162.8 L272.0 166.2 L271.5 169.6 L271.4 173.0 L262.2 173.0 L260.5 169.6 L258.2 166.2 L255.6 162.8 L252.7 159.5 L249.5 156.1 L246.3 152.7 L242.9 149.3 L239.5 145.9 L236.1 142.5 L232.7 139.1 L229.4 135.8 L226.1 132.4 L222.9 129.0 L219.8 125.6 L216.8 122.2 L213.9 118.8 L211.0 115.4 L208.2 112.0 L205.5 108.7 L202.7 105.3 L200.0 101.9 L197.2 98.5 L194.4 95.1 L191.5 91.7 L188.6 88.3 L185.5 85.0 L182.4 81.6 L179.1 78.2 L175.7 74.8 L172.2 71.4 L168.5 68.0 L164.7 64.6 L160.8 61.2 L156.8 57.9 L152.7 54.5 L148.5 51.1 L144.2 47.7 L139.9 44.3 L135.6 40.9 L131.3 37.5 L126.9 34.2 L122.6 30.8 L118.3 27.4 L114.0 24.0Z'

    // Tiny odd "rain" caught around the waterspout. Positions, drift and fall
    // distances are viewBox units; the fall carries each one down and away.
    const FAFRO_THINGS = [
      {
        key: 'warm-fish', kind: 'fish-warm', x: 154, y: 92, scale: 0.68,
        style: {
          animationDelay: '-0.55s', animationDuration: '4.4s', '--drift': '-34px', '--fall': '46px',
          '--r0': '-24deg', '--r1': '-182deg', '--rest-x': '-24px', '--rest-y': '46px', '--rest-r': '-108deg',
        },
      },
      {
        key: 'ink-fish', kind: 'fish-ink', x: 333, y: 116, scale: 0.72,
        style: {
          animationDelay: '-2.35s', animationDuration: '5.2s', '--drift': '26px', '--fall': '38px',
          '--r0': '27deg', '--r1': '202deg', '--rest-x': '16px', '--rest-y': '34px', '--rest-r': '130deg',
        },
      },
      {
        key: 'warm-leaf', kind: 'leaf-warm', x: 356, y: 100, scale: 0.95,
        style: {
          animationDelay: '-1.15s', animationDuration: '5.6s', '--drift': '26px', '--fall': '34px',
          '--r0': '-58deg', '--r1': '135deg', '--rest-x': '16px', '--rest-y': '32px', '--rest-r': '36deg',
        },
      },
      {
        key: 'ink-leaf', kind: 'leaf-ink', x: 188, y: 112, scale: 0.88,
        style: {
          animationDelay: '-3.15s', animationDuration: '5.25s', '--drift': '-28px', '--fall': '42px',
          '--r0': '48deg', '--r1': '-142deg', '--rest-x': '-22px', '--rest-y': '42px', '--rest-r': '-48deg',
        },
      },
      {
        key: 'pebble', kind: 'pebble', x: 309, y: 102, scale: 0.9,
        style: {
          animationDelay: '-1.65s', animationDuration: '3.9s', '--drift': '24px', '--fall': '40px',
          '--r0': '0deg', '--r1': '0deg', '--rest-x': '16px', '--rest-y': '38px', '--rest-r': '0deg',
        },
      },
      {
        key: 'ring', kind: 'ring', x: 169, y: 102, scale: 0.9,
        style: {
          animationDelay: '-3s', animationDuration: '4.35s', '--drift': '-22px', '--fall': '38px',
          '--r0': '12deg', '--r1': '-110deg', '--rest-x': '-18px', '--rest-y': '36px', '--rest-r': '-30deg',
        },
      },
    ]

    function MonsoonArt() {
      return h('span', {
        className: 'mchat-art mchat-art--monsoon', 'aria-hidden': 'true', 'data-artwork': 'monsoon',
      }, h('svg', { viewBox: '0 0 208 64', width: 208, height: 64, fill: 'none', focusable: 'false' },
      MONSOON_GUSTS.map(gust => h(React.Fragment, { key: gust.d },
        h('path', { className: 'monsoon-gust monsoon-gust--ghost', d: gust.d }),
        h('path', {
          className: 'monsoon-gust monsoon-gust--wave', d: gust.d, pathLength: 1,
          style: { animationDelay: gust.delay },
        }))),
      MONSOON_RAIN.map(drop => h('g', {
        key: drop.x + ':' + drop.y, className: 'monsoon-rain',
        style: { animationDelay: drop.delay, animationDuration: drop.duration },
      }, h('line', { x1: drop.x, y1: drop.y, x2: drop.x - 4, y2: drop.y + 10 })))))
    }

    function NautilusArt() {
      return h('span', {
        className: 'mchat-art mchat-art--nautilus', 'aria-hidden': 'true', 'data-artwork': 'nautilus',
      }, h('svg', { viewBox: '28 28 128 128', width: 178, height: 178, fill: 'none', focusable: 'false' },
      h('g', { className: 'nautilus-float' },
        // The spiral is centred on the pole (92, 92); this shift centres its
        // bounding circle in the viewBox for a balanced sway.
        h('g', { transform: 'translate(-13.9 11.05)' },
          h('path', { className: 'nautilus-ghost', d: NAUTILUS_SPIRAL }),
          h('g', { className: 'nautilus-striae' },
            NAUTILUS_STRIAE_OUTER.map(d => h('path', { key: d, d }))),
          h('g', { className: 'nautilus-chambers nautilus-chambers--inner' },
            NAUTILUS_SEPTA_INNER.map(d => h('path', { key: d, d }))),
          h('g', { className: 'nautilus-chambers nautilus-chambers--middle' },
            NAUTILUS_SEPTA_MIDDLE.map(d => h('path', { key: d, d }))),
          h('g', { className: 'nautilus-chambers nautilus-chambers--outer' },
            NAUTILUS_SEPTA_OUTER.map(d => h('path', { key: d, d }))),
          h('path', { className: 'nautilus-trace', d: NAUTILUS_SPIRAL, pathLength: 1 }),
          h('circle', { className: 'nautilus-pearl', cx: 95.1, cy: 92, r: 3.1, fill: ACCENT })))))
    }

    function fafroShape(kind) {
      if (kind === 'fish-warm' || kind === 'fish-ink') {
        const warm = kind === 'fish-warm'
        return [
          h('path', { key: 'body', d: 'M-9 0C-5-4.2 1-4.2 4.8 0C1 4.2-5 4.2-9 0Z' }),
          h('path', { key: 'tail', d: 'M4.6 0L10-4L9 0L10 4Z' }),
          h('circle', {
            key: 'eye', className: warm ? 'fafro-fish-eye--warm' : 'fafro-fish-eye--ink',
            cx: -5.25, cy: -0.95, r: 0.66,
          }),
        ]
      }
      if (kind === 'leaf-warm' || kind === 'leaf-ink') {
        return [
          h('path', { key: 'blade', d: 'M0-6C4-3.2 4.4 1.5 0 6C-4.4 1.5-4-3.2 0-6Z' }),
          h('path', { key: 'vein', className: 'fafro-leaf-vein', d: 'M0-3.2V4.4' }),
        ]
      }
      if (kind === 'pebble') return [h('circle', { key: 'pebble', cx: 0, cy: 0, r: 1.8 })]
      return [h('ellipse', { key: 'ring', cx: 0, cy: 0, rx: 2.35, ry: 1.25 })]
    }

    const FAFRO_CLASS = {
      'fish-warm': 'fafro-fish fafro-fish--warm',
      'fish-ink': 'fafro-fish fafro-fish--ink',
      'leaf-warm': 'fafro-leaf fafro-leaf--warm',
      'leaf-ink': 'fafro-leaf',
      pebble: 'fafro-pebble',
      ring: 'fafro-ring',
    }

    const FAFRO_SPLASH = [
      { rx: 134, ry: 15, cx: 266, cy: 177, delay: '-1.6s', duration: '5.4s', ink: true },
      { rx: 78, ry: 10, cx: 266, cy: 176, delay: '0s', duration: '4.8s', ink: false },
      { rx: 42, ry: 6.5, cx: 266, cy: 175, delay: '-2.4s', duration: '4.8s', ink: false },
      { rx: 22, ry: 4.2, cx: 266, cy: 174.5, delay: '-1.2s', duration: '4.8s', ink: true },
    ]
    const FAFRO_SPRAY = [
      { cx: 225, cy: 171, r: 1.4, sx: '-18px', sy: '-18px', delay: '0s', duration: '3.5s' },
      { cx: 233, cy: 168, r: 1.1, sx: '-10px', sy: '-24px', delay: '-1s', duration: '3.9s' },
      { cx: 288, cy: 169, r: 1.5, sx: '14px', sy: '-22px', delay: '-0.5s', duration: '3.7s' },
      { cx: 300, cy: 171, r: 1.0, sx: '22px', sy: '-15px', delay: '-1.8s', duration: '3.2s' },
      { cx: 246, cy: 169, r: 1.0, sx: '-5px', sy: '-28px', delay: '-2.2s', duration: '3.8s' },
      { cx: 278, cy: 167, r: 1.2, sx: '6px', sy: '-20px', delay: '-2.8s', duration: '3.6s' },
    ]

    function FafrotskiesArt() {
      return h('span', {
        className: 'mchat-art mchat-art--fafrotskies', 'aria-hidden': 'true', 'data-artwork': 'fafrotskies',
      }, h('svg', { viewBox: '0 0 520 208', width: 520, height: 208, fill: 'none', focusable: 'false' },
      h('defs', null,
        h('linearGradient', { id: 'fafro-spout-wash', x1: '0', y1: '0', x2: '0', y2: '1' },
          h('stop', { offset: '0%', className: 'fafro-spout-top' }),
          h('stop', { offset: '56%', className: 'fafro-spout-mid' }),
          h('stop', { offset: '100%', className: 'fafro-spout-base' }))),
      // Tiny odd rain sits behind the veil, so items born inside the funnel
      // are gradually revealed as they drift out through its lower swirl.
      FAFRO_THINGS.map(thing => h('g', {
        key: thing.key, transform: 'translate(' + thing.x + ' ' + thing.y + ') scale(' + thing.scale + ')',
      }, h('g', { className: 'fafro-thing ' + FAFRO_CLASS[thing.kind], style: thing.style }, fafroShape(thing.kind)))),
      h('g', { className: 'fafro-spout' },
        h('path', { className: 'fafro-spout-veil', d: FAFRO_SPOUT_VEIL }),
        h('g', { className: 'fafro-streams' },
          FAFRO_SPOUT_BACK.map((d, i) => h('path', { key: 'back:' + i, className: 'fafro-stream fafro-stream--back', d })),
          FAFRO_SPOUT_MAIN.map((d, i) => h('path', {
            key: 'main:' + i, className: 'fafro-stream ' + (i % 2 === 0 ? 'fafro-stream--near' : 'fafro-stream--ink'), d,
          }))),
        // Sky-blue currents travel down four of the main helices.
        [0, 3, 6, 9].map((index, i) => h('path', {
          key: 'flow:' + index, className: 'fafro-current', d: FAFRO_SPOUT_MAIN[index], pathLength: 1,
          style: { animationDelay: ['0s', '-1.2s', '-2.4s', '-3.6s'][i] },
        })),
        h('g', { className: 'fafro-splash' },
          FAFRO_SPLASH.map(ring => h('ellipse', {
            key: ring.rx, className: 'fafro-ripple' + (ring.ink ? ' fafro-ripple--ink' : ''),
            cx: ring.cx, cy: ring.cy, rx: ring.rx, ry: ring.ry,
            style: { animationDelay: ring.delay, animationDuration: ring.duration },
          }))),
        h('g', { className: 'fafro-spray' },
          FAFRO_SPRAY.map(drop => h('circle', {
            key: drop.cx, cx: drop.cx, cy: drop.cy, r: drop.r,
            style: {
              animationDelay: drop.delay, animationDuration: drop.duration, '--sx': drop.sx, '--sy': drop.sy,
            },
          }))))))
    }

    function Artwork({ kind }) {
      if (kind === 'monsoon') return h(MonsoonArt)
      if (kind === 'nautilus') return h(NautilusArt)
      return h(FafrotskiesArt)
    }

    /**
     * One timer armed for the next boundary only — never an interval. Focus
     * and tab visibility refresh the reading after sleep or a clock change.
     */
    function useLocalGreetingClock() {
      const [now, setNow] = React.useState(() => new Date())

      React.useEffect(() => {
        let timer = null
        let active = true

        const refresh = () => {
          if (!active) return
          const current = new Date()
          setNow(current)
          schedule(current)
        }
        const schedule = (current) => {
          if (!active) return
          if (timer !== null) clearTimeout(timer)
          const delay = Math.max(50, nextGreetingChangeAt(current) - current.getTime())
          timer = setTimeout(refresh, delay)
        }
        const onFocus = () => { refresh() }
        const onVisibility = () => {
          if (document.visibilityState === 'visible') refresh()
        }

        schedule(now)
        window.addEventListener('focus', onFocus)
        document.addEventListener('visibilitychange', onVisibility)
        return () => {
          active = false
          if (timer !== null) clearTimeout(timer)
          window.removeEventListener('focus', onFocus)
          document.removeEventListener('visibilitychange', onVisibility)
        }
      }, [])

      return now
    }

    return {
      inject: ['locale', 'slots'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: DICT.zh, en: DICT.en }), `${NS}: greeting dictionaries`)

        ctx.effect(() => {
          const style = document.createElement('style')
          style.dataset.dshMinimalChat = 'theme'
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'minimal-chat: quiet stylesheet')

        function HeroGreeting(props) {
          const t = typeof props.t === 'function'
            ? props.t
            : key => ctx.locale.bind(NS)(key)
          const now = useLocalGreetingClock()
          // Chosen once for this mount: a greeting boundary or focus refresh
          // never reshuffles the drawing; a fresh blank chat draws again.
          const [artwork] = React.useState(pickArtwork)
          return h(React.Fragment, null,
            h(Artwork, { kind: artwork }),
            h('span', { className: 'mchat-greeting', role: 'status' }, t(greetingKeyOf(now))))
        }

        ctx.slots.inject('conversation.hero.brand.mark', () => ctx.slots.register({
          name: 'conversation.hero.brand.mark',
          id: 'minimal-chat-mark',
          locale: NS,
        }, HeroGreeting))
      },
    }
  },
})
