// 人物与怪物的占位立绘(SVG)。正式版替换为 3D 写实模型,这里只用来验证表情随情境变化的体验。

const LOOKS = {
  tutor: { skin: '#f1c9a5', hair: '#2b2b33', outfit: '#2d3a55', accent: '#c9a227', glasses: true, hairStyle: 'short' },
  star: { skin: '#f6d2b3', hair: '#5a3b2a', outfit: '#3f7dd8', accent: '#ffd34d', hairStyle: 'kid', badge: true },
  sword: { skin: '#f4cfb0', hair: '#c8322f', outfit: '#1f2a44', accent: '#c7ccd6', hairStyle: 'ponytail', armor: true },
  shield: { skin: '#e9bf98', hair: '#3a2c22', outfit: '#6b7380', accent: '#c7ccd6', hairStyle: 'short', armor: true },
  medic: { skin: '#f6d6bd', hair: '#4b3524', outfit: '#e8e2cf', accent: '#4caf72', hairStyle: 'bob' },
};

// 表情:眉毛角度与嘴型
const FACES = {
  happy: { brow: 0, mouth: 'M-9 4 Q0 12 9 4' },
  encourage: { brow: -2, mouth: 'M-8 5 Q0 10 8 5' },
  think: { brow: 3, mouth: 'M-6 7 L6 6' },
  surprise: { brow: -4, mouth: 'M-4 6 Q0 14 4 6 Q0 2 -4 6' },
  worry: { brow: 5, mouth: 'M-7 9 Q0 4 7 9' },
  proud: { brow: -1, mouth: 'M-9 3 Q0 13 9 3' },
  playful: { brow: -3, mouth: 'M-8 4 Q2 12 9 2' },
  serious: { brow: 2, mouth: 'M-7 7 L7 7' },
};

export function portrait(id, emotion = 'happy', { skinColor } = {}) {
  const L = LOOKS[id] || LOOKS.star;
  const F = FACES[emotion] || FACES.happy;
  const outfit = skinColor || L.outfit;
  const hairBack =
    L.hairStyle === 'ponytail'
      ? `<path d="M40 -6 C70 0 72 60 52 96 C48 70 44 40 30 14 Z" fill="${L.hair}"/>`
      : L.hairStyle === 'bob'
        ? `<path d="M-34 -10 C-40 30 -30 40 -26 44 L26 44 C30 40 40 30 34 -10 Z" fill="${L.hair}"/>`
        : '';
  const hairFront =
    L.hairStyle === 'kid'
      ? `<path d="M-32 -6 C-30 -40 30 -40 32 -6 C20 -20 6 -14 0 -22 C-8 -14 -20 -20 -32 -6 Z" fill="${L.hair}"/>`
      : L.hairStyle === 'ponytail'
        ? `<path d="M-32 -4 C-32 -42 32 -42 32 -4 C24 -24 -10 -26 -32 -4 Z" fill="${L.hair}"/><circle cx="30" cy="-24" r="6" fill="${L.accent}"/>`
        : `<path d="M-32 -6 C-30 -40 30 -40 32 -6 C22 -22 -22 -22 -32 -6 Z" fill="${L.hair}"/>`;
  const armor = L.armor
    ? `<path d="M-46 112 C-46 92 -30 84 -22 84 L22 84 C30 84 46 92 46 112 Z" fill="${L.accent}" opacity="0.95"/><path d="M0 92 L8 104 L0 116 L-8 104 Z" fill="#c8322f"/>`
    : '';
  const badge = L.badge ? `<path d="M18 104 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1 Z" fill="${L.accent}"/>` : '';
  const glasses = L.glasses
    ? `<g fill="none" stroke="#222" stroke-width="1.6"><circle cx="-11" cy="-2" r="7"/><circle cx="11" cy="-2" r="7"/><path d="M-4 -2 L4 -2"/></g>`
    : '';
  return `<svg viewBox="-80 -70 160 200" class="portrait" role="img" aria-label="${id}">
  <g transform="translate(0,0)">
    ${hairBack}
    <path d="M-56 130 C-56 96 -36 80 -14 78 L14 78 C36 80 56 96 56 130 Z" fill="${outfit}"/>
    ${armor}${badge}
    <rect x="-9" y="56" width="18" height="24" fill="${L.skin}"/>
    <ellipse cx="0" cy="12" rx="32" ry="42" fill="${L.skin}"/>
    ${hairFront}
    <g transform="translate(0,-10)">
      <path d="M-18 ${-4 + F.brow} L-5 ${-6 - F.brow / 2}" stroke="#3a2a20" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M18 ${-4 + F.brow} L5 ${-6 - F.brow / 2}" stroke="#3a2a20" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <circle cx="-11" cy="-1" r="3.4" fill="#2a1f1a"/><circle cx="11" cy="-1" r="3.4" fill="#2a1f1a"/>
    <circle cx="-10" cy="-2.2" r="1" fill="#fff"/><circle cx="12" cy="-2.2" r="1" fill="#fff"/>
    ${glasses}
    <ellipse cx="-19" cy="14" rx="5" ry="3" fill="#f19c9c" opacity="0.45"/><ellipse cx="19" cy="14" rx="5" ry="3" fill="#f19c9c" opacity="0.45"/>
    <g transform="translate(0,22)"><path d="${F.mouth}" stroke="#7a3b2e" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
  </g>
</svg>`;
}

// 怪物:滑稽不恐怖,被击中后“变淡、被驱散”
const MONSTER_COLORS = ['#8e7cc3', '#6fa8dc', '#93c47d', '#f6b26b', '#e06666', '#76a5af'];

export function monsterSvg(name, { boss = false, hpRatio = 1 } = {}) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const color = MONSTER_COLORS[h % MONSTER_COLORS.length];
  const size = boss ? 1.25 : 1;
  const opacity = 0.35 + 0.65 * hpRatio;
  const horns = boss ? '<path d="M-30 -46 L-22 -70 L-12 -48 Z M30 -46 L22 -70 L12 -48 Z" fill="#c9a227"/>' : '';
  return `<svg viewBox="-80 -80 160 150" class="monster" role="img" aria-label="${name}">
  <g transform="scale(${size})" opacity="${opacity.toFixed(2)}">
    ${horns}
    <path d="M-46 30 C-60 -10 -40 -56 0 -56 C40 -56 60 -10 46 30 C40 44 30 36 22 46 C14 36 6 48 0 40 C-6 48 -14 36 -22 46 C-30 36 -40 44 -46 30 Z" fill="${color}"/>
    <ellipse cx="-15" cy="-14" rx="10" ry="12" fill="#fff"/><ellipse cx="15" cy="-14" rx="10" ry="12" fill="#fff"/>
    <circle cx="-13" cy="-11" r="5" fill="#222"/><circle cx="17" cy="-11" r="5" fill="#222"/>
    <path d="M-14 12 Q0 22 14 12" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-5 13 L-2 19 L1 13" fill="#fff"/>
  </g>
</svg>`;
}
