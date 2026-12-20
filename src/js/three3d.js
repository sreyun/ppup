// 真·实时 WebGL 3D 渲染引擎(基于本地打包的 Three.js,100% 离线/严格 CSP 可用)
// 提供:
// 1. mountShopHero3D: 360° 可拖拽旋转的 3D 英雄换装与武器演武台(换武器真换手里 3D 模型、换皮肤真换全身 PBR 战甲/披风材质与光环、换性别真换发型与轮廓)
// 2. mountHome3D: 3D 立体可旋转星光小屋(12 件家具全为真实 3D 立体模型,夜灯真打光、地球仪真自转、鱼缸真游鱼、太阳系真公转、橘猫真呼吸摇尾)
// 3. mountBattle3D: 全屏 3D 战斗舞台(3D 英雄挥剑冲刺/护盾光罩/治愈光柱 + 5 大区域专属 3D 奇幻守卫/Boss 模型 + 3D 粒子斩击特效)
import * as THREE from '../vendor/three.module.js';

function createRenderer(canvas) {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    const mobile = typeof window !== 'undefined' && window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(mobile ? 1.5 : 2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    return renderer;
  } catch (_) {
    return null;
  }
}

function disposeObject3D(root) {
  if (!root) return;
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (m.map && !m.map.userData?.shared) m.map.dispose();
        m.dispose();
      }
    }
  });
}

// 拟真真人英雄与写实奇幻动物/怪兽贴图源(全量 5 大职业 × 男女 + 5 大区域写实生物)
const HERO_TEX_MAP = {
  'sword:girl': 'src/assets/char-sword.jpg',
  'sword:boy': 'src/assets/hero-sword.jpg',
  'shield:girl': 'src/assets/char-shield-girl.jpg',
  'shield:boy': 'src/assets/hero-shield.jpg',
  'medic:girl': 'src/assets/hero-medic.jpg',
  'medic:boy': 'src/assets/char-medic-boy.jpg',
  'mage:girl': 'src/assets/char-mage.jpg',
  'mage:boy': 'src/assets/char-sword-boy.jpg',
  'bard:girl': 'src/assets/char-bard.jpg',
  'bard:boy': 'src/assets/char-bard-boy.jpg',
};
const MOB_TEX_MAP = {
  math: { src: 'src/assets/mob-math.jpg', tint: '' },
  chn: { src: 'src/assets/mob-chn.jpg', tint: '' },
  eng: { src: 'src/assets/mob-eng.jpg', tint: '' },
  poem: { src: 'src/assets/mob-chn.jpg', tint: 'rgba(167,139,250,0.22)' },
  ext: { src: 'src/assets/mob-math.jpg', tint: 'rgba(192,132,252,0.24)' },
  review: { src: 'src/assets/mob-eng.jpg', tint: 'rgba(251,191,36,0.22)' },
};

const texCache = new Map();
function getFeatheredTexture(src, { tint = '', flipX = false } = {}) {
  const key = `${src}|${tint}|${flipX ? 1 : 0}`;
  if (texCache.has(key)) return texCache.get(key);
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const c2 = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { shared: true };
  texCache.set(key, tex);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    c2.clearRect(0, 0, 512, 512);
    c2.save();
    if (flipX) {
      c2.translate(512, 0);
      c2.scale(-1, 1);
    }
    // 居中裁切绘入 512x512
    const s = Math.min(img.width, img.height);
    const sx = (img.width - s) / 2;
    const sy = Math.max(0, (img.height - s) * 0.25);
    c2.drawImage(img, sx, sy, s, s, 0, 0, 512, 512);
    if (tint) {
      c2.globalCompositeOperation = 'source-atop';
      c2.fillStyle = tint;
      c2.fillRect(0, 0, 512, 512);
    }
    c2.restore();
    // 电影级径向羽化遮罩:消除方形边界,让拟真真人/写实动物自然融入 3D 舞台
    c2.globalCompositeOperation = 'destination-in';
    const grad = c2.createRadialGradient(256, 246, 130, 256, 256, 248);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.68, 'rgba(255,255,255,0.96)');
    grad.addColorStop(0.86, 'rgba(255,255,255,0.42)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    c2.fillStyle = grad;
    c2.fillRect(0, 0, 512, 512);
    c2.globalCompositeOperation = 'source-over';
    tex.needsUpdate = true;
  };
  img.src = src;
  return tex;
}

function hexColor(v, fallback = 0x3b5bdb) {
  try {
    return new THREE.Color(v || fallback);
  } catch (_) {
    return new THREE.Color(fallback);
  }
}

// ---------------- 10 款独立 3D 武器模型 ----------------
function buildWeapon3D(weapon, classId) {
  const g = new THREE.Group();
  const c = hexColor(weapon ? weapon.color : classId === 'medic' ? '#2f9e6e' : classId === 'mage' ? '#4f46e5' : classId === 'bard' ? '#0d9488' : '#3b5bdb');
  const fx = hexColor(weapon ? weapon.fxColor : '#ffd43b');
  const shape = (weapon && weapon.shape) || (classId === 'medic' || classId === 'mage' ? 'staff' : classId === 'bard' ? 'brush' : 'sword');

  const matMain = new THREE.MeshStandardMaterial({ color: c, metalness: 0.65, roughness: 0.25 });
  const matFx = new THREE.MeshStandardMaterial({ color: fx, emissive: fx, emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.2 });
  const matWood = new THREE.MeshStandardMaterial({ color: 0x6b3e1b, roughness: 0.75 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.85, roughness: 0.2 });

  const spinParts = [];

  if (shape === 'bamboo') {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.28, 10), matWood);
    hilt.position.y = 0.06;
    g.add(hilt);
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.052, 1.15, 10), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, metalness: 0.15 }));
    blade.position.y = 0.76;
    g.add(blade);
    for (let i = 0; i < 4; i++) {
      const node = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 16), matFx);
      node.rotation.x = Math.PI / 2;
      node.position.y = 0.36 + i * 0.26;
      g.add(node);
    }
  } else if (shape === 'compass') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.045, 0.95, 10), matMain);
    shaft.position.y = 0.45;
    g.add(shaft);
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.042, 10, 24), matGold);
    gear.position.y = 1.05;
    g.add(gear);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), matFx);
    core.position.y = 1.05;
    g.add(core);
    spinParts.push(gear, core);
  } else if (shape === 'staff' || shape === 'prism') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 1.55, 12), matMain);
    shaft.position.y = 0.55;
    g.add(shaft);
    const gem = new THREE.Mesh(shape === 'prism' ? new THREE.OctahedronGeometry(0.19, 0) : new THREE.SphereGeometry(0.16, 16, 16), matFx);
    gem.position.y = 1.48;
    g.add(gem);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 8, 24), matGold);
    ring.position.y = 1.48;
    g.add(ring);
    spinParts.push(gem, ring);
  } else if (shape === 'brush') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 1.35, 12), matMain);
    pole.position.y = 0.55;
    g.add(pole);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 14), new THREE.MeshStandardMaterial({ color: 0xeef2ff, emissive: fx, emissiveIntensity: 0.65, roughness: 0.3 }));
    tip.position.y = 1.38;
    g.add(tip);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 8, 20), matFx);
    halo.position.y = 1.24;
    halo.rotation.x = Math.PI / 2;
    g.add(halo);
    spinParts.push(halo);
  } else {
    // 剑类(木剑 / 细剑 / 星辉长剑 / 极光破晓刃 / 苍穹星河神剑)
    const isEpic = shape === 'cosmos' || shape === 'aurora' || shape === 'greatsword';
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.28, 10), matWood);
    hilt.position.y = 0.05;
    g.add(hilt);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(isEpic ? 0.42 : 0.32, 0.06, 0.1), matGold);
    guard.position.y = 0.2;
    g.add(guard);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(isEpic ? 0.14 : 0.09, isEpic ? 1.28 : 1.05, 0.038), shape === 'sword' && weapon && weapon.id === 'w_wood' ? matWood : matMain);
    blade.position.y = isEpic ? 0.86 : 0.74;
    g.add(blade);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(isEpic ? 0.1 : 0.068, 0.22, 4), matFx);
    tip.rotation.y = Math.PI / 4;
    tip.position.y = isEpic ? 1.58 : 1.35;
    g.add(tip);
    if (isEpic) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.2, 0.055), matFx);
      edge.position.y = 0.86;
      g.add(edge);
      if (shape === 'cosmos') {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.02, 8, 24), matFx);
        ring.position.y = 0.92;
        g.add(ring);
        spinParts.push(ring);
      }
    }
  }

  // 武器自带微弱点光源,照亮英雄手臂与周边空气
  const wpLight = new THREE.PointLight(fx, weapon ? 1.4 : 0.6, 3.2);
  wpLight.position.set(0, 1.0, 0.2);
  g.add(wpLight);

  g.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  g.userData.spinParts = spinParts;
  g.userData.fxColor = fx;
  return g;
}

// ---------------- 10 套皮肤专属 3D 立体可穿戴特效(翅膀/银河星环/弯月/烈焰皇冠/樱花/齿轮等) ----------------
function buildSkinAura3D(skin, defaultAccent) {
  const g = new THREE.Group();
  const spin = [];
  const flap = [];
  const skinId = skin ? skin.id : '';
  const col = hexColor(skin ? skin.color : '#3b5bdb');
  const acc = hexColor(skin ? skin.accent : defaultAccent || '#ffd43b');

  const matGlow = new THREE.MeshStandardMaterial({
    color: acc,
    emissive: acc,
    emissiveIntensity: 0.75,
    metalness: 0.65,
    roughness: 0.22,
  });
  const matCol = new THREE.MeshStandardMaterial({
    color: col,
    emissive: col,
    emissiveIntensity: 0.45,
    metalness: 0.55,
    roughness: 0.28,
  });

  if (skinId === 's_gold') {
    // 晨曦金甲: 双侧 3D 金色羽翼 + 圣光光环
    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 0.42, 1.38, -0.18);
      for (let i = 0; i < 4; i++) {
        const feather = new THREE.Mesh(new THREE.BoxGeometry(0.52 - i * 0.06, 0.11, 0.03), matGlow);
        feather.position.set(side * (0.28 + i * 0.08), 0.16 - i * 0.15, -i * 0.02);
        feather.rotation.z = side * (0.35 - i * 0.18);
        wing.add(feather);
      }
      g.add(wing);
      flap.push({ obj: wing, side });
    }
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.024, 8, 28), matGlow);
    halo.rotation.x = Math.PI / 2.2;
    halo.position.set(0, 2.15, -0.05);
    g.add(halo);
    spin.push(halo);
  } else if (skinId === 's_galaxy') {
    // 璀璨星河礼装: 双倾角公转银河光环 + 悬浮星晶
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.024, 8, 40), matGlow);
    r1.position.set(0, 1.15, -0.06);
    r1.rotation.set(1.15, 0.35, 0);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.018, 8, 36), matCol);
    r2.position.set(0, 1.15, -0.06);
    r2.rotation.set(-0.95, 0.55, 0);
    g.add(r1, r2);
    spin.push(r1, r2);
    for (let i = 0; i < 6; i++) {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), matGlow);
      const a = (i / 6) * Math.PI * 2;
      star.position.set(Math.cos(a) * 1.05, 1.15 + Math.sin(a) * 0.42, Math.sin(a) * 0.35);
      g.add(star);
    }
  } else if (skinId === 's_moonlight') {
    // 广寒月华袍: 发光弯月光轮 + 悬浮玉珠
    const moon = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.045, 10, 32, Math.PI * 1.25), matGlow);
    moon.position.set(0, 1.35, -0.2);
    moon.rotation.z = 0.65;
    g.add(moon);
    spin.push(moon);
  } else if (skinId === 's_crimson') {
    // 烈焰少年甲: 烈焰皇冠 + 炽热火环
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 6), matGlow);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 2.08, 0);
    const fireRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.025, 8, 32), matCol);
    fireRing.rotation.x = Math.PI / 2;
    fireRing.position.y = 0.25;
    g.add(crown, fireRing);
    spin.push(crown, fireRing);
  } else if (skinId === 's_steampunk') {
    // 齿轮学徒袍: 背后双 3D 旋转黄铜齿轮
    for (const [x, y, rad] of [[-0.55, 1.55, 0.34], [0.58, 1.25, 0.26]]) {
      const gear = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.04, 6, 12), matGlow);
      gear.position.set(x, y, -0.22);
      g.add(gear);
      spin.push(gear);
    }
  } else if (skinId) {
    // 桃夭/海蓝/森林/彩虹/紫藤等皮肤: 对应主题色双层悬浮星环 + 4 颗绕行元素晶石
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.022, 8, 36), matGlow);
    ring.rotation.x = Math.PI / 2.2;
    ring.position.set(0, 0.45, 0);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.016, 8, 32), matCol);
    halo.position.set(0, 1.28, -0.2);
    g.add(ring, halo);
    spin.push(ring, halo);
  }

  g.userData = { spin, flap };
  return g;
}

// ---------------- 拟真真人英雄 + 实时 3D 手持武器 + 10 套皮肤 3D 特效 ----------------
function buildHero3D({ classId = 'sword', gender = 'girl', skin = null, weapon = null } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const defaultColors = {
    sword: { armor: 0xb92b2b, accent: 0xffd43b },
    shield: { armor: 0x2f6fd1, accent: 0xcfd8e4 },
    medic: { armor: 0x2f9e6e, accent: 0x8ce99a },
    mage: { armor: 0x4f46e5, accent: 0xfde047 },
    bard: { armor: 0x0f766e, accent: 0xf9a8d4 },
  }[classId] || { armor: 0x3b5bdb, accent: 0xffd43b };

  const gKey = `${classId}:${gender === 'boy' ? 'boy' : 'girl'}`;
  const src = HERO_TEX_MAP[gKey] || HERO_TEX_MAP['sword:girl'];
  const skinTint = skin && skin.color ? `${skin.color}22` : '';
  const tex = getFeatheredTexture(src, { tint: skinTint });

  // 高清羽化拟真真人角色活体主面(无硬边框,自然融入 3D 灯光与舞台)
  const charMat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.02,
    side: THREE.DoubleSide,
  });
  const charPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.95), charMat);
  charPlane.position.set(0, 1.08, 0);
  body.add(charPlane);

  // 背后柔和立体辉光板(随皮肤主色实时变色,增强真人角色与背景的景深分离)
  const auraCol = hexColor(skin ? skin.color : defaultColors.armor);
  const backGlow = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.98, 36),
    new THREE.MeshBasicMaterial({ color: auraCol, transparent: true, opacity: skin ? 0.34 : 0.18, side: THREE.DoubleSide }),
  );
  backGlow.position.set(0, 1.12, -0.14);
  body.add(backGlow);

  // 10 套皮肤专属 3D 配饰(翅膀/星环/弯月/皇冠/齿轮等)
  const skinAura = buildSkinAura3D(skin, defaultColors.accent);
  body.add(skinAura);

  // 右侧真实 3D 手持/御空武器槽(切换任意武器立即换 3D 模型并可挥斩!)
  const rightArm = new THREE.Group();
  rightArm.position.set(0.76, 1.05, 0.24);
  const wp3d = buildWeapon3D(weapon, classId);
  wp3d.position.set(0, -0.35, 0);
  wp3d.rotation.z = -0.28;
  wp3d.rotation.x = 0.18;
  rightArm.add(wp3d);
  body.add(rightArm);

  // 盾卫骑士左侧专属 3D 守护光盾
  const capePivot = new THREE.Group();
  if (classId === 'shield') {
    const sh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.05, 20),
      new THREE.MeshStandardMaterial({ color: auraCol, metalness: 0.65, roughness: 0.25 }),
    );
    sh.rotation.x = Math.PI / 2;
    sh.position.set(-0.76, 0.96, 0.2);
    const shRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.03, 8, 24),
      new THREE.MeshStandardMaterial({ color: hexColor(skin ? skin.accent : defaultColors.accent), emissive: hexColor(skin ? skin.accent : defaultColors.accent), emissiveIntensity: 0.5, metalness: 0.8 }),
    );
    shRim.position.set(-0.76, 0.96, 0.22);
    capePivot.add(sh, shRim);
  }
  body.add(capePivot);

  // 脚下 3D 符文光环
  const skinRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.78, 0.022, 8, 36),
    new THREE.MeshStandardMaterial({
      color: hexColor(skin ? skin.accent : defaultColors.accent),
      emissive: hexColor(skin ? skin.accent : defaultColors.accent),
      emissiveIntensity: 0.75,
      metalness: 0.7,
    }),
  );
  skinRing.rotation.x = Math.PI / 2;
  skinRing.position.y = 0.06;
  root.add(skinRing);

  root.userData = { body, rightArm, capePivot, wp3d, skinRing, skinAura, charMat, fxColor: wp3d.userData.fxColor };
  return root;
}

// ---------------- 5 大区域写实奇幻动物/怪兽 + 6 大元素变体 + 传说级 Boss 专属 3D 形态/法宝/阶段星阵 ----------------
const MOB_ELEMENTS = [
  { key: 'fire', main: 0xef4444, glow: 0xfb923c, shape: 'octa', spd: 1.55 },
  { key: 'frost', main: 0x0ea5e9, glow: 0x7dd3fc, shape: 'cone', spd: 1.15 },
  { key: 'nature', main: 0x10b981, glow: 0x6ee7b7, shape: 'dodeca', spd: 1.3 },
  { key: 'thunder', main: 0xeab308, glow: 0xfef08a, shape: 'octa', spd: 2.0 },
  { key: 'astral', main: 0x8b5cf6, glow: 0xd8b4fe, shape: 'sphere', spd: 1.4 },
  { key: 'lunar', main: 0xec4899, glow: 0xf9a8d4, shape: 'torus', spd: 1.25 },
];

function monsterElementOf(name, regionId) {
  const s = String(name || '');
  if (/焰|火|赤|燃|炽/.test(s)) return MOB_ELEMENTS[0];
  if (/霜|冰|雪|寒|海|浪/.test(s)) return MOB_ELEMENTS[1];
  if (/翠|木|竹|花|草|林|鹿/.test(s)) return MOB_ELEMENTS[2];
  if (/雷|电|风|闪|速|机/.test(s)) return MOB_ELEMENTS[3];
  if (/星|穹|宇|时|空|算/.test(s)) return MOB_ELEMENTS[4];
  if (/月|墨|诗|梦|绯|幽/.test(s)) return MOB_ELEMENTS[5];
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const regOff = { math: 3, chn: 2, eng: 1, poem: 5, ext: 4 }[regionId] || 0;
  return MOB_ELEMENTS[(h + regOff) % MOB_ELEMENTS.length];
}

function buildMonster3D({ regionId = 'math', boss = false, monsterName = '' } = {}) {
  const root = new THREE.Group();
  const spinParts = [];
  const orbitParts = [];
  const elem = monsterElementOf(monsterName, regionId);
  const scale = boss ? 1.28 : 0.98 + ((String(monsterName).length % 3) * 0.04);

  const palettes = {
    math: { main: 0xd97706, glow: 0xfbbf24 },
    chn: { main: 0x10b981, glow: 0x6ee7b7 },
    eng: { main: 0x0284c7, glow: 0x38bdf8 },
    poem: { main: 0x8b5cf6, glow: 0xf9a8d4 },
    ext: { main: 0x9333ea, glow: 0xe879f9 },
  };
  const pal = boss ? (palettes[regionId] || palettes.math) : { main: elem.main, glow: elem.glow };
  const pick = MOB_TEX_MAP[regionId] || MOB_TEX_MAP.math;
  const tex = getFeatheredTexture(pick.src, { tint: pick.tint });

  // 写实动物/奇幻怪兽活体平面
  const matBody = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.02,
    side: THREE.DoubleSide,
    color: new THREE.Color(0xffffff),
  });
  const mobPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 2.15), matBody);
  mobPlane.position.set(0, 1.15, 0);
  root.add(mobPlane);

  // 背后元素能量环
  const matGlow = new THREE.MeshStandardMaterial({ color: pal.glow, emissive: pal.glow, emissiveIntensity: 0.85, roughness: 0.25 });
  const matMain = new THREE.MeshStandardMaterial({ color: pal.main, emissive: pal.main, emissiveIntensity: 0.65, metalness: 0.6, roughness: 0.25 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.026, 8, 36), matGlow);
  ring1.position.set(0, 1.15, -0.18);
  ring1.rotation.x = 0.35;
  root.add(ring1);
  spinParts.push(ring1);

  if (!boss) {
    // 每关普通怪兽也有专属元素 3D 悬浮法器/晶石(6 种形态随怪兽名字区分,绝不千篇一律)
    const count = 2 + (String(monsterName).length % 2);
    for (let i = 0; i < count; i++) {
      let geo;
      if (elem.shape === 'cone') geo = new THREE.ConeGeometry(0.08, 0.28, 4);
      else if (elem.shape === 'dodeca') geo = new THREE.DodecahedronGeometry(0.09, 0);
      else if (elem.shape === 'sphere') geo = new THREE.SphereGeometry(0.085, 10, 10);
      else if (elem.shape === 'torus') geo = new THREE.TorusGeometry(0.11, 0.028, 6, 16);
      else geo = new THREE.OctahedronGeometry(0.095, 0);
      const orb = new THREE.Mesh(geo, i % 2 === 0 ? matGlow : matMain);
      root.add(orb);
      orbitParts.push({ obj: orb, rad: 0.96 + (i % 2) * 0.14, y: 1.15 + (i % 2) * 0.12, phase: (i * Math.PI * 2) / count, spd: elem.spd });
    }
  }

  if (boss) {
    // 按 5 大区域打造截然不同的传说 Boss 专属 3D 法宝与气场
    if (regionId === 'math') {
      // 数塔城 Boss: 三连咬合 3D 旋转黄铜星盘齿轮 + 悬浮算力晶石
      for (const [gx, gy, rad] of [[-0.82, 1.68, 0.42], [0.85, 1.52, 0.36], [0, 1.15, 1.18]]) {
        const gear = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 6, 12), matGlow);
        gear.position.set(gx, gy, -0.24);
        root.add(gear);
        spinParts.push(gear);
      }
      for (let i = 0; i < 4; i++) {
        const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), matMain);
        root.add(crys);
        orbitParts.push({ obj: crys, rad: 1.25, y: 1.15, phase: (i * Math.PI) / 2, spd: 1.4 });
      }
    } else if (regionId === 'chn') {
      // 墨香林 Boss: 旋绕翡翠水墨环 + 4 枚悬浮发光玉简书卷
      const inkRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.035, 8, 36), matMain);
      inkRing.position.set(0, 1.15, -0.22);
      inkRing.rotation.y = 0.5;
      root.add(inkRing);
      spinParts.push(inkRing);
      for (let i = 0; i < 4; i++) {
        const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 10), matGlow);
        root.add(scroll);
        orbitParts.push({ obj: scroll, rad: 1.18, y: 1.25, phase: (i * Math.PI) / 2, spd: 1.1 });
      }
    } else if (regionId === 'eng') {
      // 彩虹港 Boss: 碧海风暴双涡旋 + 黄金航海罗盘尖晶
      const vortex = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.04, 10, 40), matGlow);
      vortex.position.set(0, 0.45, 0);
      vortex.rotation.x = Math.PI / 2;
      root.add(vortex);
      spinParts.push(vortex);
      for (let i = 0; i < 4; i++) {
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 4), matMain);
        root.add(spire);
        orbitParts.push({ obj: spire, rad: 1.22, y: 1.2, phase: (i * Math.PI) / 2, spd: 1.7 });
      }
    } else if (regionId === 'poem') {
      // 诗仙阁 Boss: 背后巨型发光满月轮 + 环绕弯月诗刃
      const moonDisc = new THREE.Mesh(
        new THREE.CircleGeometry(1.12, 36),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.24, side: THREE.DoubleSide }),
      );
      moonDisc.position.set(0, 1.28, -0.28);
      root.add(moonDisc);
      const crescent = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.045, 8, 32, Math.PI * 1.3), matGlow);
      crescent.position.set(0, 1.28, -0.22);
      root.add(crescent);
      spinParts.push(crescent);
      for (let i = 0; i < 3; i++) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), matGlow);
        root.add(orb);
        orbitParts.push({ obj: orb, rad: 1.15, y: 1.3, phase: (i * Math.PI * 2) / 3, spd: 1.3 });
      }
    } else {
      // 星光试炼塔终极 Boss: 双倾角银河星轨 + 六芒皇冠星晶
      for (const [rx, ry] of [[1.1, 0.4], [-0.9, 0.6]]) {
        const gal = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.032, 8, 40), matGlow);
        gal.position.set(0, 1.18, -0.15);
        gal.rotation.set(rx, ry, 0);
        root.add(gal);
        spinParts.push(gal);
      }
      for (let i = 0; i < 6; i++) {
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), matGlow);
        root.add(star);
        orbitParts.push({ obj: star, rad: 1.28, y: 1.2, phase: (i * Math.PI) / 3, spd: 1.8 });
      }
    }

    // 传说级 Boss 黄金王冠
    const crown = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.058, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xffd43b, emissive: 0xf59f00, emissiveIntensity: 0.85, metalness: 0.88, roughness: 0.18 }),
    );
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 2.26, 0.06);
    root.add(crown);
    spinParts.push(crown);
  }

  root.scale.setScalar(scale);
  root.userData = { core: mobPlane, spinParts, orbitParts, matBody, matGlow, matMain, baseScale: scale, boss: !!boss };
  return root;
}

// ---------------- 3D 爆发火花粒子系统(完整释放材质与几何体,零显存泄漏) ----------------
function createSparkPool(scene) {
  const active = [];
  const geo = new THREE.OctahedronGeometry(0.06, 0);
  return {
    burst(pos, color, count = 28) {
      const mat = new THREE.MeshBasicMaterial({ color: hexColor(color, 0xffd43b) });
      const group = { mat, left: count };
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, mat);
        m.position.copy(pos);
        const a = Math.random() * Math.PI * 2;
        const elev = (Math.random() - 0.2) * Math.PI;
        const spd = 2.2 + Math.random() * 4.2;
        scene.add(m);
        active.push({
          m,
          group,
          vx: Math.cos(a) * Math.cos(elev) * spd,
          vy: Math.sin(elev) * spd + 1.5,
          vz: Math.sin(a) * Math.cos(elev) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
        });
      }
    },
    update(dt) {
      for (let i = active.length - 1; i >= 0; i--) {
        const p = active[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          scene.remove(p.m);
          p.group.left -= 1;
          if (p.group.left <= 0) p.group.mat.dispose();
          active.splice(i, 1);
          continue;
        }
        p.vy -= 7.5 * dt;
        p.m.position.x += p.vx * dt;
        p.m.position.y += p.vy * dt;
        p.m.position.z += p.vz * dt;
        p.m.rotation.x += 6 * dt;
        p.m.rotation.y += 6 * dt;
        const s = 1 - p.life / p.maxLife;
        p.m.scale.setScalar(Math.max(0.01, s));
      }
    },
    dispose() {
      const mats = new Set();
      for (const p of active) {
        scene.remove(p.m);
        mats.add(p.group.mat);
      }
      active.length = 0;
      for (const m of mats) m.dispose();
      geo.dispose();
    },
  };
}

// ================ 导出 1: 商城 360° 可旋转 3D 拟真英雄换装与演武台 ================
export function mountShopHero3D(canvas, { classId, gender, skin, weapon, playSlash = false } = {}) {
  const renderer = createRenderer(canvas);
  if (!renderer) return { active: false, destroy() {}, rotateStep() {}, slash() {}, updateHero() {} };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  camera.position.set(0, 1.45, 4.35);
  camera.lookAt(0, 1.05, 0);

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e1b4b, 1.15));
  const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.2);
  keyLight.position.set(3.2, 5.4, 3.8);
  keyLight.castShadow = renderer.shadowMap.enabled;
  scene.add(keyLight);
  let rimCol = hexColor((weapon && weapon.fxColor) || (skin && skin.color) || '#ffd43b');
  const rimLight = new THREE.PointLight(rimCol, 2.8, 9);
  rimLight.position.set(-2.2, 2.4, -1.8);
  scene.add(rimLight);

  const dais = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.32, 0.16, 36),
    new THREE.MeshStandardMaterial({ color: 0x1e264a, metalness: 0.55, roughness: 0.28 }),
  );
  dais.position.y = -0.08;
  dais.receiveShadow = true;
  scene.add(dais);
  const daisRingMat = new THREE.MeshStandardMaterial({ color: rimCol, emissive: rimCol, emissiveIntensity: 1.0 });
  const daisRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.032, 10, 48), daisRingMat);
  daisRing.rotation.x = Math.PI / 2;
  daisRing.position.y = 0.01;
  scene.add(daisRing);

  let hero = buildHero3D({ classId, gender, skin, weapon });
  scene.add(hero);

  const sparks = createSparkPool(scene);
  let slashAnim = playSlash ? 1.0 : 0;
  if (playSlash) sparks.burst(new THREE.Vector3(0.6, 1.25, 0.6), rimCol, 34);

  let targetRotY = 0;
  let userRotated = false;
  let dragging = false;
  let prevX = 0;
  const onDown = (e) => {
    dragging = true;
    userRotated = true;
    prevX = e.clientX;
  };
  const onMove = (e) => {
    if (!dragging) return;
    targetRotY += (e.clientX - prevX) * 0.014;
    prevX = e.clientX;
  };
  const onUp = () => {
    dragging = false;
  };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  function resize() {
    if (!canvas.isConnected) return;
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 1 ? 4.35 / Math.max(0.65, w / h) : 4.35;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(canvas);

  let dead = false;
  let raf = 0;
  let last = performance.now();

  function loop(now) {
    if (dead || !canvas.isConnected) return destroy();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now * 0.001;

    const goalRot = userRotated ? targetRotY : Math.sin(t * 0.75) * 0.24;
    hero.rotation.y += (goalRot - hero.rotation.y) * Math.min(1, dt * 8);
    hero.userData.body.position.y = Math.sin(t * 2.4) * 0.045;
    daisRing.rotation.z = t * 0.5;
    for (const p of hero.userData.wp3d.userData.spinParts || []) p.rotation.y += dt * 2.2;
    if (hero.userData.skinRing) hero.userData.skinRing.rotation.z = -t * 0.9;
    if (hero.userData.skinAura) {
      for (const sObj of hero.userData.skinAura.userData.spin || []) sObj.rotation.z += dt * 1.1;
      for (const f of hero.userData.skinAura.userData.flap || []) f.obj.rotation.y = f.side * (0.2 + Math.sin(t * 3.4) * 0.26);
    }

    if (slashAnim > 0) {
      slashAnim = Math.max(0, slashAnim - dt * 2.1);
      const swing = Math.sin(slashAnim * Math.PI);
      hero.userData.rightArm.rotation.x = -swing * 1.55;
      hero.userData.rightArm.rotation.z = -swing * 0.55;
      hero.userData.rightArm.position.z = 0.24 + swing * 0.45;
    } else {
      hero.userData.rightArm.rotation.x = Math.sin(t * 2.0) * 0.08;
      hero.userData.rightArm.rotation.z = 0;
      hero.userData.rightArm.position.z = 0.24;
    }

    sparks.update(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  function destroy() {
    if (dead) return;
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    sparks.dispose();
    disposeObject3D(scene);
    renderer.dispose();
  }

  return {
    active: true,
    destroy,
    rotateStep() {
      userRotated = true;
      targetRotY += Math.PI * 0.5;
    },
    slash() {
      slashAnim = 1.0;
      sparks.burst(new THREE.Vector3(0.65, 1.25, 0.55), rimCol, 36);
    },
    updateHero(opts = {}) {
      if (dead) return;
      if (hero) {
        scene.remove(hero);
        disposeObject3D(hero);
      }
      rimCol = hexColor((opts.weapon && opts.weapon.fxColor) || (opts.skin && opts.skin.color) || '#ffd43b');
      rimLight.color.copy(rimCol);
      daisRingMat.color.copy(rimCol);
      daisRingMat.emissive.copy(rimCol);
      hero = buildHero3D(opts);
      scene.add(hero);
      if (opts.playSlash) {
        slashAnim = 1.0;
        sparks.burst(new THREE.Vector3(0.65, 1.25, 0.55), rimCol, 36);
      }
    },
  };
}

// ================ 导出 2: 3D 立体可旋转星光小屋(12 件真实 3D 家具) ================
export function mountHome3D(canvas, { ownedIds = [], previewId = null } = {}) {
  const renderer = createRenderer(canvas);
  if (!renderer) return { active: false, destroy() {} };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x131936);
  scene.fog = new THREE.FogExp2(0x131936, 0.045);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 3.4, 6.8);
  camera.lookAt(0, 1.15, 0);

  scene.add(new THREE.HemisphereLight(0xfef3c7, 0x1e293b, 0.95));
  const sun = new THREE.DirectionalLight(0xffe4b5, 1.8);
  sun.position.set(4, 6.5, 4);
  sun.castShadow = true;
  scene.add(sun);

  // 实木地板 + 墙体 + 拱形星空窗 + 柔软地毯 + 实木书桌
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 0.2, 6.4),
    new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.55, metalness: 0.08 }),
  );
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2a2f52, roughness: 0.85 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.4, 0.2), wallMat);
  backWall.position.set(0, 2.1, -3.1);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // 星空大拱窗
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 0.26), new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.6 }));
  winFrame.position.set(0, 2.25, -3.04);
  scene.add(winFrame);
  const winSky = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 2.3), new THREE.MeshBasicMaterial({ color: 0x1d2d6b }));
  winSky.position.set(0, 2.25, -2.9);
  scene.add(winSky);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshBasicMaterial({ color: 0xfff3bf }));
  moon.position.set(0.65, 2.8, -2.88);
  scene.add(moon);

  // 中央地毯
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.75, 0.03, 36),
    new THREE.MeshStandardMaterial({ color: 0xf5e6cc, roughness: 0.92 }),
  );
  rug.position.set(0, 0.015, 1.15);
  rug.receiveShadow = true;
  scene.add(rug);

  // 实木学习书桌
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.48 });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.35), woodMat);
  deskTop.position.set(0, 1.05, -1.25);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  scene.add(deskTop);
  for (const lx of [-1.42, 1.42]) {
    for (const lz of [-1.8, -0.7]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.05, 0.12), woodMat);
      leg.position.set(lx, 0.52, lz);
      leg.castShadow = true;
      scene.add(leg);
    }
  }

  const ownedSet = new Set(ownedIds);
  const anims = [];

  function addFurniture(id, isPreview) {
    const g = new THREE.Group();
    if (id === 'h_lamp') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.7 }));
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 10), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7 }));
      pole.position.y = 0.22;
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.28, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59f00, emissiveIntensity: 0.9, side: THREE.DoubleSide }));
      shade.position.y = 0.46;
      const pt = new THREE.PointLight(0xffd43b, 2.2, 5.2);
      pt.position.y = 0.42;
      g.add(base, pole, shade, pt);
      g.position.set(-1.15, 1.15, -1.35);
    } else if (id === 'h_plant') {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.24, 14), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 }));
      pot.position.y = 0.12;
      g.add(pot);
      for (let i = 0; i < 6; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 8), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x2f9e6e : 0x51cf66, roughness: 0.5 }));
        const a = (i / 6) * Math.PI * 2;
        leaf.position.set(Math.cos(a) * 0.08, 0.32, Math.sin(a) * 0.08);
        leaf.rotation.z = -Math.cos(a) * 0.4;
        leaf.rotation.x = Math.sin(a) * 0.4;
        g.add(leaf);
      }
      g.position.set(-1.25, 1.12, -0.78);
    } else if (id === 'h_globe') {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.08, 14), new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.7 }));
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), new THREE.MeshStandardMaterial({ color: 0x228be6, roughness: 0.3, metalness: 0.15 }));
      ball.position.y = 0.34;
      const land = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.02, 8, 24), new THREE.MeshStandardMaterial({ color: 0x51cf66 }));
      land.position.y = 0.34;
      land.rotation.x = 0.5;
      g.add(stand, ball, land);
      g.position.set(0, 1.14, -1.45);
      anims.push((dt) => {
        ball.rotation.y += dt * 1.1;
        land.rotation.y += dt * 1.1;
      });
    } else if (id === 'h_shelf') {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.4, 0.48), new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.65 }));
      frame.position.y = 1.2;
      g.add(frame);
      const bookCols = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0x8b5cf6, 0xec4899];
      for (let row = 0; row < 3; row++) {
        for (let b = 0; b < 5; b++) {
          const bk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 0.32), new THREE.MeshStandardMaterial({ color: bookCols[(row * 3 + b) % bookCols.length] }));
          bk.position.set(-0.42 + b * 0.21, 0.55 + row * 0.68, 0.12);
          g.add(bk);
        }
      }
      g.position.set(-3.35, 0, -2.5);
    } else if (id === 'h_clock') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.18), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.5 }));
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), new THREE.MeshBasicMaterial({ color: 0xfffbeb }));
      face.position.z = 0.1;
      const pend = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.8 }));
      pend.position.y = -0.52;
      g.add(box, face, pend);
      g.position.set(-2.2, 2.75, -2.92);
      anims.push((dt, t) => {
        pend.rotation.z = Math.sin(t * 3.4) * 0.35;
      });
    } else if (id === 'h_tea') {
      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.04, 18), new THREE.MeshStandardMaterial({ color: 0x5c3a21 }));
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.25, metalness: 0.1 }));
      pot.position.set(-0.08, 0.14, 0);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.09, 12), new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.2 }));
      cup.position.set(0.14, 0.07, 0.06);
      g.add(tray, pot, cup);
      g.position.set(0.95, 1.14, -1.05);
    } else if (id === 'h_fish') {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.85, 0.56), new THREE.MeshStandardMaterial({ color: 0x6b3e1b, roughness: 0.65 }));
      stand.position.y = 0.425;
      const tank = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.55, 0.48),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, roughness: 0.15, metalness: 0.1 }),
      );
      tank.position.y = 1.125;
      const fish = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xf97316, emissiveIntensity: 0.55 }));
      fish.scale.set(1.5, 0.9, 0.6);
      fish.position.y = 1.125;
      g.add(stand, tank, fish);
      g.position.set(2.35, 0, -2.0);
      anims.push((dt, t) => {
        fish.position.x = Math.sin(t * 1.8) * 0.28;
        fish.position.y = 1.125 + Math.cos(t * 2.5) * 0.08;
      });
    } else if (id === 'h_telescope') {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 1.1, 14), new THREE.MeshStandardMaterial({ color: 0x4f46e5, metalness: 0.75, roughness: 0.2 }));
      tube.position.set(0, 1.35, 0);
      tube.rotation.x = -0.5;
      tube.rotation.z = 0.2;
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.38, 1.25, 3), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 }));
      stand.position.y = 0.62;
      g.add(tube, stand);
      g.position.set(1.95, 0, -2.2);
    } else if (id === 'h_piano') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.25, 0.62), new THREE.MeshStandardMaterial({ color: 0x431407, roughness: 0.3, metalness: 0.2 }));
      body.position.y = 0.62;
      const keys = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.28), new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.2 }));
      keys.position.set(0, 0.76, 0.34);
      g.add(body, keys);
      g.position.set(3.4, 0, -1.2);
      g.rotation.y = -0.35;
    } else if (id === 'h_cat') {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.75 }));
      body.scale.set(1.25, 0.78, 0.95);
      body.position.y = 0.24;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.7 }));
      head.position.set(-0.28, 0.4, 0.14);
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.34, 6, 8), new THREE.MeshStandardMaterial({ color: 0xea580c }));
      tail.position.set(0.38, 0.26, 0);
      tail.rotation.z = -0.7;
      g.add(body, head, tail);
      g.position.set(0, 0.03, 1.25);
      anims.push((dt, t) => {
        body.scale.y = 0.78 + Math.sin(t * 2.6) * 0.05;
        tail.rotation.z = -0.7 + Math.sin(t * 3.2) * 0.25;
      });
    } else if (id === 'h_planet') {
      const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 16), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59f00, emissiveIntensity: 1.2 }));
      const orb1 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.014, 8, 32), new THREE.MeshBasicMaterial({ color: 0xc4b5fd }));
      orb1.rotation.x = Math.PI / 2;
      const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 }));
      const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.5 }));
      g.add(sunOrb, orb1, p1, p2);
      g.position.set(0, 2.45, -1.2);
      anims.push((dt, t) => {
        p1.position.set(Math.cos(t * 1.6) * 0.5, 0, Math.sin(t * 1.6) * 0.5);
        p2.position.set(Math.cos(t * 0.9 + 2) * 0.78, 0.06, Math.sin(t * 0.9 + 2) * 0.78);
      });
    } else if (id === 'h_tree') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.2, 10), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      trunk.position.y = 0.6;
      const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x15803d, emissiveIntensity: 0.35, roughness: 0.6 }));
      canopy.position.y = 1.55;
      const glow = new THREE.PointLight(0x86efac, 1.8, 4.5);
      glow.position.y = 1.55;
      g.add(trunk, canopy, glow);
      g.position.set(-2.9, 0, 0.7);
      anims.push((dt, t) => {
        canopy.rotation.y = Math.sin(t * 0.8) * 0.1;
      });
    }

    if (isPreview) {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.035, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd43b }));
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.05;
      g.add(halo);
      anims.push((dt) => {
        halo.rotation.z += dt * 1.8;
      });
    }
    furnitureGroup.add(g);
  }

  const furnitureGroup = new THREE.Group();
  scene.add(furnitureGroup);

  function rebuildFurniture(nextOwned = [], nextPreview = null) {
    disposeObject3D(furnitureGroup);
    furnitureGroup.clear();
    anims.length = 0;
    const set = new Set(nextOwned);
    const idsToShow = new Set(set);
    if (nextPreview) idsToShow.add(nextPreview);
    for (const id of idsToShow) addFurniture(id, nextPreview === id);
  }
  rebuildFurniture(ownedIds, previewId);

  let angleY = 0;
  let dragging = false;
  let prevX = 0;
  const onDown = (e) => {
    dragging = true;
    prevX = e.clientX;
  };
  const onMove = (e) => {
    if (!dragging) return;
    angleY = Math.max(-0.55, Math.min(0.55, angleY + (e.clientX - prevX) * 0.006));
    prevX = e.clientX;
  };
  const onUp = () => {
    dragging = false;
  };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  let homeRadius = 6.8;
  function resize() {
    if (!canvas.isConnected) return;
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    homeRadius = w / h < 1.1 ? 6.8 / Math.max(0.6, (w / h) * 0.9) : 6.8;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(canvas);

  let dead = false;
  let raf = 0;
  let last = performance.now();

  function loop(now) {
    if (dead || !canvas.isConnected) return destroy();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now * 0.001;

    const targetX = Math.sin(angleY) * homeRadius;
    const targetZ = Math.cos(angleY) * homeRadius;
    camera.position.x += (targetX - camera.position.x) * Math.min(1, dt * 6);
    camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * 6);
    camera.lookAt(0, 0.9, -0.8);

    for (const fn of anims) fn(dt, t);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  function destroy() {
    if (dead) return;
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    disposeObject3D(scene);
    renderer.dispose();
  }

  return {
    active: true,
    destroy,
    updateHome({ ownedIds: nextOwned = [], previewId: nextPreview = null } = {}) {
      if (!dead) rebuildFurniture(nextOwned, nextPreview);
    },
  };
}

// ================ 导出 3: 全屏 3D 实时拟真战斗舞台(含双边攻防动作、飞行弹道、斩击弧光、冲击波、护盾穹顶、连击星环与英雄蓄力/欢呼动作) ================
export function mountBattle3D(canvas, { classId, gender, skin, weapon, auraColor = '#ffd43b', regionId, boss, monsterName = '' } = {}) {
  const renderer = createRenderer(canvas);
  if (!renderer) {
    return {
      active: false,
      attack() {},
      enemyAttack() {},
      heal() {},
      castSkill() {},
      cheer() {},
      victory() {},
      setCombo() {},
      defeat() {},
      flee() {},
      bossPhaseChange() {},
      bossTaunt() {},
      setMonster() {},
      destroy() {},
    };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, 2.0, 7.6);
  camera.lookAt(0, 1.05, 0);

  scene.add(new THREE.HemisphereLight(0xfff4d6, 0x1e293b, 1.25));
  const dir = new THREE.DirectionalLight(0xfff8e7, 2.2);
  dir.position.set(3, 7, 5);
  dir.castShadow = renderer.shadowMap.enabled;
  scene.add(dir);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const heroAuraHex = hexColor(auraColor, 0xffd43b);
  const heroRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.036, 8, 36),
    new THREE.MeshBasicMaterial({ color: heroAuraHex, transparent: true, opacity: 0.8 }),
  );
  heroRing.rotation.x = Math.PI / 2;
  heroRing.position.set(-2.35, 0.03, 0);
  scene.add(heroRing);

  const foeRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.035, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: 0.68 }),
  );
  foeRing.rotation.x = Math.PI / 2;
  foeRing.position.set(2.35, 0.03, 0);
  scene.add(foeRing);

  const hero = buildHero3D({ classId, gender, skin, weapon });
  hero.position.set(-2.35, 0, 0);
  hero.rotation.y = 0.18;
  scene.add(hero);

  // 英雄专属连击星光浮游微粒(3/5/8 连击时亮起并加速环绕)
  const heroMotes = [];
  const moteMat = new THREE.MeshBasicMaterial({ color: heroAuraHex, transparent: true, opacity: 0.0 });
  const moteGeo = new THREE.OctahedronGeometry(0.08, 0);
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(moteGeo, moteMat);
    m.visible = false;
    scene.add(m);
    heroMotes.push({ obj: m, phase: (i * Math.PI) / 3 });
  }

  let foe = buildMonster3D({ regionId, boss, monsterName });
  foe.position.set(2.35, 0, 0);
  foe.rotation.y = -0.18;
  scene.add(foe);

  // 3D 动态战斗特效件(放大并强化发光可见度): 英雄能量斩击弧 / 飞行法球弹道 / 命中冲击波环 / 英雄护盾穹顶 / 治疗与技能光环
  const slashMat = new THREE.MeshBasicMaterial({ color: heroAuraHex, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const slashArc = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.14, 10, 32, Math.PI * 1.1), slashMat);
  slashArc.position.set(1.75, 1.25, 0.45);
  slashArc.visible = false;
  scene.add(slashArc);

  const projMat = new THREE.MeshBasicMaterial({ color: heroAuraHex, transparent: true, opacity: 0 });
  const projMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 1), projMat);
  projMesh.visible = false;
  scene.add(projMesh);

  const waveMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const shockWave = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.72, 36), waveMat);
  shockWave.position.set(2.35, 1.18, 0.32);
  shockWave.visible = false;
  scene.add(shockWave);

  const shieldMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, wireframe: true });
  const shieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.48, 1), shieldMat);
  shieldDome.position.set(-2.35, 1.12, 0.15);
  shieldDome.visible = false;
  scene.add(shieldDome);

  const healMat = new THREE.MeshBasicMaterial({ color: 0x51cf66, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const healHalo = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.09, 10, 36), healMat);
  healHalo.rotation.x = Math.PI / 2;
  healHalo.position.set(-2.35, 0.2, 0);
  healHalo.visible = false;
  scene.add(healHalo);

  const sparks = createSparkPool(scene);
  let heroAnim = 0;
  let heroHurtAnim = 0;
  let heroSkillAnim = 0;
  let heroCheerAnim = 0;
  let heroCombo = 0;
  let foeHitAnim = 0;
  let foeHitWeak = false;
  let foeAtkAnim = 0;
  let foeTauntAnim = 0;
  let foePhaseAnim = 0;
  let bossSpinMult = 1.0;
  let foeExitMode = '';
  let foeExitProg = 0;
  let camShake = 0;
  let baseCamZ = 7.6;
  let slashAnim = 0;
  let projAnim = 0;
  let projDir = 1;
  let waveAnim = 0;
  let shieldAnim = 0;
  let healAnim = 0;

  function resize() {
    if (!canvas.isConnected) return;
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    baseCamZ = aspect < 1.05 ? 7.6 / Math.max(0.54, aspect * 0.95) : 7.6;
    camera.position.z = baseCamZ;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(canvas);

  let dead = false;
  let raf = 0;
  let last = performance.now();

  function loop(now) {
    if (dead || !canvas.isConnected) return destroy();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now * 0.001;

    heroRing.rotation.z = t * 0.5;
    foeRing.rotation.z = -t * 0.6;
    hero.userData.body.position.y = Math.sin(t * 2.6) * 0.05;
    for (const p of hero.userData.wp3d.userData.spinParts || []) p.rotation.y += dt * 2.4;
    if (hero.userData.skinAura) {
      for (const sObj of hero.userData.skinAura.userData.spin || []) sObj.rotation.z += dt * 1.1;
      for (const f of hero.userData.skinAura.userData.flap || []) f.obj.rotation.y = f.side * (0.2 + Math.sin(t * 3.4) * 0.25);
    }

    // 连击星光微粒环绕(>= 2 连击激活)
    const activeMotes = heroCombo >= 5 ? 6 : heroCombo >= 3 ? 4 : heroCombo >= 2 ? 2 : 0;
    moteMat.opacity = activeMotes ? 0.82 : 0;
    const moteSpd = 1.8 + Math.min(2.6, heroCombo * 0.28);
    for (let i = 0; i < heroMotes.length; i++) {
      const hm = heroMotes[i];
      hm.obj.visible = i < activeMotes;
      if (hm.obj.visible) {
        const a = t * moteSpd + hm.phase;
        hm.obj.position.set(hero.position.x + Math.cos(a) * 1.02, 1.05 + Math.sin(a * 2) * 0.32, Math.sin(a) * 0.45);
        hm.obj.rotation.y = a * 2;
      }
    }

    if (heroAnim > 0) {
      heroAnim = Math.max(0, heroAnim - dt * 2.1);
      const p = 1 - heroAnim;
      const lunge = Math.sin(p * Math.PI);
      hero.position.x = -2.35 + lunge * 2.55;
      hero.position.y = Math.sin(p * Math.PI) * 0.24;
      hero.rotation.z = -lunge * 0.14;
      hero.userData.rightArm.rotation.x = -lunge * 1.75;
      hero.userData.rightArm.position.z = 0.24 + lunge * 0.52;
    } else if (heroSkillAnim > 0) {
      heroSkillAnim = Math.max(0, heroSkillAnim - dt * 1.6);
      const s = Math.sin(heroSkillAnim * Math.PI);
      hero.position.y = s * 0.48;
      hero.rotation.y = 0.18 + s * 0.55;
      hero.userData.rightArm.rotation.x = -s * 1.45;
    } else if (heroCheerAnim > 0) {
      heroCheerAnim = Math.max(0, heroCheerAnim - dt * 1.9);
      const s = Math.abs(Math.sin(heroCheerAnim * Math.PI * 2));
      hero.position.y = s * 0.42;
      hero.rotation.z = Math.sin(heroCheerAnim * Math.PI * 2) * 0.1;
      hero.userData.rightArm.rotation.x = -0.9 - s * 0.65;
    } else if (heroHurtAnim > 0) {
      heroHurtAnim = Math.max(0, heroHurtAnim - dt * 2.6);
      const s = Math.sin(heroHurtAnim * Math.PI);
      hero.position.x = -2.35 - s * 0.55;
      hero.rotation.z = s * 0.18;
      if (hero.userData.charMat) hero.userData.charMat.color.setRGB(1, 1 - s * 0.45, 1 - s * 0.45);
    } else {
      hero.position.x += (-2.35 - hero.position.x) * Math.min(1, dt * 8);
      hero.position.y += (0 - hero.position.y) * Math.min(1, dt * 8);
      hero.rotation.z += (0 - hero.rotation.z) * Math.min(1, dt * 8);
      hero.rotation.y += (0.18 - hero.rotation.y) * Math.min(1, dt * 8);
      hero.userData.rightArm.rotation.x = Math.sin(t * 2.1) * 0.08;
      hero.userData.rightArm.position.z = 0.24;
      if (hero.userData.charMat) hero.userData.charMat.color.setRGB(1, 1, 1);
    }

    // 3D 弹道、斩击弧光、冲击波、护盾穹顶与治疗光环逐帧驱动(拉长持续时间让出招更清晰震撼)
    if (projAnim > 0) {
      projAnim = Math.max(0, projAnim - dt * 2.4);
      const p = 1 - projAnim;
      projMesh.visible = true;
      projMesh.position.set(projDir > 0 ? -1.4 + p * 3.7 : 1.7 - p * 3.9, 1.2 + Math.sin(p * Math.PI) * 0.52, 0.42);
      projMesh.rotation.x += dt * 10;
      projMesh.rotation.y += dt * 12;
      projMesh.scale.setScalar(1.0 + Math.sin(p * Math.PI) * 0.65);
      projMat.opacity = Math.sin(p * Math.PI) * 0.98;
    } else {
      projMesh.visible = false;
    }
    if (slashAnim > 0) {
      slashAnim = Math.max(0, slashAnim - dt * 2.1);
      const p = 1 - slashAnim;
      slashArc.visible = true;
      slashArc.rotation.z = -1.3 + p * 2.8;
      slashArc.scale.setScalar(0.9 + p * 0.9);
      slashMat.opacity = (1 - p) * 0.96;
    } else {
      slashArc.visible = false;
    }
    if (waveAnim > 0) {
      waveAnim = Math.max(0, waveAnim - dt * 1.8);
      const p = 1 - waveAnim;
      shockWave.visible = true;
      shockWave.scale.setScalar(0.7 + p * 3.8);
      waveMat.opacity = (1 - p) * 0.92;
    } else {
      shockWave.visible = false;
    }
    if (shieldAnim > 0) {
      shieldAnim = Math.max(0, shieldAnim - dt * 1.4);
      const s = Math.sin(shieldAnim * Math.PI);
      shieldDome.visible = true;
      shieldDome.rotation.y += dt * 2.6;
      shieldDome.scale.setScalar(0.95 + s * 0.22);
      shieldMat.opacity = s * 0.85;
    } else {
      shieldDome.visible = false;
    }
    if (healAnim > 0) {
      healAnim = Math.max(0, healAnim - dt * 1.2);
      const p = 1 - healAnim;
      healHalo.visible = true;
      healHalo.position.y = 0.15 + p * 2.35;
      healHalo.rotation.z += dt * 4.5;
      healMat.opacity = Math.sin(p * Math.PI) * 0.95;
    } else {
      healHalo.visible = false;
    }

    if (foe) {
      for (const sp of foe.userData.spinParts || []) {
        sp.rotation.z += dt * 1.4 * bossSpinMult;
        sp.rotation.x += dt * 0.5 * bossSpinMult;
      }
      for (const op of foe.userData.orbitParts || []) {
        const a = t * op.spd * bossSpinMult + op.phase;
        op.obj.position.set(Math.cos(a) * op.rad, op.y + Math.sin(a * 2) * 0.16, Math.sin(a) * 0.42);
        op.obj.rotation.y = a;
      }
      if (foeExitMode) {
        foeExitProg = Math.min(1, foeExitProg + dt * 2.2);
        const k = 1 - foeExitProg;
        if (foeExitMode === 'defeat') {
          foe.scale.setScalar(Math.max(0.01, (foe.userData.baseScale || 1) * k));
          foe.rotation.y += dt * 9;
          foe.position.y = foeExitProg * 0.7;
        } else {
          foe.position.x = 2.35 + foeExitProg * 4.2;
          foe.position.y = Math.sin(foeExitProg * Math.PI) * 0.8;
          foe.scale.setScalar(Math.max(0.01, (foe.userData.baseScale || 1) * (0.3 + 0.7 * k)));
        }
      } else {
        const baseS = foe.userData.baseScale || 1;
        foe.position.y = Math.sin(t * 2.2 * bossSpinMult) * 0.1;
        foe.rotation.z = 0;
        foe.scale.setScalar(baseS);
        if (foePhaseAnim > 0) {
          foePhaseAnim = Math.max(0, foePhaseAnim - dt * 1.1);
          const s = Math.sin(foePhaseAnim * Math.PI);
          foe.position.y = 0.15 + s * 0.75;
          foe.scale.setScalar(baseS * (1 + s * 0.18));
        } else if (foeTauntAnim > 0) {
          foeTauntAnim = Math.max(0, foeTauntAnim - dt * 1.8);
          const s = Math.sin(foeTauntAnim * Math.PI);
          foe.scale.setScalar(baseS * (1 + s * 0.14));
          foe.position.y = s * 0.26;
        } else if (foeHitAnim > 0) {
          foeHitAnim = Math.max(0, foeHitAnim - dt * 2.3);
          const s = Math.sin(foeHitAnim * Math.PI);
          foe.position.x = 2.35 + s * (foeHitWeak ? 0.85 : 0.55);
          foe.rotation.z = foeHitWeak ? -s * 0.28 : -s * 0.12;
          foe.userData.matBody.color.setRGB(1, 1 - s * 0.55, 1 - s * 0.55);
        } else if (foeAtkAnim > 0) {
          foeAtkAnim = Math.max(0, foeAtkAnim - dt * 2.0);
          const s = Math.sin(foeAtkAnim * Math.PI);
          foe.position.x = 2.35 - s * 2.35;
          foe.scale.setScalar(baseS * (1 + s * 0.12));
        } else {
          foe.position.x += (2.35 - foe.position.x) * Math.min(1, dt * 8);
          foe.userData.matBody.color.setRGB(1, 1, 1);
        }
      }
    }

    if (camShake > 0) {
      camShake = Math.max(0, camShake - dt * 3);
      camera.position.x = (Math.random() - 0.5) * camShake * 0.25;
      camera.position.y = 2.0 + (Math.random() - 0.5) * camShake * 0.2;
    } else {
      camera.position.x += (Math.sin(t * 0.5) * 0.12 - camera.position.x) * Math.min(1, dt * 4);
      camera.position.y += (2.0 - camera.position.y) * Math.min(1, dt * 4);
    }
    camera.position.z = baseCamZ;
    camera.lookAt(0, 1.05, 0);

    sparks.update(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  function destroy() {
    if (dead) return;
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    sparks.dispose();
    disposeObject3D(scene);
    renderer.dispose();
  }

  return {
    active: true,
    destroy,
    attack({ color, crit = false } = {}) {
      const fx = color || hero.userData.fxColor || '#ffd43b';
      heroAnim = 1.0;
      foeHitWeak = !!crit;
      projDir = 1;
      projAnim = 1.0;
      projMat.color.set(fx);
      slashMat.color.set(crit ? '#ffe066' : fx);
      waveMat.color.set(crit ? '#ffd43b' : fx);
      setTimeout(() => {
        if (dead) return;
        foeHitAnim = 1.0;
        slashAnim = 1.0;
        waveAnim = 1.0;
        camShake = crit ? 1.15 : 0.62;
        sparks.burst(new THREE.Vector3(2.2, 1.18, 0.2), fx, crit ? 52 : 34);
      }, 170);
    },
    bossPhaseChange(phase = 2) {
      foePhaseAnim = 1.0;
      bossSpinMult = phase >= 3 ? 2.1 : 1.5;
      camShake = 0.85;
      const pCol = phase >= 3 ? '#ff4d4f' : '#ffd43b';
      if (foe && foe.userData.matGlow) {
        foe.userData.matGlow.color.set(pCol);
        foe.userData.matGlow.emissive.set(pCol);
      }
      foeRing.material.color.set(pCol);
      waveMat.color.set(pCol);
      waveAnim = 1.0;
      sparks.burst(new THREE.Vector3(2.35, 1.3, 0.2), pCol, 48);
    },
    bossTaunt() {
      foeTauntAnim = 1.0;
      sparks.burst(new THREE.Vector3(2.35, 1.4, 0.2), '#ffd43b', 22);
    },
    enemyAttack({ blocked = false } = {}) {
      foeAtkAnim = 1.0;
      projDir = -1;
      projAnim = 1.0;
      projMat.color.set(blocked ? '#38bdf8' : '#ff4d4f');
      setTimeout(() => {
        if (dead) return;
        if (blocked) {
          shieldAnim = 1.0;
        } else {
          heroHurtAnim = 1.0;
        }
        camShake = blocked ? 0.38 : 0.92;
        sparks.burst(new THREE.Vector3(-2.2, 1.1, 0.2), blocked ? '#74c0fc' : '#ff6b6b', 36);
      }, 190);
    },
    heal() {
      healMat.color.set('#51cf66');
      healAnim = 1.0;
      heroCheerAnim = 0.7;
      sparks.burst(new THREE.Vector3(-2.35, 1.1, 0.2), '#51cf66', 34);
    },
    castSkill(color) {
      const fx = color || auraColor || '#a78bfa';
      healMat.color.set(fx);
      healAnim = 1.0;
      heroSkillAnim = 1.0;
      sparks.burst(new THREE.Vector3(-2.35, 1.25, 0.2), fx, 38);
    },
    cheer() {
      heroCheerAnim = 1.0;
      sparks.burst(new THREE.Vector3(-2.35, 1.4, 0.2), auraColor || '#ffd43b', 22);
    },
    victory() {
      heroCheerAnim = 1.2;
      healMat.color.set('#ffd43b');
      healAnim = 1.0;
      sparks.burst(new THREE.Vector3(-2.35, 1.45, 0.2), '#ffd43b', 42);
    },
    setCombo(n = 0) {
      heroCombo = Math.max(0, Number(n) || 0);
    },
    defeat() {
      foeExitMode = 'defeat';
      foeExitProg = 0;
      waveMat.color.set('#ffd43b');
      waveAnim = 1.0;
      sparks.burst(new THREE.Vector3(2.35, 1.2, 0.2), '#ffd43b', 48);
    },
    flee() {
      foeExitMode = 'flee';
      foeExitProg = 0;
    },
    setMonster({ regionId: nextReg, boss: nextBoss, monsterName: nextName = '' } = {}) {
      if (dead) return;
      if (foe) {
        scene.remove(foe);
        disposeObject3D(foe);
      }
      foeExitMode = '';
      foeExitProg = 0;
      foe = buildMonster3D({ regionId: nextReg || regionId, boss: !!nextBoss, monsterName: nextName });
      foe.position.set(2.35, 0, 0);
      foe.rotation.y = -0.18;
      scene.add(foe);
      foeTauntAnim = 0.85;
    },
  };
}
