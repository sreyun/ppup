// 星光商城:32 件精选收藏(10 武器 · 10 皮肤 · 12 家园装饰) + 家长心愿单。
// 深度联动玩法:武器支持定制样式插画 + 实时预览斩击特效 + 学科区域共鸣(+15% 伤害);
// 皮肤支持全身英雄实时试穿与男女形象切换;家园支持“我的星光小屋”陈列与学习经验加成。
import { ctx, register, now, store } from '../ctx.js';
import { mount, esc, toast, confirmBox, appBar, appBarHandlers, bar, skinColor } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, heroArt, weaponSvg, sceneBackdrop } from '../art.js';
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

let shopState = { rarity: '全部', previewSkin: null, previewWeapon: null };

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
  const c = i.color || '#3b5bdb';
  const ic = i.icon || 'star';
  return `<div class="item-art themed" style="--ic:${c}">${icon(ic, { size: 30 })}</div>`;
}

function itemCard(i, t, owned) {
  const s = ctx.save;
  const o = owned.get(i.id);
  const equipped = s.equipped.weapon === i.id || s.equipped.skin === i.id;
  const previewing = (i.kind === 'skin' && shopState.previewSkin === i.id) || (i.kind === 'weapon' && shopState.previewWeapon === i.id);
  let action;
  if (!o) {
    const buyBtn = `<button class="btn ${s.wallet.gold >= i.price ? 'primary' : 'secondary'} sm" data-act="buy" data-id="${i.id}">${icon('coin', { size: 15 })}${i.price}</button>`;
    const tryBtn =
      i.kind === 'skin'
        ? `<button class="btn ghost sm" data-act="preview" data-id="${i.id}">${previewing ? '取消试穿' : '试穿'}</button>`
        : i.kind === 'weapon'
          ? `<button class="btn ghost sm" data-act="previewWp" data-id="${i.id}">${previewing ? '重播特效' : '预览特效'}</button>`
          : '';
    action = `${tryBtn}${buyBtn}`;
  } else if (i.kind === 'home') {
    action = '<span class="tag ok">已陈列生效</span>';
  } else {
    const tryBtn = i.kind === 'weapon' ? `<button class="btn ghost sm" data-act="previewWp" data-id="${i.id}">看特效</button>` : '';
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
  return `<article class="item rarity-card-${rKey} ${equipped ? 'is-equipped' : ''}">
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

function showcaseBar(s, owned) {
  const cls = E.CLASSES[s.profile.classId] || E.CLASSES.sword;
  const gender = E.heroGender(s);
  const wp = E.equippedWeapon(s);
  const previewSkinItem = shopState.previewSkin ? E.ITEMS.find((i) => i.id === shopState.previewSkin) : null;
  const previewWpItem = shopState.previewWeapon ? E.ITEMS.find((i) => i.id === shopState.previewWeapon) : null;
  const activeColor = previewSkinItem ? previewSkinItem.color : skinColor();
  const countOf = (k) => E.ITEMS.filter((i) => i.kind === k && owned.has(i.id)).length;
  const totalOf = (k) => E.ITEMS.filter((i) => i.kind === k).length;
  const home = E.homeSummary(s);
  const fxBanner = previewWpItem
    ? `<div class="shop-fx-demo" style="--wp-fx:${previewWpItem.fxColor || '#ffd43b'}">
        <span class="shop-fx-slash"></span>
        <span>正在演示:<b>${esc(previewWpItem.name)}</b> · ${esc(previewWpItem.fxName || '专属光斩')}${previewWpItem.regionAffinity ? ` (${REGION_LABEL[previewWpItem.regionAffinity]}共鸣 +15%)` : ''}</span>
      </div>`
    : '';
  return `<section class="panel shop-showcase">
    <div class="shop-preview-stage">
      <div class="shop-hero-ava">${portrait(s.profile.classId, 'proud', { skinColor: activeColor, gender })}</div>
      <div class="shop-hero-body" title="实时全身装扮预览">${heroArt(s.profile.classId, { skinColor: activeColor })}</div>
    </div>
    <div class="shop-hero-meta">
      <div class="shop-hero-top">
        <b>${esc(E.heroNameOf(s))} · ${esc(cls.name)}</b>
        <div class="seg gender-seg sm">
          <button type="button" class="seg-btn ${gender === 'girl' ? 'on' : ''}" data-act="setGender" data-g="girl">女生</button>
          <button type="button" class="seg-btn ${gender === 'boy' ? 'on' : ''}" data-act="setGender" data-g="boy">男生</button>
        </div>
        ${previewSkinItem ? `<span class="tag accent">正在试穿:${esc(previewSkinItem.name)}</span>` : ''}
      </div>
      <div class="small muted">当前攻击力 <b>${E.heroAttack(s)}</b>${wp ? ` · 武器:${esc(wp.name)}` : ' · 未装备武器'}${home.allExpPct ? ` · 小屋加成 +${home.allExpPct}% 经验` : ''} · 今日还可赚 <b>${Math.max(0, E.DAILY_GOLD_CAP - s.daily.goldEarned)}</b> 金币</div>
      <div class="shop-counts">
        <span>${icon('sword', { size: 14 })} 武器 ${countOf('weapon')}/${totalOf('weapon')}</span>
        <span>${icon('shield', { size: 14 })} 皮肤 ${countOf('skin')}/${totalOf('skin')}</span>
        <span>${icon('star', { size: 14 })} 家园 ${countOf('home')}/${totalOf('home')}</span>
      </div>
      ${fxBanner}
    </div>
    ${previewSkinItem || previewWpItem ? '<button class="btn ghost sm" data-act="clearpreview">恢复原装</button>' : ''}
  </section>`;
}

function homeRoomBanner(s) {
  const home = E.homeSummary(s);
  const badges = home.items
    .map((h) => `<span class="home-badge" style="--ic:${h.color || '#f59f00'}" title="${esc(h.desc)}">${icon(h.icon || 'star', { size: 15 })}<b>${esc(h.name)}</b><em>${esc(h.perk ? h.perk.label.split(' · ')[0] : '')}</em></span>`)
    .join('');
  return `<section class="panel home-room-card">
    <div class="panel-head"><h3>我的星光小屋 · 实景陈列</h3><span class="tag ok">已装扮 ${home.count}/${home.total} 件 · 全科经验 +${home.allExpPct}%</span></div>
    ${home.count ? `<div class="home-badges">${badges}</div>` : '<p class="small muted">星光小屋还是空空的,挑一件小夜灯、书架或小橘猫装扮起来,还能获得学习经验加成!</p>'}
  </section>`;
}

function render() {
  const s = ctx.save;
  const t = now();
  const tab = ctx.shopTab;
  const owned = ownedMap(s);
  const countByTab = (k) => (k === 'wish' ? (s.wishes || []).length : E.ITEMS.filter((i) => i.kind === k).length);

  let body;
  let filterBar = '';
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
    const room = tab === 'home' ? homeRoomBanner(s) : '';
    body = `${room}<div class="item-grid">${list.map((i) => itemCard(i, t, owned)).join('') || '<div class="empty"><b>这个稀有度暂无商品</b></div>'}</div>`;
  }

  mount(
    `<div class="stage-fullscreen sub-stage">
      ${sceneBackdrop('eng')}
      <div class="stage-vignette"></div>
      ${appBar('shop')}
      <main class="page sub-world">
        <div class="page-head glass-head"><div><h1>星光商城</h1><p>32 件专属收藏与玩法深度联动:武器自带专属特效与学科共鸣、皮肤支持全身试穿、家园装饰提供学习经验加成!</p></div></div>
        ${showcaseBar(s, owned)}
        <div class="tabs" role="tablist">${TABS.map(([k, v, ic]) => `<button class="tab ${tab === k ? 'on' : ''}" data-act="tab" data-t="${k}" role="tab" aria-selected="${tab === k}">${icon(ic, { size: 16 })}${v}<em>${countByTab(k)}</em></button>`).join('')}</div>
        ${filterBar}
        ${body}
      </main>
    </div>`,
    {
      ...appBarHandlers,
      tab: (el) => {
        ctx.shopTab = el.dataset.t;
        shopState.rarity = '全部';
        render();
      },
      rarity: (el) => {
        shopState.rarity = el.dataset.r || '全部';
        render();
      },
      setGender: (el) => {
        if (E.setHeroGender(s, el.dataset.g)) {
          store();
          toast(el.dataset.g === 'boy' ? '已切换为阳光男生形象!' : '已切换为元气女生形象!', 'ok');
          render();
        }
      },
      preview: (el) => {
        shopState.previewSkin = shopState.previewSkin === el.dataset.id ? null : el.dataset.id;
        render();
      },
      previewWp: (el) => {
        shopState.previewWeapon = el.dataset.id;
        sfx('slash');
        render();
      },
      clearpreview: () => {
        shopState.previewSkin = null;
        shopState.previewWeapon = null;
        render();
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
          store();
          toast(item.kind === 'home' ? `已把「${item.name}」放进星光小屋并激活加成!` : '买好啦', 'ok');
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
}

register('shop', () => {
  shopState.previewSkin = null;
  shopState.previewWeapon = null;
  render();
});
