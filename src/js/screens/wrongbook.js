// 逃跑名册:按学科筛选,显示每只怪的回访进度(第 1、3、7、14 天)与当时的错因
import { ctx, go, register, now } from '../ctx.js';
import { mount, esc, appBar, appBarHandlers } from '../ui.js';
import { icon } from '../icons.js';
import { sceneBackdrop } from '../art.js';
import { courseOf, kpInfo, kpName } from '../content/index.js';
import * as E from '../engine.js';

const SUBJECTS = { all: '全部', math: '数学', chn: '语文', eng: '英语', poem: '古诗词' };

function subjectOf(kp) {
  const k = kpInfo(kp);
  return k ? k.subject : 'other';
}

function render() {
  const s = ctx.save;
  const t = now();
  const kps = new Set(courseOf(s).KNOWLEDGE_POINTS.map((k) => k.id));
  const everyWrong = Object.values(s.wrongBook);
  const all = everyWrong.filter((w) => kps.has(w.kp));
  const pastActive = everyWrong.filter((w) => !kps.has(w.kp) && !w.defeatedAt);
  const active = all.filter((w) => !w.defeatedAt);
  const dueN = active.filter((w) => E.isWrongDue(w, s, t)).length;
  const defeated = everyWrong.filter((w) => !!w.defeatedAt).length;
  const f = ctx.wbFilter;
  const sourceList = f === 'past' ? pastActive : active;
  const list = sourceList
    .filter((w) => f === 'all' || f === 'past' || subjectOf(w.kp) === f)
    .sort((a, b) => Number(E.isWrongDue(b, s, t)) - Number(E.isWrongDue(a, s, t)) || a.due - b.due);
  const filterEntries = Object.entries(SUBJECTS);
  if (pastActive.length) filterEntries.push(['past', `往期未击败 (${pastActive.length})`]);
  const steps = (w) =>
    E.REVIEW_DAYS.map((d, i) => `<li class="${i < w.step || (i === w.step && w.streak) ? 'done' : i === w.step ? 'cur' : ''}"><span></span>第${d}天</li>`).join('');
  const cards = list
    .map((w) => {
      const due = E.isWrongDue(w, s, t);
      const when = due ? '<span class="tag hot">现在可以回访</span>' : `<span class="tag">${Math.max(1, Math.ceil((w.due - t) / 86400000))} 天后回来</span>`;
      return `<article class="wb-card">
        <div class="wb-main">
          <div class="wb-top"><span class="kp">${esc(kpName(w.kp))}</span>${when}${w.times > 1 ? `<span class="tag">第 ${w.times} 次逃跑</span>` : ''}</div>
          <div class="wb-stem">${esc(w.stem)}</div>
          ${w.cause ? `<div class="wb-cause">${icon('help', { size: 14 })}当时可能是:${esc(w.cause)}</div>` : ''}
          <ol class="wb-steps" aria-label="回访进度">${steps(w)}</ol>
        </div>
        <button class="btn ${due ? 'primary' : 'secondary'}" data-act="fight" data-k="${esc(w.key)}">${due ? '迎战' : '先练一练'}</button>
      </article>`;
    })
    .join('');
  mount(
    `<div class="stage-fullscreen sub-stage">
      ${sceneBackdrop('poem')}
      <div class="stage-vignette"></div>
      ${appBar('wrongbook')}
      <main class="page sub-world">
        <div class="page-head glass-head"><div><h1>逃跑名册</h1><p>答错两次的题会变成“逃跑的怪”,在第 1、3、7、14 天换个样子回来。连续两次回访都答对,就能永久赶走它。</p></div></div>
        <div class="kpis">
          <div class="kpi hot"><b>${dueN}</b><span>现在可以回访</span></div>
          <div class="kpi"><b>${active.length - dueN}</b><span>还在冷却</span></div>
          <div class="kpi ok"><b>${defeated}</b><span>已永久赶走</span></div>
        </div>
        <div class="chips filter">${filterEntries.map(([k, v]) => `<button class="chip-btn ${f === k ? 'on' : ''}" data-act="filter" data-f="${k}" aria-pressed="${f === k}">${v}</button>`).join('')}</div>
        ${cards || `<div class="empty">${icon('check', { size: 28 })}<b>${active.length ? '这个学科没有逃跑的怪' : '名册是空的'}</b><span class="muted">${active.length ? '换个学科看看' : '一只逃跑的怪都没有,继续保持!'}</span></div>`}
      </main>
    </div>`,
    {
      ...appBarHandlers,
      filter: (el) => {
        ctx.wbFilter = el.dataset.f;
        render();
      },
      fight: (el) => {
        const entry = s.wrongBook[el.dataset.k];
        if (entry) go('battle', null, entry);
      },
    },
  );
}

register('wrongbook', render);
