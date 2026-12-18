// 结算:星级、奖励、掌握度变化、逃跑的怪、完成的目标
import { ctx, go, register, now, store } from '../ctx.js';
import { mount, esc, talk, appBar, appBarHandlers, stars, bar } from '../ui.js';
import { icon } from '../icons.js';
import { portrait } from '../art.js';
import { say } from '../companion.js';

function render(res, b) {
  const s = ctx.save;
  const title = b.review ? '名册回访结束' : res.cleared ? '通关啦!' : res.retreated ? '已撤回营地' : '撤退修整';
  const sub = b.review
    ? '老对手已经处理完了'
    : res.cleared
      ? `${b.region.name} · ${b.stage.name}${res.newStars ? ` · 新得 ${res.newStars} 颗星` : ''}`
      : '没关系,休息一下再来,怪物跑不掉的';
  const rewards = [
    `<div class="reward">${icon('coin', { size: 20 })}<b>+${res.gold}</b><span>金币</span></div>`,
    `<div class="reward">${icon('sparkle', { size: 20 })}<b>+${res.exp}</b><span>经验</span></div>`,
    res.tickets ? `<div class="reward">${icon('ticket', { size: 20 })}<b>+${res.tickets}</b><span>星愿券</span></div>` : '',
    res.firstTryRate !== undefined ? `<div class="reward">${icon('target', { size: 20 })}<b>${res.firstTryRate}%</b><span>一次答对率</span></div>` : '',
  ].join('');
  const mastery = res.mastery
    .map((m) => {
      const d = m.after - m.before;
      return `<li><div class="m-row"><span>${esc(m.name)}</span><span class="m-num">${m.before} → <b>${m.after}</b> <em class="lbl">${m.label}</em> <span class="delta ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '+' : ''}${d}</span></span></div>${bar(m.after)}</li>`;
    })
    .join('');
  const fled = res.fled.length
    ? `<section class="panel"><div class="panel-head"><h3>逃跑的怪</h3><span class="muted small">已记入名册,第 1、3、7、14 天会换个样子回来</span></div><ul class="list">${res.fled.map((f) => `<li><b>${esc(f.name)}</b><span class="muted">${esc(f.stem)}</span></li>`).join('')}</ul></section>`
    : '';
  const goals = res.goals.length ? `<div class="goal-done">${icon('check', { size: 16 })}完成目标:${res.goals.map((g) => esc(g.text)).join('、')}</div>` : '';
  mount(
    `${appBar('')}
    <main class="page narrow result">
      <section class="result-hero ${res.cleared || b.review ? 'win' : ''}" style="--rc:${b.region.color}">
        ${b.review ? '' : `<div class="big-stars">${stars(res.stars)}</div>`}
        <h1>${title}</h1><p class="muted">${esc(sub)}</p>
        <div class="rewards">${rewards}</div>
        ${res.levelUps ? `<div class="levelup">${icon('trophy', { size: 18 })}升到了 ${s.hero.level} 级</div>` : ''}
        ${goals}
      </section>
      <section class="panel"><div class="speaker-row"><div class="face-lg" data-face="star">${portrait('star', res.cleared ? 'proud' : 'encourage')}</div><div id="talk" class="talk"></div></div></section>
      <section class="panel"><div class="panel-head"><h3>掌握度变化</h3><span class="muted small">80 分以上为“已掌握”</span></div><ul class="mastery-list">${mastery}</ul></section>
      ${fled}
      <div class="btns end">
        ${b.review ? '<button class="btn ghost" data-act="wb">回到名册</button>' : !ctx.session.timeUp ? '<button class="btn ghost" data-act="again">再来一次</button>' : ''}
        <button class="btn primary lg" data-act="home">${ctx.session.timeUp ? '今天到这里' : '回到地图'}</button>
      </div>
    </main>`,
    {
      ...appBarHandlers,
      home: () => (ctx.session.timeUp ? go('closing', 'time') : go('hub')),
      again: () => go('battle', b.stage.id),
      wb: () => go('wrongbook'),
    },
  );
  const line = b.review ? null : res.cleared ? say(s, 'star', 'stage_clear', {}, now()) : say(s, 'star', 'stage_retreat', {}, now());
  if (line) talk(line).then(() => (res.levelUps ? talk(say(s, 'star', 'level_up', { n: s.hero.level }, now())) : null));
  store();
}

register('result', render);
