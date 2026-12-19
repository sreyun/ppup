// 人物、怪物、战斗场景与配图(SVG,不依赖外部图片,离线可用)。
// 立绘与战斗角色共用同一套造型设定,但战斗角色是完整的站姿全身像,带职业武器与披风。
let UID = 0;
const uidOf = (prefix) => `${prefix}${++UID}`;

function shade(hex, amt) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + amt)));
  return `#${[f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

const LOOKS = {
  tutor: { skin: '#f2c7a3', hair: '#2c2935', outfit: '#2c3857', accent: '#e2b33c', hairStyle: 'short', glasses: true, adult: true },
  star: { skin: '#f9d5b8', hair: '#5a3a28', outfit: '#3c78d8', accent: '#ffd34d', hairStyle: 'kid', badge: true },
  sword: { skin: '#f5cfb2', hair: '#c8322f', outfit: '#1f2a44', accent: '#d9e1ec', hairStyle: 'ponytail', armor: true, cape: '#b92b2b' },
  shield: { skin: '#ebc29d', hair: '#3d2e24', outfit: '#647187', accent: '#cfd8e4', hairStyle: 'short', armor: true, cape: '#3b5bdb' },
  medic: { skin: '#f8d8c0', hair: '#4b3527', outfit: '#e9e4d2', accent: '#43a86b', hairStyle: 'bob', cape: '#2f8f62' },
  mage: { skin: '#f7d6be', hair: '#312e81', outfit: '#312e81', accent: '#fde047', hairStyle: 'bob', cape: '#4f46e5' },
  bard: { skin: '#f8d7bf', hair: '#3b2820', outfit: '#0f766e', accent: '#f9a8d4', hairStyle: 'ponytail', cape: '#14b8a6' },
};

// 表情:眉毛路径、嘴型、眼睛状态与装饰
const moods = {
  happy: { brow: ['M-18 -7 Q-12 -10 -6 -7', 'M6 -7 Q12 -10 18 -7'], mouth: 'M-9 4 Q0 13 9 4', eyes: 'open' },
  encourage: { brow: ['M-18 -8 Q-12 -11 -6 -8', 'M6 -8 Q12 -11 18 -8'], mouth: 'M-8 5 Q0 11 8 5', eyes: 'open' },
  think: { brow: ['M-18 -8 Q-12 -10 -6 -9', 'M6 -6 Q12 -8 18 -10'], mouth: 'M-6 8 Q0 6 6 8', eyes: 'open' },
  surprise: { brow: ['M-18 -12 Q-12 -16 -6 -12', 'M6 -12 Q12 -16 18 -12'], mouth: 'M-4 7 Q0 17 4 7 Q0 3 -4 7', eyes: 'wide' },
  worry: { brow: ['M-18 -5 Q-12 -9 -6 -11', 'M6 -11 Q12 -9 18 -5'], mouth: 'M-8 10 Q0 4 8 10', eyes: 'open' },
  proud: { brow: ['M-18 -8 Q-12 -11 -6 -8', 'M6 -8 Q12 -11 18 -8'], mouth: 'M-10 3 Q0 14 10 3', eyes: 'open' },
  playful: { brow: ['M-18 -9 Q-12 -12 -6 -8', 'M6 -8 Q12 -11 18 -8'], mouth: 'M-9 4 Q1 14 10 2', eyes: 'open' },
  serious: { brow: ['M-18 -8 L-6 -8', 'M6 -8 L18 -8'], mouth: 'M-7 8 L7 8', eyes: 'open' },
};

function hairBackFor(L) {
  if (L.hairStyle === 'ponytail')
    return `<path d="M-20 -26 C-42 -34 -62 -6 -56 28 C-52 52 -40 62 -30 68 C-36 44 -34 22 -24 4 Z" fill="${L.hair}"/><path d="M-48 6 C-52 24 -46 44 -36 56" stroke="${shade(L.hair, 34)}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`;
  if (L.hairStyle === 'bob')
    return `<path d="M-36 0 C-42 -36 -22 -50 0 -50 C22 -50 42 -36 36 0 L39 38 C36 46 28 45 25 36 L-25 36 C-28 45 -36 46 -39 38 Z" fill="${L.hair}"/>`;
  if (L.hairStyle === 'kid') return `<path d="M-34 -2 C-40 -36 -14 -52 6 -48 C26 -48 40 -32 36 -2 Z" fill="${L.hair}"/>`;
  return '';
}

function hairFrontFor(L) {
  if (L.hairStyle === 'short')
    return `<path d="M-32 -2 C-35 -34 -16 -48 4 -46 C23 -46 35 -31 33 -5 C27 -19 17 -27 7 -29 C-2 -18 -16 -10 -32 -2 Z" fill="${L.hair}"/>
      <path d="M5 -45 C0 -36 -5 -30 -8 -24" stroke="${shade(L.hair, 42)}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".65"/>
      ${L.glasses ? `<path d="M-33 -8 C-36 -30 -24 -42 -10 -44" stroke="#8b8fa3" stroke-width="1.5" fill="none" opacity=".65"/>` : ''}`;
  if (L.hairStyle === 'kid')
    return `<path d="M-34 -2 C-37 -35 -13 -50 6 -47 C24 -47 37 -33 34 -5 C29 -17 23 -22 16 -26 L11 -13 L5 -26 L-2 -13 L-8 -25 C-16 -18 -24 -11 -34 -2 Z" fill="${L.hair}"/>
      <path d="M-2 -46 C4 -42 8 -38 10 -34" stroke="${shade(L.hair, 44)}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".6"/>
      <g transform="translate(24,-27) rotate(-14)"><path d="M0 -9 L2.6 -3 8.6 -2.2 4 2 5.2 8 0 5 -5.2 8 -4 2 -8.6 -2.2 -2.6 -3 Z" fill="${L.accent}" stroke="#d99a00" stroke-width="1.2"/></g>`;
  if (L.hairStyle === 'ponytail')
    return `<path d="M-32 -2 C-35 -35 -15 -49 4 -47 C24 -47 36 -32 33 -4 C27 -18 18 -26 8 -28 C0 -18 -14 -10 -32 -2 Z" fill="${L.hair}"/>
      <path d="M-33 -10 C-14 -20 12 -22 33 -12" stroke="${L.accent}" stroke-width="4" fill="none"/>
      <circle cx="4" cy="-18" r="4" fill="#ffd34d" stroke="#b8860b" stroke-width="1.2"/>`;
  if (L.hairStyle === 'bob')
    return `<path d="M-33 -1 C-36 -35 -15 -48 2 -46 C23 -46 36 -32 33 -3 L26 1 C22 -11 16 -17 8 -19 C0 -11 -11 -8 -26 -9 Z" fill="${L.hair}"/>
      <path d="M10 -45 C4 -36 -2 -30 -6 -24" stroke="${shade(L.hair, 40)}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>
      <g transform="translate(27,-25) rotate(28)"><path d="M0 8 C-8 -2 -6 -12 0 -16 C6 -12 8 -2 0 8 Z" fill="${L.accent}" stroke="#1f7a52" stroke-width="1.2"/><path d="M0 -14 L0 6" stroke="#1f7a52" stroke-width="1.2"/></g>`;
  return '';
}

function outfitFor(L, outfit) {
  const id = uidOf('g');
  const dark = shade(outfit, -26);
  const light = shade(outfit, 26);
  const collar =
    L !== LOOKS.tutor && L !== LOOKS.star && L !== LOOKS.shield
      ? ''
      : '';
  let base = `<path d="M-55 146 C-55 106 -38 82 -18 76 L18 76 C38 82 55 106 55 146 Z" fill="url(#${id})"/>`;
  let extra = '';
  if (L === LOOKS.tutor) {
    extra = `<path d="M-18 76 L0 104 L18 76 L8 74 L0 92 L-8 74 Z" fill="#f6f4ee"/>
      <path d="M-4 92 L4 92 L6 132 L0 140 L-6 132 Z" fill="${L.accent}"/>
      <path d="M-26 80 L-12 78 L-4 112 L-20 104 Z M26 80 L12 78 L4 112 L20 104 Z" fill="${shade(outfit, -22)}"/>
      <circle cx="0" cy="126" r="2.2" fill="${shade(L.accent, 40)}"/>
      <path d="M22 112 h14 v10 h-14 z" fill="#f6f4ee" opacity=".35"/>`;
  } else if (L === LOOKS.star) {
    extra = `<path d="M-30 78 C-22 92 -8 94 0 86 C8 94 22 92 30 78 L24 74 C16 84 8 84 0 78 C-8 84 -16 84 -24 74 Z" fill="${shade(outfit, 18)}"/>
      <path d="M-12 88 L-14 118 M12 88 L14 118" stroke="${L.accent}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="-14" cy="120" r="3" fill="${L.accent}"/><circle cx="14" cy="120" r="3" fill="${L.accent}"/>
      <path d="M-18 112 h36 v20 a6 6 0 0 1 -6 6 h-24 a6 6 0 0 1 -6 -6 z" fill="${shade(outfit, 12)}" opacity=".8"/>
      <g transform="translate(26,108) scale(.85)"><path d="M0 -9 L2.6 -3 8.6 -2.2 4 2 5.2 8 0 5 -5.2 8 -4 2 -8.6 -2.2 -2.6 -3 Z" fill="${L.accent}" stroke="#d99a00" stroke-width="1.2"/></g>`;
  } else if (L === LOOKS.sword) {
    extra = `<path d="M-50 100 C-32 92 -18 92 -10 100 L-14 122 C-26 116 -38 116 -48 122 Z M50 100 C32 92 18 92 10 100 L14 122 C26 116 38 116 48 122 Z" fill="${L.accent}" stroke="${shade(L.accent, -40)}" stroke-width="1.5"/>
      <path d="M-26 108 C-12 102 12 102 26 108 L22 142 C12 148 -12 148 -22 142 Z" fill="${shade(outfit, 14)}" stroke="${shade(L.accent, -30)}" stroke-width="1.8"/>
      <path d="M0 110 L5 120 L0 132 L-5 120 Z" fill="#e8b33a"/>
      <path d="M-36 96 C-22 86 -8 86 0 92 C8 86 22 86 36 96" stroke="${L.cape}" stroke-width="5" fill="none" opacity=".9"/>`;
  } else if (L === LOOKS.shield) {
    extra = `<path d="M-52 98 C-34 88 -18 90 -8 100 L-12 122 C-24 114 -38 114 -50 122 Z M52 98 C34 88 18 90 8 100 L14 122 C26 114 38 114 50 122 Z" fill="${L.accent}" stroke="${shade(L.accent, -45)}" stroke-width="1.6"/>
      <path d="M-22 102 L22 102 L18 144 L0 150 L-18 144 Z" fill="${shade(outfit, -14)}"/>
      <circle cx="0" cy="120" r="8" fill="none" stroke="${shade(L.accent, 10)}" stroke-width="2"/>
      <path d="M0 113 L2.2 118 7.5 118.7 3.5 122.3 4.6 127.5 0 124.8 -4.6 127.5 -3.5 122.3 -7.5 118.7 -2.2 118 Z" fill="${shade(L.accent, 14)}"/>`;
  } else if (L === LOOKS.medic) {
    extra = `<path d="M-18 76 L0 96 L18 76 L10 73 L0 86 L-10 73 Z" fill="${L.accent}"/>
      <path d="M-48 84 C-34 74 -20 76 -10 88 L-18 106 C-28 96 -40 96 -52 104 Z" fill="${L.cape}" opacity=".95"/>
      <path d="M28 86 L40 140" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>
      <path d="M-20 118 h40 v10 h-40 z" fill="${shade(outfit, -22)}" opacity=".7"/>
      <g transform="translate(0,104)"><circle r="7" fill="#fff" stroke="#2f8f62" stroke-width="1.6"/><path d="M0 -4 C-4 -8 -4 -12 0 -14 C4 -12 4 -8 0 -4 Z" fill="${L.accent}"/></g>`;
  }
  return {
    body: `<defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(L.skin, 14)}"/><stop offset="1" stop-color="${shade(L.skin, -14)}"/></linearGradient>
      <radialGradient id="${id}b" cx="50%" cy="26%" r="72%"><stop offset="0" stop-color="#ffffff" stop-opacity=".28"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    </defs>`,
    markup: base + extra + `<path d="M-55 146 C-55 106 -38 82 -18 76 L18 76 C38 82 55 106 55 146 Z" fill="url(#${id}b)"/>`,
    collar,
  };
}

const PORTRAIT_ASSETS = {
  tutor: 'src/assets/char-tutor.jpg',
  star: 'src/assets/char-star.jpg',
  sword: 'src/assets/char-sword.jpg',
  'sword:girl': 'src/assets/char-sword.jpg',
  'sword:boy': 'src/assets/char-sword-boy.jpg',
  shield: 'src/assets/char-shield.jpg',
  'shield:boy': 'src/assets/char-shield.jpg',
  'shield:girl': 'src/assets/char-shield-girl.jpg',
  medic: 'src/assets/char-medic.jpg',
  'medic:girl': 'src/assets/char-medic.jpg',
  'medic:boy': 'src/assets/char-medic-boy.jpg',
  mage: 'src/assets/char-mage.jpg',
  'mage:girl': 'src/assets/char-mage.jpg',
  'mage:boy': 'src/assets/char-sword-boy.jpg',
  bard: 'src/assets/char-bard.jpg',
  'bard:girl': 'src/assets/char-bard.jpg',
  'bard:boy': 'src/assets/char-bard-boy.jpg',
};
const SCENE_ASSETS = {
  math: 'src/assets/scene-math.jpg',
  chn: 'src/assets/scene-chn.jpg',
  eng: 'src/assets/scene-eng.jpg',
  poem: 'src/assets/scene-poem.jpg',
  ext: 'src/assets/scene-ext.jpg',
  home: 'src/assets/scene-home.jpg',
  review: 'src/assets/scene-ext.jpg',
};

// 拟真动态立绘(支持 5 大职业 × 男女形象切换 + 皮肤光环 + 呼吸微动 + 说话声波,严格符合 CSP)
export function portrait(id, emotion = 'happy', { skinColor, gender, svgOnly = false } = {}) {
  const gKey = gender ? `${id}:${gender}` : '';
  const src = !svgOnly && (PORTRAIT_ASSETS[gKey] || PORTRAIT_ASSETS[id]);
  if (src) {
    const label = CHARACTER_LABEL[id] || id;
    const ringStyle = skinColor && skinColor !== 'default' ? ` style="--skin-ring:${skinColor}"` : '';
    return `<div class="live-portrait lp-${id}" data-emotion="${emotion}"${ringStyle} role="img" aria-label="${label} ${emotion}">
      <img class="lp-img" src="${src}" alt="${label}">
      <span class="lp-sheen" aria-hidden="true"></span>
      <span class="voice-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    </div>`;
  }
  return svgPortrait(id, emotion, { skinColor });
}

// 商城专属武器样式 SVG 插画(10 款不同造型与材质光泽,直观预览武器样式与特效色)
export function weaponSvg(item) {
  const c = (item && item.color) || '#3b5bdb';
  const fx = (item && item.fxColor) || '#ffd43b';
  const shape = (item && item.shape) || 'sword';
  const uid = uidOf('wp');
  let body = '';
  if (shape === 'bamboo') {
    body = `<path d="M18 50 L48 16" stroke="#15803d" stroke-width="6" stroke-linecap="round"/><path d="M24 44 L44 21" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/><path d="M44 20 C52 14 54 22 46 25 Z" fill="#86efac"/><path d="M14 54 L22 46" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>`;
  } else if (shape === 'compass') {
    body = `<circle cx="38" cy="24" r="11" fill="none" stroke="${c}" stroke-width="3.5"/><circle cx="38" cy="24" r="4" fill="${fx}"/><path d="M14 50 L31 33 M38 9 L38 14 M38 34 L38 39 M23 24 L28 24 M48 24 L53 24" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M38 14 L46 16 L41 24" fill="${fx}" opacity=".85"/>`;
  } else if (shape === 'staff' || shape === 'prism') {
    body = `<path d="M16 52 L42 24" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/><polygon points="44,10 52,20 44,30 36,20" fill="${fx}" stroke="#fff" stroke-width="1.5"/><circle cx="44" cy="20" r="3.5" fill="#fff" opacity=".85"/>`;
  } else if (shape === 'brush') {
    body = `<path d="M15 51 L41 25" stroke="#4338ca" stroke-width="5" stroke-linecap="round"/><path d="M40 26 C44 14 54 12 52 22 C49 28 43 29 40 26 Z" fill="#e0e7ff" stroke="${c}" stroke-width="1.5"/><circle cx="48" cy="18" r="2.5" fill="${fx}"/>`;
  } else if (shape === 'cosmos' || shape === 'aurora') {
    body = `<path d="M16 48 L48 12 L52 16 L20 52 Z" fill="url(#${uid}g)" stroke="#fff" stroke-width="1.2"/><path d="M14 42 L26 54" stroke="${fx}" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="18" r="3" fill="#fff"/><circle cx="34" cy="30" r="2" fill="${fx}"/>`;
  } else {
    body = `<path d="M18 46 L48 14 L51 17 L21 49 Z" fill="url(#${uid}g)" stroke="${shade(c, -25)}" stroke-width="1.2"/><path d="M15 41 L25 51" stroke="${fx}" stroke-width="4" stroke-linecap="round"/><path d="M12 52 L19 45" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 64 64" class="weapon-art" aria-hidden="true">
    <defs><linearGradient id="${uid}g" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="${c}"/><stop offset="100%" stop-color="${fx}"/></linearGradient></defs>
    <circle cx="34" cy="30" r="22" fill="${fx}" opacity=".18"/>
    ${body}
  </svg>`;
}

// 原始矢量头肩立绘(备用与离线回退)
export function svgPortrait(id, emotion = 'happy', { skinColor } = {}) {
  const L = LOOKS[id] || LOOKS.star;
  const F = moods[emotion] || moods.happy;
  const out = outfitFor(L, skinColor || L.outfit);
  const gradientId = out.body.match(/id="([^"]+)"/)[1];
  const eyeR = F.eyes === 'wide' ? 5.8 : 4.4;
  const eyeRy = F.eyes === 'wide' ? 6.8 : 5.4;
  const eyeY = F.eyes === 'wide' ? -1 : 0;
  const glasses = L.glasses
    ? `<g fill="none" stroke="#2d3145" stroke-width="1.9"><circle cx="-12" cy="7" r="9.5" fill="rgba(255,255,255,.16)"/><circle cx="12" cy="7" r="9.5" fill="rgba(255,255,255,.16)"/><path d="M-2.5 7 L2.5 7M-21.5 6 L-31 3M21.5 6 L31 3"/></g>`
    : '';
  const tear = emotion === 'worry' ? `<path d="M27 -10 C31 -4 31 0 27 1 C23 0 23 -4 27 -10 Z" fill="#8ec5ff" opacity=".9"/>` : '';
  const happyEyes = emotion === 'proud' || emotion === 'happy' ? '' : '';
  return `<svg viewBox="-80 -82 160 232" class="portrait portrait-${id}" role="img" aria-label="${(CHARACTER_LABEL[id] || id) + ' ' + emotion}">
  ${out.body}
  ${L.cape && id !== 'tutor' ? `<path d="M-50 82 C-68 98 -72 124 -62 146 L-46 140 C-52 118 -48 100 -36 86 Z" fill="${L.cape}" opacity=".95"/><path d="M50 82 C68 98 72 124 62 146 L46 140 C52 118 48 100 36 86 Z" fill="${L.cape}" opacity=".95"/>` : ''}
  ${hairBackFor(L)}
  ${out.markup}
  <rect x="-9" y="38" width="18" height="24" rx="7" fill="${shade(L.skin, -18)}"/>
  <ellipse cx="-31" cy="9" rx="5.5" ry="8" fill="${shade(L.skin, -8)}"/><ellipse cx="31" cy="9" rx="5.5" ry="8" fill="${shade(L.skin, -8)}"/>
  <ellipse cx="0" cy="8" rx="31" ry="36" fill="url(#${gradientId}s)"/>
  <path d="M-30 2 C-28 -18 -14 -29 0 -29 C16 -29 29 -16 31 2 C22 -8 10 -12 0 -11 C-11 -12 -22 -8 -30 2 Z" fill="#fff" opacity=".12"/>
  ${hairFrontFor(L)}
  <g class="eyebrows" fill="none" stroke="${shade(L.hair, -6)}" stroke-width="2.4" stroke-linecap="round">
    <path d="${F.brow[0]}"/><path d="${F.brow[1]}"/>
  </g>
  <g class="eyes">
    <ellipse cx="-12" cy="7" rx="${eyeR}" ry="${eyeRy}" fill="#2a1d18"/><ellipse cx="12" cy="7" rx="${eyeR}" ry="${eyeRy}" fill="#2a1d18"/>
    <ellipse cx="-12" cy="${7 + eyeY}" rx="${eyeR * 0.52}" ry="${eyeRy * 0.72}" fill="#5a3a2a" opacity=".85"/><ellipse cx="12" cy="${7 + eyeY}" rx="${eyeR * 0.52}" ry="${eyeRy * 0.72}" fill="#5a3a2a" opacity=".85"/>
    <circle cx="-13.6" cy="${5 + eyeY}" r="1.5" fill="#fff"/><circle cx="10.4" cy="${5 + eyeY}" r="1.5" fill="#fff"/>
    <circle cx="-10" cy="${9 + eyeY}" r="0.8" fill="#fff" opacity=".8"/><circle cx="14" cy="${9 + eyeY}" r="0.8" fill="#fff" opacity=".8"/>
  </g>
  ${glasses}
  <path d="M-1.5 15 Q0.5 17.5 2.5 15" stroke="${shade(L.skin, -42)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <ellipse cx="-21" cy="22" rx="5.5" ry="3.2" fill="#f28b8b" opacity=".38"/><ellipse cx="21" cy="22" rx="5.5" ry="3.2" fill="#f28b8b" opacity=".38"/>
  <g transform="translate(0,25)"><path class="mouth" d="${F.mouth}" stroke="#7c3a2c" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
  ${tear}
  ${happyEyes}
</svg>`;
}
const CHARACTER_LABEL = { tutor: '墨老师', star: '小星', sword: '星剑士', shield: '盾卫骑士', medic: '灵药师', mage: '星象法师', bard: '诗韵乐师' };

// 战斗与 3D 换装台用全身英雄立绘:实时反映所选皮肤配色(战甲+披风+光环)与手中装备/试用的专属武器!
export function heroArt(classId, { skinColor, accentColor, weapon } = {}) {
  const L = LOOKS[classId] || LOOKS.sword;
  const outfit = skinColor || L.outfit;
  const capeColor = skinColor ? shade(skinColor, -14) : L.cape;
  const trimColor = accentColor || L.accent;
  const id = uidOf('h');
  const dark = shade(outfit, -28);
  const light = shade(outfit, 22);
  const skinD = shade(L.skin, -22);

  function customWeaponMarkup(wp) {
    const c = wp.color || '#3b5bdb';
    const fx = wp.fxColor || '#ffd43b';
    const sh = wp.shape || 'sword';
    if (sh === 'bamboo') {
      return `<g class="weapon">
        <circle cx="174" cy="78" r="24" fill="${fx}" opacity=".2"/>
        <path d="M138 150 L196 34" stroke="#15803d" stroke-width="8" stroke-linecap="round"/>
        <path d="M142 146 L194 38" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M188 42 C202 28 206 44 190 50 Z" fill="#86efac"/>
        <path d="M130 144 L152 154" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    }
    if (sh === 'compass') {
      return `<g class="weapon">
        <circle cx="182" cy="54" r="28" fill="${fx}" opacity=".24"/>
        <path d="M136 150 L174 72" stroke="${c}" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="182" cy="54" r="18" fill="none" stroke="${c}" stroke-width="4.5"/>
        <circle cx="182" cy="54" r="7" fill="${fx}"/>
        <path d="M182 32 L182 40 M182 68 L182 76 M160 54 L168 54 M196 54 L204 54" stroke="${fx}" stroke-width="3.2" stroke-linecap="round"/>
      </g>`;
    }
    if (sh === 'staff' || sh === 'prism') {
      return `<g class="weapon">
        <circle cx="176" cy="46" r="26" fill="${fx}" opacity=".28"/>
        <path d="M144 202 L174 52" stroke="${c}" stroke-width="6.5" stroke-linecap="round"/>
        <polygon points="176,22 192,46 176,70 160,46" fill="${fx}" stroke="#fff" stroke-width="2"/>
        <circle cx="176" cy="46" r="6" fill="#fff" opacity=".9"/>
      </g>`;
    }
    if (sh === 'brush') {
      return `<g class="weapon">
        <circle cx="184" cy="48" r="26" fill="${fx}" opacity=".26"/>
        <path d="M138 156 L178 62" stroke="#312e81" stroke-width="7" stroke-linecap="round"/>
        <path d="M174 64 C182 34 202 28 198 52 C192 68 180 70 174 64 Z" fill="#eef2ff" stroke="${c}" stroke-width="2"/>
        <circle cx="192" cy="42" r="5" fill="${fx}"/>
      </g>`;
    }
    if (sh === 'cosmos' || sh === 'aurora') {
      return `<g class="weapon">
        <ellipse cx="176" cy="78" rx="22" ry="56" transform="rotate(26 176 78)" fill="${fx}" opacity=".26"/>
        <path d="M142 138 L198 20 L206 24 L152 146 Z" fill="${c}" stroke="#fff" stroke-width="1.8"/>
        <path d="M147 138 L199 28" stroke="${fx}" stroke-width="3.5" opacity=".9"/>
        <path d="M130 140 L160 152" stroke="${fx}" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="196" cy="30" r="5" fill="#fff"/>
      </g>`;
    }
    return `<g class="weapon">
      <ellipse cx="172" cy="84" rx="16" ry="48" transform="rotate(26 172 84)" fill="${fx}" opacity=".2"/>
      <path d="M143 136 L196 26 L202 20 L197 48 L151 145 Z" fill="${c}" stroke="${fx}" stroke-width="1.8"/>
      <path d="M147 138 L195 34" stroke="#ffffff" stroke-width="2.2" opacity=".75"/>
      <path d="M132 140 L158 150" stroke="${fx}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="137" cy="146" r="5.5" fill="${fx}" stroke="#fff" stroke-width="1.4"/>
    </g>`;
  }

  const weaponBy = {
    sword: `<g class="weapon">
        <path d="M143 136 L196 26 L202 20 L197 48 L151 145 Z" fill="url(#${id}bl)" stroke="#8c98ab" stroke-width="1.6"/>
        <path d="M147 138 L195 34" stroke="#ffffff" stroke-width="2" opacity=".65"/>
        <path d="M132 140 L158 150" stroke="#e8b33a" stroke-width="6" stroke-linecap="round"/>
        <path d="M128 145 L142 150" stroke="#6b4a1c" stroke-width="6" stroke-linecap="round"/>
        <circle cx="137" cy="146" r="5.5" fill="#ffd34d" stroke="#b8860b" stroke-width="1.5"/>
      </g>`,
    shield: `<g class="weapon">
        <path d="M138 118 C160 108 180 112 190 124 L184 168 C176 186 160 198 148 204 C134 194 126 176 126 154 Z" fill="url(#${id}sh)" stroke="#8c98ab" stroke-width="2.2"/>
        <path d="M138 125 C156 118 174 121 182 130 L177 166 C170 180 158 188 148 194 C138 186 132 172 132 154 Z" fill="none" stroke="#f3d36a" stroke-width="2.5" opacity=".85"/>
        <path d="M156 138 L161 150 174 151.5 164.5 160 167 173 156 166 145 173 147.5 160 138 151.5 151 150 Z" fill="#ffd34d" stroke="#b8860b" stroke-width="1.5"/>
        <path d="M178 146 L196 100" stroke="#cfd8e4" stroke-width="7" stroke-linecap="round"/><path d="M185 146 L203 100" stroke="#eef3fa" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      </g>`,
    medic: `<g class="weapon">
        <path d="M146 204 L164 48" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/>
        <path d="M146 204 L164 48" stroke="#c58b4a" stroke-width="2" stroke-linecap="round" opacity=".7"/>
        <circle cx="165" cy="43" r="19" fill="rgba(67,168,107,.22)"/>
        <path d="M165 25 C174 35 180 44 165 59 C150 44 156 35 165 25 Z" fill="url(#${id}orb)" stroke="#2f8f62" stroke-width="2"/>
        <path d="M165 31 L165 54" stroke="#ffffff" stroke-width="1.8" opacity=".8"/>
      </g>`,
    mage: `<g class="weapon">
        <path d="M144 202 L170 50" stroke="#4338ca" stroke-width="6" stroke-linecap="round"/>
        <circle cx="172" cy="44" r="22" fill="rgba(250,204,21,.28)"/>
        <polygon points="172,22 186,44 172,66 158,44" fill="#fde047" stroke="#fff" stroke-width="2"/>
      </g>`,
    bard: `<g class="weapon">
        <path d="M132 132 L198 76" stroke="#0d9488" stroke-width="7" stroke-linecap="round"/>
        <path d="M134 130 L196 78" stroke="#99f6e4" stroke-width="2" stroke-linecap="round"/>
        <circle cx="192" cy="68" r="14" fill="rgba(249,168,212,.28)"/>
        <path d="M190 60 v16 a4 4 0 1 1 -3 -3 v-13 l10 -3 v12 a4 4 0 1 1 -3 -3" fill="#f472b6"/>
      </g>`,
  };
  const chosenWeaponMarkup = weapon ? customWeaponMarkup(weapon) : (weaponBy[classId] || weaponBy.sword);
  const hairFront =
    L.hairStyle === 'ponytail'
      ? `<path d="M74 54 C70 24 90 12 106 14 C124 14 137 28 136 52 C128 40 119 34 110 32 C101 42 88 48 74 54 Z" fill="${L.hair}"/>
         <path d="M74 48 C92 40 112 38 136 46" stroke="#e2b33c" stroke-width="4.5" fill="none"/><circle cx="106" cy="42" r="4.2" fill="#ffd34d" stroke="#b8860b" stroke-width="1.2"/>`
      : L.hairStyle === 'bob'
        ? `<path d="M73 55 C70 24 89 12 105 14 C124 14 137 28 136 54 L128 58 C125 44 118 38 110 36 C101 44 88 48 73 55 Z" fill="${L.hair}"/>
           <g transform="translate(128,28) rotate(30)"><path d="M0 8 C-7 -1 -5 -10 0 -13 C5 -10 7 -1 0 8 Z" fill="${L.accent}" stroke="#1f7a52" stroke-width="1.2"/></g>`
        : `<path d="M73 54 C71 24 88 13 106 15 C124 15 137 29 136 52 C128 40 117 34 108 32 C99 42 86 48 73 54 Z" fill="${L.hair}" opacity="${classId === 'shield' ? 0 : 1}"/>
           ${classId === 'shield' ? `<path d="M72 48 C74 21 90 10 106 12 C124 12 137 26 137 48 L130 50 C126 32 116 24 106 24 C94 24 82 32 78 50 Z" fill="#cfd8e4" stroke="#8c98ab" stroke-width="1.6"/><circle cx="106" cy="24" r="5" fill="#3b5bdb" stroke="#eef3fa" stroke-width="1.5"/>` : ''}`;
  const classExtra =
    classId === 'sword'
      ? `<path d="M74 112 C42 126 26 162 32 190 C48 178 64 174 80 174 Z" fill="${capeColor}"/><path d="M52 142 C44 158 42 172 44 182" stroke="${shade(capeColor, -30)}" stroke-width="2.5" fill="none" opacity=".6"/>
         <path d="M72 108 C50 100 40 108 42 122 C50 128 62 126 72 122 Z M124 104 C144 96 156 104 156 118 C148 126 136 126 126 120 Z" fill="${trimColor}" stroke="#8c98ab" stroke-width="2"/>
         <path d="M80 112 C92 106 112 106 122 112 L118 156 C108 162 92 162 84 156 Z" fill="${light}" stroke="#8c98ab" stroke-width="2"/>
         <path d="M101 116 L106 127 101 139 96 127 Z" fill="#e8b33a"/>`
      : classId === 'shield'
        ? `<path d="M76 114 C44 126 30 158 34 186 C50 176 64 172 80 172 Z" fill="${capeColor}"/>
           <path d="M68 104 C46 96 34 108 38 124 C50 132 62 128 72 120 Z M126 102 C150 94 162 106 158 122 C146 132 134 128 124 118 Z" fill="${trimColor}" stroke="#8c98ab" stroke-width="2.2"/>
           <path d="M82 114 L120 114 L116 158 L101 164 L86 158 Z" fill="${shade(outfit, -16)}"/>
           <path d="M101 122 L104.5 130 113 131.5 107 137.5 108.5 146 101 141.5 93.5 146 95 137.5 89 131.5 97.5 130 Z" fill="#ffd34d"/>`
        : `<path d="M70 110 C44 128 36 160 42 186 C58 174 70 170 82 170 Z" fill="${capeColor}"/>
           <path d="M74 108 C90 98 114 98 126 110 L132 160 C120 170 84 170 70 160 Z" fill="${shade(outfit, -6)}"/>
           <path d="M84 112 L101 132 118 112 L112 106 L101 120 90 106 Z" fill="${trimColor}"/>
           <path d="M64 110 C50 126 58 150 78 154 L82 146 C68 142 64 128 72 116 Z" fill="${capeColor}"/>
           <path d="M92 132 h18 v10 h-18 z" fill="${shade(outfit, -24)}" opacity=".75"/>
           <g transform="translate(101,118)"><circle r="6.5" fill="#fff" stroke="${capeColor}" stroke-width="1.6"/><path d="M0 -4 C-4 -8 -3 -12 0 -14 C3 -12 4 -8 0 -4 Z" fill="${trimColor}"/></g>`;
  const hairBack =
    L.hairStyle === 'ponytail'
      ? `<path d="M82 40 C54 22 28 40 34 76 C38 100 24 122 44 142 C50 118 66 104 72 80 C76 66 80 52 82 40 Z" fill="${L.hair}"/><path d="M62 54 C46 70 50 96 42 118" stroke="${shade(L.hair, 34)}" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`
      : L.hairStyle === 'bob'
        ? `<path d="M72 44 C66 18 86 8 105 10 C124 10 138 24 136 48 L137 86 C134 96 124 94 121 84 L86 84 C82 94 72 94 70 84 Z" fill="${L.hair}"/>`
        : '';
  return `<svg viewBox="0 0 210 220" class="hero-art hero-${classId}" role="img" aria-label="${CHARACTER_LABEL[classId] || classId}">
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(L.skin, 12)}"/><stop offset="1" stop-color="${skinD}"/></linearGradient>
      <linearGradient id="${id}bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd8e4"/><stop offset="1" stop-color="#98a4b6"/></linearGradient>
      <linearGradient id="${id}sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b7cf0"/><stop offset="1" stop-color="#2b45a8"/></linearGradient>
      <radialGradient id="${id}orb" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#d9ffe9"/><stop offset="1" stop-color="#43a86b"/></radialGradient>
    </defs>
    <ellipse cx="101" cy="205" rx="62" ry="9" fill="rgba(20,26,60,.2)"/>
    <g class="hero-figure">
      ${hairBack}
      ${classId === 'medic' ? `<path d="M70 158 C58 138 62 112 78 110 L70 82 C48 100 36 140 44 178 Z" fill="${L.cape}" opacity=".95"/>` : ''}
      <g class="legs">
        <rect x="78" y="154" width="19" height="42" rx="8" fill="#27314f"/>
        <rect x="104" y="154" width="19" height="42" rx="8" fill="#27314f"/>
        <path d="M74 188 h26 c4 0 6 4 6 8 v6 h-34 c-2 -6 -1 -12 2 -14 Z" fill="#3a2a24"/>
        <path d="M102 188 h26 c4 2 5 8 3 14 h-34 v-6 c0 -4 2 -8 5 -8 Z" fill="#3a2a24"/>
        <path d="M74 198 h32" stroke="#e8b33a" stroke-width="2.5" opacity=".8"/><path d="M104 198 h30" stroke="#e8b33a" stroke-width="2.5" opacity=".8"/>
      </g>
      ${classId === 'medic' ? `<path d="M70 142 C84 136 118 136 132 142 L140 184 C122 190 82 190 64 184 Z" fill="${shade(outfit, 8)}" stroke="${shade(outfit, -24)}" stroke-width="2"/><path d="M64 182 C82 188 122 188 140 182" stroke="${L.accent}" stroke-width="5" fill="none" opacity=".9"/>` : ''}
      <path d="M76 108 C88 101 114 101 126 108 L130 158 C118 168 84 168 72 158 Z" fill="url(#${id})"/>
      ${classExtra}
      <circle cx="101" cy="158" r="7" fill="${shade(outfit, -30)}"/><circle cx="101" cy="158" r="3" fill="#e8b33a"/>
      <rect x="-10" y="82" width="20" height="20" rx="7" fill="${skinD}" transform="translate(111,0)"/>
      <ellipse cx="106" cy="64" rx="34" ry="36" fill="url(#${id}s)"/>
      <ellipse cx="72" cy="65" rx="5" ry="8" fill="${shade(L.skin, -8)}"/><ellipse cx="140" cy="65" rx="5" ry="8" fill="${shade(L.skin, -8)}"/>
      ${hairFront}
      <g class="hero-eyes">
        <ellipse cx="95" cy="65" rx="4.6" ry="5.6" fill="#2a1d18"/><ellipse cx="119" cy="65" rx="4.6" ry="5.6" fill="#2a1d18"/>
        <circle cx="93.6" cy="63" r="1.6" fill="#fff"/><circle cx="117.6" cy="63" r="1.6" fill="#fff"/>
        <path d="M88 54 L99 52 M115 52 L126 54" stroke="${classId === 'shield' ? '#5b6578' : shade(L.hair, -6)}" stroke-width="2.8" stroke-linecap="round" opacity=".9"/>
      </g>
      <path d="M105 69 Q108 72 105 73" stroke="${shade(L.skin, -44)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="84" cy="76" rx="6" ry="3.4" fill="#f28b8b" opacity=".35"/><ellipse cx="128" cy="76" rx="6" ry="3.4" fill="#f28b8b" opacity=".35"/>
      <path d="M97 80 Q106 88 115 80" stroke="#7c3a2c" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M124 112 C136 122 144 132 147 141" stroke="${L.skin}" stroke-width="13" stroke-linecap="round" fill="none"/>
      <circle cx="147" cy="142" r="7.5" fill="${L.skin}"/>
      ${chosenWeaponMarkup}
    </g>
  </svg>`;
}

// 战斗场景背景:每个区域一张完整的分层 SVG 远景,铺满战斗区域;底部留出角色站立的地面。
function sceneMath(id) {
  const stars = [[86, 42], [214, 28], [332, 58], [456, 34], [548, 72], [636, 40], [172, 86], [608, 102]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${y % 3 === 0 ? 2 : 1.4}" fill="#fff" opacity=".8" class="twinkle"/>`)
    .join('');
  const windows = (x, y, w, h, cols, rows) => {
    let s = '';
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) s += `<rect x="${x + 8 + c * ((w - 16) / cols)}" y="${y + 10 + r * 16}" width="${(w - 16) / cols - 5}" height="7" rx="1.5" fill="${(r + c) % 3 ? '#ffe08a' : '#bfe3ff'}" opacity="${(r + c) % 2 ? 0.95 : 0.65}"/>`;
    return s;
  };
  const tower = (x, top, w, h, roof) => `<g>
      <rect x="${x}" y="${top}" width="${w}" height="${h}" rx="4" fill="#6d86d8"/>
      <rect x="${x}" y="${top}" width="${w * 0.45}" height="${h}" rx="4" fill="#8ca4ec" opacity=".65"/>
      ${windows(x, top, w, h, 2, Math.max(2, Math.floor(h / 28)))}
      <path d="M${x - 8} ${top} L${x + w / 2} ${top - roof} L${x + w + 8} ${top} Z" fill="#3f5bc4"/>
      <path d="M${x + w / 2} ${top - roof} v${-12}" stroke="#3f5bc4" stroke-width="3"/><path d="M${x + w / 2} ${top - roof - 12} l16 7 -16 7 Z" fill="#ffd34d"/>
    </g>`;
  const glyphs = [['+', 110, 160, 28], ['×', 250, 120, 22], ['÷', 500, 150, 24], ['=', 392, 95, 20], ['8', 574, 132, 24]]
    .map(([t, x, y, s], i) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="800" fill="#fff" opacity=".38" class="floaty f${i % 3}">${t}</text>`)
    .join('');
  return `<svg class="scene" viewBox="0 0 720 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c7ff"/><stop offset=".55" stop-color="#dfeaff"/><stop offset="1" stop-color="#ffe8c9"/></linearGradient>
      <linearGradient id="gnd-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7089dc"/><stop offset="1" stop-color="#4d63b8"/></linearGradient>
      <radialGradient id="sun-${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6d6"/><stop offset=".55" stop-color="#ffe39a" stop-opacity=".75"/><stop offset="1" stop-color="#ffe39a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="720" height="340" fill="url(#sky-${id})"/>
    <circle cx="560" cy="92" r="86" fill="url(#sun-${id})"/><circle cx="560" cy="92" r="30" fill="#fff8e2" opacity=".9"/>
    ${stars}${glyphs}
    <g class="cloud c1" fill="#fff" opacity=".55"><ellipse cx="150" cy="92" rx="64" ry="18"/><ellipse cx="196" cy="78" rx="44" ry="22"/><ellipse cx="104" cy="80" rx="36" ry="16"/></g>
    <g class="cloud c2" fill="#fff" opacity=".38"><ellipse cx="470" cy="70" rx="70" ry="16"/><ellipse cx="520" cy="58" rx="40" ry="18"/></g>
    <path d="M0 236 C 90 200 170 216 250 196 C 330 176 380 214 470 192 C 560 170 630 206 720 184 V340 H0Z" fill="#9db6ef" opacity=".65"/>
    <g opacity=".95">
      ${tower(58, 142, 54, 124, 30)}
      ${tower(150, 104, 44, 162, 26)}
      ${tower(556, 150, 46, 116, 26)}
      ${tower(622, 126, 56, 142, 32)}
      <rect x="244" y="196" width="190" height="70" rx="6" fill="#7f99e4"/>
      <path d="M236 196 L339 158 L442 196 Z" fill="#3f5bc4"/>
      <path d="M294 266 v-44 a45 45 0 0 1 90 0 v44 Z" fill="#384f9e"/><path d="M318 266 v-34 a21 21 0 0 1 42 0 v34 Z" fill="#ffe6a6" opacity=".85"/>
      <path d="M339 164 v-36" stroke="#3f5bc4" stroke-width="3"/><path d="M339 128 l22 9 -22 9 Z" fill="#ffd34d"/>
    </g>
    <path d="M0 258 C 140 236 260 258 380 244 C 500 230 610 252 720 236 V340 H0Z" fill="#627bd0" opacity=".7"/>
    <path d="M0 286 C 170 270 300 290 450 278 C 570 268 650 282 720 274 V340 H0Z" fill="url(#gnd-${id})"/>
    <path d="M0 300 C 170 286 300 304 450 292 C 570 284 650 296 720 290" stroke="#a9bcf7" stroke-width="2" fill="none" opacity=".5"/>
    <g stroke="#3e54a8" stroke-width="2" opacity=".28" fill="none">
      <path d="M110 340 L160 292M250 340 L286 294M410 340 L420 294M590 340 L570 290"/>
      <path d="M60 312 H660M100 328 H620"/>
    </g>
  </svg>`;
}

function sceneChn(id) {
  return `<svg class="scene" viewBox="0 0 720 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9eedb"/><stop offset=".55" stop-color="#eefaf2"/><stop offset="1" stop-color="#fff8e8"/></linearGradient>
      <linearGradient id="gnd-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fae86"/><stop offset="1" stop-color="#3f7b5c"/></linearGradient>
      <radialGradient id="sun-${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe4"/><stop offset=".6" stop-color="#fff3bd" stop-opacity=".6"/><stop offset="1" stop-color="#fff3bd" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="720" height="340" fill="url(#sky-${id})"/>
    <circle cx="118" cy="82" r="74" fill="url(#sun-${id})"/><circle cx="118" cy="82" r="24" fill="#fffceb" opacity=".9"/>
    <g class="cloud c1" fill="#fff" opacity=".62"><ellipse cx="420" cy="76" rx="78" ry="18"/><ellipse cx="470" cy="62" rx="42" ry="22"/><ellipse cx="360" cy="64" rx="36" ry="15"/></g>
    <g class="cloud c2" fill="#fff" opacity=".4"><ellipse cx="610" cy="110" rx="60" ry="14"/><ellipse cx="650" cy="98" rx="36" ry="16"/></g>
    <path d="M0 228 C 90 160 150 176 230 212 C 300 152 370 148 440 208 C 520 164 600 182 720 212 V340 H0Z" fill="#a8d6bd" opacity=".75"/>
    <path d="M0 246 C 110 206 190 226 280 238 C 360 196 450 208 530 236 C 610 216 670 226 720 238 V340 H0Z" fill="#7fbd9d" opacity=".8"/>
    <g opacity=".9">
      <path d="M512 214 L520 166 L552 166 L560 214 Z" fill="#4e8a72"/><path d="M500 168 L536 142 L572 168 Z" fill="#3d7460"/><path d="M510 142 L536 124 L562 142 Z" fill="#4e8a72"/><path d="M530 124 v-16" stroke="#3d7460" stroke-width="3"/>
      <rect x="530" y="182" width="12" height="18" rx="6" fill="#ffe39a" opacity=".9"/>
    </g>
    <g stroke="#3f7d5e" stroke-linecap="round" opacity=".85">
      <path d="M46 276 C40 186 52 110 44 42" stroke-width="9"/><path d="M74 280 C70 200 80 128 74 76" stroke-width="6"/>
      <path d="M664 282 C660 190 674 124 670 54" stroke-width="10"/><path d="M692 286 C690 214 700 164 696 110" stroke-width="6"/>
    </g>
    <g stroke="#79bd96" stroke-width="3" fill="none" opacity=".9">
      <path d="M44 96 C68 84 82 90 96 104"/><path d="M44 140 C22 128 10 132 2 144"/><path d="M74 144 C92 134 108 140 116 152"/>
      <path d="M670 112 C646 100 632 106 620 118"/><path d="M670 164 C690 154 704 158 712 170"/><path d="M696 190 C680 184 668 188 660 198"/>
    </g>
    <g class="drift" fill="#5c9b78" opacity=".75">
      <ellipse cx="188" cy="120" rx="8" ry="3.5" transform="rotate(-28 188 120)"/><ellipse cx="276" cy="88" rx="7" ry="3" transform="rotate(22 276 88)"/>
      <ellipse cx="592" cy="152" rx="8" ry="3.5" transform="rotate(40 592 152)"/><ellipse cx="384" cy="140" rx="6" ry="2.6" transform="rotate(-12 384 140)"/>
    </g>
    <g class="floaty f1" fill="#2f6d54" opacity=".18" font-weight="800" font-size="30" font-family="serif">
      <text x="292" y="112">诗</text><text x="470" y="116">书</text><text x="150" y="176">墨</text>
    </g>
    <path d="M0 282 C 150 262 280 288 430 274 C 550 262 630 280 720 270 V340 H0Z" fill="url(#gnd-${id})"/>
    <path d="M0 296 C 150 278 280 300 430 288 C 550 278 630 292 720 284" stroke="#a6dcbf" stroke-width="2.5" fill="none" opacity=".55"/>
    <g fill="#3a7657" opacity=".35"><ellipse cx="90" cy="326" rx="46" ry="8"/><ellipse cx="610" cy="320" rx="58" ry="9"/><ellipse cx="360" cy="332" rx="40" ry="7"/></g>
  </svg>`;
}

function sceneEng(id) {
  return `<svg class="scene" viewBox="0 0 720 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf96"/><stop offset=".48" stop-color="#ffe9c9"/><stop offset="1" stop-color="#dff4ff"/></linearGradient>
      <linearGradient id="sea-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#79c6ea"/><stop offset="1" stop-color="#3f8fd0"/></linearGradient>
      <linearGradient id="gnd-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c58c55"/><stop offset="1" stop-color="#8a5a36"/></linearGradient>
      <radialGradient id="sun-${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe9"/><stop offset=".5" stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="720" height="340" fill="url(#sky-${id})"/>
    <circle cx="500" cy="150" r="96" fill="url(#sun-${id})"/><circle cx="500" cy="150" r="38" fill="#fff6d9" opacity=".95"/>
    <g fill="none" stroke-linecap="round" opacity=".35">
      <path d="M310 176 A200 200 0 0 1 690 176" stroke="#ff8f8f" stroke-width="7"/><path d="M330 178 A180 180 0 0 1 670 178" stroke="#ffd166" stroke-width="7"/>
      <path d="M350 180 A160 160 0 0 1 650 180" stroke="#8ad6a2" stroke-width="7"/><path d="M370 182 A140 140 0 0 1 630 182" stroke="#7fb5f5" stroke-width="7"/>
    </g>
    <g class="cloud c1" fill="#fff" opacity=".65"><ellipse cx="160" cy="86" rx="72" ry="18"/><ellipse cx="210" cy="72" rx="44" ry="22"/><ellipse cx="108" cy="76" rx="36" ry="15"/></g>
    <g class="cloud c2" fill="#fff" opacity=".42"><ellipse cx="560" cy="62" rx="64" ry="14"/><ellipse cx="606" cy="50" rx="36" ry="16"/></g>
    <g stroke="#5d6b86" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7" class="floaty f2">
      <path d="M230 120 q8 -10 16 0 q8 -10 16 0"/><path d="M280 96 q6 -8 12 0 q6 -8 12 0"/><path d="M416 82 q5 -7 10 0 q5 -7 10 0"/>
    </g>
    <rect y="196" width="720" height="100" fill="url(#sea-${id})"/>
    <g stroke="#ffffff" stroke-width="2.4" fill="none" opacity=".45" stroke-linecap="round">
      <path d="M60 220 q22 -10 44 0 t44 0"/><path d="M280 236 q20 -9 40 0 t40 0"/><path d="M520 214 q24 -10 48 0 t48 0"/><path d="M130 254 q18 -8 36 0 t36 0"/><path d="M430 262 q18 -8 36 0 t36 0"/>
    </g>
    <g opacity=".92">
      <path d="M86 196 L102 112 L118 196 Z" fill="#f7f1e4"/><rect x="96" y="92" width="12" height="22" rx="3" fill="#f2b84b"/><path d="M108 96 L168 84 L108 112 Z" fill="#fff3c4" opacity=".28"/>
      <path d="M80 196 h44 v10 h-44 z" fill="#5f6f8a"/><path d="M102 122 L112 168 L94 180 Z" fill="#e46a5c"/><path d="M94 180 L112 168 L118 180 Z" fill="#f7f1e4"/>
      <path d="M430 222 C450 208 520 208 546 220 C530 230 458 232 430 222 Z" fill="#6b4a3a"/>
      <rect x="486" y="164" width="4" height="54" fill="#6b4a3a"/><path d="M490 168 L520 190 L490 200 Z" fill="#fff5df"/><path d="M512 190 L490 214 L486 214 L486 188 Z" fill="#ffe7b8" opacity=".85"/>
      <path d="M418 222 h140 c-8 14 -34 18 -70 18 s-62 -4 -70 -18 Z" fill="#4d7ea8" opacity=".85"/>
    </g>
    <g class="floaty f1" fill="#2d6e9e" opacity=".25" font-weight="800" font-size="26" font-family="system-ui, sans-serif">
      <text x="300" y="142">ABC</text><text x="392" y="188">Hello!</text>
    </g>
    <path d="M0 286 C 120 274 240 290 360 282 C 500 272 610 288 720 278 V340 H0Z" fill="url(#gnd-${id})"/>
    <g stroke="#6e4427" stroke-width="2.5" opacity=".5"><path d="M0 304 H720M0 322 H720"/><path d="M90 286 L78 340M230 288 L222 340M390 284 L386 340M560 284 L566 340M670 280 L682 340"/></g>
    <g fill="#e8c27a" opacity=".8"><circle cx="84" cy="288" r="4"/><circle cx="222" cy="288" r="4"/><circle cx="386" cy="285" r="4"/><circle cx="564" cy="285" r="4"/></g>
  </svg>`;
}

function scenePoem(id) {
  const stars = Array.from({ length: 26 }, (_, i) => {
    const x = 20 + ((i * 137) % 680);
    const y = 18 + ((i * 71) % 150);
    const r = i % 5 === 0 ? 2.4 : 1.3;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff7d6" opacity="${i % 3 ? 0.75 : 0.45}" class="twinkle"/>`;
  }).join('');
  return `<svg class="scene" viewBox="0 0 720 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25235e"/><stop offset=".5" stop-color="#4b3f9e"/><stop offset="1" stop-color="#a98be0"/></linearGradient>
      <linearGradient id="gnd-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f53b6"/><stop offset="1" stop-color="#372e7e"/></linearGradient>
      <radialGradient id="moon-${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe2"/><stop offset=".42" stop-color="#ffeeb0" stop-opacity=".85"/><stop offset=".7" stop-color="#ffe39a" stop-opacity=".25"/><stop offset="1" stop-color="#ffe39a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="720" height="340" fill="url(#sky-${id})"/>
    ${stars}
    <circle cx="568" cy="92" r="104" fill="url(#moon-${id})"/><circle cx="568" cy="92" r="42" fill="#fff7d4"/>
    <g fill="#f4e6c4" opacity=".22"><circle cx="556" cy="82" r="8"/><circle cx="580" cy="104" r="11"/><circle cx="552" cy="108" r="5"/></g>
    <g class="cloud c1" fill="#d9ccff" opacity=".25"><ellipse cx="170" cy="120" rx="88" ry="17"/><ellipse cx="224" cy="108" rx="48" ry="20"/><ellipse cx="112" cy="110" rx="40" ry="14"/></g>
    <g class="cloud c2" fill="#d9ccff" opacity=".18"><ellipse cx="430" cy="80" rx="70" ry="14"/><ellipse cx="476" cy="68" rx="38" ry="15"/></g>
    <path d="M0 236 C 80 194 150 210 220 226 C 300 190 350 196 420 232 C 520 200 620 214 720 200 V340 H0Z" fill="#463b95" opacity=".75"/>
    <g opacity=".92">
      <path d="M0 262 L0 212 C 38 200 74 206 96 224 L128 262 Z" fill="#302a70"/>
      <path d="M88 224 L106 194 L122 224 Z" fill="#302a70"/>
      <rect x="116" y="186" width="58" height="6" fill="#302a70"/><rect x="122" y="192" width="6" height="34" fill="#302a70"/><rect x="162" y="192" width="6" height="34" fill="#302a70"/>
      <path d="M108 188 Q145 168 182 188 Z" fill="#3b3386"/><path d="M134 186 L145 160 L156 186 Z" fill="#3b3386"/><circle cx="145" cy="180" r="5" fill="#ffe08a" opacity=".9"/>
      <path d="M570 262 L590 222 C 616 206 668 208 720 226 V262 Z" fill="#302a70"/>
      <rect x="626" y="176" width="7" height="44" fill="#302a70"/><rect x="670" y="176" width="7" height="44" fill="#302a70"/><path d="M606 180 Q650 156 694 180 Z" fill="#3b3386"/><path d="M638 176 L650 148 L662 176 Z" fill="#3b3386"/><circle cx="650" cy="170" r="5" fill="#ffe08a" opacity=".9"/>
    </g>
    <g class="floaty f1">
      <circle cx="212" cy="176" r="10" fill="#ffd97a" opacity=".22"/><rect x="206" y="172" width="12" height="16" rx="4" fill="#ffd97a"/><rect x="204" y="170" width="16" height="4" rx="2" fill="#c9873a"/>
      <circle cx="464" cy="206" r="9" fill="#ffd97a" opacity=".22"/><rect x="459" y="202" width="10" height="15" rx="4" fill="#ffb86b"/><rect x="457" y="200" width="14" height="4" rx="2" fill="#c96b3a"/>
    </g>
    <g class="drift" fill="#f7c7e0" opacity=".8">
      <ellipse cx="286" cy="146" rx="6" ry="3" transform="rotate(24 286 146)"/><ellipse cx="352" cy="108" rx="5" ry="2.4" transform="rotate(-20 352 108)"/>
      <ellipse cx="632" cy="142" rx="6" ry="3" transform="rotate(40 632 142)"/><ellipse cx="530" cy="180" rx="5" ry="2.4" transform="rotate(-12 530 180)"/>
    </g>
    <path d="M0 274 C 130 254 260 280 400 268 C 530 256 620 274 720 264 V340 H0Z" fill="url(#gnd-${id})"/>
    <path d="M0 288 C 130 270 260 294 400 282 C 530 270 620 286 720 278" stroke="#c2b2ff" stroke-width="2.5" fill="none" opacity=".5"/>
    <g fill="#ffffff" opacity=".16"><ellipse cx="140" cy="320" rx="70" ry="8"/><ellipse cx="560" cy="326" rx="88" ry="9"/></g>
  </svg>`;
}

function sceneReview(id) {
  const pages = [[120, 78, -14], [280, 58, 9], [460, 84, -8], [612, 62, 12]]
    .map(
      ([x, y, r], i) =>
        `<g transform="translate(${x},${y}) rotate(${r})"><g class="floaty f${i % 3}"><rect x="-20" y="-26" width="40" height="52" rx="4" fill="#fff9ec" stroke="#c9b48a" stroke-width="1.6" opacity=".9"/><path d="M-12 -14 h24M-12 -5 h24M-12 4 h16" stroke="#b6a27d" stroke-width="2" stroke-linecap="round" opacity=".7"/></g></g>`,
    )
    .join('');
  return `<svg class="scene" viewBox="0 0 720 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ead0"/><stop offset=".6" stop-color="#efdcb9"/><stop offset="1" stop-color="#d9bf94"/></linearGradient>
      <linearGradient id="gnd-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b89a72"/><stop offset="1" stop-color="#8a6d4b"/></linearGradient>
    </defs>
    <rect width="720" height="340" fill="url(#sky-${id})"/>
    ${pages}
    <g opacity=".55" fill="#b79b73">
      <rect x="28" y="156" width="130" height="128" rx="4"/><rect x="566" y="150" width="130" height="134" rx="4"/>
      <g fill="#8f7552"><rect x="38" y="170" width="18" height="98"/><rect x="62" y="170" width="22" height="98"/><rect x="90" y="170" width="16" height="98"/><rect x="112" y="170" width="32" height="98"/>
        <rect x="578" y="166" width="22" height="104"/><rect x="606" y="166" width="18" height="104"/><rect x="630" y="166" width="26" height="104"/><rect x="662" y="166" width="22" height="104"/></g>
      <g fill="#e8c98f"><rect x="42" y="190" width="80" height="5" rx="2"/><rect x="42" y="224" width="80" height="5" rx="2"/><rect x="582" y="186" width="84" height="5" rx="2"/><rect x="582" y="220" width="84" height="5" rx="2"/></g>
    </g>
    <g class="floaty f2" fill="#ffd27a" opacity=".3"><circle cx="360" cy="110" r="54"/></g>
    <circle cx="360" cy="110" r="26" fill="#ffd97a" opacity=".75"/><path d="M360 60 v-14M360 174 v-14M310 110 h-14M424 110 h-14" stroke="#ffd97a" stroke-width="3" opacity=".6" stroke-linecap="round"/>
    <g opacity=".7" fill="none" stroke="#9c8059" stroke-width="2"><circle cx="360" cy="118" r="46" stroke-dasharray="4 7"/></g>
    <path d="M0 284 C 130 268 250 288 390 278 C 520 268 620 284 720 274 V340 H0Z" fill="url(#gnd-${id})"/>
    <path d="M0 296 C 130 282 250 300 390 290 C 520 282 620 296 720 288" stroke="#e8d2aa" stroke-width="2.5" fill="none" opacity=".55"/>
    <g fill="#6f5639" opacity=".28"><ellipse cx="130" cy="324" rx="60" ry="8"/><ellipse cx="590" cy="328" rx="72" ry="8"/></g>
  </svg>`;
}

function sceneExt(id) {
  const stars = Array.from({ length: 34 }, (_, i) => {
    const x = 18 + ((i * 113) % 684);
    const y = 14 + ((i * 67) % 178);
    const r = i % 6 === 0 ? 2.6 : i % 3 === 0 ? 1.8 : 1.1;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 4 === 0 ? '#ffe082' : '#e8e0ff'}" opacity="${i % 3 ? 0.85 : 0.5}" class="twinkle"/>`;
  }).join('');
  return `<svg class="scene" viewBox="0 0 720 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky-${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#130f33"/><stop offset=".48" stop-color="#2c1e68"/><stop offset="1" stop-color="#5d3fb8"/></linearGradient>
      <linearGradient id="aurora-${id}" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#38d9a9" stop-opacity="0"/><stop offset=".35" stop-color="#748ffc" stop-opacity=".35"/><stop offset=".68" stop-color="#da77f2" stop-opacity=".38"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></linearGradient>
      <linearGradient id="gnd-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d2c7a"/><stop offset="1" stop-color="#1c1442"/></linearGradient>
      <radialGradient id="orb-${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff4cc"/><stop offset=".35" stop-color="#ffd34d" stop-opacity=".75"/><stop offset=".72" stop-color="#9775fa" stop-opacity=".22"/><stop offset="1" stop-color="#9775fa" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="720" height="340" fill="url(#sky-${id})"/>
    <path d="M-20 112 C 130 48 270 144 430 84 C 540 42 630 96 740 58 L740 162 C 610 184 510 118 390 154 C 240 198 110 118 -20 168 Z" fill="url(#aurora-${id})"/>
    ${stars}
    <g transform="translate(360,118)">
      <circle r="92" fill="url(#orb-${id})"/>
      <circle r="68" fill="none" stroke="#ffd34d" stroke-width="1.6" stroke-dasharray="6 9" opacity=".55" class="boss-ring"/>
      <circle r="46" fill="none" stroke="#b197fc" stroke-width="1.4" stroke-dasharray="3 6" opacity=".6"/>
      <path d="M0 -24 L6 -7 24 -5 10 6 14 23 0 13 -14 23 -10 6 -24 -5 -6 -7 Z" fill="#ffe066" opacity=".92"/>
    </g>
    <g fill="#221754" opacity=".88">
      <path d="M44 268 L62 152 L96 152 L114 268 Z"/><path d="M56 152 L79 112 L102 152 Z"/><circle cx="79" cy="140" r="6" fill="#ffd34d" opacity=".85"/>
      <path d="M606 268 L624 146 L658 146 L676 268 Z"/><path d="M618 146 L641 104 L664 146 Z"/><circle cx="641" cy="134" r="6" fill="#74c0fc" opacity=".85"/>
    </g>
    <g class="floaty f1" fill="#ffd34d" opacity=".42" font-weight="800" font-size="22">
      <text x="164" y="130">✦</text><text x="544" y="120">★</text><text x="230" y="200">✧</text><text x="492" y="196">✦</text>
    </g>
    <path d="M0 272 C 130 256 260 280 390 268 C 520 256 620 274 720 264 V340 H0Z" fill="url(#gnd-${id})"/>
    <path d="M0 286 C 130 272 260 294 390 282 C 520 270 620 286 720 278" stroke="#b197fc" stroke-width="2.5" fill="none" opacity=".55"/>
    <g fill="#ffd34d" opacity=".2"><ellipse cx="180" cy="318" rx="68" ry="8"/><ellipse cx="540" cy="322" rx="76" ry="9"/></g>
  </svg>`;
}

// 12 款高仿真 3D 立体光影星光小屋陈设插画(用于实景星光小屋摆放与商城预览)
export function homePropSvg(id) {
  const map = {
    h_lamp: `<svg viewBox="0 0 80 80" class="home-prop-svg"><defs><radialGradient id="hlg" cx="50%" cy="38%" r="52%"><stop offset="0%" stop-color="#fff3bf" stop-opacity=".95"/><stop offset="100%" stop-color="#f59f00" stop-opacity="0"/></radialGradient></defs><circle cx="40" cy="34" r="34" fill="url(#hlg)"/><ellipse cx="40" cy="68" rx="16" ry="5" fill="#78350f"/><rect x="37" y="42" width="6" height="25" rx="3" fill="#b45309"/><path d="M22 44 L30 18 L50 18 L58 44 Z" fill="#fef08a" stroke="#d97706" stroke-width="2"/><circle cx="40" cy="31" r="4" fill="#fff"/></svg>`,
    h_plant: `<svg viewBox="0 0 80 80" class="home-prop-svg"><ellipse cx="40" cy="70" rx="18" ry="5" fill="rgba(0,0,0,.22)"/><path d="M25 46 L55 46 L50 69 L30 69 Z" fill="#d97706" stroke="#92400e" stroke-width="2"/><rect x="22" y="42" width="36" height="7" rx="3" fill="#f59f00"/><path d="M40 44 C32 22 18 24 24 42 Z" fill="#2f9e6e"/><path d="M40 44 C48 22 62 24 56 42 Z" fill="#40c057"/><path d="M40 44 C34 14 46 14 40 44 Z" fill="#69db7c"/></svg>`,
    h_globe: `<svg viewBox="0 0 80 80" class="home-prop-svg"><ellipse cx="40" cy="70" rx="16" ry="4.5" fill="rgba(0,0,0,.24)"/><path d="M28 69 L52 69 L44 58 L36 58 Z" fill="#b45309"/><path d="M40 12 A24 24 0 0 1 40 58" fill="none" stroke="#d97706" stroke-width="3.5"/><circle cx="40" cy="35" r="20" fill="#228be6" stroke="#bae6fd" stroke-width="1.5"/><path d="M27 30 C32 22 44 24 46 32 C41 37 33 36 27 30 Z M44 40 C50 36 56 42 52 48 C46 50 42 46 44 40 Z" fill="#51cf66"/></svg>`,
    h_shelf: `<svg viewBox="0 0 80 80" class="home-prop-svg"><rect x="12" y="10" width="56" height="62" rx="5" fill="#78350f" stroke="#451a03" stroke-width="2"/><rect x="17" y="16" width="46" height="22" fill="#451a03"/><rect x="17" y="44" width="46" height="22" fill="#451a03"/><rect x="20" y="20" width="7" height="18" rx="1" fill="#ef4444"/><rect x="28" y="22" width="7" height="16" rx="1" fill="#3b82f6"/><rect x="36" y="18" width="8" height="20" rx="1" fill="#f59e0b"/><rect x="46" y="21" width="7" height="17" rx="1" fill="#10b981"/><rect x="22" y="48" width="8" height="18" rx="1" fill="#8b5cf6"/><rect x="32" y="46" width="7" height="20" rx="1" fill="#ec4899"/><rect x="42" y="50" width="12" height="16" rx="1" fill="#fbbf24"/></svg>`,
    h_clock: `<svg viewBox="0 0 80 80" class="home-prop-svg"><path d="M20 26 L40 10 L60 26 L56 64 L24 64 Z" fill="#b45309" stroke="#78350f" stroke-width="2.2"/><circle cx="40" cy="40" r="14" fill="#fffbeb" stroke="#f59f00" stroke-width="2.5"/><path d="M40 40 L40 31 M40 40 L47 43" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/><path d="M35 64 L35 74 M45 64 L45 72" stroke="#fbbf24" stroke-width="2.2"/><circle cx="35" cy="75" r="3" fill="#f59e0b"/></svg>`,
    h_tea: `<svg viewBox="0 0 80 80" class="home-prop-svg"><ellipse cx="40" cy="64" rx="28" ry="8" fill="#78350f"/><path d="M22 46 C22 34 46 34 46 46 C46 56 22 56 22 46 Z" fill="#14b8a6" stroke="#0f766e" stroke-width="2"/><path d="M46 42 C53 40 54 50 46 50" fill="none" stroke="#0f766e" stroke-width="2.5"/><path d="M22 44 L14 40" stroke="#14b8a6" stroke-width="3.5" stroke-linecap="round"/><rect x="52" y="48" width="12" height="11" rx="4" fill="#5eead4" stroke="#0f766e" stroke-width="1.5"/></svg>`,
    h_fish: `<svg viewBox="0 0 80 80" class="home-prop-svg"><rect x="12" y="22" width="56" height="44" rx="10" fill="rgba(56,189,248,.45)" stroke="#bae6fd" stroke-width="2.5"/><path d="M14 54 Q40 48 66 54 L66 64 L14 64 Z" fill="#fbbf24" opacity=".6"/><ellipse cx="36" cy="42" rx="9" ry="5" fill="#fb923c"/><polygon points="27,42 20,37 20,47" fill="#fb923c"/><ellipse cx="52" cy="36" rx="7" ry="4" fill="#f472b6"/><polygon points="59,36 64,32 64,40" fill="#f472b6"/><circle cx="38" cy="29" r="2.2" fill="#fff" opacity=".8"/><circle cx="48" cy="28" r="1.6" fill="#fff" opacity=".8"/></svg>`,
    h_telescope: `<svg viewBox="0 0 80 80" class="home-prop-svg"><path d="M38 42 L22 72 M38 42 L54 72 M38 42 L38 72" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/><path d="M18 44 L58 22 L64 32 L24 52 Z" fill="#4f46e5" stroke="#c7d2fe" stroke-width="2"/><circle cx="61" cy="27" r="6" fill="#fde047" opacity=".85"/><circle cx="67" cy="18" r="3" fill="#fff"/></svg>`,
    h_piano: `<svg viewBox="0 0 80 80" class="home-prop-svg"><rect x="14" y="18" width="52" height="46" rx="5" fill="#7c2d12" stroke="#431407" stroke-width="2"/><rect x="18" y="42" width="44" height="10" rx="2" fill="#fffbeb"/><path d="M24 42 v6 M30 42 v6 M40 42 v6 M46 42 v6 M52 42 v6" stroke="#1e293b" stroke-width="2.8"/><rect x="22" y="64" width="6" height="8" fill="#431407"/><rect x="52" y="64" width="6" height="8" fill="#431407"/></svg>`,
    h_cat: `<svg viewBox="0 0 80 80" class="home-prop-svg"><ellipse cx="42" cy="64" rx="24" ry="11" fill="#fb923c" stroke="#c2410c" stroke-width="2"/><circle cx="28" cy="48" r="13" fill="#fdba74" stroke="#c2410c" stroke-width="2"/><polygon points="18,40 20,28 28,36" fill="#fb923c"/><polygon points="38,40 36,28 28,36" fill="#fb923c"/><path d="M23 48 Q25 46 27 48 M31 48 Q33 46 35 48" stroke="#431407" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M58 58 C68 50 70 40 62 36" fill="none" stroke="#ea580c" stroke-width="5" stroke-linecap="round"/></svg>`,
    h_planet: `<svg viewBox="0 0 80 80" class="home-prop-svg"><circle cx="40" cy="40" r="11" fill="#fbbf24" stroke="#fff3bf" stroke-width="2"/><ellipse cx="40" cy="40" rx="26" ry="10" fill="none" stroke="#c4b5fd" stroke-width="1.8" transform="rotate(-18 40 40)"/><ellipse cx="40" cy="40" rx="33" ry="13" fill="none" stroke="#93c5fd" stroke-width="1.5" transform="rotate(14 40 40)"/><circle cx="62" cy="31" r="4.5" fill="#38bdf8"/><circle cx="18" cy="48" r="5" fill="#f472b6"/><circle cx="52" cy="54" r="3.5" fill="#4ade80"/></svg>`,
    h_tree: `<svg viewBox="0 0 80 80" class="home-prop-svg"><path d="M36 70 L36 44 L44 44 L44 70 Z" fill="#78350f"/><circle cx="40" cy="32" r="22" fill="#16a34a" opacity=".92"/><circle cx="26" cy="38" r="14" fill="#22c55e" opacity=".88"/><circle cx="54" cy="38" r="14" fill="#15803d" opacity=".88"/><circle cx="32" cy="24" r="3" fill="#fef08a"/><circle cx="48" cy="28" r="3" fill="#fef08a"/><circle cx="40" cy="38" r="2.5" fill="#fde047"/><circle cx="24" cy="36" r="2.2" fill="#fef08a"/><circle cx="55" cy="34" r="2.5" fill="#fde047"/></svg>`,
  };
  return map[id] || map.h_lamp;
}

const HERO_3D_ASSETS = {
  sword: 'src/assets/char-sword.jpg',
  'sword:girl': 'src/assets/char-sword.jpg',
  'sword:boy': 'src/assets/hero-sword.jpg',
  shield: 'src/assets/hero-shield.jpg',
  'shield:girl': 'src/assets/char-shield-girl.jpg',
  'shield:boy': 'src/assets/hero-shield.jpg',
  medic: 'src/assets/hero-medic.jpg',
  'medic:girl': 'src/assets/hero-medic.jpg',
  'medic:boy': 'src/assets/char-medic-boy.jpg',
  mage: 'src/assets/char-mage.jpg',
  'mage:girl': 'src/assets/char-mage.jpg',
  'mage:boy': 'src/assets/char-sword-boy.jpg',
  bard: 'src/assets/char-bard.jpg',
  'bard:girl': 'src/assets/char-bard.jpg',
  'bard:boy': 'src/assets/char-bard-boy.jpg',
};

const MOB_3D_ASSETS = {
  math: { src: 'src/assets/mob-math.jpg', cls: 'mob-t-math' },
  chn: { src: 'src/assets/mob-chn.jpg', cls: 'mob-t-chn' },
  eng: { src: 'src/assets/mob-eng.jpg', cls: 'mob-t-eng' },
  poem: { src: 'src/assets/mob-chn.jpg', cls: 'mob-t-poem' },
  ext: { src: 'src/assets/mob-math.jpg', cls: 'mob-t-ext' },
  review: { src: 'src/assets/mob-math.jpg', cls: 'mob-t-ext' },
};

// 高仿真 3D 电影级全身英雄(无缝径向羽化融入场景 + 实时皮肤光晕着色 + 随身悬浮武器特效)
export function hero3D(classId, { gender, skinColor, accentColor, weapon } = {}) {
  const gKey = gender ? `${classId}:${gender}` : '';
  const src = HERO_3D_ASSETS[gKey] || HERO_3D_ASSETS[classId] || HERO_3D_ASSETS.sword;
  const label = CHARACTER_LABEL[classId] || classId;
  const tint = skinColor && skinColor !== 'default' ? skinColor : '';
  const fx = (weapon && weapon.fxColor) || accentColor || tint || '#ffd43b';
  const style = `--hero-tint:${tint || 'transparent'};--hero-fx:${fx}`;
  const wpOverlay = weapon
    ? `<div class="hero3d-weapon" title="${weapon.name}">${weaponSvg(weapon)}</div>`
    : '';
  return `<div class="model-3d hero-3d ${tint ? 'has-skin' : ''}" style="${style}" role="img" aria-label="${label}">
    <div class="model-3d-aura" aria-hidden="true"></div>
    <img class="model-3d-img" src="${src}" alt="${label}">
    ${tint ? '<div class="model-3d-tint" aria-hidden="true"></div>' : ''}
    ${wpOverlay}
  </div>`;
}

// 高仿真 3D 电影级奇幻守卫/Boss 模型(按区域匹配专属 3D 生物 + Boss 阶段光环与狂暴特效)
export function monster3D(name, { regionId = 'math', boss = false, hpRatio = 1, phase = 1 } = {}) {
  const pick = MOB_3D_ASSETS[regionId] || MOB_3D_ASSETS.math;
  const op = (0.65 + 0.35 * Math.max(0, Math.min(1, hpRatio))).toFixed(2);
  return `<div class="model-3d mob-3d ${pick.cls} ${boss ? 'is-boss' : ''} ${phase >= 3 ? 'is-rage' : ''}" style="--mob-op:${op}" role="img" aria-label="${xmlEsc(name)}">
    <div class="model-3d-aura mob-aura" aria-hidden="true"></div>
    <img class="model-3d-img" src="${pick.src}" alt="${xmlEsc(name)}">
    ${boss ? '<div class="boss-3d-ring" aria-hidden="true"></div>' : ''}
  </div>`;
}

export function sceneBackdrop(id) {
  const key = SCENE_ASSETS[id] ? id : 'ext';
  const src = SCENE_ASSETS[key];
  return `<div class="live-scene ls-${key}" data-region="${key}" aria-hidden="true">
    <img class="ls-img" src="${src}" alt="">
    <div class="ls-motes"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
  </div>`;
}

export function regionScene(id) {
  if (SCENE_ASSETS[id]) return sceneBackdrop(id);
  if (id === 'math') return sceneMath(id);
  if (id === 'chn') return sceneChn(id);
  if (id === 'eng') return sceneEng(id);
  if (id === 'poem') return scenePoem(id);
  if (id === 'ext') return sceneExt(id);
  return sceneReview(id);
}

// 掌握度环
export function ring(pct, { size = 44, stroke = 5, color = 'var(--primary)' } = {}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, pct));
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${((c * p) / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-size="${Math.round(size / 3.6)}" font-weight="700" fill="var(--ink)">${Math.round(p)}</text>
  </svg>`;
}

// 题目配图:钟面(认识时间)
export function clockFace(h, m) {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    const x1 = 60 + Math.sin(a) * 46;
    const y1 = 60 - Math.cos(a) * 46;
    const x2 = 60 + Math.sin(a) * 52;
    const y2 = 60 - Math.cos(a) * 52;
    const tx = 60 + Math.sin(a) * 38;
    const ty = 60 - Math.cos(a) * 38;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#334" stroke-width="2"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="10" text-anchor="middle" dominant-baseline="central" fill="#334">${i === 0 ? 12 : i}</text>`;
  }).join('');
  const ma = (m / 60) * 2 * Math.PI;
  const ha = (((h % 12) + m / 60) / 12) * 2 * Math.PI;
  return `<svg class="figure clock" viewBox="0 0 120 120" role="img" aria-label="钟面">
    <circle cx="60" cy="60" r="56" fill="#fff" stroke="#334" stroke-width="3"/>${ticks}
    <line x1="60" y1="60" x2="${(60 + Math.sin(ha) * 26).toFixed(1)}" y2="${(60 - Math.cos(ha) * 26).toFixed(1)}" stroke="#223" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="60" y1="60" x2="${(60 + Math.sin(ma) * 40).toFixed(1)}" y2="${(60 - Math.cos(ma) * 40).toFixed(1)}" stroke="#d9480f" stroke-width="3" stroke-linecap="round"/>
    <circle cx="60" cy="60" r="3.5" fill="#223"/>
  </svg>`;
}

// 题目配图:平面图形(平行四边形、三角形、梯形、长方形),标注底和高
export function shapeFigure(kind, a, b, c) {
  const W = 220;
  const H = 130;
  const lab = (x, y, t) => `<text x="${x}" y="${y}" font-size="13" text-anchor="middle" fill="#1d2340">${t}</text>`;
  let body = '';
  if (kind === 'rect') {
    body = `<rect x="40" y="25" width="140" height="80" fill="#e7efff" stroke="#3b5bdb" stroke-width="2"/>${lab(110, 122, a)}${lab(24, 70, b)}`;
  } else if (kind === 'para') {
    body = `<polygon points="70,25 190,25 150,105 30,105" fill="#e7efff" stroke="#3b5bdb" stroke-width="2"/><line x1="70" y1="25" x2="70" y2="105" stroke="#d9480f" stroke-dasharray="4 3"/>${lab(90, 122, `底 ${a}`)}${lab(96, 70, `高 ${b}`)}`;
  } else if (kind === 'tri') {
    body = `<polygon points="110,20 190,105 30,105" fill="#e7efff" stroke="#3b5bdb" stroke-width="2"/><line x1="110" y1="20" x2="110" y2="105" stroke="#d9480f" stroke-dasharray="4 3"/>${lab(110, 122, `底 ${a}`)}${lab(136, 70, `高 ${b}`)}`;
  } else if (kind === 'trap') {
    body = `<polygon points="75,25 150,25 195,105 30,105" fill="#e7efff" stroke="#3b5bdb" stroke-width="2"/><line x1="75" y1="25" x2="75" y2="105" stroke="#d9480f" stroke-dasharray="4 3"/>${lab(112, 18, `上底 ${a}`)}${lab(112, 122, `下底 ${b}`)}${lab(52, 70, `高 ${c}`)}`;
  }
  return `<svg class="figure shape" viewBox="0 0 ${W} ${H}" role="img" aria-label="图形">${body}</svg>`;
}

// 题目配图:分数圆(把圆平均分成 d 份,涂色 n 份)
export function fractionFigure(n, d) {
  const parts = Math.max(1, Math.min(12, d));
  const cx = 60;
  const cy = 60;
  const r = 50;
  let body = '';
  if (parts === 1) body = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${n >= 1 ? '#ffd43b' : '#fff'}" stroke="#334" stroke-width="2"/>`;
  else
    for (let i = 0; i < parts; i++) {
      const a0 = (i / parts) * 2 * Math.PI - Math.PI / 2;
      const a1 = ((i + 1) / parts) * 2 * Math.PI - Math.PI / 2;
      const x0 = (cx + r * Math.cos(a0)).toFixed(1);
      const y0 = (cy + r * Math.sin(a0)).toFixed(1);
      const x1 = (cx + r * Math.cos(a1)).toFixed(1);
      const y1 = (cy + r * Math.sin(a1)).toFixed(1);
      const large = a1 - a0 > Math.PI ? 1 : 0;
      body += `<path d="M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} Z" fill="${i < n ? '#ffd43b' : '#fff'}" stroke="#334" stroke-width="2"/>`;
    }
  return `<svg class="figure fraction" viewBox="0 0 120 120" role="img" aria-label="把圆平均分成 ${parts} 份,涂色 ${n} 份">${body}</svg>`;
}

// 题目配图:数一数(每组一种图标若干个),如 [{ icon: '🍎', n: 3 }, { icon: '🍐', n: 2 }]
export function itemsFigure(groups) {
  const rows = (groups || [])
    .map((g) => {
      const n = Math.max(0, Math.min(30, Number(g.n) || 0));
      const label = g.label ? `<span class="items-label">${g.label}</span>` : '';
      return `<div class="items-row">${label}<span class="items-icons" aria-label="${n} 个">${Array.from({ length: n }, () => `<span>${g.icon}</span>`).join('')}</span></div>`;
    })
    .join('');
  return `<div class="figure items" role="img">${rows}</div>`;
}

// 题目配图:一个角(度数 deg,0-180),标出角的弧线
export function angleFigure(deg, label) {
  const d = Math.max(5, Math.min(180, Number(deg) || 90));
  const ox = 60;
  const oy = 100;
  const len = 90;
  const a = (d * Math.PI) / 180;
  const x2 = (ox + len * Math.cos(a)).toFixed(1);
  const y2 = (oy - len * Math.sin(a)).toFixed(1);
  const ar = 22;
  const ax = (ox + ar * Math.cos(a)).toFixed(1);
  const ay = (oy - ar * Math.sin(a)).toFixed(1);
  const mark = d === 90 ? `<polyline points="${ox + 14},${oy} ${ox + 14},${oy - 14} ${ox},${oy - 14}" fill="none" stroke="#d9480f" stroke-width="2"/>` : `<path d="M${ox + ar},${oy} A${ar},${ar} 0 0 0 ${ax},${ay}" fill="none" stroke="#d9480f" stroke-width="2"/>`;
  const text = label ? `<text x="${ox + 34}" y="${oy - 8}" font-size="13" fill="#1d2340">${label}</text>` : '';
  return `<svg class="figure angle" viewBox="0 0 200 115" role="img" aria-label="角">
    <line x1="${ox}" y1="${oy}" x2="${ox + len + 40}" y2="${oy}" stroke="#3b5bdb" stroke-width="3" stroke-linecap="round"/>
    <line x1="${ox}" y1="${oy}" x2="${x2}" y2="${y2}" stroke="#3b5bdb" stroke-width="3" stroke-linecap="round"/>
    ${mark}${text}<circle cx="${ox}" cy="${oy}" r="3" fill="#1d2340"/>
  </svg>`;
}

// 题目配图:条形统计图,labels 与 values 一一对应
export function barsFigure(labels, values, unit = '') {
  const vals = (values || []).map((v) => Number(v) || 0);
  const max = Math.max(1, ...vals);
  const n = vals.length || 1;
  const W = 240;
  const H = 150;
  const bw = Math.min(36, (W - 40) / n - 10);
  const step = (W - 40) / n;
  const bars = vals
    .map((v, i) => {
      const h = Math.round((v / max) * 100);
      const x = 30 + i * step + (step - bw) / 2;
      return `<rect x="${x.toFixed(1)}" y="${120 - h}" width="${bw.toFixed(1)}" height="${h}" rx="3" fill="#4c6ef5"/><text x="${(x + bw / 2).toFixed(1)}" y="${114 - h}" font-size="11" text-anchor="middle" fill="#1d2340">${v}${unit}</text><text x="${(x + bw / 2).toFixed(1)}" y="136" font-size="11" text-anchor="middle" fill="#1d2340">${labels[i] ?? ''}</text>`;
    })
    .join('');
  return `<svg class="figure bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="条形统计图"><line x1="26" y1="120" x2="${W - 6}" y2="120" stroke="#334" stroke-width="1.5"/><line x1="26" y1="10" x2="26" y2="120" stroke="#334" stroke-width="1.5"/>${bars}</svg>`;
}

// 怪物:按名字里的线索程序化生成不同造型(幽灵/软泥/圆滚滚货、海盗、海妖、卷轴书灵、藤蔓、齿轮钟表等)。
// 不恐怖、偏滑稽;Boss 有王冠、光环与三阶段外观;血量越低身体越淡、表情越慌。
const MONSTER_THEMES = {
  math: [
    ['#6f8cf5', '#3450b8', '#ffd34d'],
    ['#8b72f2', '#4b37b0', '#ffe066'],
    ['#45b2e6', '#246bb4', '#ffd34d'],
  ],
  ink: [
    ['#c4a0ef', '#7650c4', '#ffe3a3'],
    ['#e8ad87', '#b9673f', '#ffe9c2'],
  ],
  sea: [
    ['#55bfd0', '#21809b', '#ffd166'],
    ['#f29272', '#c45542', '#ffe2ab'],
    ['#70b0ef', '#336cbe', '#ffd166'],
  ],
  forest: [
    ['#82ce88', '#408f59', '#f8e27c'],
    ['#b4d76a', '#659435', '#ffe089'],
  ],
  star: [
    ['#9775fa', '#5f3dc4', '#ffd34d'],
    ['#748ffc', '#3b5bdb', '#ffe066'],
  ],
  default: [
    ['#a48fe4', '#6650b6', '#ffd34d'],
    ['#76adda', '#3d70b6', '#ffe089'],
    ['#f2ac72', '#c96f3c', '#fff0b8'],
    ['#e68192', '#b5445e', '#ffe1a8'],
    ['#75c7b5', '#388f85', '#ffe089'],
  ],
};

function hashName(name) {
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

function monsterTheme(name) {
  if (/星尘|星轨|星象|试炼|苍穹|星光|逻辑|迷雾|拓展|幻影/.test(name)) return 'star';
  if (/海盗|船长|鹦鹉|海鸥|水母|螃蟹|章鱼|海妖|海|鱼|鲸/.test(name)) return 'sea';
  if (/藤|树|花|叶|虫|草|木|蝶|蛾/.test(name)) return 'forest';
  if (/卷轴|诗|书|页|墨|词|句|字|文|拼|音|标点|偏旁|部首|阅读|成语|修辞|关联/.test(name)) return 'ink';
  if (/算|加|减|乘|除|口诀|角|尺|钟|小数点|数|方程|图形|面积|平均|余数|进位|退位|顺序|凑整|未知数|天平|指针|错位|试商|迷宫|塔/.test(name)) return 'math';
  return 'default';
}

function xmlEsc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function monsterSvg(name, { boss = false, hpRatio = 1, phase = 1 } = {}) {
  const h = hashName(name);
  const theme = monsterTheme(name);
  const pal = MONSTER_THEMES[theme][h % MONSTER_THEMES[theme].length];
  const [light, dark, accent] = pal;
  const uid = uidOf('mo');
  const ratio = Math.max(0, Math.min(1, hpRatio));
  const low = ratio <= 0.36 && !boss;
  const rage = boss && phase >= 3;
  const boss2 = boss && phase >= 2;

  const tentacles = /水母|章鱼|海妖/.test(name);
  const crab = /螃蟹|蟹/.test(name);
  const bird = /鹦鹉|海鸥|鸟|鹰/.test(name);
  const pirate = /海盗|船长/.test(name);
  const scroll = /卷轴|书|页|诗卷|书虫|书灵/.test(name);
  const ghost = !scroll && !tentacles && (/鬼|幽灵|影|魂/.test(name) || (theme === 'default' && h % 3 === 0));
  const slime = !scroll && !ghost && !tentacles && (theme === 'forest' || h % 3 === 1);
  const winged = /蝶|蛾|飞|鹦鹉|海鸥|幽灵|鬼|蝠/.test(name) && !tentacles;

  const glyphPool = theme === 'math' ? ['+', '−', '×', '÷', '=', '?'] : theme === 'ink' ? ['诗', '词', '句', '字', '文'] : theme === 'sea' ? ['A', 'B', 'C', '?', 'abc'] : theme === 'forest' ? ['叶', '芽', '木'] : theme === 'star' ? ['★', '✦', '✧', '⚡'] : ['?', '!', '★'];
  const glyphs = [0, 1, 2]
    .map((i) => {
      const x = [-76, 72, 58][i];
      const y = [-58, -30, 60][i];
      const t = glyphPool[(h + i * 3) % glyphPool.length];
      return `<text x="${x}" y="${y}" class="glyph floaty f${i % 3}" font-size="${theme === 'ink' ? 22 : 24}" font-weight="800" fill="${accent}" opacity=".8" text-anchor="middle">${t}</text>`;
    })
    .join('');

  // 身体轮廓
  let body = '';
  if (scroll) {
    body = `<rect x="-43" y="-38" width="86" height="96" rx="10" fill="url(#${uid}b)" stroke="${shade(accent, -30)}" stroke-width="2"/>
      <rect x="-52" y="-48" width="104" height="18" rx="9" fill="${accent}" stroke="${shade(accent, -46)}" stroke-width="2"/>
      <rect x="-52" y="48" width="104" height="18" rx="9" fill="${accent}" stroke="${shade(accent, -46)}" stroke-width="2"/>
      <path d="M-28 -14 v46M-20 -14 v40" stroke="${shade(accent, -30)}" stroke-width="2" opacity=".28" stroke-linecap="round"/>
      <circle cx="-52" cy="-39" r="4" fill="${shade(accent, -56)}" opacity=".6"/><circle cx="52" cy="-39" r="4" fill="${shade(accent, -56)}" opacity=".6"/>`;
  } else if (ghost) {
    body = `<path d="M-47 20 C-51 -22 -27 -46 0 -46 C27 -46 51 -22 47 20 C47 42 54 56 42 63 C34 67 28 58 22 62 C14 68 8 58 0 62 C-8 66 -14 58 -22 62 C-28 66 -36 64 -42 58 C-52 46 -47 38 -47 20 Z" fill="url(#${uid}b)" stroke="${shade(dark, -22)}" stroke-width="2"/>`;
  } else if (slime) {
    body = `<path d="M-50 30 C-50 2 -30 -40 0 -40 C30 -40 50 2 50 30 C50 52 34 64 0 64 C-34 64 -50 52 -50 30 Z" fill="url(#${uid}b)" stroke="${shade(dark, -22)}" stroke-width="2"/>
      <path d="M-28 -32 C-34 -38 -34 -40 -30 -44 C-26 -48 -22 -46 -24 -40 Z" fill="url(#${uid}b)" opacity=".9"/>`;
  } else {
    body = `<path d="M-46 22 C-48 -22 -28 -46 0 -46 C28 -46 48 -22 46 22 C46 48 28 62 0 62 C-28 62 -46 48 -46 22 Z" fill="url(#${uid}b)" stroke="${shade(dark, -22)}" stroke-width="2"/>
      <ellipse cx="-28" cy="58" rx="13" ry="8" fill="${shade(dark, -8)}"/><ellipse cx="28" cy="58" rx="13" ry="8" fill="${shade(dark, -8)}"/>`;
  }

  // 身体后的配件
  let behind = '';
  if (boss) {
    behind += `<circle cx="0" cy="4" r="78" fill="url(#${uid}aura)" class="boss-aura"/><circle cx="0" cy="4" r="66" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="5 9" opacity=".55" class="boss-ring"/>`;
    if (rage) behind += `<circle cx="0" cy="4" r="72" fill="none" stroke="#ff6b6b" stroke-width="5" opacity=".4" class="boss-rage"/>`;
    behind += `<path d="M-33 -38 C-56 -52 -66 -74 -52 -88 C-44 -70 -34 -62 -22 -56 Z" fill="${accent}" stroke="${shade(accent, -45)}" stroke-width="2"/><path d="M33 -38 C56 -52 66 -74 52 -88 C44 -70 34 -62 22 -56 Z" fill="${accent}" stroke="${shade(accent, -45)}" stroke-width="2"/>`;
  }
  if (winged) {
    const wingCol = theme === 'sea' ? shade(light, 18) : accent;
    behind += `<path d="M-36 2 C-70 -32 -96 -8 -76 14 C-92 30 -66 50 -36 32 Z" fill="${wingCol}" opacity=".85" stroke="${shade(wingCol, -40)}" stroke-width="2"/>
      <path d="M36 2 C70 -32 96 -8 76 14 C92 30 66 50 36 32 Z" fill="${wingCol}" opacity=".85" stroke="${shade(wingCol, -40)}" stroke-width="2"/>
      <path d="M-42 14 C-60 6 -74 12 -78 18 M42 14 C60 6 74 12 78 18" stroke="${shade(wingCol, -35)}" stroke-width="2" fill="none" opacity=".6"/>`;
  }
  if (tentacles) {
    behind += `<g fill="none" stroke="${shade(dark, -10)}" stroke-width="13" stroke-linecap="round" class="tentacles">
        <path d="M-34 42 C-48 58 -38 72 -24 66 C-16 62 -20 54 -12 58"/>
        <path d="M-12 48 C-18 66 -2 76 8 64"/>
        <path d="M14 48 C18 66 34 74 42 62"/>
        <path d="M34 40 C50 54 46 72 60 66"/>
      </g>`;
  }
  if (pirate) {
    behind += `<path d="M-56 -34 C-42 -76 42 -76 56 -34 C38 -24 -38 -24 -56 -34 Z" fill="#2f3550" stroke="#1c2136" stroke-width="2"/>
      <path d="M-42 -42 C-24 -62 24 -62 42 -42" stroke="${accent}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g transform="translate(0,-48) scale(.9)"><path d="M0 -8 L2.4 -2.6 8 -2 3.7 1.8 4.8 7.5 0 4.6 -4.8 7.5 -3.7 1.8 -8 -2 -2.4 -2.6 Z" fill="${accent}"/></g>`;
  }
  if (theme === 'math' && !boss) {
    behind += `<g transform="translate(48,-40)"><g class="gear"><circle r="15" fill="${shade(dark, 18)}" opacity=".9"/><circle r="6" fill="${shade(light, 18)}"/>${Array.from({ length: 8 }, (_, i) => `<rect x="-3" y="-21" width="6" height="9" rx="2" fill="${shade(dark, 18)}" transform="rotate(${i * 45})"/>`).join('')}</g></g>
      <g transform="translate(-52,34)"><g class="gear gear-slow"><circle r="10" fill="${shade(light, 6)}" opacity=".92"/><circle r="4" fill="${shade(dark, 6)}"/>${Array.from({ length: 6 }, (_, i) => `<rect x="-2.5" y="-15" width="5" height="7" rx="1.5" fill="${shade(light, 6)}" transform="rotate(${i * 60})"/>`).join('')}</g></g>`;
  }
  if (scroll) {
    behind += `<g class="brush" transform="translate(46,-16) rotate(28)"><rect x="-5" y="-46" width="10" height="66" rx="4" fill="#8a5a2b"/><path d="M-5 20 L-10 48 Q0 58 10 48 L5 20 Z" fill="#3a2a3f"/><rect x="-6" y="-52" width="12" height="10" rx="3" fill="${accent}"/></g>`;
  }

  // 顶部装饰
  let top = '';
  if (boss) {
    top += `<path d="M-28 -46 L-34 -80 L-15 -66 L0 -90 L15 -66 L34 -80 L28 -46 Z" fill="${accent}" stroke="${shade(accent, -50)}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-64" r="5.5" fill="#ff5f7e" stroke="#fff" stroke-width="1.6"/><circle cx="-20" cy="-62" r="3" fill="#fff" opacity=".8"/><circle cx="20" cy="-62" r="3" fill="#fff" opacity=".8"/>`;
  } else if (pirate) {
    // 帽子已在 behind 里
  } else if (theme === 'forest') {
    top += `<path d="M0 -44 C0 -62 0 -66 0 -70" stroke="#3f8a56" stroke-width="4" stroke-linecap="round"/><path d="M0 -54 C-10 -72 -26 -74 -34 -64 C-26 -52 -12 -48 0 -54 Z" fill="#9fe07a" stroke="#3f8a56" stroke-width="2"/><path d="M0 -58 C10 -76 26 -78 34 -68 C26 -56 12 -52 0 -58 Z" fill="#b6ea8f" stroke="#3f8a56" stroke-width="2"/>`;
  } else if (theme === 'ink') {
    top += `<path d="M-26 -44 C-22 -62 22 -62 26 -44 Z" fill="${shade(dark, 18)}" stroke="${shade(dark, -16)}" stroke-width="2"/><rect x="-6" y="-68" width="12" height="12" rx="3" fill="${accent}"/><path d="M0 -56 v8" stroke="${shade(accent, -40)}" stroke-width="3"/>`;
  } else if (theme === 'sea') {
    top += `<path d="M-24 -42 C-16 -58 -4 -62 0 -66 C4 -62 16 -58 24 -42 Z" fill="${accent}" stroke="${shade(accent, -42)}" stroke-width="2"/><circle cx="0" cy="-60" r="4" fill="#fff" opacity=".85"/>`;
  } else if (theme === 'math') {
    top += `<path d="M-20 -42 L-26 -62 L-10 -52 Z M20 -42 L26 -62 L10 -52 Z" fill="${accent}" stroke="${shade(accent, -42)}" stroke-width="2"/>`;
  } else {
    top += `<path d="M-16 -42 L-20 -58 L-7 -50 Z M16 -42 L20 -58 L7 -50 Z" fill="${accent}" opacity=".9"/>`;
  }

  // 脸部
  const eyeY = scroll ? 4 : 5;
  const eyeRx = low ? 11.5 : 12.5;
  const eyeRy = low ? 12 : 14;
  const brow = rage
    ? `<path d="M-32 -14 L-10 -6 M32 -14 L10 -6" stroke="${shade(dark, -42)}" stroke-width="4.5" stroke-linecap="round"/>`
    : low
      ? `<path d="M-31 -8 Q-21 -20 -9 -12 M31 -8 Q21 -20 9 -12" stroke="${shade(dark, -42)}" stroke-width="3.6" stroke-linecap="round" fill="none"/>`
      : `<path d="M-31 -13 Q-20 -19 -9 -14 M31 -13 Q20 -19 9 -14" stroke="${shade(dark, -42)}" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
  const mouth = bird
    ? `<path d="M-11 24 L14 31 L-10 38 Z" fill="#ffb23e" stroke="#b97412" stroke-width="2" stroke-linejoin="round"/><path d="M-8 31 L10 31" stroke="#b97412" stroke-width="1.6"/>`
    : low
      ? `<path d="M-13 32 Q-7 25 0 31 T13 30" stroke="${shade(dark, -46)}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : rage
        ? `<path d="M-16 25 Q0 40 16 25 Z" fill="#42192b"/><path d="M-11 27 L-7 34 L-3 27 Z M3 27 L7 34 L11 27 Z" fill="#fff"/>`
        : `<path d="M-13 26 Q0 39 13 26 Z" fill="#42192b"/><path d="M-6 33 Q0 38 6 33 Q0 29 -6 33 Z" fill="#ff8fa3"/><path d="M-9 27 L-6 32 L-3 27 Z M3 27 L6 32 L9 27 Z" fill="#fff" opacity=".95"/>`;
  const blush = `<ellipse cx="-34" cy="24" rx="7" ry="4" fill="#ff8a9a" opacity=".38"/><ellipse cx="34" cy="24" rx="7" ry="4" fill="#ff8a9a" opacity=".38"/>`;
  const face = `<g class="monster-face">
      ${brow}
      <ellipse cx="-19" cy="${eyeY}" rx="${eyeRx}" ry="${eyeRy}" fill="#fff"/><ellipse cx="19" cy="${eyeY}" rx="${eyeRx}" ry="${eyeRy}" fill="#fff"/>
      <circle cx="-22" cy="${eyeY + 2}" r="6.2" fill="#241b33"/><circle cx="16" cy="${eyeY + 2}" r="6.2" fill="#241b33"/>
      <circle cx="-24" cy="${eyeY}" r="2.1" fill="#fff"/><circle cx="14" cy="${eyeY}" r="2.1" fill="#fff"/>
      <circle cx="-19.5" cy="${eyeY + 5}" r="1" fill="#fff" opacity=".8"/><circle cx="18.5" cy="${eyeY + 5}" r="1" fill="#fff" opacity=".8"/>
      ${blush}${mouth}
    </g>`;
  // 海盗眼罩:放在脸部之后遮住一只眼
  const patch = pirate
    ? `<path d="M-34 -16 L30 6" stroke="#1f2438" stroke-width="3.5"/><ellipse cx="19" cy="${eyeY}" rx="14" ry="13" fill="#232840" stroke="#111527" stroke-width="2"/><circle cx="19" cy="${eyeY}" r="3" fill="${accent}" opacity=".8"/>`
    : '';
  // 螃蟹的大钳子
  const claws = crab
    ? `<g fill="url(#${uid}b)" stroke="${shade(dark, -22)}" stroke-width="2"><path d="M-40 14 C-68 0 -84 22 -66 36 C-80 46 -64 62 -44 48 C-52 38 -50 24 -40 14 Z"/><path d="M40 14 C68 0 84 22 66 36 C80 46 64 62 44 48 C52 38 50 24 40 14 Z"/></g><path d="M-66 36 l-10 4 M66 36 l10 4" stroke="${shade(dark, -30)}" stroke-width="3" stroke-linecap="round"/>`
    : '';
  const arms =
    !scroll && !tentacles && !crab && !winged
      ? `<path d="M-44 20 C-60 22 -66 34 -60 44" stroke="${shade(dark, -6)}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M44 20 C60 22 66 34 60 44" stroke="${shade(dark, -6)}" stroke-width="13" stroke-linecap="round" fill="none"/>`
      : '';
  const belly = !scroll ? `<ellipse cx="0" cy="36" rx="23" ry="16" fill="#fff" opacity=".2"/>` : '';

  return `<svg viewBox="-100 -122 200 212" class="monster ${boss ? 'monster-boss' : ''} ${theme}" role="img" aria-label="${xmlEsc(name)}">
    <defs>
      <radialGradient id="${uid}b" cx="38%" cy="28%" r="82%"><stop offset="0" stop-color="${shade(light, 26)}"/><stop offset=".55" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
      <radialGradient id="${uid}aura" cx="50%" cy="50%" r="50%"><stop offset=".45" stop-color="${accent}" stop-opacity=".37"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="monster-body" opacity="${(0.58 + 0.42 * ratio).toFixed(2)}">
      ${behind}
      ${body}
      ${belly}${claws}${arms}${top}
      ${face}${patch}
    </g>
    ${glyphs}
  </svg>`;
}
