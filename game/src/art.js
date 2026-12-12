// art.js — every picture in Saltspire is drawn here as inline SVG: the
// drowned creatures, the Lantern Keeper, room glyphs, relic glyphs and
// intent icons. No image files, no network, legible at screenshot size.

const GLYPH_PATHS = {
  swords: 'M6 3 L18 15 M18 3 L6 15 M4 14 L7 17 M20 14 L17 17 M5 19 L7 17 M19 19 L17 17',
  skull: 'M12 4 a7 7 0 1 1 -4 12.7 V20 h8 v-3.3 A7 7 0 0 0 12 4 Z M9 12 h.1 M15 12 h.1 M10 20 v-2 M14 20 v-2',
  campfire: 'M12 3 c2 4 6 6 6 10 a6 6 0 1 1 -12 0 c0-4 4-6 6-10 Z M4 21 L20 17 M4 17 L20 21',
  coin: 'M12 4 a8 8 0 1 0 0 16 a8 8 0 0 0 0-16 Z M12 8 v8 M9.5 10.2 c.6-1 4.4-1 4.4.8 0 2-4.8 1.2-4.8 3 0 1.8 3.8 1.8 4.4.8',
  question: 'M9 9 a3 3 0 1 1 4.6 2.3 c-1 .5-1.6 1-1.6 2.7 M12 18 h.1',
  chest: 'M4 10 h16 v9 H4 Z M4 10 a8 5 0 0 1 16 0 M12 10 v4 M10 14 h4 v3 h-4 Z',
  bell: 'M12 4 a6 6 0 0 1 6 6 c0 4 1.5 5.5 2.5 6.5 h-17 C4.5 15.5 6 14 6 10 a6 6 0 0 1 6-6 Z M10 20 a2 2 0 0 0 4 0',
  compass: 'M12 4 a8 8 0 1 0 0 16 a8 8 0 0 0 0-16 Z M15 9 L13 13 L9 15 L11 11 Z',
  heart: 'M12 20 C6 16 4 12.5 4 9.5 A4.5 4.5 0 0 1 12 7 a4.5 4.5 0 0 1 8 2.5 c0 3-2 6.5-8 10.5 Z',
  flame: 'M12 3 c1.5 4.5 6 6.5 6 11 a6 6 0 1 1 -12 0 c0-3 2-4.5 3-7 .8 1.6 1.8 2.4 3 3-.6-2.4-.4-4.8 0-7 Z',
  feather: 'M19 4 C11 5 6 10 5 18 L4 20 M19 4 c1 8-4 13-12 14 M5 18 C8 13 12 9 17 6',
  anchor: 'M12 4 v13 M12 4 a2 2 0 1 0 0 .1 M6 12 H3 a9 9 0 0 0 18 0 h-3 M6 12 l-1.5 3 M6 12 l3-1 M18 12 l1.5 3 M18 12 l-3-1',
  jar: 'M8 4 h8 M9 4 c0 3-2 4-2 7 v6 a3 3 0 0 0 3 3 h4 a3 3 0 0 0 3-3 v-6 c0-3-2-4-2-7 M12 10 l-1.5 3 h3 L12 16',
  pearl: 'M12 5 a7 7 0 1 0 0 14 a7 7 0 0 0 0-14 Z M9 9.5 a3.5 3.5 0 0 1 3-2',
  shield: 'M12 3 L20 6 v6 c0 5-3.5 7.5-8 9 C7.5 19.5 4 17 4 12 V6 Z',
  sword: 'M5 19 L15 9 M14 4 l6 6-3 1-4-4 Z M5 15 l4 4 M3 21 l2-2',
  buff: 'M12 20 V7 M6 12 l6-6 6 6',
  hex: 'M12 4 l7 12 H5 Z M12 10 v3 M12 16 h.1',
  poison: 'M10 3 h4 M11 3 v5 l-4 8 a3 3 0 0 0 2.7 4.5 h4.6 A3 3 0 0 0 17 16 l-4-8 V3 M8.5 15 h7',
  summon: 'M12 5 v14 M5 12 h14 M7 7 l10 10 M17 7 L7 17',
  star: 'M12 3 l2.7 5.6 6.1.8-4.5 4.2 1.2 6L12 16.7 6.5 19.6l1.2-6L3.2 9.4l6.1-.8 Z',
  wave: 'M3 9 c3-3 6-3 9 0 s6 3 9 0 M3 15 c3-3 6-3 9 0 s6 3 9 0',
  eye: 'M3 12 C6 6 18 6 21 12 C18 18 6 18 3 12 Z M12 12 a3 3 0 1 0 0 .1',
  deck: 'M7 4 h11 v16 H7 Z M4 7 v13 h11',
  discard: 'M6 5 h12 l-1 15 H7 Z M4 5 h16 M10 10 v6 M14 10 v6',
  exhaust: 'M12 4 c3 5 7 7 7 11 a7 7 0 1 1 -14 0 c0-4 4-6 7-11 Z M9 21 h6',
};

function glyphSvg(name, size = 22, className = 'glyph') {
  const path = GLYPH_PATHS[name] || GLYPH_PATHS.star;
  return `<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

// Creature silhouettes: one body plan per kind, tinted by the enemy hue,
// with glowing eyes so intents and faces read even in a small screenshot.
const CREATURE_BODIES = {
  gull: '<path d="M50 30 Q30 8 8 16 Q26 30 34 44 Q20 46 14 60 Q34 62 44 54 L44 78 L56 78 L56 54 Q66 62 86 60 Q80 46 66 44 Q74 30 92 16 Q70 8 50 30Z"/><path d="M44 40 L56 40 L50 52Z" fill="#f2b04a"/>',
  brute: '<path d="M28 84 L24 44 Q24 20 50 18 Q76 20 76 44 L72 84Z"/><circle cx="34" cy="34" r="6"/><circle cx="66" cy="30" r="7"/><circle cx="50" cy="24" r="5"/><path d="M18 60 Q6 56 8 42 Q20 44 24 54Z"/><path d="M82 60 Q94 56 92 42 Q80 44 76 54Z"/>',
  wraith: '<path d="M50 10 Q74 12 76 40 L80 84 L66 72 L56 86 L46 72 L34 86 L24 72 L20 84 L24 40 Q26 12 50 10Z"/><path d="M38 52 Q50 60 62 52 L60 64 Q50 70 40 64Z" fill="rgba(0,0,0,.45)"/>',
  eel: '<path d="M14 70 Q14 34 44 26 Q78 18 84 40 Q88 58 66 60 Q48 62 50 48 Q52 38 64 40 L60 30 Q34 30 30 52 Q28 70 40 78 L24 86 Q14 82 14 70Z"/><path d="M78 34 L92 26 L86 42Z"/>',
  witch: '<path d="M50 8 L72 40 L28 40Z"/><path d="M34 44 Q50 36 66 44 L74 86 L26 86Z"/><path d="M66 50 Q86 44 90 30 Q78 30 70 40Z"/><circle cx="88" cy="28" r="5" fill="#ffe9a8"/>',
  crab: '<ellipse cx="50" cy="56" rx="30" ry="22"/><circle cx="16" cy="34" r="13"/><circle cx="84" cy="34" r="13"/><path d="M24 72 L10 86 M36 76 L28 90 M64 76 L72 90 M76 72 L90 86" stroke-width="5" fill="none"/><path d="M42 38 L40 26 M58 38 L60 26" stroke-width="4" fill="none"/>',
  kelp: '<path d="M30 88 Q22 50 34 22 Q40 44 44 60 Q46 30 58 12 Q62 40 60 62 Q68 38 78 26 Q76 58 70 88Z"/><circle cx="44" cy="48" r="4" fill="rgba(0,0,0,.4)"/><circle cx="60" cy="56" r="3" fill="rgba(0,0,0,.4)"/>',
  moth: '<ellipse cx="26" cy="40" rx="22" ry="14" transform="rotate(-28 26 40)"/><ellipse cx="74" cy="40" rx="22" ry="14" transform="rotate(28 74 40)"/><ellipse cx="30" cy="66" rx="16" ry="10" transform="rotate(24 30 66)"/><ellipse cx="70" cy="66" rx="16" ry="10" transform="rotate(-24 70 66)"/><ellipse cx="50" cy="52" rx="9" ry="26"/><path d="M46 28 Q38 14 28 12 M54 28 Q62 14 72 12" stroke-width="3.5" fill="none"/>',
  revenant: '<path d="M50 12 Q72 14 72 38 L76 86 L62 74 L52 88 L42 74 L28 86 L28 38 Q28 14 50 12Z"/><path d="M28 46 Q10 50 8 66 Q22 64 30 56Z"/><path d="M72 46 Q90 50 92 66 Q78 64 70 56Z"/><path d="M40 34 h20 l-4 10 h-12Z" fill="rgba(0,0,0,.5)"/>',
  rat: '<ellipse cx="48" cy="60" rx="30" ry="20"/><path d="M74 52 L94 60 L74 68Z"/><circle cx="66" cy="42" r="8"/><path d="M20 66 Q4 70 4 84 Q16 82 24 74Z"/><path d="M34 78 v8 M62 78 v8" stroke-width="5" fill="none"/>',
  captain: '<path d="M28 30 Q50 14 72 30 L76 38 L24 38Z"/><path d="M34 42 Q50 36 66 42 L72 88 L28 88Z"/><path d="M66 48 L92 30 L88 48 L70 60Z"/><path d="M40 58 h20 M40 68 h20" stroke="rgba(0,0,0,.4)" stroke-width="4"/>',
  keeper: '<path d="M34 88 L38 40 Q50 30 62 40 L66 88Z"/><circle cx="50" cy="26" r="13"/><path d="M64 52 L84 46 L84 66 L64 62Z"/><rect x="76" y="50" width="6" height="10" fill="#ffe9a8"/>',
  mother: '<path d="M50 6 Q82 10 84 44 Q84 62 92 72 L8 72 Q16 62 16 44 Q18 10 50 6Z"/><path d="M38 72 a12 10 0 0 0 24 0Z"/><path d="M16 50 Q2 58 6 76 Q18 70 22 60Z"/><path d="M84 50 Q98 58 94 76 Q82 70 78 60Z"/><path d="M30 30 Q50 20 70 30" stroke="rgba(255,255,255,.5)" stroke-width="4" fill="none"/>',
};

function creatureSvg(kind, hue, size = 150) {
  const body = CREATURE_BODIES[kind] || CREATURE_BODIES.wraith;
  const eyeY = kind === 'crab' ? 24 : kind === 'rat' ? 56 : kind === 'eel' ? 36 : 36;
  const eyes = kind === 'kelp' || kind === 'mother'
    ? `<circle cx="40" cy="${kind === 'mother' ? 42 : 34}" r="4.5" fill="#ffe9a8"/><circle cx="60" cy="${kind === 'mother' ? 42 : 34}" r="4.5" fill="#ffe9a8"/>`
    : `<circle cx="42" cy="${eyeY}" r="4" fill="#ffe9a8"/><circle cx="58" cy="${eyeY}" r="4" fill="#ffe9a8"/>`;
  return `<svg class="creature" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="90" rx="34" ry="6" fill="rgba(0,0,0,.35)"/>
    <g fill="${hue}" stroke="rgba(0,0,0,.35)" stroke-width="2">${body}</g>${eyes}</svg>`;
}

function keeperSvg(size = 170) {
  return `<svg class="creature keeper" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="46" cy="92" rx="30" ry="6" fill="rgba(0,0,0,.4)"/>
    <path d="M30 90 L34 42 Q46 32 58 42 L62 90Z" fill="#2e6f79" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
    <path d="M34 62 Q46 56 58 62 L60 90 L32 90Z" fill="#24555e"/>
    <circle cx="46" cy="27" r="13" fill="#e8c39a" stroke="rgba(0,0,0,.3)" stroke-width="2"/>
    <path d="M30 24 Q46 6 62 24 L66 28 L26 28Z" fill="#173f47"/>
    <circle cx="42" cy="27" r="2.2" fill="#20303a"/><circle cx="51" cy="27" r="2.2" fill="#20303a"/>
    <path d="M58 50 L76 44" stroke="#e8c39a" stroke-width="6" stroke-linecap="round"/>
    <g><rect x="72" y="40" width="18" height="24" rx="3" fill="#173f47" stroke="#f2b04a" stroke-width="2.5"/>
    <path d="M81 46 c3 4 5 6 5 9 a5 5 0 1 1 -10 0 c0-3 2-5 5-9Z" fill="#ffc65c"/>
    <path d="M76 40 Q81 32 86 40" fill="none" stroke="#f2b04a" stroke-width="2.5"/></g>
    <circle cx="81" cy="54" r="17" fill="rgba(255,198,92,.18)"/>
  </svg>`;
}

function spireSvg(width = 520, height = 460) {
  return `<svg class="spire-art" width="${width}" height="${height}" viewBox="0 0 520 460" aria-hidden="true">
    <circle cx="420" cy="80" r="42" fill="#f4e3b2" opacity=".9"/>
    <circle cx="420" cy="80" r="66" fill="#f4e3b2" opacity=".14"/>
    <path d="M210 460 L238 130 L282 130 L310 460Z" fill="#12333d"/>
    <path d="M226 300 h68 M232 230 h56 M238 168 h44" stroke="#1d4a57" stroke-width="7"/>
    <rect x="230" y="86" width="60" height="48" rx="6" fill="#173f47" stroke="#f2b04a" stroke-width="3"/>
    <path d="M260 94 c9 12 14 18 14 27 a14 14 0 1 1 -28 0 c0-9 5-15 14-27Z" fill="#ffc65c"/>
    <circle cx="260" cy="116" r="52" fill="rgba(255,198,92,.16)"/>
    <path d="M222 86 L260 52 L298 86Z" fill="#0d2830"/>
    <g fill="#ffd98a"><rect x="250" y="196" width="12" height="16" rx="5"/><rect x="262" y="262" width="12" height="16" rx="5"/><rect x="246" y="332" width="12" height="16" rx="5"/></g>
    <path d="M0 428 Q60 408 120 428 T240 428 T360 428 T520 428 L520 460 L0 460Z" fill="#0a2a3a"/>
    <path d="M0 444 Q70 428 140 444 T280 444 T420 444 T520 444" fill="none" stroke="#2e7f96" stroke-width="4" opacity=".7"/>
    <path d="M96 150 q10-10 22 0 q12-10 22 0 M356 196 q8-8 18 0 q10-8 18 0" fill="none" stroke="#9fd8e8" stroke-width="3.5" stroke-linecap="round"/>
  </svg>`;
}
