// 结算:按通关 / 失败 / 撤退 / 回访结果展示星级、奖励、战斗数据、掌握度变化与逃跑的怪
import { ctx, go, register, now, store } from '../ctx.js';
import { mount, esc, talk, appBar, appBarHandlers, stars, bar, toast, scriptLine, skinColor } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, sceneBackdrop } from '../art.js';
import { say } from '../companion.js';
import { reviewOutcomeLabel } from '../combat.js';
import { courseOf } from '../content/index.js';
import * as E from '../engine.js';

function findNextStage(save, b) {
  if (!b || b.review || !b.region || !b.stage) return null;
  const regions = courseOf(save).REGIONS || [];
  const rIdx = regions.findIndex((r) => r.id === b.region.id);
  if (rIdx >= 0) {
    const reg = regions[rIdx];
    const sIdx = reg.stages.findIndex((st) => st.id === b.stage.id);
    if (sIdx >= 0 && sIdx + 1 < reg.stages.length) {
      return { region: reg, stage: reg.stages[sIdx + 1], crossRegion: false };
    }
  }
  for (let off = 1; off <= regions.length; off++) {
    const reg = regions[(Math.max(0, rIdx) + off) % regions.length];
    const open = reg.stages.find((st) => !(save.stages[st.id] && save.stages[st.id].stars > 0));
    if (open) return { region: reg, stage: open, crossRegion: true };
  }
  return null;
}

function outcomeCopy(res, b) {
  if (res.retreated) return { title: '已撤回营地', sub: b.review ? '这次回访先到这里,回访进度和时间都没有改变。' : '已经得到的经验和金币都保留,这一关要重新挑战。', kind: 'retreat', icon: 'flag' };
  if (b.review) {
    const o = res.reviewOutcome || 'practice';
    if (o === 'defeated') return { title: '永久赶走啦!', sub: '老对手已经被彻底赶出逃跑名册,不会再回来啦。', kind: 'win', icon: 'trophy' };
    if (o === 'progress') return { title: '打退一步!', sub: '下次回访再答对一次,就能永久赶走它。', kind: 'win', icon: 'shield' };
    if (o === 'practice') return { title: '练习完成', sub: '还没到回访时间,这次只算练习,不改变回访进度。', kind: 'neutral', icon: 'book' };
    return { title: '它又溜走了…', sub: '回访进度重置了,过几天它还会换个样子回来。我们准备好再来。', kind: 'lose', icon: 'refresh' };
  }
  if (res.cleared) {
    return {
      title: res.timedOut ? '时间到,刚好通关!' : '通关啦!',
      sub: `${b.region.name} · ${b.stage.name}${res.newStars ? ` · 新得 ${res.newStars} 颗星` : ''}${res.timedOut ? ' · 今天的学习时间也到了' : ''}`,
      kind: 'win',
      icon: b.isBoss ? 'crown' : 'trophy',
    };
  }
  if (res.reason === 'all_fled') return { title: '怪物全跑掉了…', sub: '一只都没打败,这一关不算通关。它们都进了逃跑名册,过几天会回来。', kind: 'lose', icon: 'refresh' };
  if (res.reason === 'hearts') return { title: '生命用完了…', sub: '没关系,先看看刚才的题和逃跑的怪,休息一下再来。', kind: 'lose', icon: 'heart' };
  if (res.timedOut) return { title: '今天的这一关先打到这里', sub: '学习时间到啦,下次回来接着挑战。', kind: 'retreat', icon: 'clock' };
  return { title: '撤退修整', sub: '没关系,休息一下再来,怪物跑不掉的。', kind: 'retreat', icon: 'flag' };
}

function resultLine(res, b, copy) {
  const s = ctx.save;
  if (res.retreated) return scriptLine('star', b.review ? '这次回访先到这里,下次准备好再来。' : '先回营地休整一下,刚才错的题我们看一遍再来。', 'encourage');
  if (b.review) {
    if (res.reviewOutcome === 'defeated') return say(s, 'star', 'defeated', {}, now());
    if (res.reviewOutcome === 'progress') return scriptLine('star', '打退一步啦!下次再答对,就能把它永久赶走。', 'proud');
    if (res.reviewOutcome === 'practice') return scriptLine('star', '还没到回访时间,我们先练一练,等它到期了再正式迎战!', 'playful');
    return scriptLine('star', '它又溜走了……不过我已经记住它的新样子,过几天我们再来。', 'worry');
  }
  if (res.cleared) return say(s, 'star', 'stage_clear', {}, now());
  if (res.reason === 'all_fled') return scriptLine('star', '哎呀,一只都没留住。下次我们看准了再选,先打败一只也好呀。', 'worry');
  if (res.reason === 'hearts') return scriptLine('star', '这次生命用完啦。刚才错的两道题墨老师都记下来了,我们弄懂它们再来。', 'encourage');
  if (res.timedOut) return scriptLine('star', '学习时间到啦,这一关我们记着,下次接着打!', 'serious');
  return say(s, 'star', 'stage_retreat', {}, now());
}

function render(res, b) {
  const s = ctx.save;
  const copy = outcomeCopy(res, b);
  const stats = res.stats || {};
  const title = copy.title;
  const sub = copy.sub;
  const rewards = [
    `<div class="reward">${icon('coin', { size: 20 })}<b>+${res.gold}</b><span>金币</span></div>`,
    `<div class="reward">${icon('sparkle', { size: 20 })}<b>+${res.exp}</b><span>经验</span></div>`,
    res.tickets ? `<div class="reward">${icon('ticket', { size: 20 })}<b>+${res.tickets}</b><span>星愿券</span></div>` : '',
    res.firstTryRate !== undefined && !b.review ? `<div class="reward">${icon('target', { size: 20 })}<b>${res.firstTryRate}%</b><span>一次答对率</span></div>` : '',
  ].join('');
  const battleData = !b.review
    ? `<div class="battle-summary" aria-label="本局战斗数据">
        <span>${icon('bolt', { size: 14 })}最高连击 <b>${stats.maxCombo ?? 0}</b></span>
        <span>${icon('sword', { size: 14 })}击败怪物 <b>${stats.defeated ?? 0}</b></span>
        <span>${icon('shield', { size: 14 })}受到伤害 <b>${stats.damageTaken ?? 0}</b></span>
      </div>`
    : res.reviewOutcome
      ? `<div class="review-pill">${res.reviewOutcome === 'defeated' ? icon('check', { size: 16 }) : icon('book', { size: 16 })}<span>${esc(reviewOutcomeLabel(res.reviewOutcome))}</span></div>`
      : '';
  const mastery = (res.mastery || [])
    .map((m) => {
      const d = m.after - m.before;
      const cls = d > 0 ? 'up' : d < 0 ? 'down' : '';
      return `<li><div class="m-row"><span>${esc(m.name)}</span><span class="m-num">${m.before} → <b>${m.after}</b> <em class="lbl">${m.label}</em> ${d ? `<span class="delta ${cls}">${d > 0 ? '+' : ''}${d}</span>` : ''}</span></div>${bar(m.after, m.after >= 80 ? 'ok' : m.after < 40 ? 'low' : '')}</li>`;
    })
    .join('');
  const fled = res.fled.length
    ? `<section class="panel"><div class="panel-head"><h3>逃跑的怪</h3><span class="muted small">已记入名册,第 1、3、7、14 天会换个样子回来</span></div><ul class="list fled-list">${res.fled.map((f) => `<li><b>${esc(f.name)}</b><span class="muted">${esc(f.stem)}</span></li>`).join('')}</ul></section>`
    : '';
  const goals = res.goals.length ? `<div class="goal-done">${icon('check', { size: 16 })}完成目标:${res.goals.map((g) => esc(g.text)).join('、')}</div>` : '';
  const outcomeAttr = b.review ? `review-${res.reviewOutcome || 'practice'}` : res.cleared ? 'win' : res.retreated ? 'retreat' : res.reason === 'hearts' ? 'lose-hearts' : res.reason === 'all_fled' ? 'lose-fled' : 'timeout';
  const confetti = copy.kind === 'win'
    ? `<div class="confetti-layer" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i class="confetti-dot c${i % 4}" style="left:${6 + i * 6.8}%;animation-delay:${(i % 5) * 0.14}s"></i>`).join('')}</div>`
    : '';
  const heroBadge = `<div class="result-hero-art">${portrait(s.profile.classId, copy.kind === 'win' ? 'proud' : 'encourage', { skinColor: skinColor(), gender: E.heroGender(s) })}</div>`;
  const nextInfo = res.cleared && !b.review && !ctx.session.timeUp && !res.timedOut ? findNextStage(s, b) : null;
  mount(
    `<div class="stage-fullscreen sub-stage">
      ${sceneBackdrop(b.region ? b.region.id : 'ext')}
      <div class="stage-vignette"></div>
      ${appBar('')}
      <main class="page narrow result sub-world">
        <section class="result-hero ${copy.kind}" data-outcome="${outcomeAttr}" style="--rc:${(b.region && b.region.color) || '#3b5bdb'}">
          ${confetti}
          ${heroBadge}
          ${b.review ? '' : `<div class="big-stars">${stars(res.stars)}</div>`}
          <div class="result-icon ${copy.kind}">${icon(copy.icon, { size: 26 })}</div>
          <h1>${esc(title)}</h1><p class="muted result-sub">${esc(sub)}</p>
          ${battleData}
          <div class="rewards">${rewards}</div>
          ${res.levelUps ? `<div class="levelup">${icon('trophy', { size: 18 })}升到了 ${s.hero.level} 级</div>` : ''}
          ${goals}
        </section>
        <section class="panel"><div class="speaker-row"><div class="face-lg" data-face="star">${portrait('star', copy.kind === 'win' ? 'proud' : copy.kind === 'lose' ? 'encourage' : 'happy')}</div><div id="talk" class="talk" aria-live="polite"></div></div></section>
        ${mastery ? `<section class="panel"><div class="panel-head"><h3>掌握度变化</h3><span class="muted small">80 分以上为“已掌握”</span></div><ul class="mastery-list">${mastery}</ul></section>` : ''}
        ${fled}
        <div class="btns end">
          ${b.review ? '<button class="btn glass" data-act="wb">回到名册</button>' : !ctx.session.timeUp && !res.timedOut ? '<button class="btn glass" data-act="again">再来一次</button>' : ''}
          <button class="btn ${nextInfo ? 'glass' : 'primary lg'}" data-act="home">${ctx.session.timeUp || res.timedOut ? '今天到这里' : '回到地图'}</button>
          ${nextInfo ? `<button class="btn primary lg" data-act="nextstage">${icon('bolt', { size: 18 })}下一关：${esc(nextInfo.stage.name)}${nextInfo.crossRegion ? ` · ${esc(nextInfo.region.name)}` : ''}</button>` : ''}
        </div>
      </main>
    </div>`,
    {
      ...appBarHandlers,
      home: () => (ctx.session.timeUp || res.timedOut ? go('closing', 'time') : go('hub')),
      again: () => go('battle', b.stage.id),
      nextstage: () => {
        if (!nextInfo) return go('hub');
        ctx.hubRegion = nextInfo.region.id;
        return go('battle', nextInfo.stage.id);
      },
      wb: () => go('wrongbook'),
    },
  );
  const line = resultLine(res, b, copy);
  if (line) talk(line).then(() => (ctx.screen === 'result' && res.levelUps ? talk(say(s, 'star', 'level_up', { n: s.hero.level }, now())) : null));
  store();
}

register('result', render);
