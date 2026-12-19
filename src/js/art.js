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
  <g class="body">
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
    <g class="eyes"><circle cx="-11" cy="-1" r="3.4" fill="#2a1f1a"/><circle cx="11" cy="-1" r="3.4" fill="#2a1f1a"/>
    <circle cx="-10" cy="-2.2" r="1" fill="#fff"/><circle cx="12" cy="-2.2" r="1" fill="#fff"/></g>
    ${glasses}
    <ellipse cx="-19" cy="14" rx="5" ry="3" fill="#f19c9c" opacity="0.45"/><ellipse cx="19" cy="14" rx="5" ry="3" fill="#f19c9c" opacity="0.45"/>
    <g transform="translate(0,22)"><path class="mouth" d="${F.mouth}" stroke="#7a3b2e" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
  </g>
</svg>`;
}

// 战斗场景背景:每个区域一套配色和远景,用 SVG 分层绘制,铺满战斗区域
const SCENES = {
  math: { sky: ['#e8f0ff', '#c9dbff'], far: '#a9c2f2', near: '#7f9fe0', deco: 'tower' },
  chn: { sky: ['#e9f7ef', '#c7ecd6'], far: '#9fd6b5', near: '#5fb487', deco: 'tree' },
  eng: { sky: ['#fff2e3', '#ffd9b0'], far: '#f6c08a', near: '#6fb3d9', deco: 'sea' },
  poem: { sky: ['#f2ecfb', '#ddd0f5'], far: '#c3b0e6', near: '#9a82cf', deco: 'moon' },
  review: { sky: ['#f3f1ec', '#e2ddd1'], far: '#cfc7b6', near: '#a99f8a', deco: 'tree' },
};

export function regionScene(id) {
  const s = SCENES[id] || SCENES.review;
  const deco =
    s.deco === 'tower'
      ? '<g fill="#ffffff" opacity=".55"><rect x="70" y="60" width="26" height="80" rx="3"/><rect x="104" y="40" width="30" height="100" rx="3"/><rect x="560" y="70" width="24" height="70" rx="3"/><rect x="590" y="50" width="34" height="90" rx="3"/></g>'
      : s.deco === 'sea'
        ? '<path d="M0 150 Q 80 140 160 150 T 320 150 T 480 150 T 640 150 V200 H0Z" fill="#ffffff" opacity=".35"/>'
        : s.deco === 'moon'
          ? '<circle cx="560" cy="48" r="22" fill="#fffbe6" opacity=".9"/><g fill="#fff" opacity=".8"><circle cx="120" cy="40" r="2"/><circle cx="200" cy="25" r="1.5"/><circle cx="420" cy="35" r="2"/><circle cx="480" cy="70" r="1.5"/></g>'
          : '<g fill="#ffffff" opacity=".45"><circle cx="90" cy="110" r="34"/><circle cx="130" cy="100" r="26"/><circle cx="560" cy="105" r="30"/><circle cx="600" cy="115" r="24"/></g>';
  return `<svg class="scene" viewBox="0 0 640 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.sky[0]}"/><stop offset="1" stop-color="${s.sky[1]}"/></linearGradient></defs>
    <rect width="640" height="200" fill="url(#sky-${id})"/>
    ${deco}
    <path d="M0 150 C 120 120 220 165 330 140 S 520 120 640 145 V200 H0Z" fill="${s.far}"/>
    <path d="M0 172 C 140 150 260 188 380 168 S 560 158 640 172 V200 H0Z" fill="${s.near}"/>
  </svg>`;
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
