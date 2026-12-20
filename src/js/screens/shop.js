// 星光商城:3D 仿真试穿展台(武器上手实时光效 + 皮肤全套换装 + 3D 实景星光小屋摆放预览)
// 32 件收藏(10 武器 · 10 皮肤 · 12 家园装饰) + 家长心愿单,全部靠学习赚取金币,无内购。
import { ctx, register, onNavigate, now, store } from '../ctx.js';
import { mount, bind, esc, toast, confirmBox, appBar, appBarHandlers, bar, skinColor } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, hero3D, weaponSvg, homePropSvg, sceneBackdrop } from '../art.js';
import { createVfxStage } from '../vfx.js';
let three3dP = null;
const loadThree3D = () => three3dP || (three3dP = import('../three3d.js'));
import { sfx } from '../sfx.js';
import * as E from '../engine.js';

const TABS = [
  ['weapon', '武器库', 'sword'],
  ['skin', '英雄皮肤', 'shield'],
  ['home', '家园装饰', 'star'],
  ['wish', '心愿单', 'trophy'],
];
const RARITIES = ['全部', '普通', '精良', '稀有', '史诗', '传说'];
const RARITY_KEY = { 普通: 'common', 精良: 'fine', 稀有: 'rare', 史诗: 'epic', 传说: 'legend' };
const REGION_LABEL = { math: '数塔城 · 数学', chn: '墨香林 · 语文', eng: '彩虹港 · 英语', poem: '诗仙阁 · 古诗', ext: '试炼塔 · 拓展' };

// 12 件家园装饰在 3D 实景星光小屋里的真实空间坐标(左%, 顶%, 缩放)
const HOME_SLOTS = {
  h_shelf: { x: 11, y: 46, scale: 1.32, z: 2 },
  h_clock: { x: 24, y: 20, scale: 0.92, z: 2 },
  h_plant: { x: 26, y: 55, scale: 0.95, z: 3 },
  h_tree: { x: 48, y: 36, scale: 1.38, z: 1 },
  h_telescope: { x: 64, y: 50, scale: 1.18, z: 3 },
  h_planet: { x: 50, y: 18, scale: 1.15, z: 4 },
  h_lamp: { x: 35, y: 66, scale: 1.05, z: 5 },
  h_globe: { x: 46, y: 68, scale: 0.98, z: 5 },
  h_tea: { x: 58, y: 71, scale: 0.95, z: 5 },
  h_fish: { x: 74, y: 64, scale: 1.08, z: 4 },
  h_piano: { x: 87, y: 56, scale: 1.28, z: 3 },
  h_cat: { x: 49, y: 86, scale: 1.12, z: 6 },
};

let shopState = { rarity: '全部', previewSkin: null, previewWeapon: null, previewHome: null, angle: 0, fxTick: 0 };
let shopVfx = null;
let shopHeroCtrl = null;
let homeRoomCtrl = null;
let shopSlashTimer = null;

function destroyShopVfx() {
  if (shopSlashTimer) {
    clearTimeout(shopSlashTimer);
    shopSlashTimer = null;
  }
  if (shopVfx) {
    shopVfx.destroy();
    shopVfx = null;
  }
  if (shopHeroCtrl) {
    shopHeroCtrl.destroy();
    shopHeroCtrl = null;
  }
  if (homeRoomCtrl) {
    homeRoomCtrl.destroy();
    homeRoomCtrl = null;
  }
}

onNavigate((next) => {
  if (next !== 'shop') destroyShopVfx();
});

function ownedMap(s) {
  const map = new Map();
  for (const x of s.inventory || []) {
    if (x && !x.returned) map.set(x.itemId, x);
  }
  return map;
}

function itemArt(i) {
  if (i.kind === 'weapon') {
    return `<div class="item-art weapon-art-box" style="--ic:${i.color || '#3b5bdb'};--fx:${i.fxColor || '#ffd43b'}">${weaponSvg(i)}</div>`;
  }
  if (i.kind === 'skin') {
    const bg = `linear-gradient(135deg, ${i.color || '#3b5bdb'} 0%, ${i.accent || '#74c0fc'} 100%)`;
    return `<div class="item-art skin-swatch" style="background:${bg}">${icon('shield', { size: 28 })}</div>`;
  }
  if (i.kind === 'home') {
    return `<div class="item-art home-art-box" style="--ic:${i.color || '#f59f00'}">${homePropSvg(i.id)}</div>`;
  }
  return `<div class="item-art themed" style="--ic:${i.color || '#3b5bdb'}">${icon(i.icon || 'star', { size: 30 })}</div>`;
}

function itemCard(i, t, owned) {
  const s = ctx.save;
  const o = owned.get(i.id);
  const equipped = s.equipped.weapon === i.id || s.equipped.skin === i.id;
  const previewing =
    (i.kind === 'skin' && shopState.previewSkin === i.id) ||
    (i.kind === 'weapon' && shopState.previewWeapon === i.id) ||
    (i.kind === 'home' && shopState.previewHome === i.id);

  let action;
  if (!o) {
    const buyBtn = `<button class="btn ${s.wallet.gold >= i.price ? 'primary' : 'secondary'} sm" data-act="buy" data-id="${i.id}">${icon('coin', { size: 15 })}${i.price}</button>`;
    const tryBtn =
      i.kind === 'skin'
        ? `<button class="btn ghost sm" data-act="preview" data-id="${i.id}">${previewing ? '取消试穿' : '3D 试穿'}</button>`
        : i.kind === 'weapon'
          ? `<button class="btn ghost sm" data-act="previewWp" data-id="${i.id}">${previewing ? '重播斩击' : '上手预览'}</button>`
          : i.kind === 'home'
            ? `<button class="btn ghost sm" data-act="previewHome" data-id="${i.id}">${previewing ? '取消摆放' : '放进小屋看效果'}</button>`
            : '';
    action = `${tryBtn}${buyBtn}`;
  } else if (i.kind === 'home') {
    action = `<button class="btn ghost sm" data-act="previewHome" data-id="${i.id}">定位查看</button><span class="tag ok">已陈列</span>`;
  } else {
    const tryBtn = i.kind === 'weapon' ? `<button class="btn ghost sm" data-act="previewWp" data-id="${i.id}">演示特效</button>` : '';
    action = `${tryBtn}${equipped ? '<span class="tag ok">使用中</span>' : `<button class="btn secondary sm" data-act="equip" data-id="${o.instanceId}">装备</button>`}`;
  }
  const ret = o && E.canReturn(o, t) ? `<button class="link" data-act="ret" data-id="${o.instanceId}">24h 内可退</button>` : '';
  const wp = !o ? E.wishProgress(s, i.price) : null;
  const rKey = RARITY_KEY[i.rarity] || 'common';
  const extraTags = [
    i.regionAffinity ? `<span class="tag accent">${REGION_LABEL[i.regionAffinity] || i.regionAffinity} +15%</span>` : '',
    i.fxName ? `<span class="tag" style="border-left:3px solid ${i.fxColor || '#ffd43b'}">${esc(i.fxName)}</span>` : '',
    i.perk ? `<span class="tag ok">${esc(i.perk.label)}</span>` : '',
    i.zone ? `<span class="tag">${esc(i.zone)}</span>` : '',
  ].join('');
  return `<article class="item rarity-card-${rKey} ${equipped ? 'is-equipped' : ''} ${previewing ? 'is-previewing' : ''}">
    ${itemArt(i)}
    <div class="item-body">
      <div class="item-top">
        <b>${esc(i.name)}</b>
        <span class="tag r-${rKey}">${esc(i.rarity)}</span>
      </div>
      <div class="item-tags">${extraTags}</div>
      <span class="muted small">${esc(i.desc)}</span>
      ${wp && wp.lack ? `<div class="item-progress">${bar(((i.price - wp.lack) / i.price) * 100)}<span class="small muted">还差 ${wp.lack} 金币 · 约 ${wp.days} 天</span></div>` : ''}
    </div>
    <div class="item-foot">${action}${ret}</div>
  </article>`;
}

// 3D 全景英雄换装 & 武器光效展台(用于武器库/英雄皮肤/心愿单)
function hero3DStage(s, owned) {
  const cls = E.CLASSES[s.profile.classId] || E.CLASSES.sword;
  const gender = E.heroGender(s);
  const equippedWp = E.equippedWeapon(s);
  const equippedSkin = E.ITEMS.find((i) => i.id === s.equipped.skin && i.kind === 'skin') || null;
  const previewSkinItem = shopState.previewSkin ? E.ITEMS.find((i) => i.id === shopState.previewSkin) : null;
  const previewWpItem = shopState.previewWeapon ? E.ITEMS.find((i) => i.id === shopState.previewWeapon) : null;

  const activeSkin = previewSkinItem || equippedSkin;
  const activeWp = previewWpItem || equippedWp;
  const activeColor = (activeSkin && activeSkin.color) || skinColor() || '#3b5bdb';
  const activeAccent = (activeSkin && activeSkin.accent) || '#ffd43b';
  const fxColor = (activeWp && activeWp.fxColor) || activeAccent;
  const home = E.homeSummary(s);
  const countOf = (k) => E.ITEMS.filter((i) => i.kind === k && owned.has(i.id)).length;
  const totalOf = (k) => E.ITEMS.filter((i) => i.kind === k).length;
  const deg = shopState.angle === 1 ? -14 : shopState.angle === 2 ? 14 : 0;

  return `<section class="stage-3d-wrap" style="--stage-c:${activeColor};--stage-fx:${fxColor}">
    <div class="stage-3d-viewport" id="shopHeroViewport">
      <div class="stage-3d-beam" aria-hidden="true"></div>
      <canvas class="three-canvas" id="shopHero3D" aria-label="3D 英雄实景换装展台"></canvas>
      <div class="stage-3d-scene stage-3d-fallback" style="--rot-y:${deg}deg">
        <div class="stage-3d-pedestal" aria-hidden="true">
          <div class="pedestal-ring"></div>
          <div class="pedestal-glow"></div>
        </div>
        <div class="stage-3d-hero ${shopState.fxTick ? 'play-slash' : ''}" data-tick="${shopState.fxTick}">
          ${hero3D(s.profile.classId, { gender, skinColor: activeSkin ? activeSkin.color : undefined, accentColor: activeSkin ? activeSkin.accent : undefined, weapon: activeWp })}
        </div>
      </div>
      <canvas class="vfx-canvas" id="shopVfxCanvas" aria-hidden="true"></canvas>
      <span class="three-hint">按住拖拽 360° 旋转</span>
      <div class="stage-3d-controls">
        <button class="btn glass sm" data-act="rot3d">${icon('refresh', { size: 14 })}旋转 90°</button>
        <button class="btn glass sm" data-act="demoSlash">${icon('bolt', { size: 14 })}演武挥击</button>
        <button class="btn glass sm" id="shopClearBtn" data-act="clearpreview" ${previewSkinItem || previewWpItem ? '' : 'hidden'}>恢复当前装备</button>
      </div>
      <div class="stage-3d-portrait-badge" id="shopPortraitBadge">
        ${portrait(s.profile.classId, 'proud', { skinColor: activeSkin ? activeSkin.color : undefined, gender })}
      </div>
    </div>

    <div class="stage-3d-info" id="shopHeroInfo">
      <div class="shop-hero-top">
        <b id="shopHeroTitle">${esc(E.heroNameOf(s))} · ${esc(cls.name)}</b>
        <div class="seg gender-seg sm">
          <button type="button" class="seg-btn ${gender === 'girl' ? 'on' : ''}" data-act="setGender" data-g="girl">元气女生</button>
          <button type="button" class="seg-btn ${gender === 'boy' ? 'on' : ''}" data-act="setGender" data-g="boy">阳光男生</button>
        </div>
      </div>
      <div class="stage-3d-live-tags" id="shopHeroTags">
        <span class="tag ${previewWpItem ? 'accent' : ''}">手中武器: ${esc(activeWp ? `${activeWp.name} (+${activeWp.atk}攻)` : '职业初始武器')}</span>
        <span class="tag ${previewSkinItem ? 'accent' : ''}">当前装扮: ${esc(activeSkin ? activeSkin.name : '默认星光服')}</span>
        ${activeWp && activeWp.regionAffinity ? `<span class="tag ok">学科共鸣: ${REGION_LABEL[activeWp.regionAffinity]} +15%</span>` : ''}
      </div>
      <p class="small" style="color:rgba(255,252,240,.86);margin:4px 0">
        点击下方任意武器「上手预览」或皮肤「3D 试穿」,左侧 3D 展台中的英雄将立即换装并挥出真实光效!
      </p>
      <div class="stage-3d-stats">
        <span>${icon('bolt', { size: 14 })} 攻击力 <b>${E.heroAttack(s)}</b></span>
        <span>${icon('coin', { size: 14 })} 今日可赚 <b>${Math.max(0, E.DAILY_GOLD_CAP - s.daily.goldEarned)}</b></span>
        <span>${icon('sword', { size: 14 })} 武器 ${countOf('weapon')}/${totalOf('weapon')}</span>
        <span>${icon('shield', { size: 14 })} 皮肤 ${countOf('skin')}/${totalOf('skin')}</span>
        <span>${icon('star', { size: 14 })} 小屋 ${countOf('home')}/${totalOf('home')}${home.allExpPct ? ` (+${home.allExpPct}%经验)` : ''}</span>
      </div>
    </div>
  </section>`;
}

// 3D 实景星光小屋全景陈列室(用于家园装饰标签页:所选装饰实时摆放到真实房间对应位置!)
function home3DRoom(s, owned) {
  const home = E.homeSummary(s);
  const allHomes = E.ITEMS.filter((i) => i.kind === 'home');
  const previewId = shopState.previewHome;
  const propsHtml = allHomes
    .map((h) => {
      const has = owned.has(h.id);
      const isPrev = previewId === h.id;
      if (!has && !isPrev) return '';
      const slot = HOME_SLOTS[h.id] || { x: 50, y: 60, scale: 1, z: 3 };
      return `<div class="room-prop ${isPrev && !has ? 'holo-preview' : ''} ${isPrev ? 'focused' : ''}" style="left:${slot.x}%;top:${slot.y}%;--ps:${slot.scale};z-index:${slot.z}" title="${esc(h.name)} · ${esc(h.desc)}">
        ${homePropSvg(h.id)}
        <span class="room-prop-lbl">${esc(h.name)}${isPrev && !has ? ' (预览)' : ''}</span>
      </div>`;
    })
    .join('');
  const prevItem = previewId ? allHomes.find((h) => h.id === previewId) : null;
  return `<section class="home-3d-room" id="homeRoomViewport">
    <canvas class="three-canvas" id="homeRoom3D" aria-label="我的 3D 星光小屋"></canvas>
    <div class="home-3d-fallback">
      <img class="home-3d-bg" src="src/assets/scene-home.jpg" alt="我的星光小屋">
      <div class="home-3d-light" aria-hidden="true"></div>
      <div class="home-3d-props">${propsHtml}</div>
    </div>
    <span class="three-hint">按住拖拽 360° 环视 3D 小屋</span>
    <div class="home-3d-hud">
      <div>
        <h3>我的 3D 星光小屋</h3>
        <span class="small" id="homeHudDesc">${prevItem ? `正在预览「${esc(prevItem.name)}」的实际摆放效果 · ${esc(prevItem.perk ? prevItem.perk.label : prevItem.desc)}` : `已陈列 ${home.count}/${home.total} 件家具 · 全科经验 +${home.allExpPct}% · 点下方「放进小屋看效果」可实时预览摆放!`}</span>
      </div>
      <button class="btn glass sm" id="homeClearBtn" data-act="clearpreview" ${previewId ? '' : 'hidden'}>关闭预览</button>
    </div>
  </section>`;
}

let shopHandlers = null;

// 商城 3D 零闪烁原地热更新(不销毁重建 WebGLRenderer,只更新 3D 模型与下方列表/文字)
function syncShopInPlace({ playSlash = false } = {}) {
  const s = ctx.save;
  const tab = ctx.shopTab;
  const listArea = document.getElementById('shopListArea');
  if (!listArea || !shopHandlers) return false;
  const owned = ownedMap(s);
  const t = now();

  if (tab === 'home') {
    if (!homeRoomCtrl || !homeRoomCtrl.active) return false;
    homeRoomCtrl.updateHome({ ownedIds: [...owned.keys()], previewId: shopState.previewHome });
    const home = E.homeSummary(s);
    const prevItem = shopState.previewHome ? E.ITEMS.find((h) => h.id === shopState.previewHome && h.kind === 'home') : null;
    const descEl = document.getElementById('homeHudDesc');
    if (descEl) {
      descEl.textContent = prevItem
        ? `正在预览「${prevItem.name}」的实际摆放效果 · ${prevItem.perk ? prevItem.perk.label : prevItem.desc}`
        : `已陈列 ${home.count}/${home.total} 件家具 · 全科经验 +${home.allExpPct}% · 点下方「放进小屋看效果」可实时预览摆放!`;
    }
    const clrBtn = document.getElementById('homeClearBtn');
    if (clrBtn) clrBtn.hidden = !shopState.previewHome;
  } else if (tab !== 'wish') {
    if (!shopHeroCtrl || !shopHeroCtrl.active) return false;
    const gender = E.heroGender(s);
    const cls = E.CLASSES[s.profile.classId] || E.CLASSES.sword;
    const equippedWp = E.equippedWeapon(s);
    const equippedSkin = E.ITEMS.find((i) => i.id === s.equipped.skin && i.kind === 'skin') || null;
    const previewSkinItem = shopState.previewSkin ? E.ITEMS.find((i) => i.id === shopState.previewSkin) : null;
    const previewWpItem = shopState.previewWeapon ? E.ITEMS.find((i) => i.id === shopState.previewWeapon) : null;
    const activeSkin = previewSkinItem || equippedSkin;
    const activeWp = previewWpItem || equippedWp;
    shopHeroCtrl.updateHero({
      classId: s.profile.classId,
      gender,
      skin: activeSkin,
      weapon: activeWp,
      playSlash,
    });
    const titleEl = document.getElementById('shopHeroTitle');
    if (titleEl) titleEl.textContent = `${E.heroNameOf(s)} · ${cls.name}`;
    const badgeEl = document.getElementById('shopPortraitBadge');
    if (badgeEl) badgeEl.innerHTML = portrait(s.profile.classId, 'proud', { skinColor: activeSkin ? activeSkin.color : undefined, gender });
    const tagsEl = document.getElementById('shopHeroTags');
    if (tagsEl) {
      tagsEl.innerHTML = `<span class="tag ${previewWpItem ? 'accent' : ''}">手中武器: ${esc(activeWp ? `${activeWp.name} (+${activeWp.atk}攻)` : '职业初始武器')}</span>
        <span class="tag ${previewSkinItem ? 'accent' : ''}">当前装扮: ${esc(activeSkin ? activeSkin.name : '默认星光服')}</span>
        ${activeWp && activeWp.regionAffinity ? `<span class="tag ok">学科共鸣: ${REGION_LABEL[activeWp.regionAffinity]} +15%</span>` : ''}`;
    }
    const clrBtn = document.getElementById('shopClearBtn');
    if (clrBtn) clrBtn.hidden = !(previewSkinItem || previewWpItem);
    document.querySelectorAll('#shopHeroInfo .gender-seg .seg-btn').forEach((btn) => {
      btn.classList.toggle('on', btn.dataset.g === gender);
    });
    if (playSlash) {
      const vCanvas = document.getElementById('shopVfxCanvas');
      if (shopVfx && vCanvas) {
        const r = vCanvas.getBoundingClientRect();
        const fxCol = (activeWp && activeWp.fxColor) || (activeSkin && activeSkin.color) || '#ffd43b';
        shopVfx.slash(r.width * 0.54, r.height * 0.45, { col: fxCol, crit: true });
      }
    }
  }

  if (tab !== 'wish') {
    const allInTab = E.ITEMS.filter((i) => i.kind === tab);
    const list = shopState.rarity === '全部' ? allInTab : allInTab.filter((i) => i.rarity === shopState.rarity);
    const filterBar = `<div class="chips filter">${RARITIES.map((r) => `<button class="chip-btn sm ${shopState.rarity === r ? 'on' : ''}" data-act="rarity" data-r="${r}">${r}</button>`).join('')}</div>`;
    const body = `<div class="item-grid">${list.map((i) => itemCard(i, t, owned)).join('') || '<div class="empty"><b>这个稀有度暂无商品</b></div>'}</div>`;
    listArea.innerHTML = `${filterBar}${body}`;
    bind(listArea, shopHandlers);
  }
  return true;
}

function render() {
  const s = ctx.save;
  const t = now();
  const tab = ctx.shopTab;
  const owned = ownedMap(s);
  const countByTab = (k) => (k === 'wish' ? (s.wishes || []).length : E.ITEMS.filter((i) => i.kind === k).length);

  let body;
  let filterBar = '';
  const topStage = tab === 'wish' ? '' : tab === 'home' ? home3DRoom(s, owned) : hero3DStage(s, owned);

  if (tab === 'wish') {
    const wishes = (s.wishes || [])
      .map((w, i) => {
        const st =
          w.status === 'pending'
            ? '<span class="tag">等家长确认</span>'
            : w.status === 'done'
              ? '<span class="tag ok">已兑换</span>'
              : `<button class="btn ${s.wallet.gold >= w.price ? 'primary' : 'secondary'} sm" data-act="wish" data-i="${i}" ${s.wallet.gold >= w.price ? '' : 'disabled'}>兑换</button>`;
        return `<article class="item"><div class="item-art themed" style="--ic:#e8890c">${icon('trophy', { size: 30 })}</div><div class="item-body"><b>${esc(w.title)}</b><span class="muted small">${w.price} 金币 · 现实奖励,由家长兑现</span>${w.status === 'open' ? bar(Math.min(100, (s.wallet.gold / w.price) * 100)) : ''}</div><div class="item-foot">${st}</div></article>`;
      })
      .join('');
    body = wishes ? `<div class="item-grid">${wishes}</div>` : `<div class="empty">${icon('trophy', { size: 28 })}<b>还没有心愿</b><span class="muted">可以请爸爸妈妈在家长端添加,比如“周末去科技馆”</span></div>`;
  } else {
    const allInTab = E.ITEMS.filter((i) => i.kind === tab);
    const list = shopState.rarity === '全部' ? allInTab : allInTab.filter((i) => i.rarity === shopState.rarity);
    filterBar = `<div class="chips filter">${RARITIES.map((r) => `<button class="chip-btn sm ${shopState.rarity === r ? 'on' : ''}" data-act="rarity" data-r="${r}">${r}</button>`).join('')}</div>`;
    body = `<div class="item-grid">${list.map((i) => itemCard(i, t, owned)).join('') || '<div class="empty"><b>这个稀有度暂无商品</b></div>'}</div>`;
  }

  mount(
    `<div class="stage-fullscreen sub-stage">
      ${sceneBackdrop(tab === 'home' ? 'home' : 'eng')}
      <div class="stage-vignette"></div>
      ${appBar('shop')}
      <main class="page sub-world grand-world">
        <div class="page-head glass-head"><div><h1>星光 3D 珍宝馆</h1><p>武器实时上手演武、皮肤全身 3D 换装、家具放进实景星光小屋预览——每一件都与闯关和成长深度联动!</p></div></div>
        <div class="tabs" role="tablist">${TABS.map(([k, v, ic]) => `<button class="tab ${tab === k ? 'on' : ''}" data-act="tab" data-t="${k}" role="tab" aria-selected="${tab === k}">${icon(ic, { size: 16 })}${v}<em>${countByTab(k)}</em></button>`).join('')}</div>
        ${topStage}
        <div id="shopListArea">${filterBar}${body}</div>
      </main>
    </div>`,
    shopHandlers = {
      ...appBarHandlers,
      tab: (el) => {
        ctx.shopTab = el.dataset.t;
        shopState.rarity = '全部';
        render();
      },
      rarity: (el) => {
        shopState.rarity = el.dataset.r || '全部';
        if (!syncShopInPlace()) render();
      },
      rot3d: () => {
        if (shopHeroCtrl && shopHeroCtrl.active) {
          shopHeroCtrl.rotateStep();
          return;
        }
        shopState.angle = (shopState.angle + 1) % 3;
        render();
      },
      demoSlash: () => {
        sfx('slash');
        if (shopHeroCtrl && shopHeroCtrl.active) shopHeroCtrl.slash();
        const vCanvas = document.getElementById('shopVfxCanvas');
        if (shopVfx && vCanvas) {
          const r = vCanvas.getBoundingClientRect();
          const pvWp = shopState.previewWeapon ? E.ITEMS.find((i) => i.id === shopState.previewWeapon) : E.equippedWeapon(s);
          shopVfx.slash(r.width * 0.54, r.height * 0.45, { col: (pvWp && pvWp.fxColor) || '#ffd43b', crit: true });
        }
      },
      setGender: (el) => {
        if (E.setHeroGender(s, el.dataset.g)) {
          store();
          toast(el.dataset.g === 'boy' ? '已切换为阳光男生形象!' : '已切换为元气女生形象!', 'ok');
          if (!syncShopInPlace()) render();
        }
      },
      preview: (el) => {
        shopState.previewSkin = shopState.previewSkin === el.dataset.id ? null : el.dataset.id;
        if (!syncShopInPlace()) render();
      },
      previewWp: (el) => {
        shopState.previewWeapon = el.dataset.id;
        sfx('slash');
        if (!syncShopInPlace({ playSlash: true })) {
          shopState.fxTick += 1;
          render();
        }
      },
      previewHome: (el) => {
        shopState.previewHome = shopState.previewHome === el.dataset.id ? null : el.dataset.id;
        if (!syncShopInPlace()) render();
      },
      clearpreview: () => {
        shopState.previewSkin = null;
        shopState.previewWeapon = null;
        shopState.previewHome = null;
        if (!syncShopInPlace()) render();
      },
      buy: async (el) => {
        const item = E.ITEMS.find((i) => i.id === el.dataset.id);
        if (!item) return undefined;
        if (s.wallet.gold < item.price) return toast(`还差 ${item.price - s.wallet.gold} 金币,继续闯关就能攒够`, 'warn');
        const ok = await confirmBox({
          title: `买下“${item.name}”吗?`,
          body: `<div class="kv"><span>价格</span><b>${item.price} 金币</b></div><div class="kv"><span>买完还剩</span><b>${s.wallet.gold - item.price} 金币</b></div><p class="small muted">24 小时内没用过,可以原价退回。</p>`,
          ok: '买',
        });
        if (!ok) return undefined;
        try {
          E.buyItem(s, item.id, now());
          if (shopState.previewSkin === item.id) shopState.previewSkin = null;
          if (shopState.previewWeapon === item.id) shopState.previewWeapon = null;
          if (shopState.previewHome === item.id) shopState.previewHome = null;
          store();
          toast(item.kind === 'home' ? `已把「${item.name}」摆进你的 3D 星光小屋并激活加成!` : '买好啦', 'ok');
        } catch (e) {
          toast(e.message, 'warn');
        }
        return ctx.screen === 'shop' ? render() : undefined;
      },
      equip: (el) => {
        try {
          const it = E.equipItem(s, el.dataset.id);
          shopState.previewSkin = null;
          shopState.previewWeapon = null;
          store();
          toast(`已装备:${it.name}`, 'ok');
          render();
        } catch (e) {
          toast(e.message, 'warn');
        }
      },
      ret: async (el) => {
        const ok = await confirmBox({ title: '退回这件商品?', body: '<p>会原价退回金币。</p>', ok: '退回' });
        if (!ok) return;
        try {
          E.returnItem(s, el.dataset.id, now());
          store();
          toast('已原价退回', 'ok');
        } catch (e) {
          toast(e.message, 'warn');
        }
        if (ctx.screen === 'shop') render();
      },
      wish: async (el) => {
        const w = (s.wishes || [])[Number(el.dataset.i)];
        if (!w || w.status !== 'open') return;
        const ok = await confirmBox({ title: `兑换“${w.title}”?`, body: `<p>兑换后要等爸爸妈妈在家长端确认,确认时扣除 ${w.price} 金币。</p>`, ok: '兑换' });
        if (!ok) return;
        w.status = 'pending';
        store();
        if (ctx.screen === 'shop') render();
      },
    },
  );
  destroyShopVfx();
  const shouldSlash = shopState.fxTick > 0;
  shopState.fxTick = 0;
  const pvWp = shopState.previewWeapon ? E.ITEMS.find((i) => i.id === shopState.previewWeapon) : E.equippedWeapon(s);
  const pvSkin = shopState.previewSkin
    ? E.ITEMS.find((i) => i.id === shopState.previewSkin && i.kind === 'skin')
    : E.ITEMS.find((i) => i.id === s.equipped.skin && i.kind === 'skin') || null;
  const hero3dCanvas = document.getElementById('shopHero3D');
  const home3dCanvas = document.getElementById('homeRoom3D');
  if (hero3dCanvas || home3dCanvas) {
    const heroOpts = {
      classId: s.profile.classId,
      gender: E.heroGender(s),
      skin: pvSkin,
      weapon: pvWp,
      playSlash: shouldSlash,
    };
    const homeOpts = {
      ownedIds: [...owned.keys()],
      previewId: shopState.previewHome,
    };
    loadThree3D()
      .then((m) => {
        if (ctx.screen !== 'shop') return;
        if (hero3dCanvas && hero3dCanvas.isConnected) {
          if (shopHeroCtrl) shopHeroCtrl.destroy();
          shopHeroCtrl = m.mountShopHero3D(hero3dCanvas, heroOpts);
          const vp = document.getElementById('shopHeroViewport');
          if (vp) vp.classList.toggle('webgl-active', !!shopHeroCtrl.active);
        }
        if (home3dCanvas && home3dCanvas.isConnected) {
          if (homeRoomCtrl) homeRoomCtrl.destroy();
          homeRoomCtrl = m.mountHome3D(home3dCanvas, homeOpts);
          const hvp = document.getElementById('homeRoomViewport');
          if (hvp) hvp.classList.toggle('webgl-active', !!homeRoomCtrl.active);
        }
      })
      .catch(() => {});
  }
  const vCanvas = document.getElementById('shopVfxCanvas');
  if (vCanvas) {
    const fxCol = (pvWp && pvWp.fxColor) || (pvSkin && pvSkin.color) || '#ffd43b';
    shopVfx = createVfxStage(vCanvas, { themeColor: fxCol, ambientCount: 16 });
    if (shouldSlash) {
      const r = vCanvas.getBoundingClientRect();
      shopSlashTimer = setTimeout(() => {
        shopSlashTimer = null;
        if (shopVfx) shopVfx.slash(r.width * 0.54, r.height * 0.45, { col: fxCol, crit: true });
      }, 80);
    }
  }
}

register('shop', () => {
  destroyShopVfx();
  shopState.previewSkin = null;
  shopState.previewWeapon = null;
  shopState.previewHome = null;
  shopState.angle = 0;
  shopState.fxTick = 0;
  render();
});
