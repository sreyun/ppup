// 主城(闯关地图):左侧“今天”面板(英雄展示与换职、导师问候、三个小目标、今日学习),右侧区域主题画卷与关卡路线。
import { ctx, go, register, onNavigate, now, store, band } from '../ctx.js';
import { mount, esc, talk, scriptLine, appBar, appBarHandlers, stars, bar, modal, closeModal, toast, skinColor } from '../ui.js';
import { sfx } from '../sfx.js';
import { icon, REGION_ICON } from '../icons.js';
import { portrait, heroArt, ring, sceneBackdrop } from '../art.js';
import { createVfxStage } from '../vfx.js';
import { courseOf, kpName } from '../content/index.js';
import * as E from '../engine.js';
import { openingLine } from '../companion.js';
import { cloudSnapshot } from '../cloud.js';

let hubVfx = null;

function destroyHubVfx() {
  if (hubVfx) {
    hubVfx.destroy();
    hubVfx = null;
  }
}

onNavigate((next) => {
  if (next !== 'hub') destroyHubVfx();
});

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

function parentNoteCard() {
  const n = ctx.save.parentNote;
  if (!n || !n.text) return '';
  const acked = !!n.ackAt;
  return `<section class="panel parent-note-card ${acked ? 'acked' : 'fresh'}">
    <div class="pnc-head">
      <span class="pnc-badge">${icon('heart', { size: 14, fill: true })}来自${esc(n.from || '爸爸妈妈')}的星光纸条</span>
      ${acked ? '<span class="tag ok">已回抱抱</span>' : '<span class="tag accent">新留言</span>'}
    </div>
    <p class="pnc-text">“${esc(n.text)}”</p>
    <div class="pnc-actions">
      <button class="btn ghost sm" data-act="readnote">${icon('speaker', { size: 14 })}听小星念一念</button>
      ${!acked ? `<button class="btn primary sm" data-act="acknote">${icon('heart', { size: 14 })}收到啦,回个抱抱</button>` : ''}
    </div>
  </section>`;
}

const REGION_STORY = {
  math: '清晨的齿轮星盘正在旋转,数塔城里的每一座拱门都藏着奇妙的算理机关。',
  chn: '微风拂过青翠竹林,墨香林的书卷精灵正捧着故事与字词等你来品读。',
  eng: '海鸥掠过白蓝灯塔,彩虹港的远航帆船已经扬起风帆,用英语开启世界之旅!',
  poem: '一轮明月映在湖心,诗仙阁的宫灯渐次亮起,穿越千年与古人同吟佳句。',
  ext: '登上云海之巅的星光试炼塔,挑战数学思维拔尖与课外百科探究的巅峰荣耀!',
};

function heroCard(t) {
  const s = ctx.save;
  const cls = E.CLASSES[s.profile.classId] || E.CLASSES.sword;
  const canSwitch = E.canSwitchClass(s, t);
  const wp = E.equippedWeapon(s);
  const atk = E.heroAttack(s);
  const gender = E.heroGender(s);
  const hName = E.heroNameOf(s);
  const home = E.homeSummary(s);
  return `<section class="panel hero-showcase">
    <div class="hero-show-art">${portrait(s.profile.classId, 'happy', { skinColor: skinColor(), gender })}</div>
    <div class="hero-show-info">
      <div class="hero-show-top">
        <b>${esc(hName)} · ${esc(cls.name)}</b>
        <span class="tag accent">Lv.${s.hero.level}</span>
      </div>
      <div class="muted small">攻击力 ${atk}${wp ? ` · ${esc(wp.name)}` : ''}${home.allExpPct ? ` · 小屋+${home.allExpPct}%经验` : ''}</div>
      <div class="hero-show-skill">${icon('sparkle', { size: 13 })}<span>招牌:${esc(cls.skill.name)}</span></div>
      <button class="btn ghost sm hero-switch-btn" data-act="switchcls" title="自定义昵称、角色名、光环色、性别形象或换职业">${icon('refresh', { size: 14 })}定制角色 / 改名${canSwitch ? ' / 换职业' : ''}</button>
    </div>
  </section>`;
}

function openClassSwitchModal() {
  const s = ctx.save;
  const t = now();
  const canSwitch = E.canSwitchClass(s, t);
  const gender = E.heroGender(s);
  const aura = E.heroAuraColor(s);
  const auraSwatches = E.HERO_AURA_PRESETS.map(
    (a) => `<button type="button" class="aura-swatch ${a.color === aura ? 'on' : ''}" data-act="pickaura" data-c="${a.color}" title="${a.name}" style="--sw:${a.color}"><i></i><span>${a.name}</span></button>`,
  ).join('');
  const cards = Object.values(E.CLASSES)
    .map((c) => {
      const cur = c.id === s.profile.classId;
      const hName = gender === 'boy' ? c.heroBoy || c.hero : c.heroGirl || c.hero;
      return `<button class="class-card ${cur ? 'on' : ''}" data-act="pickcls" data-c="${c.id}" ${cur || !canSwitch ? 'disabled' : ''}>
        <div class="face-lg" style="box-shadow:0 0 0 2.5px ${aura}">${portrait(c.id, 'proud', { gender, skinColor: aura })}</div>
        <b>${c.name}${cur ? ' (当前)' : ''}</b>
        <span class="muted small">${hName} · 适合${c.style}</span>
        <div class="class-rule"><span class="tag">被动</span><span>${esc(c.passive)}</span></div>
        <div class="class-rule"><span class="tag accent">招牌</span><span>${c.skill.name}:${esc(c.skill.desc)}</span></div>
      </button>`;
    })
    .join('');
  modal(
    `<div class="class-step-head">
       <div><h3>自定义角色与职业</h3><p class="muted small">可随时自定义玩家昵称、英雄角色名、专属光环色与性别形象；5 大职业每天可免费换一次。</p></div>
       <div class="seg gender-seg">
         <button type="button" class="seg-btn ${gender === 'girl' ? 'on' : ''}" data-act="pickgender" data-g="girl">元气女生</button>
         <button type="button" class="seg-btn ${gender === 'boy' ? 'on' : ''}" data-act="pickgender" data-g="boy">阳光男生</button>
       </div>
     </div>
     <div class="hero-designer-bar light">
       <div class="field-row">
         <label class="field"><span>玩家昵称（最多 12 字）</span><input id="hubNick" type="text" maxlength="12" value="${esc(s.profile.nickname || '')}" placeholder="输入你的冒险昵称"></label>
         <label class="field"><span>自定义英雄角色名（选填，留空默认）</span><input id="hubHeroName" type="text" maxlength="12" value="${esc(s.profile.customHeroName || '')}" placeholder="例如 星耀剑神 / 留空默认"></label>
       </div>
       <div class="field">
         <span>专属角色光环色（实时生效于 3D 战斗舞台）</span>
         <div class="aura-swatches">${auraSwatches}</div>
       </div>
       <div class="btns" style="margin-top:8px"><button type="button" class="btn primary sm" data-act="saveprofile">保存昵称与角色设计</button></div>
     </div>
     <div class="class-grid class-grid-5">${cards}</div>
     <div class="btns end"><button class="btn ghost" data-act="close">关闭</button></div>`,
    {
      pickgender: (el) => {
        if (E.setHeroGender(s, el.dataset.g)) {
          store();
          toast(el.dataset.g === 'boy' ? '已切换为阳光男生形象!' : '已切换为元气女生形象!', 'ok');
          openClassSwitchModal();
          render();
        }
      },
      pickaura: (el) => {
        E.updateHeroProfile(s, { auraColor: el.dataset.c });
        store();
        toast('专属角色光环色已更新!', 'ok');
        openClassSwitchModal();
        render();
      },
      saveprofile: () => {
        const nickEl = document.getElementById('hubNick');
        const heroEl = document.getElementById('hubHeroName');
        const nick = nickEl ? nickEl.value.trim() : '';
        if (!nick) return toast('玩家昵称不能为空哦', 'warn');
        E.updateHeroProfile(s, { nickname: nick, customHeroName: heroEl ? heroEl.value : '' });
        store();
        toast('已保存你的自定义昵称与角色设计!', 'ok');
        closeModal();
        render();
      },
      pickcls: (el) => {
        try {
          if (E.switchClass(s, el.dataset.c, now())) {
            store();
            closeModal();
            toast(`已切换为${E.CLASSES[el.dataset.c].name}!`, 'ok');
            render();
          }
        } catch (e) {
          toast(e.message, 'warn');
        }
      },
    },
    { wide: true },
  );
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
    <div class="panel-head"><h3>今日三个小目标</h3><span class="muted small">每个 +${E.GOAL_GOLD_REWARD} 金币${allDone ? ' · 已全部完成' : ' · 全部完成再得 1 张星愿券'}</span></div>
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
    const doneAll = p.cleared === p.total && p.total > 0;
    return `<button class="region-tab ${r.id === active.id ? 'on' : ''} ${doneAll ? 'all-clear' : ''}" style="--rc:${r.color}" data-act="region" data-r="${r.id}" role="tab" aria-selected="${r.id === active.id}">
      <span class="rt-ico">${icon(REGION_ICON[r.id] || 'map', { size: 20 })}</span>
      <span class="rt-txt"><b>${esc(r.name)}</b><span>${esc(r.subject)} · ${p.stars}/${p.maxStars} 星</span></span>
    </button>`;
  }).join('');
}

function courseSummaryBar(content) {
  const s = ctx.save;
  let totalStars = 0;
  let maxStars = 0;
  let cleared = 0;
  let totalStages = 0;
  for (const r of content.REGIONS) {
    const p = E.regionProgress(s, r);
    totalStars += p.stars;
    maxStars += p.maxStars;
    cleared += p.cleared;
    totalStages += p.total;
  }
  const pct = maxStars ? Math.round((totalStars / maxStars) * 100) : 0;
  return `<div class="course-banner">
    <div class="cb-left"><b>${esc(content.label)}${esc(content.termLabel)} · 星光探索度</b><span class="muted small">已通关 ${cleared}/${totalStages} 关 · 收集 ${totalStars}/${maxStars} 颗星</span></div>
    <div class="cb-bar">${bar(pct, pct >= 80 ? 'ok' : '')}<b>${pct}%</b></div>
  </div>`;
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
      const foeTag = st.boss ? `<span class="node-foe boss">${icon('crown', { size: 12 })}Boss · ${esc(st.boss)}</span>` : `<span class="node-foe">${esc((st.monsters || [])[0] || '关卡怪物')}等 ${(st.monsters || []).length} 只</span>`;
      const status = !open ? `${icon('lock', { size: 14 })}完成上一关后解锁` : done ? stars(rec.stars) : i === next ? '<span class="tag accent">推荐下一关</span>' : '<span class="tag">可挑战</span>';
      return `<li class="node ${st.boss ? 'boss' : ''} ${open ? '' : 'locked'} ${done ? 'done' : ''} ${i === next ? 'next' : ''}">
        <span class="node-dot">${st.boss ? icon('crown', { size: 18 }) : done ? icon('check', { size: 16 }) : i + 1}</span>
        <button class="node-card" ${open ? `data-act="stage" data-s="${st.id}"` : 'disabled'}>
          <span class="node-title">${esc(st.name)}</span>
          <span class="node-kp">${esc(kpNames)}</span>
          <span class="node-meta">${foeTag}<span class="node-status">${status}</span></span>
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
    `<div class="stage-fullscreen hub-stage" style="--rc:${region.color}">
      ${sceneBackdrop(region.id)}
      <canvas class="vfx-canvas hub-vfx-canvas" id="hubVfxCanvas" aria-hidden="true"></canvas>
      <div class="stage-vignette"></div>
      ${appBar('hub')}
      <main class="page hub hub-world">
        <aside class="hub-side">
          ${heroCard(t)}
          ${parentNoteCard()}
          <section class="panel greet">
            <div class="speaker-row"><div class="face-lg" data-face="tutor">${portrait('tutor', 'happy')}</div><div id="talk" class="talk" aria-live="polite"></div></div>
          </section>
          ${todayPanel()}
          ${goalsPanel()}
          ${due ? `<button class="panel cta-due" data-act="wb">${icon('book', { size: 20 })}<span><b>${due} 只逃跑的怪回来了</b><span class="small">现在去回访,连续答对两次就能永久赶走它</span></span>${icon('play', { size: 16 })}</button>` : ''}
          ${canAsk ? `<button class="panel cta-ai" data-act="tutor">${icon('sparkle', { size: 20 })}<span><b>有不懂的?问墨老师</b><span class="small">自由提问已开启:墨老师会先给思路,不直接报答案</span></span>${icon('play', { size: 16 })}</button>` : ''}
          <button class="btn glass block" data-act="finish">${icon('clock', { size: 16 })}今天到这里</button>
        </aside>
        <section class="hub-main">
          ${courseSummaryBar(content)}
          <div class="region-tabs" role="tablist">${regionTabs(content, region)}</div>
          <div class="region-card world-panel" style="--rc:${region.color}">
            <div class="region-hero-banner" data-region="${region.id}">
              <div class="region-banner-overlay"></div>
              <div class="region-head">
                <div>
                  <div class="eyebrow">${esc(region.subject)} · ${esc(region.name)}</div>
                  <h2>${esc(region.chapter)}</h2>
                  <div class="region-story">${esc(REGION_STORY[region.id] || '')}</div>
                  <div class="region-sub">已通关 ${p.cleared}/${p.total} 关 · 获得 ${p.stars}/${p.maxStars} 颗星</div>
                </div>
                <div class="region-ring" title="本章知识点平均掌握度">${ring(p.mastery, { size: 58, color: '#ffd34d' })}<span>掌握度</span></div>
              </div>
            </div>
            <ol class="path">${stagePath(region)}</ol>
          </div>
        </section>
      </main>
    </div>`,
    {
      ...appBarHandlers,
      region: (el) => {
        ctx.hubRegion = el.dataset.r;
        render();
      },
      switchcls: openClassSwitchModal,
      readnote: () => {
        const n = s.parentNote;
        if (!n) return;
        talk(scriptLine('star', `${s.profile.nickname},${n.from}给你留了一张星光纸条:“${n.text}”`, 'happy'));
      },
      acknote: () => {
        if (E.ackParentNote(s, now())) {
          store();
          sfx('sparkle');
          toast('已经把暖暖的抱抱传给爸爸妈妈啦!', 'ok');
          render();
        }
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
  destroyHubVfx();
  const hCanvas = document.getElementById('hubVfxCanvas');
  if (hCanvas) hubVfx = createVfxStage(hCanvas, { themeColor: region.color || '#ffd43b', ambientCount: 24 });
  if (first || !ctx.session.greeted) {
    ctx.session.greeted = true;
    const line = openingLine(s, t);
    store();
    talk(line);
  } else {
    const last = [...s.dialogueLog].reverse().find((d) => d.role === 'tutor' || d.role === 'star');
    talk(last ? { role: last.role, text: last.text, emotion: 'happy' } : openingLine(s, t), { speakIt: false });
  }
}

register('hub', render);
