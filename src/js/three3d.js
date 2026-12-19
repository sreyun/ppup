// 真·实时 WebGL 3D 渲染引擎(基于本地打包的 Three.js,100% 离线/严格 CSP 可用)
// 提供:
// 1. mountShopHero3D: 360° 可拖拽旋转的 3D 英雄换装与武器演武台(换武器真换手里 3D 模型、换皮肤真换全身 PBR 战甲/披风材质与光环、换性别真换发型与轮廓)
// 2. mountHome3D: 3D 立体可旋转星光小屋(12 件家具全为真实 3D 立体模型,夜灯真打光、地球仪真自转、鱼缸真游鱼、太阳系真公转、橘猫真呼吸摇尾)
// 3. mountBattle3D: 全屏 3D 战斗舞台(3D 英雄挥剑冲刺/护盾光罩/治愈光柱 + 5 大区域专属 3D 奇幻守卫/Boss 模型 + 3D 粒子斩击特效)
import * as THREE from '../vendor/three.module.js';

function createRenderer(canvas) {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    return renderer;
  } catch (_) {
    return null;
  }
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

// ---------------- 真·3D 可动关节英雄角色(实时换性别/职业/皮肤材质/手持武器) ----------------
function buildHero3D({ classId = 'sword', gender = 'girl', skin = null, weapon = null } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const defaultColors = {
    sword: { armor: 0xb92b2b, accent: 0xffd43b, hair: 0x3b1d1d },
    shield: { armor: 0x2f6fd1, accent: 0xcfd8e4, hair: 0x2b211a },
    medic: { armor: 0x2f9e6e, accent: 0x8ce99a, hair: 0x3b2820 },
    mage: { armor: 0x4f46e5, accent: 0xfde047, hair: 0x1e1b4b },
    bard: { armor: 0x0f766e, accent: 0xf9a8d4, hair: 0x2b1d18 },
  }[classId] || { armor: 0x3b5bdb, accent: 0xffd43b, hair: 0x2c221e };

  const armorCol = hexColor(skin ? skin.color : defaultColors.armor);
  const accentCol = hexColor(skin ? skin.accent : defaultColors.accent);
  const isMetallicSkin = skin && (skin.id === 's_gold' || skin.id === 's_crimson' || skin.id === 's_galaxy');
  const isGlowingSkin = skin && (skin.id === 's_galaxy' || skin.id === 's_moonlight' || skin.id === 's_violet');

  const isGirl = gender === 'girl';
  const matSkin = new THREE.MeshStandardMaterial({ color: isGirl ? 0xfce0c8 : 0xf4caa6, roughness: 0.52, metalness: 0.02 });
  const matHair = new THREE.MeshStandardMaterial({ color: isGirl ? 0x5c2d24 : defaultColors.hair, roughness: 0.55, metalness: 0.08 });
  const matArmor = new THREE.MeshStandardMaterial({
    color: armorCol,
    metalness: isMetallicSkin ? 0.78 : 0.32,
    roughness: isMetallicSkin ? 0.22 : 0.42,
    emissive: isGlowingSkin ? armorCol : new THREE.Color(0x000000),
    emissiveIntensity: isGlowingSkin ? 0.28 : 0,
  });
  const matAccent = new THREE.MeshStandardMaterial({
    color: accentCol,
    metalness: 0.72,
    roughness: 0.22,
    emissive: accentCol,
    emissiveIntensity: isGlowingSkin ? 0.45 : 0.12,
  });
  const matCape = new THREE.MeshStandardMaterial({
    color: armorCol.clone().multiplyScalar(0.82),
    roughness: 0.55,
    side: THREE.DoubleSide,
    emissive: isGlowingSkin ? accentCol : new THREE.Color(0x000000),
    emissiveIntensity: isGlowingSkin ? 0.22 : 0,
  });
  const matBoot = new THREE.MeshStandardMaterial({ color: 0x272a3a, roughness: 0.5, metalness: 0.25 });

  // 双腿与战靴
  const legGeo = new THREE.CapsuleGeometry(0.11, 0.36, 8, 12);
  const leftLeg = new THREE.Mesh(legGeo, matBoot);
  leftLeg.position.set(-0.16, 0.36, 0);
  const rightLeg = new THREE.Mesh(legGeo, matBoot);
  rightLeg.position.set(0.16, 0.36, 0);
  body.add(leftLeg, rightLeg);

  // 躯干与胸甲(女生: 收腰战裙 + 金边百褶裙摆; 男生: 宽肩倒三角骑士胸甲 + 战甲护腿)
  if (isGirl) {
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.44, 16), matArmor);
    torso.position.y = 1.04;
    body.add(torso);
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.48, 22, 1, true), matArmor);
    skirt.position.y = 0.62;
    body.add(skirt);
    const skirtHem = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.026, 8, 28), matAccent);
    skirtHem.rotation.x = Math.PI / 2;
    skirtHem.position.y = 0.39;
    body.add(skirtHem);
    const bow = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), matAccent);
    bow.scale.set(1.6, 0.8, 0.5);
    bow.position.set(0, 0.82, 0.24);
    body.add(bow);
  } else {
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.24, 0.68, 16), matArmor);
    torso.position.y = 0.92;
    body.add(torso);
  }

  // 胸口星光徽章与腰带
  const belt = new THREE.Mesh(new THREE.TorusGeometry(isGirl ? 0.23 : 0.28, 0.045, 8, 20), matAccent);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = isGirl ? 0.81 : 0.68;
  body.add(belt);
  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), matAccent);
  emblem.position.set(0, 1.05, isGirl ? 0.24 : 0.28);
  body.add(emblem);

  // 双肩护甲(男生宽厚肩甲,女生精致圆润肩饰)
  const pauldronGeo = new THREE.SphereGeometry(isGirl ? 0.13 : 0.175, 14, 12);
  const pL = new THREE.Mesh(pauldronGeo, matAccent);
  pL.position.set(isGirl ? -0.31 : -0.38, 1.18, 0);
  const pR = new THREE.Mesh(pauldronGeo, matAccent);
  pR.position.set(isGirl ? 0.31 : 0.38, 1.18, 0);
  body.add(pL, pR);

  // 飘动 3D 披风
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 1.22, -0.22);
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.96, 4, 6), matCape);
  cape.position.set(0, -0.46, -0.06);
  cape.rotation.x = 0.16;
  capePivot.add(cape);
  body.add(capePivot);

  // 头部与五官
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.56;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 22, 20), matSkin);
  headGroup.add(head);

  // 灵动双眼 + 高光
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a1423, roughness: 0.12, metalness: 0.2 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const sx of [-0.11, 0.11]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 12), eyeMat);
    eye.position.set(sx, 0.02, 0.275);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), glintMat);
    glint.position.set(sx - 0.015, 0.04, 0.315);
    headGroup.add(eye, glint);
  }
  // 微笑与腮红
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xff8fa3, transparent: true, opacity: 0.45 });
  for (const sx of [-0.18, 0.18]) {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.042, 12), blushMat);
    b.position.set(sx, -0.04, 0.285);
    b.rotation.y = sx > 0 ? 0.3 : -0.3;
    headGroup.add(b);
  }

  // 男女差异化 3D 发型与头饰
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.335, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), matHair);
  hairCap.position.y = 0.03;
  headGroup.add(hairCap);
  if (isGirl) {
    // 元气女生: 正面清晰可见的灵动双马尾 + 垂肩鬓发 + 闪耀星星发卡
    for (const sx of [-1, 1]) {
      const twin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.62, 12), matHair);
      twin.position.set(sx * 0.36, -0.06, -0.08);
      twin.rotation.z = sx * 0.34;
      twin.rotation.x = 0.16;
      headGroup.add(twin);
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 8, 16), matAccent);
      ribbon.position.set(sx * 0.29, 0.17, -0.04);
      ribbon.rotation.y = sx * 0.5;
      headGroup.add(ribbon);
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.24, 6, 8), matHair);
      lock.position.set(sx * 0.24, -0.08, 0.15);
      headGroup.add(lock);
    }
    const bangs = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10, 0, Math.PI, 0, Math.PI * 0.45), matHair);
    bangs.position.set(0, 0.12, 0.12);
    headGroup.add(bangs);
    const starClip = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), matAccent);
    starClip.position.set(0.2, 0.18, 0.24);
    headGroup.add(starClip);
  } else {
    // 阳光男生: 立体短碎发刘海 + 英雄金属额带
    for (let i = -2; i <= 2; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.2, 8), matHair);
      spike.position.set(i * 0.085, 0.23, 0.22 - Math.abs(i) * 0.04);
      spike.rotation.x = 0.55;
      headGroup.add(spike);
    }
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 24), matAccent);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.14;
    headGroup.add(band);
  }
  if (classId === 'mage') {
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.46, 16), matArmor);
    hat.position.set(0, 0.45, -0.04);
    hat.rotation.x = -0.15;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 20), matAccent);
    brim.position.set(0, 0.24, -0.02);
    headGroup.add(hat, brim);
  }
  body.add(headGroup);

  // 左臂(盾卫骑士持 3D 盾牌)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.38, 1.12, 0);
  const lMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 8, 10), matArmor);
  lMesh.position.y = -0.2;
  leftArm.add(lMesh);
  if (classId === 'shield') {
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 18), matArmor);
    sh.rotation.z = Math.PI / 2;
    sh.position.set(-0.14, -0.22, 0.18);
    const shRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 22), matAccent);
    shRim.rotation.y = Math.PI / 2;
    shRim.position.set(-0.14, -0.22, 0.18);
    leftArm.add(sh, shRim);
  }
  body.add(leftArm);

  // 右臂(真实手握当前 3D 武器!)
  const rightArm = new THREE.Group();
  rightArm.position.set(0.38, 1.12, 0);
  const rMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 8, 10), matArmor);
  rMesh.position.y = -0.2;
  rightArm.add(rMesh);

  const handSlot = new THREE.Group();
  handSlot.position.set(0.04, -0.38, 0.14);
  handSlot.rotation.x = 0.55;
  const wp3d = buildWeapon3D(weapon, classId);
  handSlot.add(wp3d);
  rightArm.add(handSlot);
  body.add(rightArm);

  // 传说/史诗皮肤专属环绕星环
  let skinRing = null;
  if (isGlowingSkin || isMetallicSkin) {
    skinRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.022, 8, 36), matAccent);
    skinRing.rotation.x = Math.PI / 2;
    skinRing.position.y = 0.12;
    root.add(skinRing);
  }

  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  root.userData = { body, headGroup, rightArm, leftArm, capePivot, wp3d, skinRing, fxColor: wp3d.userData.fxColor };
  return root;
}

// ---------------- 5 大区域专属 3D 奇幻守卫/Boss ----------------
function buildMonster3D({ regionId = 'math', boss = false } = {}) {
  const root = new THREE.Group();
  const spinParts = [];
  const scale = boss ? 1.28 : 1.0;

  const palettes = {
    math: { main: 0xd97706, glow: 0xfbbf24, eye: 0xfff3bf },
    chn: { main: 0x10b981, glow: 0x6ee7b7, eye: 0xfef08a },
    eng: { main: 0x0284c7, glow: 0x38bdf8, eye: 0xfde047 },
    poem: { main: 0x8b5cf6, glow: 0xf9a8d4, eye: 0xfff8dc },
    ext: { main: 0x9333ea, glow: 0xe879f9, eye: 0x38bdf8 },
  };
  const pal = palettes[regionId] || palettes.math;
  const matBody = new THREE.MeshStandardMaterial({ color: pal.main, metalness: 0.45, roughness: 0.3 });
  const matGlow = new THREE.MeshStandardMaterial({ color: pal.glow, emissive: pal.glow, emissiveIntensity: 0.85, roughness: 0.2 });
  const matEye = new THREE.MeshBasicMaterial({ color: pal.eye });

  // 主体造型
  const coreGeo = regionId === 'ext' ? new THREE.OctahedronGeometry(0.56, 1) : regionId === 'eng' ? new THREE.DodecahedronGeometry(0.55, 0) : new THREE.SphereGeometry(0.54, 22, 18);
  const core = new THREE.Mesh(coreGeo, matBody);
  core.position.y = 1.05;
  root.add(core);

  // 发光双眸
  for (const sx of [-0.18, 0.18]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), matEye);
    eye.position.set(sx, 1.14, 0.46);
    root.add(eye);
  }

  // 区域特色 3D 机关/环绕部件
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 10, 28), matGlow);
  ring1.position.y = 1.05;
  ring1.rotation.x = 0.7;
  root.add(ring1);
  spinParts.push(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.032, 8, 28), matBody);
  ring2.position.y = 1.05;
  ring2.rotation.y = 0.8;
  root.add(ring2);
  spinParts.push(ring2);

  // 悬浮双翼/双爪
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 6), matGlow);
    wing.position.set(side * 0.78, 1.15, -0.05);
    wing.rotation.z = side * -1.1;
    root.add(wing);
  }

  if (boss) {
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffd43b, emissive: 0xf59f00, emissiveIntensity: 0.6, metalness: 0.85, roughness: 0.2 }));
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 1.72;
    root.add(crown);
    spinParts.push(crown);
  }

  root.scale.setScalar(scale);
  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  root.userData = { core, spinParts, matBody };
  return root;
}

// ---------------- 3D 爆发火花粒子系统 ----------------
function createSparkPool(scene) {
  const active = [];
  const geo = new THREE.OctahedronGeometry(0.06, 0);
  return {
    burst(pos, color, count = 28) {
      const mat = new THREE.MeshBasicMaterial({ color: hexColor(color, 0xffd43b) });
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, mat);
        m.position.copy(pos);
        const a = Math.random() * Math.PI * 2;
        const elev = (Math.random() - 0.2) * Math.PI;
        const spd = 2.2 + Math.random() * 4.2;
        scene.add(m);
        active.push({
          m,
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
  };
}

// ================ 导出 1: 商城 360° 可旋转 3D 英雄换装与演武台 ================
export function mountShopHero3D(canvas, { classId, gender, skin, weapon, playSlash = false } = {}) {
  const renderer = createRenderer(canvas);
  if (!renderer) return { active: false, destroy() {}, rotateStep() {}, slash() {} };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  camera.position.set(0, 1.45, 4.15);
  camera.lookAt(0, 1.02, 0);

  // 电影三点布光
  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e1b4b, 1.1));
  const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.2);
  keyLight.position.set(3.2, 5.4, 3.8);
  keyLight.castShadow = true;
  scene.add(keyLight);
  const rimCol = hexColor((weapon && weapon.fxColor) || (skin && skin.color) || '#ffd43b');
  const rimLight = new THREE.PointLight(rimCol, 2.8, 9);
  rimLight.position.set(-2.2, 2.4, -1.8);
  scene.add(rimLight);

  // 3D 发光大理石星阵底座
  const dais = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.32, 0.16, 36),
    new THREE.MeshStandardMaterial({ color: 0x1e264a, metalness: 0.55, roughness: 0.28 }),
  );
  dais.position.y = -0.08;
  dais.receiveShadow = true;
  scene.add(dais);
  const daisRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.032, 10, 48),
    new THREE.MeshStandardMaterial({ color: rimCol, emissive: rimCol, emissiveIntensity: 1.0 }),
  );
  daisRing.rotation.x = Math.PI / 2;
  daisRing.position.y = 0.01;
  scene.add(daisRing);

  const hero = buildHero3D({ classId, gender, skin, weapon });
  scene.add(hero);

  const sparks = createSparkPool(scene);
  let slashAnim = playSlash ? 1.0 : 0;
  if (playSlash) sparks.burst(new THREE.Vector3(0.6, 1.25, 0.6), rimCol, 34);

  // 鼠标/触控 360° 拖拽旋转
  let targetRotY = -0.25;
  let dragging = false;
  let prevX = 0;
  const onDown = (e) => {
    dragging = true;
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

    if (!dragging) targetRotY += dt * 0.35;
    hero.rotation.y += (targetRotY - hero.rotation.y) * Math.min(1, dt * 8);
    hero.userData.body.position.y = Math.sin(t * 2.4) * 0.04;
    hero.userData.capePivot.rotation.x = 0.14 + Math.sin(t * 3.1) * 0.08;
    daisRing.rotation.z = t * 0.5;
    for (const p of hero.userData.wp3d.userData.spinParts || []) p.rotation.y += dt * 2.2;
    if (hero.userData.skinRing) hero.userData.skinRing.rotation.z = -t * 0.9;

    if (slashAnim > 0) {
      slashAnim = Math.max(0, slashAnim - dt * 2.1);
      const swing = Math.sin(slashAnim * Math.PI);
      hero.userData.rightArm.rotation.x = -swing * 1.45;
      hero.userData.rightArm.rotation.z = -swing * 0.5;
    } else {
      hero.userData.rightArm.rotation.x = Math.sin(t * 2.0) * 0.08;
      hero.userData.rightArm.rotation.z = 0;
    }

    sparks.update(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  function destroy() {
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    renderer.dispose();
  }

  return {
    active: true,
    destroy,
    rotateStep() {
      targetRotY += Math.PI * 0.5;
    },
    slash() {
      slashAnim = 1.0;
      sparks.burst(new THREE.Vector3(0.55, 1.25, 0.55), rimCol, 36);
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
      const tank = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.55, 0.48),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, roughness: 0.1, transmission: 0.4 }),
      );
      tank.position.y = 0.28;
      const fish = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xf97316, emissiveIntensity: 0.5 }));
      fish.scale.set(1.5, 0.9, 0.6);
      fish.position.y = 0.28;
      g.add(tank, fish);
      g.position.set(2.35, 0.9, -2.2);
      anims.push((dt, t) => {
        fish.position.x = Math.sin(t * 1.8) * 0.28;
        fish.position.y = 0.28 + Math.cos(t * 2.5) * 0.08;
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
    scene.add(g);
  }

  const idsToShow = new Set(ownedSet);
  if (previewId) idsToShow.add(previewId);
  for (const id of idsToShow) addFurniture(id, previewId === id && !ownedSet.has(id));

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

  function resize() {
    if (!canvas.isConnected) return;
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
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

    const targetX = Math.sin(angleY) * 6.8;
    const targetZ = Math.cos(angleY) * 6.8;
    camera.position.x += (targetX - camera.position.x) * Math.min(1, dt * 6);
    camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * 6);
    camera.lookAt(0, 0.9, -0.8);

    for (const fn of anims) fn(dt, t);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  function destroy() {
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    renderer.dispose();
  }

  return { active: true, destroy };
}

// ================ 导出 3: 全屏 3D 实时战斗舞台 ================
export function mountBattle3D(canvas, { classId, gender, skin, weapon, regionId, boss } = {}) {
  const renderer = createRenderer(canvas);
  if (!renderer) return { active: false, attack() {}, enemyAttack() {}, heal() {}, setMonster() {}, destroy() {} };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, 2.0, 7.6);
  camera.lookAt(0, 0.95, 0);

  scene.add(new THREE.HemisphereLight(0xfff4d6, 0x1e293b, 1.25));
  const dir = new THREE.DirectionalLight(0xfff8e7, 2.2);
  dir.position.set(3, 7, 5);
  dir.castShadow = true;
  scene.add(dir);

  // 隐形阴影接收地面 + 双侧发光 3D 星阵脚盘
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const heroRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.032, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0xffd43b, transparent: true, opacity: 0.72 }),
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

  // 左侧 3D 英雄(面朝右侧怪物)
  const hero = buildHero3D({ classId, gender, skin, weapon });
  hero.position.set(-2.35, 0, 0);
  hero.rotation.y = Math.PI * 0.42;
  scene.add(hero);

  // 右侧 3D 怪物
  let foe = buildMonster3D({ regionId, boss });
  foe.position.set(2.35, 0, 0);
  foe.rotation.y = -Math.PI * 0.35;
  scene.add(foe);

  const sparks = createSparkPool(scene);
  let heroAnim = 0;
  let foeHitAnim = 0;
  let foeAtkAnim = 0;
  let camShake = 0;

  function resize() {
    if (!canvas.isConnected) return;
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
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
    hero.userData.capePivot.rotation.x = 0.16 + Math.sin(t * 3.3) * 0.09;
    for (const p of hero.userData.wp3d.userData.spinParts || []) p.rotation.y += dt * 2.4;

    if (heroAnim > 0) {
      heroAnim = Math.max(0, heroAnim - dt * 2.2);
      const s = Math.sin(heroAnim * Math.PI);
      hero.position.x = -2.35 + s * 2.6;
      hero.userData.rightArm.rotation.x = -s * 1.55;
    } else {
      hero.position.x += (-2.35 - hero.position.x) * Math.min(1, dt * 8);
      hero.userData.rightArm.rotation.x = Math.sin(t * 2.1) * 0.08;
    }

    if (foe) {
      foe.position.y = Math.sin(t * 2.2) * 0.1;
      for (const sp of foe.userData.spinParts || []) {
        sp.rotation.z += dt * 1.4;
        sp.rotation.x += dt * 0.6;
      }
      if (foeHitAnim > 0) {
        foeHitAnim = Math.max(0, foeHitAnim - dt * 2.5);
        const s = Math.sin(foeHitAnim * Math.PI);
        foe.position.x = 2.35 + s * 0.55;
        foe.userData.matBody.emissive.setHex(0xff4444);
        foe.userData.matBody.emissiveIntensity = s * 0.9;
      } else if (foeAtkAnim > 0) {
        foeAtkAnim = Math.max(0, foeAtkAnim - dt * 2.2);
        const s = Math.sin(foeAtkAnim * Math.PI);
        foe.position.x = 2.35 - s * 2.2;
      } else {
        foe.position.x += (2.35 - foe.position.x) * Math.min(1, dt * 8);
        foe.userData.matBody.emissiveIntensity = 0;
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
    camera.lookAt(0, 0.95, 0);

    sparks.update(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  function destroy() {
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    renderer.dispose();
  }

  return {
    active: true,
    destroy,
    attack({ color, crit = false } = {}) {
      heroAnim = 1.0;
      setTimeout(() => {
        if (dead) return;
        foeHitAnim = 1.0;
        camShake = crit ? 1.0 : 0.55;
        sparks.burst(new THREE.Vector3(2.2, 1.15, 0.2), color || hero.userData.fxColor, crit ? 48 : 30);
      }, 170);
    },
    enemyAttack({ blocked = false } = {}) {
      foeAtkAnim = 1.0;
      setTimeout(() => {
        if (dead) return;
        camShake = blocked ? 0.35 : 0.85;
        sparks.burst(new THREE.Vector3(-2.2, 1.1, 0.2), blocked ? '#74c0fc' : '#ff6b6b', 32);
      }, 190);
    },
    heal() {
      sparks.burst(new THREE.Vector3(-2.35, 1.1, 0.2), '#51cf66', 32);
    },
    setMonster({ regionId: nextReg, boss: nextBoss } = {}) {
      if (foe) scene.remove(foe);
      foe = buildMonster3D({ regionId: nextReg || regionId, boss: !!nextBoss });
      foe.position.set(2.35, 0, 0);
      foe.rotation.y = -Math.PI * 0.35;
      scene.add(foe);
    },
  };
}
