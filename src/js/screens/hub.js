// 主城(闯关地图):左侧“今天”面板(导师问候、三个小目标、今日学习),右侧区域切换与关卡路线。
import { ctx, go, register, now, store, band } from '../ctx.js';
import { mount, esc, talk, appBar, appBarHandlers, stars, bar } from '../ui.js';
import { icon, REGION_ICON } from '../icons.js';
import { portrait, ring } from '../art.js';
import { courseOf, kpName } from '../content/index.js';
import * as E from '../engine.js';
import { openingLine } from '../companion.js';
import { cloudSnapshot } from '../cloud.js';

function inWindow(t) {
  const s = ctx.save.settings;
  const h = new Date(t).getHours();
  return h >= s.windowStart && h < s.windowEnd;
}

function stageUnlocked(region, idx) {
  const s = ctx.save;
  if (idx === 0 || s.settings.demoDue) return true;
  const prev = region.stages[idx - 1];
  return !!(s.stages[prev.id] && s.stages[prev.id].stars > 0);
}

function nextStage(region) {
  return region.stages.findIndex((st, i) => stageUnlocked(region, i) && !(ctx.save.stages[st.id] && ctx.save.stages[st.id].stars > 0));
}

function goalsPanel() {
  const s = ctx.save;
  const d = s.daily;
  const rows = d.goals
    .map((g) => {
      const p = E.goalProgress(s, g);
      const ok = d.goalRewarded.includes(g.id);
      return `<li class="${ok ? 'done' : ''}">
        <span class="goal-ico">${ok ? icon('check', { size: 16 }) : icon('target', { size: 16 })}</span>
        <span class="goal-txt">${esc(g.text)}${g.chosen ? '<em class="mine">我选的</em>' : ''}</span>
        <span class="goal-num">${p}/${g.target}</span>
        ${bar((p / g.target) * 100, ok ? 'ok' : '')}
      </li>`;
    })
    .join('');
  const choose = d.chosenGoal
    ? ''
    : `<div class="goal-choose"><div class="small muted">第三个目标由你来选:</div><div class="chips">${E.CHOOSABLE_GOALS.map((g) => `<button class="chip-btn sm" data-act="goal" data-g="${g.id}">${esc(g.text)}</button>`).join('')}</div></div>`;
  const allDone = d.goals.length >= 3 && d.goals.every((g) => d.goalRewarded.includes(g.id));
  return `<section class="panel">
    <div class="panel-head"><h3>今日三个小目标</h3><span class="muted small">每个 +40 金币${allDone ? ' · 已全部完成' : ' · 全部完成再得 1 张星愿券'}</span></div>
    <ul class="goals">${rows}</ul>${choose}
  </section>`;
}

function todayPanel() {
  const s = ctx.save;
  const t = now();
  const rec = E.dayRecord(s, t);
  const left = Math.max(0, Math.round(s.settings.dailyMinutes - s.daily.minutes));
  const streak = s.streak ? s.streak.days : 0;
  const acc = rec.answered ? Math.round((rec.firstTry / rec.answered) * 100) : null;
  return `<section class="panel stats">
    <div class="stat"><span class="stat-ico">${icon('fire', { size: 18 })}</span><b>${streak}</b><span>连续学习天数</span></div>
    <div class="stat"><span class="stat-ico">${icon('check', { size: 18 })}</span><b>${s.daily.correct}</b><span>今天答对</span></div>
    <div class="stat"><span class="stat-ico">${icon('target', { size: 18 })}</span><b>${acc === null ? '—' : acc + '%'}</b><span>一次答对率</span></div>
    <div class="stat"><span class="stat-ico">${icon('clock', { size: 18 })}</span><b>${left}</b><span>今天还可学(分钟)</span></div>
  </section>`;
}

function regionTabs(content, active) {
  return content.REGIONS.map((r) => {
    const p = E.regionProgress(ctx.save, r);
    return `<button class="region-tab ${r.id === active.id ? 'on' : ''}" style="--rc:${r.color}" data-act="region" data-r="${r.id}" role="tab" aria-selected="${r.id === active.id}">
      <span class="rt-ico">${icon(REGION_ICON[r.id] || 'map', { size: 20 })}</span>
      <span class="rt-txt"><b>${esc(r.name)}</b><span>${esc(r.subject)} · ${p.stars}/${p.maxStars} 星</span></span>
    </button>`;
  }).join('');
}

function stagePath(region) {
  const s = ctx.save;
  const next = nextStage(region);
  return region.stages
    .map((st, i) => {
      const rec = s.stages[st.id];
      const open = stageUnlocked(region, i);
      const done = rec && rec.stars > 0;
      const kpNames = [...new Set(st.kps)].map((k) => kpName(k)).join('、');
      const status = !open ? `${icon('lock', { size: 14 })}完成上一关后解锁` : done ? stars(rec.stars) : i === next ? '<span class="tag accent">推荐下一关</span>' : '<span class="tag">可挑战</span>';
      return `<li class="node ${st.boss ? 'boss' : ''} ${open ? '' : 'locked'} ${done ? 'done' : ''} ${i === next ? 'next' : ''}">
        <span class="node-dot">${st.boss ? icon('crown', { size: 18 }) : done ? icon('check', { size: 16 }) : i + 1}</span>
        <button class="node-card" ${open ? `data-act="stage" data-s="${st.id}"` : 'disabled'}>
          <span class="node-title">${esc(st.name)}</span>
          <span class="node-kp">${esc(kpNames)}</span>
          <span class="node-status">${status}</span>
        </button>
      </li>`;
    })
    .join('');
}

function render(first = false) {
  const s = ctx.save;
  ctx.battle = null;
  document.body.classList.toggle('band-low', band() === 'low');
  const t = now();
  E.ensureDaily(s, t);
  if (!inWindow(t)) return go('closing', 'window');
  if (ctx.session.timeUp) return go('closing', 'time');
  const content = courseOf(s);
  const region = content.REGIONS.find((r) => r.id === ctx.hubRegion) || content.REGIONS[0];
  ctx.hubRegion = region.id;
  const p = E.regionProgress(s, region);
  const due = E.dueWrongs(s, t, true).length;
  const cs = cloudSnapshot();
  const canAsk = !!((cs.config.ai || (cs.account && cs.account.activeModel)) && cs.loggedIn && s.settings.aiTutor);
  mount(
    `${appBar('hub')}
    <main class="page hub">
      <aside class="hub-side">
        <section class="panel greet">
          <div class="speaker-row"><div class="face-lg" data-face="tutor">${portrait('tutor', 'happy')}</div><div id="talk" class="talk" aria-live="polite"></div></div>
        </section>
        ${todayPanel()}
        ${goalsPanel()}
        ${due ? `<button class="panel cta-due" data-act="wb">${icon('book', { size: 20 })}<span><b>${due} 只逃跑的怪回来了</b><span class="small">现在去回访,连续答对两次就能永久赶走它</span></span>${icon('play', { size: 16 })}</button>` : ''}
        ${canAsk ? `<button class="panel cta-ai" data-act="tutor">${icon('sparkle', { size: 20 })}<span><b>有不懂的?问墨老师</b><span class="small">自由提问已开启:墨老师会先给思路,不直接报答案</span></span>${icon('play', { size: 16 })}</button>` : ''}
        <button class="btn ghost block" data-act="finish">${icon('clock', { size: 16 })}今天到这里</button>
      </aside>
      <section class="hub-main">
        <div class="region-tabs" role="tablist">${regionTabs(content, region)}</div>
        <div class="region-card" style="--rc:${region.color}">
          <div class="region-head">
            <div><div class="eyebrow">${esc(region.subject)}</div><h2>${esc(region.chapter)}</h2>
              <div class="muted small">已通关 ${p.cleared}/${p.total} 关 · 获得 ${p.stars}/${p.maxStars} 颗星</div></div>
            <div class="region-ring" title="本章知识点平均掌握度">${ring(p.mastery, { size: 56, color: region.color })}<span class="small muted">掌握度</span></div>
          </div>
          <ol class="path">${stagePath(region)}</ol>
        </div>
      </section>
    </main>`,
    {
      ...appBarHandlers,
      region: (el) => {
        ctx.hubRegion = el.dataset.r;
        render();
      },
      stage: (el) => go('battle', el.dataset.s),
      goal: (el) => {
        E.chooseGoal(s, el.dataset.g);
        store();
        render();
      },
      wb: () => go('wrongbook'),
      tutor: () => go('tutor'),
      finish: () => go('closing', 'self'),
    },
  );
  if (first || !ctx.session.greeted) {
    ctx.session.greeted = true;
    const line = openingLine(s, t);
    store();
    talk(line);
  } else {
    const b = document.getElementById('talk');
    if (b) b.innerHTML = `<div class="bubble tutor"><div class="who">墨老师</div><div class="text">${esc(region.name)}的${esc(region.chapter.replace(/^第.章\s*/, ''))}在等你,选一关开始吧。</div></div>`;
  }
}

register('hub', render);

// 页面刷新后若本机还存着家长登录令牌,账号恢复完成时补上“问墨老师”入口,但不打断开场朗读
window.addEventListener('ppup-cloud-ready', () => {
  if (ctx.screen !== 'hub' || !ctx.save || document.querySelector('.modal-mask')) return;
  if (!ctx.session.greeted) return;
  render();
});
