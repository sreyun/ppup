// 商城:武器、皮肤、家园装饰、心愿单。买前告诉余额,24 小时内未使用可退回。
import { ctx, register, now, store } from '../ctx.js';
import { mount, esc, toast, confirmBox, appBar, appBarHandlers, bar } from '../ui.js';
import { icon } from '../icons.js';
import { sceneBackdrop } from '../art.js';
import * as E from '../engine.js';

const TABS = [
  ['weapon', '武器', 'sword'],
  ['skin', '皮肤', 'shield'],
  ['home', '家园装饰', 'star'],
  ['wish', '心愿单', 'trophy'],
];

function itemCard(i, t) {
  const s = ctx.save;
  const o = s.inventory.find((x) => x.itemId === i.id && !x.returned);
  const equipped = s.equipped.weapon === i.id || s.equipped.skin === i.id;
  let action;
  if (!o) action = `<button class="btn ${s.wallet.gold >= i.price ? 'primary' : 'secondary'}" data-act="buy" data-id="${i.id}">${icon('coin', { size: 16 })}${i.price}</button>`;
  else if (i.kind === 'home') action = '<span class="tag ok">已拥有</span>';
  else action = equipped ? '<span class="tag ok">使用中</span>' : `<button class="btn secondary" data-act="equip" data-id="${o.instanceId}">装备</button>`;
  const ret = o && E.canReturn(o, t) ? `<button class="link" data-act="ret" data-id="${o.instanceId}">24 小时内可退回</button>` : '';
  const wp = !o ? E.wishProgress(s, i.price) : null;
  const art = i.kind === 'skin' ? `<div class="item-art" style="background:${i.color}"></div>` : `<div class="item-art soft">${icon(i.kind === 'weapon' ? 'sword' : 'star', { size: 34 })}</div>`;
  return `<article class="item">
    ${art}
    <div class="item-body"><div class="item-top"><b>${esc(i.name)}</b><span class="tag rarity-${i.rarity}">${i.rarity}</span></div>
      <span class="muted small">${esc(i.desc)}</span>
      ${wp && wp.lack ? `<div class="item-progress">${bar(((i.price - wp.lack) / i.price) * 100)}<span class="small muted">还差 ${wp.lack} 金币,大约再学 ${wp.days} 天</span></div>` : ''}
    </div>
    <div class="item-foot">${action}${ret}</div>
  </article>`;
}

function render() {
  const s = ctx.save;
  const t = now();
  const tab = ctx.shopTab;
  let body;
  if (tab === 'wish') {
    const wishes = (s.wishes || [])
      .map((w, i) => {
        const st =
          w.status === 'pending'
            ? '<span class="tag">等家长确认</span>'
            : w.status === 'done'
              ? '<span class="tag ok">已兑换</span>'
              : `<button class="btn ${s.wallet.gold >= w.price ? 'primary' : 'secondary'}" data-act="wish" data-i="${i}" ${s.wallet.gold >= w.price ? '' : 'disabled'}>兑换</button>`;
        return `<article class="item"><div class="item-art soft">${icon('trophy', { size: 34 })}</div><div class="item-body"><b>${esc(w.title)}</b><span class="muted small">${w.price} 金币 · 现实奖励,由家长兑现</span>${w.status === 'open' ? bar(Math.min(100, (s.wallet.gold / w.price) * 100)) : ''}</div><div class="item-foot">${st}</div></article>`;
      })
      .join('');
    body = wishes ? `<div class="item-grid">${wishes}</div>` : `<div class="empty">${icon('trophy', { size: 28 })}<b>还没有心愿</b><span class="muted">可以请爸爸妈妈在家长端添加,比如“周末去科技馆”</span></div>`;
  } else body = `<div class="item-grid">${E.ITEMS.filter((i) => i.kind === tab).map((i) => itemCard(i, t)).join('')}</div>`;
  mount(
    `<div class="stage-fullscreen sub-stage">
      ${sceneBackdrop('eng')}
      <div class="stage-vignette"></div>
      ${appBar('shop')}
      <main class="page sub-world">
        <div class="page-head glass-head"><div><h1>星光商城</h1><p>每一枚金币都来自认真学习,今天还能赚 ${Math.max(0, E.DAILY_GOLD_CAP - s.daily.goldEarned)} 金币。皮肤只改变外观,不影响强弱。</p></div></div>
        <div class="tabs" role="tablist">${TABS.map(([k, v, ic]) => `<button class="tab ${tab === k ? 'on' : ''}" data-act="tab" data-t="${k}" role="tab" aria-selected="${tab === k}">${icon(ic, { size: 16 })}${v}</button>`).join('')}</div>
        ${body}
      </main>
    </div>`,
    {
      ...appBarHandlers,
      tab: (el) => {
        ctx.shopTab = el.dataset.t;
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
          store();
          toast('买好啦', 'ok');
        } catch (e) {
          toast(e.message, 'warn');
        }
        return ctx.screen === 'shop' ? render() : undefined;
      },
      equip: (el) => {
        try {
          const it = E.equipItem(s, el.dataset.id);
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

register('shop', render);
