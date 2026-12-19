// 战斗:答对出招,第一次答错按错因追问,第二次答错分步讲解、怪物逃跑并记入名册。
import { ctx, go, register, now, store, band } from '../ctx.js';
import { mount, bind, esc, toast, closeModal, talk, compose, scriptLine, sleep, confirmBox, skinColor } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, monsterSvg, regionScene, clockFace, shapeFigure, fractionFigure, itemsFigure, angleFigure, barsFigure } from '../art.js';
import { findStage, kpName } from '../content/index.js';
import * as E from '../engine.js';
import { say, detectMood, rememberSession } from '../companion.js';
import { speak, recognitionSupported, createListener } from '../voice.js';
import { matchVoice } from '../voicematch.js';
import { makeRng, newSeed } from '../util.js';

function start(stageId, reviewEntry) {
  const s = ctx.save;
  const t = now();
  const rng = makeRng(newSeed());
  const info = reviewEntry
    ? { region: { id: 'review', name: '逃跑名册', color: '#8a8270' }, stage: { id: 'review', name: '老对手回来了', kps: [reviewEntry.kp], monsters: ['逃跑的怪'] } }
    : findStage(stageId);
  const { stage, region } = info;
  const isBoss = !!stage.boss;
  const monsters = reviewEntry
    ? [{ name: '逃跑的怪', hp: 1, max: 1 }]
    : isBoss
      ? [{ name: stage.boss, hp: E.MONSTER_HP.boss, max: E.MONSTER_HP.boss, boss: true }]
      : stage.monsters.map((n) => ({ name: n, hp: E.MONSTER_HP.normal, max: E.MONSTER_HP.normal }));
  const weak = isBoss
    ? [...new Set(stage.kps)]
        .map((k) => ({ k, sc: E.getMastery(s, k).score }))
        .sort((a, b) => a.sc - b.sc)
        .slice(0, 2)
        .map((x) => x.k)
    : [];
  ctx.battle = {
    stage,
    region,
    isBoss,
    review: reviewEntry || null,
    rng,
    plan: reviewEntry ? [{ source: 'wrong', kp: reviewEntry.kp, wrongKey: reviewEntry.key }] : E.buildPlan(s, stage, rng, t, isBoss ? 16 : 10),
    idx: 0,
    monsters,
    mIdx: 0,
    hearts: E.BASE_HEARTS,
    shield: s.profile.classId === 'shield' ? 1 : 0,
    insp: 0,
    combo: 0,
    maxCombo: 0,
    streakRight: 0,
    streakWrong: 0,
    fastStreak: 0,
    offset: 0,
    used: new Set(),
    asked: 0,
    firstTry: 0,
    helpLeft: 2,
    usedHelp: false,
    gold: 0,
    exp: 0,
    levelUps: 0,
    before: {},
    fled: [],
    weak,
    guessDone: false,
    voiceFails: 0,
    noReward: 0,
  };
  for (const k of new Set(stage.kps)) ctx.battle.before[k] = E.getMastery(s, k).score;
  frame();
  const open = isBoss
    ? say(s, 'tutor', 'boss_intro', { kp: kpName(weak[0] || stage.kps[0]) }, t)
    : reviewEntry
      ? say(s, 'tutor', 'review_intro', {}, t)
      : say(s, 'star', 'battle_start', {}, t);
  if (open.role === 'tutor') showTutor(open.text, open.emotion);
  talk(open).then(() => next());
}

function frame() {
  const b = ctx.battle;
  mount(
    `<div class="battle-wrap" style="--rc:${b.region.color}">
      <header class="hud">
        <button class="icon-btn" data-act="quit" aria-label="撤退">${icon('back')}</button>
        <div class="hud-title"><span class="eyebrow">${esc(b.region.name)}</span><b>${esc(b.stage.name)}</b></div>
        <div class="hud-stats" id="status"></div>
      </header>
      <section class="arena">
        ${regionScene(b.region.id)}
        <div class="foe" id="foe"></div>
        <div class="hero-unit" id="hero" data-face="${ctx.save.profile.classId}">${portrait(ctx.save.profile.classId, 'proud', { skinColor: skinColor() })}</div>
        <div class="fx" id="fx" aria-hidden="true"></div>
        <div class="buddy">
          <div class="face-lg" data-face="star">${portrait('star', 'happy')}</div>
          <div id="talk" class="talk"></div>
        </div>
      </section>
      <section class="tutor-panel" id="tutor" hidden>
        <div class="face-md" data-face="tutor">${portrait('tutor', 'think')}</div>
        <div class="tutor-body"><div class="who">墨老师</div><div class="text" id="tutorText"></div></div>
      </section>
      <section class="qcard" id="qbox"></section>
      <section class="dock" id="skills"></section>
    </div>`,
    {
      quit: async () => {
        const ok = await confirmBox({ title: '要撤退回营地吗?', body: '<p>已经得到的经验和金币都会保留。</p>', ok: '撤退', cancel: '继续战斗' });
        if (ok) finish(false, true);
      },
    },
  );
  renderFoe();
  renderStatus();
}

function showTutor(text, emotion = 'think') {
  const p = document.getElementById('tutor');
  if (!p) return;
  p.hidden = false;
  document.getElementById('tutorText').textContent = text;
  const f = p.querySelector('[data-face="tutor"]');
  if (f) f.innerHTML = portrait('tutor', emotion);
}

function hideTutor() {
  const p = document.getElementById('tutor');
  if (p) p.hidden = true;
}

// 导师说话:显示在导师面板(不占伙伴的气泡)
function tutorSay(line) {
  showTutor(line.text, line.emotion);
  return talk(line, { target: '#none' });
}

function renderFoe(hit) {
  const b = ctx.battle;
  const m = b.monsters[b.mIdx];
  const el = document.getElementById('foe');
  if (!el || !m) return;
  const ratio = Math.max(0, m.hp) / m.max;
  let phase = '';
  if (m.boss) phase = ratio > 0.66 ? '第一阶段 · 基础' : ratio > 0.33 ? '第二阶段 · 进阶' : '第三阶段 · 挑战';
  const dots = b.monsters.map((x, i) => `<i class="${x.hp <= 0 ? 'down' : x.fled ? 'fled' : i === b.mIdx ? 'cur' : ''}"></i>`).join('');
  el.innerHTML = `<div class="foe-tag"><b>${esc(m.name)}</b>${phase ? `<span>${phase}</span>` : ''}</div>
    <div class="foe-art ${hit ? 'hit' : ''}">${monsterSvg(m.name, { boss: m.boss, hpRatio: ratio })}</div>
    <div class="hp" role="progressbar" aria-valuenow="${Math.round(ratio * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(ratio * 100)}%"></i></div>
    ${b.monsters.length > 1 ? `<div class="foe-dots" aria-label="怪物进度">${dots}</div>` : ''}`;
}

function renderStatus() {
  const b = ctx.battle;
  const el = document.getElementById('status');
  if (!el) return;
  let hearts = '';
  for (let i = 0; i < E.BASE_HEARTS; i++) hearts += `<span class="hrt ${i < b.hearts ? 'on' : ''}">${icon('heart', { size: 18, fill: i < b.hearts })}</span>`;
  el.innerHTML = `<span class="hearts" aria-label="生命 ${b.hearts}">${hearts}</span>
    ${b.shield ? `<span class="pill">${icon('shield', { size: 15 })}×${b.shield}</span>` : ''}
    ${b.combo >= 2 ? `<span class="pill combo">${icon('bolt', { size: 15 })}${b.combo} 连击</span>` : ''}`;
}

function renderSkills() {
  const b = ctx.battle;
  const el = document.getElementById('skills');
  if (!el) return;
  const s = ctx.save;
  const cls = E.CLASSES[s.profile.classId];
  const q = b.q;
  const canElim = q && q.type === 'choice' && b.insp >= 40 && !b.eliminated;
  const mic = s.settings.voiceChat && recognitionSupported() && b.voiceFails < 2 ? `<button class="skill mic" data-act="micdown" data-evt="pointerdown">${icon('mic')}<span>按住说答案</span></button>` : '';
  el.innerHTML = `<div class="insp"><span>${icon('sparkle', { size: 15 })}灵感</span><span class="pbar insp-bar"><i style="width:${b.insp}%"></i></span><b>${b.insp}</b></div>
    <div class="skills">
      <button class="skill" data-act="read" ${q ? '' : 'disabled'}>${icon('speaker')}<span>读题</span></button>
      <button class="skill" data-act="help" ${b.helpLeft > 0 && !b.locked ? '' : 'disabled'}>${icon('help')}<span>请教小星</span><small>剩 ${b.helpLeft} 次</small></button>
      <button class="skill" data-act="elim" ${canElim && !b.locked ? '' : 'disabled'}>${icon('eye')}<span>灵光一闪</span><small>40 灵感</small></button>
      <button class="skill accent" data-act="cls" ${b.insp >= cls.skill.cost && !b.locked && !b.classSkillOn ? '' : 'disabled'} title="${esc(cls.skill.desc)}">${icon(s.profile.classId === 'sword' ? 'sword' : s.profile.classId === 'shield' ? 'shield' : 'leaf')}<span>${cls.skill.name}</span><small>${cls.skill.cost} 灵感</small></button>
      ${mic}
    </div>`;
  bind(el, { help: useHelp, elim: useEliminate, cls: useClassSkill, read: () => readQuestion(), micdown: micDown });
}

let listener = null;
function micDown(el) {
  const b = ctx.battle;
  const q = b && b.q;
  if (!q || b.locked) return;
  el.classList.add('on');
  el.querySelector('span').textContent = '正在听…';
  listener = createListener({ lang: q.lang === 'en' ? 'en-US' : 'zh-CN', onResult: onVoice, onError: onVoiceFail });
  if (!listener) return;
  listener.start();
  const up = () => {
    el.classList.remove('on');
    const sp = el.querySelector('span');
    if (sp) sp.textContent = '按住说答案';
    if (listener) listener.stop();
    window.removeEventListener('pointerup', up);
  };
  window.addEventListener('pointerup', up);
}

function onVoice(alts) {
  const b = ctx.battle;
  if (!b || !b.q || b.locked) return;
  const r = matchVoice(b.q, alts);
  if (!r) return onVoiceFail();
  b.voiceFails = 0;
  if (r.kind === 'command') {
    if (r.cmd === 'read') return readQuestion();
    if (r.cmd === 'help') return useHelp();
    if (r.cmd === 'explain') return tutorSay(scriptLine('tutor', b.q.hints[0], 'think'));
    return undefined;
  }
  b.viaVoice = true;
  return submit(r.value);
}

function onVoiceFail() {
  const b = ctx.battle;
  if (!b) return;
  b.voiceFails += 1;
  if (b.voiceFails >= 2) {
    talk(scriptLine('star', '哎呀,我还是没听清。我们用手点吧?', 'worry'));
    renderSkills();
  } else talk(scriptLine('star', '嗯?我没听清,能再说一遍吗?', 'think'));
}

function readQuestion() {
  const q = ctx.battle && ctx.battle.q;
  if (!q || !ctx.save.settings.voice) return Promise.resolve();
  const prefs = ctx.save.settings;
  const lead = speak(q.read || q.stem, { role: 'star', band: band(), emotion: 'encourage', prefs });
  if (q.lang === 'en' && q.speak) return lead.then(() => speak(q.speak, { role: 'star', band: band(), lang: 'en-US', interrupt: false, prefs }));
  return lead;
}

function next() {
  const b = ctx.battle;
  if (!b || ctx.screen !== 'battle') return;
  hideTutor();
  if (b.monsters.every((m) => m.hp <= 0 || m.fled)) return finish(true);
  if (b.hearts <= 0) return finish(false);
  if (ctx.session.timeUp && b.asked > 0) {
    tutorSay(say(ctx.save, 'tutor', 'time_up', {}, now()));
    return finish(b.monsters.every((m) => m.hp <= 0 || m.fled));
  }
  if (b.idx >= b.plan.length) for (let i = 0; i < 4; i++) b.plan.push({ source: 'new', kp: b.stage.kps[i % b.stage.kps.length] });
  const slot = b.plan[b.idx++];
  const t = now();
  let q;
  if (slot.source === 'wrong' && ctx.save.wrongBook[slot.wrongKey]) {
    q = E.variantFor(ctx.save, ctx.save.wrongBook[slot.wrongKey], b.rng, t);
    q.wrongKey = slot.wrongKey;
  } else {
    const diff = E.targetDifficulty(E.getMastery(ctx.save, slot.kp).score, b.offset);
    q = E.pickQuestion(ctx.save, slot.kp, diff, b.used, b.rng, t);
  }
  b.used.add(q.id);
  b.used.add(q.stem);
  Object.assign(b, { q, attempt: 1, helped: false, eliminated: false, locked: false, viaVoice: false, qStart: t, guess: null });
  b.asked += 1;
  renderQuestion();
  renderSkills();
  clearTimeout(b.idleTimer);
  b.idleTimer = setTimeout(() => {
    if (ctx.battle === b && b.q === q && !b.locked) talk(say(ctx.save, 'star', 'idle', {}, now()));
  }, 30000);
  // 小星“示弱”:每关最多一次,说出一个错误的猜测,请孩子判断
  if (!b.guessDone && b.idx >= 3 && q.type === 'choice' && b.rng() < 0.35) {
    b.guessDone = true;
    const wrongIdx = q.options.findIndex((_, i) => i !== q.answer);
    b.guess = wrongIdx;
    talk(say(ctx.save, 'star', 'guess', { opt: q.options[wrongIdx] }, now()));
  } else if (band() === 'low') readQuestion();
}

function figureHtml(q) {
  if (!q.figure) return '';
  if (q.figure.type === 'clock') return `<div class="q-figure">${clockFace(q.figure.h, q.figure.m)}</div>`;
  if (q.figure.type === 'shape') return `<div class="q-figure">${shapeFigure(q.figure.kind, q.figure.a, q.figure.b, q.figure.c)}</div>`;
  if (q.figure.type === 'fraction') return `<div class="q-figure">${fractionFigure(q.figure.n, q.figure.d)}</div>`;
  if (q.figure.type === 'items') return `<div class="q-figure">${itemsFigure(q.figure.groups)}</div>`;
  if (q.figure.type === 'angle') return `<div class="q-figure">${angleFigure(q.figure.deg, q.figure.label)}</div>`;
  if (q.figure.type === 'bars') return `<div class="q-figure">${barsFigure(q.figure.labels, q.figure.values, q.figure.unit)}</div>`;
  return '';
}

function renderQuestion() {
  const b = ctx.battle;
  const q = b.q;
  const el = document.getElementById('qbox');
  const tags = [
    q.difficulty >= 5 ? '<span class="tag hot">挑战</span>' : '',
    q.wrongKey ? '<span class="tag violet">老对手</span>' : '',
    b.weak.includes(q.kp) ? '<span class="tag hot">弱点 ×2</span>' : '',
    q.ext ? '<span class="tag">拓展</span>' : '',
  ].join('');
  let diff = '';
  for (let i = 0; i < 5; i++) diff += `<i class="${i < q.difficulty ? 'on' : ''}"></i>`;
  const body =
    q.type === 'choice'
      ? `<div class="options ${q.options.some((o) => o.length > 12) ? 'long' : ''}">${q.options.map((o, i) => `<button class="opt" data-act="opt" data-i="${i}"><span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${esc(o)}</span></button>`).join('')}</div>`
      : `<div class="answer-line"><span class="muted">我的答案</span><div class="display" id="disp" aria-live="polite"></div></div>
         <div class="keypad">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '⌫'].map((k) => `<button class="key" data-act="key" data-k="${k}">${k}</button>`).join('')}<button class="btn primary key-ok" data-act="ok">确定</button></div>`;
  el.innerHTML = `<div class="q-meta"><span class="kp">${esc(kpName(q.kp))}</span><span class="diff" aria-label="难度 ${q.difficulty} 星">${diff}</span>${tags}
      <button class="icon-btn sm" data-act="read" aria-label="读题">${icon('speaker', { size: 18 })}</button></div>
    ${q.passage ? `<div class="passage">${esc(q.passage)}</div>` : ''}
    <div class="q-main">${figureHtml(q)}<div class="stem">${esc(q.stem)}</div></div>
    ${body}`;
  let typed = '';
  bind(el, {
    read: () => readQuestion(),
    opt: (btn) => submit(Number(btn.dataset.i)),
    key: (btn) => {
      const k = btn.dataset.k;
      if (k === '⌫') typed = typed.slice(0, -1);
      else if (typed.length < 8) typed += k;
      document.getElementById('disp').textContent = typed;
    },
    ok: () => {
      if (typed) submit(typed);
    },
  });
}

async function submit(given) {
  const b = ctx.battle;
  if (!b || b.locked) return;
  const q = b.q;
  b.locked = true;
  clearTimeout(b.idleTimer);
  const t = now();
  b.fastStreak = t - b.qStart < 1000 ? b.fastStreak + 1 : 0;
  const correct = E.checkAnswer(q, given);
  markOption(given, correct);
  E.recordAnswer(ctx.save, { correct, attemptNo: b.attempt }, t);
  // 连续 3 题用时不足 1 秒视为乱点:这几题不计奖励、不计掌握度
  if (detectMood(b) === 'rapid') {
    b.fastStreak = 0;
    await talk(say(ctx.save, 'star', 'rapid', {}, t));
    toast('刚才这几题答得太快啦,不计奖励', 'warn');
    b.noReward = 3;
  }
  if (correct) await onCorrect();
  else await onWrong(given);
}

function markOption(given, correct) {
  const q = ctx.battle.q;
  if (q.type !== 'choice') {
    const d = document.getElementById('disp');
    if (d) d.classList.add(correct ? 'right' : 'wrong');
    return;
  }
  const btn = document.querySelector(`.opt[data-i="${given}"]`);
  if (btn) {
    btn.classList.add(correct ? 'right' : 'wrong');
    if (!correct) btn.disabled = true;
  }
}

async function onCorrect() {
  const b = ctx.battle;
  const s = ctx.save;
  const q = b.q;
  const t = now();
  const attemptNo = b.helped ? Math.max(2, b.attempt) : b.attempt;
  const counts = !(b.noReward > 0);
  if (b.noReward > 0) b.noReward -= 1;
  let dmg = E.calcDamage(s, { attemptNo, difficulty: q.difficulty, combo: b.combo });
  if (b.weak.includes(q.kp)) dmg *= 2;
  const m = b.monsters[b.mIdx];
  m.hp = b.review ? 0 : m.hp - dmg;
  attackFx(b.combo, b.weak.includes(q.kp));
  floatText(`-${dmg}`);
  if (attemptNo === 1) {
    b.combo += 1;
    b.firstTry += 1;
    if (b.classSkillOn === 'chase') b.combo += 2;
  }
  if (b.classSkillOn === 'chase' || b.classSkillOn === 'guard') b.classSkillOn = null;
  b.maxCombo = Math.max(b.maxCombo, b.combo);
  b.streakRight += 1;
  b.streakWrong = 0;
  b.insp = Math.min(100, b.insp + 20 + (b.combo > 0 && b.combo % 5 === 0 ? 10 : 0));
  if (s.profile.classId === 'shield' && b.combo > 0 && b.combo % 5 === 0) b.shield = Math.min(2, b.shield + 1);
  b.offset = E.nextOffset(b.offset, b);
  const repeat = !q.generated && s.answered[q.id] && t - s.answered[q.id] < 24 * 3600 * 1000;
  if (counts) {
    E.applyMastery(s, q.kp, { correct: true, attemptNo, difficulty: q.difficulty }, t);
    if (!repeat) {
      b.gold += E.addGold(s, E.goldForAnswer({ attemptNo, difficulty: q.difficulty }), '答对题目', t);
      const exp = E.expForAnswer({ attemptNo, difficulty: q.difficulty });
      b.exp += exp;
      const ups = E.addExp(s, exp);
      if (ups) {
        b.levelUps += ups;
        toast(`升级啦!现在是 ${s.hero.level} 级`, 'ok');
      }
    }
    s.answered[q.id] = t;
    E.ensureDaily(s, t);
    s.daily.correct += 1;
    s.daily.maxCombo = Math.max(s.daily.maxCombo, b.combo);
    if (b.viaVoice) s.daily.voiceAnswers += 1;
  }
  if (q.wrongKey) {
    const entry = s.wrongBook[q.wrongKey];
    const due = entry && E.isWrongDue(entry, s, t);
    const r = due ? E.reviewWrong(s, q.wrongKey, true, t) : null;
    if (r === 'defeated') {
      s.daily.defeated += 1;
      b.gold += E.addGold(s, 15, '永久击败一只逃跑的怪', t);
      if (s.profile.classId === 'medic') b.hearts = Math.min(E.BASE_HEARTS, b.hearts + 1);
      await talk(say(s, 'star', 'defeated', {}, t));
    } else if (r === 'progress') toast('打退了一步!下次回访再答对就能永久赶走它', 'ok');
    else if (!due) toast('还没到回访时间,这次算练习');
  }
  store();
  renderFoe(true);
  renderStatus();
  renderSkills();
  if (b.guess !== null && b.guess !== undefined) await talk(say(s, 'star', 'guess_right', {}, t));
  else if (b.combo >= 3 && b.combo % 3 === 0) await talk(say(s, 'star', 'combo', { n: b.combo }, t));
  else await talk(say(s, 'star', 'correct', {}, t));
  if (attemptNo === 1 && b.rng() < 0.2) await askWhy();
  await sleep(300);
  if (m.hp <= 0) {
    await knockOut();
    if (b.mIdx < b.monsters.length - 1) {
      b.mIdx += 1;
      renderFoe();
    }
  }
  next();
}

// 出招动画:英雄前冲、刀光划过、星星迸开;连击越高星星越多
function attackFx(combo, crit) {
  const hero = document.getElementById('hero');
  const fx = document.getElementById('fx');
  if (hero) {
    hero.classList.remove('attack');
    void hero.offsetWidth;
    hero.classList.add('attack');
  }
  if (!fx) return;
  const slash = document.createElement('div');
  slash.className = `slash ${crit ? 'crit' : ''}`;
  fx.appendChild(slash);
  const n = Math.min(14, 6 + combo * 2);
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.className = 'spark';
    const a = (i / n) * Math.PI * 2;
    const r = 50 + Math.random() * 40;
    p.style.setProperty('--dx', `${Math.cos(a) * r}px`);
    p.style.setProperty('--dy', `${Math.sin(a) * r}px`);
    p.style.animationDelay = `${Math.random() * 0.08}s`;
    fx.appendChild(p);
  }
  setTimeout(() => {
    fx.innerHTML = '';
  }, 900);
}

// 受击动画:英雄被怪物反击时晃一下、屏幕边缘泛红
function hurtFx() {
  const hero = document.getElementById('hero');
  if (hero) {
    hero.classList.remove('hurt');
    void hero.offsetWidth;
    hero.classList.add('hurt');
  }
  const arena = document.querySelector('.arena');
  if (arena) {
    arena.classList.remove('flash');
    void arena.offsetWidth;
    arena.classList.add('flash');
  }
}

// 怪物被击败:缩小、旋转、化成光点消散
function knockOut() {
  const art = document.querySelector('.foe-art');
  if (art) art.classList.add('down');
  return sleep(550);
}

function floatText(text) {
  const foe = document.getElementById('foe');
  if (!foe) return;
  const f = document.createElement('div');
  f.className = 'float';
  f.textContent = text;
  foe.appendChild(f);
  setTimeout(() => f.remove(), 900);
}

function askWhy() {
  return new Promise((resolve) => {
    tutorSay(say(ctx.save, 'tutor', 'ask_why', {}, now()));
    const el = document.getElementById('qbox');
    el.insertAdjacentHTML('beforeend', `<div class="why"><span class="muted small">墨老师想知道:</span><button class="btn secondary" data-act="w1">我一步一步算出来的</button><button class="btn secondary" data-act="w2">我想起了学过的方法</button><button class="btn ghost" data-act="w3">我猜的</button></div>`);
    const done = (good) => {
      const w = el.querySelector('.why');
      if (w) w.remove();
      if (good) {
        ctx.battle.insp = Math.min(100, ctx.battle.insp + 5);
        renderSkills();
        tutorSay(say(ctx.save, 'tutor', 'praise_process', {}, now())).then(resolve);
      } else tutorSay(scriptLine('tutor', '嗯,猜对了也不错。下次我们一起把方法弄清楚,就不用靠运气啦。', 'encourage')).then(resolve);
    };
    bind(el.querySelector('.why'), { w1: () => done(true), w2: () => done(true), w3: () => done(false) });
  });
}

async function onWrong(given) {
  const b = ctx.battle;
  const s = ctx.save;
  const q = b.q;
  const t = now();
  b.streakWrong += 1;
  b.streakRight = 0;
  b.combo = s.profile.classId === 'sword' ? Math.floor(b.combo / 2) : 0;
  b.offset = E.nextOffset(b.offset, b);
  const mis = E.misconceptionFor(q, given);
  renderStatus();
  if (b.attempt === 1) {
    // 一级提示:按所选错误选项的错因追问,不直接说对错
    b.attempt = 2;
    if (b.guess !== null && b.guess !== undefined && Number(given) === b.guess) await talk(say(s, 'star', 'guess_wrong_agree', {}, t));
    else talk(say(s, 'star', 'wrong_first', {}, t));
    await tutorSay(compose('tutor', 'wrong_first', `${mis ? mis + '。' : ''}${q.hints[0]}`));
    if (detectMood(b) === 'frustrated') await onFrustrated();
    b.locked = false;
    b.qStart = now();
    if (q.type === 'input') {
      const d = document.getElementById('disp');
      if (d) {
        d.classList.remove('wrong');
        d.textContent = '';
      }
    }
    renderSkills();
    return;
  }
  // 第二次仍答错:掉一格血(护盾或“坚守”可以抵消),分步讲解,怪物逃跑并记入名册
  if (b.classSkillOn === 'guard') {
    b.classSkillOn = null;
    toast('坚守:这次没有掉血');
  } else if (b.shield > 0) {
    b.shield -= 1;
    toast('护盾挡住了这一下');
  } else {
    b.hearts -= 1;
    hurtFx();
  }
  E.applyMastery(s, q.kp, { correct: false, attemptNo: 2, difficulty: q.difficulty }, t);
  if (q.wrongKey) E.reviewWrong(s, q.wrongKey, false, t);
  else E.addWrong(s, q, mis, t);
  store();
  renderStatus();
  showAnswer();
  await tutorSay(compose('tutor', 'wrong_second', `${q.hints[1]}${q.hints[2]}`));
  const m = b.monsters[b.mIdx];
  if (m.boss) toast('Boss 反击了!这道题已记入名册');
  else {
    m.fled = true;
    if (!b.review) b.fled.push({ name: m.name, stem: q.stem });
    renderFoe();
    if (!b.review) await talk(say(s, 'star', 'flee', {}, t));
  }
  if (detectMood(b) === 'frustrated') await onFrustrated();
  const el = document.getElementById('qbox');
  el.insertAdjacentHTML('beforeend', `<div class="why"><button class="btn primary" data-act="go">我明白了,继续</button><button class="btn ghost" data-act="again">${icon('refresh', { size: 16 })}再讲一遍</button></div>`);
  bind(el.querySelector('.why'), {
    go: () => {
      if (m.fled && b.mIdx < b.monsters.length - 1) {
        b.mIdx += 1;
        renderFoe();
      }
      next();
    },
    again: () => tutorSay(scriptLine('tutor', `${q.hints[0]}${q.hints[1]}${q.hints[2]}`, 'think')),
  });
}

async function onFrustrated() {
  const b = ctx.battle;
  b.offset = Math.max(-2, b.offset - 1);
  await talk(say(ctx.save, 'star', 'frustrated', {}, now()));
  await tutorSay(say(ctx.save, 'tutor', 'frustrated', {}, now()));
}

function showAnswer() {
  const q = ctx.battle.q;
  if (q.type === 'choice') {
    const btn = document.querySelector(`.opt[data-i="${q.answer}"]`);
    if (btn) btn.classList.add('right');
    document.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
  } else {
    const d = document.getElementById('disp');
    if (d) {
      d.classList.remove('wrong');
      d.innerHTML = `正确答案 <b>${esc(q.answer)}</b>`;
    }
    document.querySelectorAll('.key, .key-ok').forEach((x) => (x.disabled = true));
  }
}

async function useHelp() {
  const b = ctx.battle;
  if (!b || b.helpLeft <= 0 || b.locked) return;
  b.helpLeft -= 1;
  b.helped = true;
  b.usedHelp = true;
  renderSkills();
  await talk(scriptLine('star', `嗯……我想想哦。${b.q.hints[0]}`, 'think'));
}

function useEliminate() {
  const b = ctx.battle;
  const q = b.q;
  if (!q || q.type !== 'choice' || b.insp < 40 || b.locked) return;
  b.insp -= 40;
  b.helped = true;
  b.usedHelp = true;
  b.eliminated = true;
  const wrongs = q.options.map((_, i) => i).filter((i) => i !== q.answer && !document.querySelector(`.opt[data-i="${i}"]`).disabled);
  const kill = wrongs[Math.floor(b.rng() * wrongs.length)];
  const btn = document.querySelector(`.opt[data-i="${kill}"]`);
  if (btn) {
    btn.disabled = true;
    btn.classList.add('gone');
  }
  renderSkills();
}

function useClassSkill() {
  const b = ctx.battle;
  const cls = E.CLASSES[ctx.save.profile.classId];
  if (b.insp < cls.skill.cost || b.locked) return;
  b.insp -= cls.skill.cost;
  if (cls.skill.id === 'review') {
    b.hearts = Math.min(E.BASE_HEARTS, b.hearts + 1);
    toast('复盘:回复 1 颗心', 'ok');
  } else {
    b.classSkillOn = cls.skill.id;
    toast(`${cls.skill.name}:准备好啦`, 'ok');
  }
  renderStatus();
  renderSkills();
}

function finish(cleared, retreated = false) {
  const b = ctx.battle;
  if (!b) return;
  clearTimeout(b.idleTimer);
  closeModal();
  const s = ctx.save;
  const t = now();
  const res = { cleared, retreated, gold: b.gold, exp: b.exp, stars: 0, newStars: 0, tickets: 0, goals: [], levelUps: b.levelUps };
  if (!b.review) {
    const answered = Math.max(1, b.asked);
    res.stars = E.calcStars({ cleared, firstTryRate: b.firstTry / answered, usedHelp: b.usedHelp, isBoss: b.isBoss });
    res.firstTryRate = Math.round((b.firstTry / answered) * 100);
    const rec = s.stages[b.stage.id] || { stars: 0, clears: 0 };
    if (cleared) {
      res.newStars = Math.max(0, res.stars - rec.stars);
      const firstClear = rec.clears === 0;
      if (firstClear || res.newStars) {
        const bonus = (firstClear ? 30 : 0) + 10 * res.newStars + (b.isBoss && firstClear ? 150 : 0);
        res.gold += E.addGold(s, bonus, b.isBoss && firstClear ? 'Boss 首次通关' : '关卡通关', t);
      }
      if (b.isBoss && firstClear) {
        E.addCurrency(s, 'tickets', 2, 'Boss 首次通关', t);
        res.tickets += 2;
      }
      rec.clears += 1;
      rec.stars = Math.max(rec.stars, res.stars);
      s.stages[b.stage.id] = rec;
      E.ensureDaily(s, t);
      s.daily.stagesCleared += 1;
      E.dayRecord(s, t).stages += 1;
      if (res.stars === 3) s.daily.threeStars += 1;
      s.companion.bondPts += 1;
    }
  }
  const before = s.wallet.tickets;
  res.goals = E.settleGoals(s, t);
  res.tickets += s.wallet.tickets - before;
  res.mastery = Object.keys(b.before).map((k) => {
    const after = E.getMastery(s, k).score;
    return { name: kpName(k), before: b.before[k], after, label: E.MASTERY_LABEL[E.masteryState(after)] };
  });
  res.fled = b.fled;
  rememberSession(
    s,
    t,
    res.mastery.filter((m) => m.after > m.before).map((m) => m.name),
  );
  store();
  ctx.battle = null;
  go('result', res, b);
}

register('battle', (stageId, reviewEntry) => start(stageId, reviewEntry));

