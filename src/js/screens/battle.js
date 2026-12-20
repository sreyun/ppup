// 战斗界面:把 combat.js 的规则事件演成画面与声音。
// 回合流程:开场 → 出题 → 作答(答对出招 / 第一次错追问 / 第二次错受击并记入名册)→ 结算。
import { ctx, go, register, onNavigate, now, store, band } from '../ctx.js';
import { mount, bind, esc, toast, closeModal, talk, compose, scriptLine, sleep, confirmBox, skinColor } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, hero3D, monster3D, sceneBackdrop, clockFace, shapeFigure, fractionFigure, itemsFigure, angleFigure, barsFigure } from '../art.js';
import { createVfxStage } from '../vfx.js';
let three3dP = null;
const loadThree3D = () => three3dP || (three3dP = import('../three3d.js'));
import { kpName } from '../content/index.js';
import * as E from '../engine.js';
import * as C from '../combat.js';
import { say, detectMood, rememberSession } from '../companion.js';
import { speak, recognitionSupported, createListener } from '../voice.js';
import { matchVoice } from '../voicematch.js';
import { makeRng, newSeed } from '../util.js';
import { sfx, setSfxEnabled } from '../sfx.js';

const SOURCE_LABEL = { new: '新知识', review: '复习', wrong: '老对手' };
const REGION_INTRO = {
  math: '齿轮咔嗒作响,数塔城的机关正在等你破解!',
  chn: '墨香阵阵飘来,书卷精灵藏在林间准备出题啦!',
  eng: '海风吹过彩虹港,一起用英语开启航海奇遇吧!',
  poem: '明月照亮诗仙阁,听,古诗里的画卷正在缓缓展开。',
  ext: '欢迎登上星光试炼塔!这里是数学拔尖与跨科探究的荣耀之巅!',
};
const BOSS_TAUNTS = {
  math: '咔嗒咔嗒!你能算破我的齿轮星阵吗?',
  chn: '墨香起舞!看你能不能读懂我的千卷诗书!',
  eng: 'Welcome aboard! 敢接受风暴船长的英语挑战吗?',
  poem: '月下飞花,敢与本尊对诗三百回合?',
  ext: '星穹试炼开启!让我看看你跨学科的真正实力!',
};
const BOSS_MOOD_META = {
  taunt: { ico: '😏', label: '得意挑衅', cls: 'mood-taunt' },
  shock: { ico: '😱', label: '弱点受惊', cls: 'mood-shock' },
  hurt: { ico: '😣', label: '吃痛退却', cls: 'mood-hurt' },
  rage: { ico: '🔥', label: '狂暴觉醒', cls: 'mood-rage' },
  shield: { ico: '🛡️', label: '护甲展开', cls: 'mood-shield' },
  dizzy: { ico: '😵', label: '头晕目眩', cls: 'mood-dizzy' },
  flee: { ico: '💨', label: '溜之大吉', cls: 'mood-flee' },
  defeated: { ico: '🏳️', label: '心服口服', cls: 'mood-defeated' },
};
const MOB_POKE_LINES = [
  '别戳我啦！先答对我的题再说！',
  '哼哼，你以为戳我两下我就会让路吗？',
  '哎呀好痒！快拿出你的真本事来吧！',
  '小心我的知识考题，接招吧小守护者！',
];

const HERO_MOOD_META = {
  ready: { ico: '✨', label: '斗志满满', cls: 'mood-taunt' },
  attack: { ico: '⚔️', label: '精准出击', cls: 'mood-shock' },
  crit: { ico: '⚡', label: '破防暴击', cls: 'mood-rage' },
  combo: { ico: '🔥', label: '连击爆发', cls: 'mood-rage' },
  skill: { ico: '🌟', label: '星光觉醒', cls: 'mood-shield' },
  block: { ico: '🛡️', label: '完美格挡', cls: 'mood-shield' },
  heal: { ico: '💚', label: '活力回复', cls: 'mood-defeated' },
  hurt: { ico: '😤', label: '稳住反击', cls: 'mood-hurt' },
  victory: { ico: '🎉', label: '漂亮凯旋', cls: 'mood-defeated' },
};
const HERO_CHEER_LINES = [
  '我已经准备好啦，放马过来吧！',
  '星光与智慧同在，这一关稳稳拿下！',
  '仔细读题、一步步思考，我一定行！',
  '看我的招牌连击，绝不退缩！',
];

let bossMoodTimer = null;
function showBossMood(mood, text) {
  const el = document.getElementById('bossMood');
  if (!el) return;
  const meta = BOSS_MOOD_META[mood] || BOSS_MOOD_META.taunt;
  el.className = `boss-mood-bubble show ${meta.cls}`;
  el.innerHTML = `<span class="bm-ico">${meta.ico}</span><span class="bm-body"><em>${meta.label}</em><b>${esc(text)}</b></span>`;
  clearTimeout(bossMoodTimer);
  bossMoodTimer = setTimeout(() => {
    if (el.isConnected) el.classList.remove('show');
  }, 2600);
}

let heroMoodTimer = null;
function showHeroMood(mood, text) {
  const el = document.getElementById('heroMood');
  if (!el) return;
  const meta = HERO_MOOD_META[mood] || HERO_MOOD_META.ready;
  el.className = `hero-mood-bubble show ${meta.cls}`;
  el.innerHTML = `<span class="bm-ico">${meta.ico}</span><span class="bm-body"><em>${meta.label}</em><b>${esc(text)}</b></span>`;
  clearTimeout(heroMoodTimer);
  heroMoodTimer = setTimeout(() => {
    if (el.isConnected) el.classList.remove('show');
  }, 2300);
}

const alive = (b) => ctx.battle === b && ctx.screen === 'battle';
let battleVfx = null;
let battle3D = null;
let battleChromeRo = null;

function destroyBattleVfx() {
  if (battleChromeRo) {
    battleChromeRo.disconnect();
    battleChromeRo = null;
  }
  if (battleVfx) {
    battleVfx.destroy();
    battleVfx = null;
  }
  if (battle3D) {
    battle3D.destroy();
    battle3D = null;
  }
}

onNavigate((next) => {
  if (next !== 'battle') destroyBattleVfx();
});

function start(stageId, reviewEntry) {
  const s = ctx.save;
  const t = now();
  const rng = makeRng(newSeed());
  const b = C.createBattle({ save: s, stageId, reviewEntry, now: t, rng });
  ctx.battle = b;
  frame();
  const lore = !reviewEntry && REGION_INTRO[b.region.id];
  if (lore) setCallout(lore, b.isBoss ? 'phase' : 'good');
  setTimeout(() => {
    if (!alive(b)) return;
    if (b.isBoss) {
      sfx('boss_roar');
      showBossMood('taunt', BOSS_TAUNTS[b.region.id] || '来吧,小守护者,接受我的考验!');
    } else {
      const firstMob = C.activeMonster(b);
      sfx('mob_growl');
      if (firstMob) showBossMood('taunt', `${firstMob.name}：吼呜！想要过关，先答对我的题！`);
    }
    showHeroMood('ready', `${E.heroNameOf(s)}：${HERO_CHEER_LINES[0]}`);
    if (battle3D && battle3D.active) {
      battle3D.bossTaunt();
      battle3D.cheer();
      battle3D.setCombo(b.combo);
    }
  }, 360);
  const open = b.isBoss
    ? say(s, 'tutor', 'boss_intro', { kp: kpName(b.weakAll[0] || b.stage.kps[0]) }, t)
    : reviewEntry
      ? say(s, 'tutor', 'review_intro', {}, t)
      : say(s, 'star', 'battle_start', {}, t);
  if (open.role === 'tutor') showTutor(open.text, open.emotion);
  talk(open).then(() => {
    if (alive(b)) next();
  });
}

function setQuestionOpen(open) {
  const root = document.getElementById('battleRoot');
  if (root) root.dataset.qOpen = open ? 'true' : 'false';
  const peek = document.getElementById('qResumeBtn');
  const b = ctx.battle;
  if (peek) peek.hidden = !!open || !(b && b.q && !b.locked);
}

function frame() {
  const b = ctx.battle;
  const s = ctx.save;
  const cls = E.CLASSES[s.profile.classId];
  mount(
    `<div class="battle-fullscreen" id="battleRoot" data-q-open="false" style="--rc:${b.region.color}">
      <section class="arena full-arena ${b.isBoss ? 'boss-arena' : ''}" id="arena" data-region="${b.region.id}" aria-label="战斗场景">
        <div class="scene-layer">${sceneBackdrop(b.region.id)}</div>
        <div class="arena-vignette" aria-hidden="true"></div>
        <canvas class="three-battle-canvas" id="battle3DCanvas" aria-hidden="true"></canvas>
        <header class="hud hud-float">
          <button class="icon-btn glass-btn" data-act="quit" aria-label="撤退" title="撤退回营地">${icon('back')}</button>
          <div class="hud-title">
            <span class="eyebrow">${esc(b.region.name)}${b.review ? ' · 名册回访' : ''}</span>
            <b>${esc(b.stage.name)}</b>
          </div>
          <div class="hud-stats" id="status"></div>
          <button class="icon-btn glass-btn sfx-btn" data-act="sfx" aria-label="音效开关" title="战斗音效"></button>
        </header>
        <div class="turn-badge" id="turn"></div>
        <div class="arena-stage">
          <div class="fighter hero-side" data-act="cheer" title="点我鼓劲互动">
            <div class="unit-tag hero-tag"><span class="unit-mini-face" id="heroMiniFace">${portrait(s.profile.classId, 'proud', { skinColor: skinColor(), gender: E.heroGender(s) })}</span><b>${esc(E.heroNameOf(s))}</b><span>${esc(cls.name)}</span></div>
            <div class="hero-wrap" id="hero" data-face="${s.profile.classId}">${hero3D(s.profile.classId, { gender: E.heroGender(s), skinColor: skinColor(), weapon: E.equippedWeapon(s) })}</div>
            <div class="fighter-dais hero-dais" aria-hidden="true"><i></i></div>
          </div>
          <div class="fighter foe-side" id="foe" data-act="poke" title="点我互动"></div>
        </div>
        <canvas class="vfx-canvas" id="vfxCanvas" aria-hidden="true"></canvas>
        <div class="fx-layer" id="fx" aria-hidden="true"></div>
        <div class="callout" id="callout" aria-live="polite"></div>
        <div class="hero-mood-bubble" id="heroMood" aria-live="polite"></div>
        <div class="boss-mood-bubble" id="bossMood" aria-live="polite"></div>
        <div class="phase-banner" id="phaseBanner" aria-live="polite"></div>
      </section>

      <div class="battle-bottom-chrome">
        <section class="battle-talk battle-talk-float">
          <div class="face-md buddy-face" data-face="star">${portrait('star', 'happy')}</div>
          <div id="talk" class="talk" aria-live="polite"></div>
          <button class="btn primary sm q-resume-btn" id="qResumeBtn" data-act="qopen" hidden>${icon('book', { size: 15 })}回到题目</button>
        </section>
        <section class="dock dock-float" id="skills"></section>
      </div>

      <div class="q-modal-backdrop" id="qModal" role="dialog" aria-label="答题弹窗">
        <div class="q-modal-sheet">
          <section class="tutor-panel" id="tutor" aria-live="polite" hidden>
            <div class="face-md" data-face="tutor">${portrait('tutor', 'think')}</div>
            <div class="tutor-body"><div class="who">墨老师</div><div class="text" id="tutorText"></div></div>
          </section>
          <section class="qcard qcard-modal" id="qbox"></section>
        </div>
      </div>
    </div>`,
    {
      quit: async () => {
        const b2 = ctx.battle;
        if (!b2) return;
        const ok = await confirmBox({ title: '要撤退回营地吗?', body: '<p>已经得到的经验和金币都会保留;这一关要重新挑战。</p>', ok: '撤退', cancel: '继续战斗' });
        if (!ok || !alive(b2)) return;
        const outcome = C.battleOutcome(b2);
        finish(outcome === 'won' ? 'won' : outcome === 'ongoing' ? 'retreat' : outcome, { retreated: outcome === 'ongoing' });
      },
      sfx: () => {
        const s2 = ctx.save;
        s2.settings.sfx = !s2.settings.sfx;
        setSfxEnabled(s2.settings.sfx);
        store();
        renderSfxButton();
        toast(s2.settings.sfx ? '战斗音效已打开' : '战斗音效已关闭');
      },
      qopen: () => setQuestionOpen(true),
      qpeek: () => setQuestionOpen(false),
      poke: () => {
        const b2 = ctx.battle;
        const m2 = b2 && C.activeMonster(b2);
        if (!m2 || m2.hp <= 0 || m2.fled) return;
        sfx(m2.boss ? 'boss_roar' : 'mob_taunt');
        if (battle3D && battle3D.active) battle3D.bossTaunt();
        showBossMood('taunt', `${m2.name}：${MOB_POKE_LINES[Math.floor(Math.random() * MOB_POKE_LINES.length)]}`);
      },
      cheer: () => {
        const s2 = ctx.save;
        sfx('sparkle');
        if (battle3D && battle3D.active) battle3D.cheer();
        showHeroMood('ready', `${E.heroNameOf(s2)}：${HERO_CHEER_LINES[Math.floor(Math.random() * HERO_CHEER_LINES.length)]}`);
      },
    },
  );
  renderSfxButton();
  renderFoe({ enter: true });
  renderStatus();
  renderTurn();
  destroyBattleVfx();
  const rootEl = document.getElementById('battleRoot');
  const chromeEl = rootEl && rootEl.querySelector('.battle-bottom-chrome');
  if (rootEl && chromeEl && typeof ResizeObserver === 'function') {
    const syncChrome = () => {
      const h = Math.ceil(chromeEl.getBoundingClientRect().height || 156);
      rootEl.style.setProperty('--bottom-chrome-h', `${h}px`);
    };
    syncChrome();
    battleChromeRo = new ResizeObserver(syncChrome);
    battleChromeRo.observe(chromeEl);
  }
  const wp = E.equippedWeapon(s);
  const activeSkin = E.ITEMS.find((i) => i.id === s.equipped.skin && i.kind === 'skin') || null;
  const b3Canvas = document.getElementById('battle3DCanvas');
  const arenaEl = document.getElementById('arena');
  if (b3Canvas) {
    const curM = C.activeMonster(b);
    const snap = {
      classId: s.profile.classId,
      gender: E.heroGender(s),
      skin: activeSkin,
      weapon: wp,
      auraColor: E.heroAuraColor(s),
      regionId: b.region.id,
      boss: !!(curM ? curM.boss : b.isBoss),
      monsterName: curM ? curM.name : '',
    };
    loadThree3D()
      .then((m) => {
        if (!alive(b) || !b3Canvas.isConnected) return;
        if (battle3D) battle3D.destroy();
        battle3D = m.mountBattle3D(b3Canvas, snap);
        if (arenaEl && arenaEl.isConnected) arenaEl.classList.toggle('webgl-active', !!battle3D.active);
      })
      .catch(() => {});
  }
  const canvas = document.getElementById('vfxCanvas');
  battleVfx = createVfxStage(canvas, { themeColor: (wp && wp.fxColor) || b.region.color || '#ffd43b', ambientCount: 24 });
}

function renderSfxButton() {
  const s = ctx.save;
  const btn = document.querySelector('.sfx-btn');
  if (btn) {
    btn.innerHTML = icon(s.settings.sfx ? 'speaker' : 'mute', { size: 20 });
    btn.title = s.settings.sfx ? '关闭战斗音效' : '打开战斗音效';
    btn.setAttribute('aria-pressed', String(!!s.settings.sfx));
  }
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
  if (!line) return Promise.resolve();
  showTutor(line.text, line.emotion);
  return talk(line, { target: '#none' });
}

function renderTurn() {
  const b = ctx.battle;
  const el = document.getElementById('turn');
  if (!el || !b) return;
  const m = C.activeMonster(b);
  const source = b.q ? SOURCE_LABEL[b.source] || '' : SOURCE_LABEL.new;
  el.innerHTML = `<span class="turn-no">${b.asked ? `第 ${Math.min(b.asked, 99)} 题` : '准备'}</span>${source && b.asked ? `<span class="turn-src">${source}</span>` : ''}${m && m.boss ? `<span class="turn-src boss">Boss 战</span>` : ''}`;
}

function renderFoe({ hit = false, defeated = false, fled = false, enter = false, quiet = false } = {}) {
  const b = ctx.battle;
  const el = document.getElementById('foe');
  if (!b || !el) return;
  const m = C.activeMonster(b);
  if (!m) return;
  const ratio = m.hp <= 0 ? 0 : Math.max(0, Math.min(1, m.hp / m.max));
  const phase = m.boss ? C.BOSS_PHASE_INFO[b.bossPhase] : null;
  const state = defeated || m.hp <= 0 ? 'down' : fled || m.fled ? 'fled' : '';
  const gone = m.fled || m.hp <= 0;
  const dots = b.monsters
    .map((x, i) => `<i class="${x.hp <= 0 ? 'down' : x.fled ? 'fled' : i === b.mIdx ? 'cur' : ''}" title="${esc(x.name)}"></i>`)
    .join('');
  const hpClass = m.boss ? 'hp boss-hp' : 'hp';
  const markers = m.boss ? '<em class="hp-mark" style="left:66.6%"></em><em class="hp-mark" style="left:33.3%"></em>' : '';
  const badges = [
    m.fled ? '<span class="foe-badge fled">逃走了</span>' : '',
    m.boss && b.bossPhase >= 3 ? '<span class="foe-badge rage">全力防御</span>' : '',
    m.boss && b.bossPhase === 2 ? '<span class="foe-badge">双弱点</span>' : '',
  ].join('');
  el.className = `fighter foe-side ${gone ? 'is-gone' : ''}`;
  el.innerHTML = `<div class="unit-tag foe-tag">
      <b>${esc(m.name)}</b>
      ${phase ? `<span>${esc(phase.name)}</span>` : ''}
      ${b.review ? `<span>${esc(kpName(b.review.kp))}</span>` : ''}
      ${badges}
    </div>
    <div class="foe-art ${state} ${hit && !gone ? 'hit' : ''} ${enter ? 'enter' : ''}">${monster3D(m.name, { regionId: b.region ? b.region.id : 'math', boss: m.boss, hpRatio: ratio, phase: b.bossPhase })}</div>
    <div class="fighter-dais foe-dais" aria-hidden="true"><i></i></div>
    <div class="foe-hp-row">
      <span class="hp-label">HP</span>
      <div class="${hpClass}" role="progressbar" aria-label="${esc(m.name)} 生命值" aria-valuenow="${Math.max(0, m.hp)}" aria-valuemin="0" aria-valuemax="${m.max}"><i style="width:${Math.round(ratio * 100)}%"></i>${markers}</div>
      <span class="hp-num">${Math.max(0, m.hp)}<small>/${m.max}</small></span>
    </div>
    ${b.monsters.length > 1 ? `<div class="foe-dots" aria-label="怪物进度">${dots}</div>` : ''}`;
  if (quiet) el.querySelector('.foe-art')?.classList.remove('enter');
}

function renderStatus() {
  const b = ctx.battle;
  const s = ctx.save;
  const el = document.getElementById('status');
  if (!el || !b) return;
  let hearts = '';
  for (let i = 0; i < b.maxHearts; i++) hearts += `<span class="hrt ${i < b.hearts ? 'on' : ''}">${icon('heart', { size: 19, fill: i < b.hearts })}</span>`;
  const comboPct = b.combo > 0 ? ((b.combo % 5 || (b.combo >= 5 ? 5 : 0)) / 5) * 100 : 0;
  el.innerHTML = `<span class="hearts" aria-label="生命 ${b.hearts}/${b.maxHearts}">${hearts}</span>
    ${b.shield ? `<span class="pill shield-pill" title="护盾可抵消一次掉血">${icon('shield', { size: 15 })}×${b.shield}</span>` : ''}
    ${b.classSkillOn === 'guard' ? `<span class="pill guard-pill" title="下一题答错不掉血">${icon('shield', { size: 15 })}坚守中</span>` : ''}
    ${b.classSkillOn === 'chase' ? `<span class="pill guard-pill" title="下一题答对连击直接 +2">${icon('bolt', { size: 15 })}追光斩已蓄势</span>` : ''}
    ${b.combo > 0 ? `<span class="pill combo" title="连击越高伤害越高"><span class="combo-ico">${icon('bolt', { size: 15 })}</span><b>${b.combo}</b> 连击 <i class="combo-mini"><i style="width:${comboPct}%"></i></i></span>` : ''}`;
  const wrap = document.getElementById('hero');
  if (wrap) {
    wrap.dataset.class = s.profile.classId;
    const tier = b.combo >= 8 ? '3' : b.combo >= 5 ? '2' : b.combo >= 3 ? '1' : '0';
    wrap.dataset.comboTier = tier;
  }
}

function setCallout(text, kind = '') {
  const el = document.getElementById('callout');
  if (!el) return;
  el.className = `callout ${kind}`;
  el.textContent = text;
  void el.offsetWidth;
  el.classList.add('show');
  clearTimeout(setCallout.timer);
  setCallout.timer = setTimeout(() => el.classList.remove('show'), 1400);
}

function floatText(text, kind = '', anchor = '#foe') {
  const host = document.querySelector(anchor) || document.getElementById('arena');
  if (!host) return;
  const f = document.createElement('div');
  f.className = `float ${kind}`;
  f.textContent = text;
  host.appendChild(f);
  setTimeout(() => f.remove(), 1000);
}

function renderSkills() {
  const b = ctx.battle;
  const el = document.getElementById('skills');
  if (!el || !b) return;
  const s = ctx.save;
  const cls = E.CLASSES[s.profile.classId];
  const q = b.q;
  const sid = cls.skill.id;
  const active = b.classSkillOn === sid;
  const fullHearts = (sid === 'review' || sid === 'harmony') && b.hearts >= b.maxHearts;
  const skillDisabled = b.insp < cls.skill.cost || b.locked || active || fullHearts || !q;
  const canElim = q && q.type === 'choice' && b.insp >= 40 && !b.locked && !b.eliminated;
  const micOk = s.settings.voiceChat && recognitionSupported() && b.voiceFails < 2 && (!q || q.type !== 'multi');
  const mic = micOk ? `<button class="skill mic" data-act="micdown" data-evt="pointerdown">${icon('mic')}<span>按住说答案</span><small>也可以读选项</small></button>` : '';
  const skillIcon = s.profile.classId === 'sword' ? 'sword' : s.profile.classId === 'shield' ? 'shield' : s.profile.classId === 'mage' ? 'sparkle' : s.profile.classId === 'bard' ? 'speaker' : 'leaf';
  const skillNote = active ? '已蓄势' : fullHearts ? '生命已满' : `${cls.skill.cost} 灵感`;
  el.innerHTML = `<div class="insp"><span>${icon('sparkle', { size: 15 })}灵感</span><span class="pbar insp-bar"><i style="width:${b.insp}%"></i></span><b>${b.insp}</b><span class="insp-tip">答对 +20</span></div>
    <div class="skills">
      <button class="skill" data-act="read" ${q && s.settings.voice ? '' : 'disabled'} title="听小星读题">${icon('speaker')}<span>读题</span><small>听一遍题目</small></button>
      <button class="skill" data-act="help" ${b.helpLeft > 0 && !b.locked && q ? '' : 'disabled'} title="请小星给一个方向提示">${icon('help')}<span>请教小星</span><small>本关剩 ${b.helpLeft} 次</small></button>
      <button class="skill" data-act="elim" ${canElim ? '' : 'disabled'} title="花 40 灵感排除一个错误选项">${icon('eye')}<span>灵光一闪</span><small>${b.eliminated ? '已排除一个' : '40 灵感'}</small></button>
      <button class="skill accent ${active ? 'armed' : ''}" data-act="cls" ${!skillDisabled ? '' : 'disabled'} title="${esc(cls.skill.desc)}">${icon(skillIcon)}<span>${cls.skill.name}</span><small>${skillNote}</small></button>
      ${mic}
    </div>`;
  bind(el, { help: useHelp, elim: useEliminate, cls: useClassSkill, read: () => readQuestion(), micdown: micDown });
  const micBtn = el.querySelector('.skill.mic');
  if (micBtn) {
    micBtn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        micDown(micBtn);
      }
    });
    micBtn.addEventListener('keyup', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && micCleanup) {
        e.preventDefault();
        micCleanup();
      }
    });
  }
}

// ---------------- 语音作答 ----------------
let micCleanup = null;
function micDown(el) {
  const b = ctx.battle;
  const q = b && b.q;
  if (!q || q.type === 'multi' || b.locked || !recognitionSupported()) return;
  if (micCleanup) micCleanup();
  el.classList.add('on');
  const label = el.querySelector('span');
  if (label) label.textContent = '正在听…松开结束';
  const l = createListener({ lang: q.lang === 'en' ? 'en-US' : 'zh-CN', onResult: onVoice, onError: onVoiceFail });
  if (!l) {
    el.classList.remove('on');
    if (label) label.textContent = '按住说答案';
    toast('这个浏览器暂时不能语音识别,可以点选项或用键盘', 'warn');
    return;
  }
  const up = () => {
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    micCleanup = null;
    if (l) l.stop();
    if (el.isConnected) {
      el.classList.remove('on');
      const sp = el.querySelector('span');
      if (sp) sp.textContent = '按住说答案';
    }
  };
  micCleanup = up;
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  l.start();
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
  return submit(r.value, true);
}

function onVoiceFail() {
  const b = ctx.battle;
  if (!b) return;
  b.voiceFails += 1;
  if (b.voiceFails >= 2) {
    talk(scriptLine('star', '哎呀,我还是没听清。我们用手点或键盘吧?', 'worry'));
    renderSkills();
  } else talk(scriptLine('star', '嗯?我没听清,能靠近一点再说一遍吗?', 'think'));
}

function readQuestion() {
  const b = ctx.battle;
  const q = b && b.q;
  if (!q || !ctx.save.settings.voice) return Promise.resolve();
  const prefs = ctx.save.settings;
  const lead = speak(q.read || q.stem, { role: 'narrator', band: band(), emotion: 'encourage', prefs });
  if (q.lang === 'en' && q.speak) {
    return lead.then(() => {
      if (alive(b) && b.q === q) return speak(q.speak, { role: 'narrator', band: band(), lang: 'en-US', interrupt: false, prefs });
      return undefined;
    });
  }
  return lead;
}

// ---------------- 出题 ----------------
function next() {
  const b = ctx.battle;
  if (!alive(b)) return;
  hideTutor();
  const outcome = C.battleOutcome(b);
  if (outcome !== 'ongoing') return finish(outcome, { timedOut: ctx.session.timeUp });
  // 单节时长到了:不打断正在思考的题,但不再出下一题
  if (ctx.session.timeUp && b.asked > 0) {
    tutorSay(say(ctx.save, 'tutor', 'time_up', {}, now()));
    return finish('ongoing', { timedOut: true });
  }
  const q = C.nextQuestion(b, ctx.save, b.rng, now());
  if (!q) return finish(C.battleOutcome(b));
  b.typed = '';
  b.multiSel = [];
  renderQuestion();
  setQuestionOpen(true);
  renderSkills();
  renderTurn();
  clearTimeout(b.idleTimer);
  b.idleTimer = setTimeout(() => {
    if (alive(b) && b.q === q && !b.locked) talk(say(ctx.save, 'star', 'idle', {}, now()));
  }, 30000);
  // 小星“示弱”:每关最多一次,说出一个错误的猜测,请孩子判断
  if (!b.guessDone && b.asked >= 3 && q.type === 'choice' && b.rng() < 0.35) {
    b.guessDone = true;
    const wrongIdx = q.options.findIndex((_, i) => i !== q.answer);
    if (wrongIdx >= 0) {
      b.guess = wrongIdx;
      talk(say(ctx.save, 'star', 'guess', { opt: q.options[wrongIdx] }, now()));
    }
  } else if (ctx.save.settings.voice) {
    // 默认所有年级出题后自动朗读题目(可在设置中关闭语音)
    setTimeout(() => {
      if (alive(b) && b.q === q && !b.locked) readQuestion();
    }, 300);
  }
  return undefined;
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
  if (!q) return;
  const el = document.getElementById('qbox');
  if (!el) return;
  const tags = [
    q.kp && q.kp.endsWith('.math.think') ? '<span class="tag accent">数学拔尖</span>' : '',
    q.kp && q.kp.endsWith('.chn.extread') ? '<span class="tag ok">课外阅读</span>' : '',
    q.difficulty >= 5 ? '<span class="tag hot">挑战</span>' : '',
    q.type === 'multi' ? '<span class="tag accent">多选</span>' : '',
    q.wrongKey ? '<span class="tag violet">老对手</span>' : '',
    b.weak.includes(q.kp) ? '<span class="tag hot weak-tag">Boss 弱点 ×2</span>' : '',
    q.ext ? '<span class="tag">拓展</span>' : '',
  ].join('');
  let diff = '';
  for (let i = 0; i < 5; i++) diff += `<i class="${i < q.difficulty ? 'on' : ''}"></i>`;
  const isChoice = q.type === 'choice';
  const isMulti = q.type === 'multi';
  const optClass = isMulti || isChoice ? `options ${isMulti ? 'multi' : ''} ${q.options.some((o) => o.length > 12) ? 'long' : ''}` : '';
  const body = isMulti
    ? `<div class="${optClass}" role="group" aria-label="多选题,可选多个答案">${q.options
        .map((o, i) => `<button class="opt" data-act="opt" data-i="${i}" aria-pressed="false"><span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${esc(o)}</span></button>`)
        .join('')}</div>
       <div class="multi-actions"><button class="btn primary" data-act="multi-ok" disabled>${icon('check', { size: 18 })}提交答案</button><span class="key-hint">本题有多个正确答案,全部选对才算对;可按 A-D 选择或取消,回车提交</span></div>`
    : isChoice
      ? `<div class="${optClass}">${q.options
          .map((o, i) => `<button class="opt" data-act="opt" data-i="${i}"><span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${esc(o)}</span></button>`)
          .join('')}</div>
       <p class="key-hint">也可以按键盘 A / B / C / D 作答</p>`
      : `<div class="answer-line"><span class="muted answer-label">我的答案</span><div class="display" id="disp" aria-live="polite"></div></div>
       <div class="keypad">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '⌫']
         .map((k) => `<button class="key" data-act="key" data-k="${k}" aria-label="${k === '⌫' ? '删除' : k}">${k}</button>`)
         .join('')}</div>
       <div class="input-actions"><button class="btn primary key-ok" data-act="ok">${icon('check', { size: 18 })}确定</button><span class="key-hint">键盘输入数字,回车确定</span></div>`;
  el.innerHTML = `<div class="q-meta"><div class="q-meta-l"><span class="kp">${esc(kpName(q.kp))}</span><span class="diff" aria-label="难度 ${q.difficulty} 星">${diff}</span>${tags}</div>
      <div class="q-meta-r">
        <button class="btn ghost sm" type="button" data-act="peek" title="暂时收起题目弹窗查看全屏战场">${icon('eye', { size: 15 })}看战场</button>
        <button class="icon-btn sm" data-act="read" aria-label="读题" title="读题">${icon('speaker', { size: 18 })}</button>
      </div></div>
    ${q.passage ? `<div class="passage storybook"><div class="passage-head"><span>${icon('book', { size: 14 })}阅读短文</span><button class="btn ghost sm" type="button" data-act="read">${icon('speaker', { size: 14 })}听示范朗读</button></div><div class="passage-body">${esc(q.passage)}</div></div>` : ''}
    <div class="q-main">${figureHtml(q)}<div class="stem">${esc(q.stem)}</div></div>
    ${body}`;
  bind(el, {
    read: () => readQuestion(),
    peek: () => setQuestionOpen(false),
    opt: (btn) => {
      if (btn.disabled) return;
      if (q.type === 'multi') toggleMulti(btn);
      else submit(Number(btn.dataset.i));
    },
    'multi-ok': () => submitMulti(),
    key: (btn) => pressKey(btn.dataset.k),
    ok: () => submitTyped(),
  });
}

// ---------------- 输入与提交 ----------------
function pressKey(k) {
  const b = ctx.battle;
  const q = b && b.q;
  if (!b || !q || q.type !== 'input' || b.locked) return;
  if (k === '⌫') b.typed = b.typed.slice(0, -1);
  else if (k === '.') {
    if (b.typed.includes('.') || b.typed.length >= 8) return;
    b.typed += b.typed === '' ? '0.' : '.';
  } else if (/^\d$/.test(k)) {
    if (b.typed.replace('.', '').length >= 8) return;
    if (b.typed === '0') b.typed = k;
    else b.typed += k;
  } else return;
  const d = document.getElementById('disp');
  if (d) {
    d.textContent = b.typed;
    d.classList.remove('wrong', 'right');
  }
}

function submitTyped() {
  const b = ctx.battle;
  if (!b || !b.q || b.locked) return;
  if (b.typed) submit(b.typed);
  else toast('先用数字键盘输入答案', 'warn');
}

function toggleMulti(btn) {
  const b = ctx.battle;
  const q = b && b.q;
  if (!b || !q || q.type !== 'multi' || b.locked || btn.disabled) return;
  const idx = Number(btn.dataset.i);
  b.multiSel = Array.isArray(b.multiSel) ? b.multiSel : [];
  const at = b.multiSel.indexOf(idx);
  if (at >= 0) {
    b.multiSel.splice(at, 1);
    btn.classList.remove('picked');
    btn.setAttribute('aria-pressed', 'false');
  } else {
    b.multiSel.push(idx);
    btn.classList.add('picked');
    btn.setAttribute('aria-pressed', 'true');
  }
  const ok = document.querySelector('#qbox [data-act="multi-ok"]');
  if (ok) ok.disabled = b.multiSel.length === 0;
}

function submitMulti() {
  const b = ctx.battle;
  const q = b && b.q;
  if (!b || !q || q.type !== 'multi' || b.locked) return;
  const sel = (b.multiSel || []).slice().sort((a, c) => a - c);
  if (!sel.length) {
    toast('先选出你认为正确的答案', 'warn');
    return;
  }
  submit(sel);
}

function lockInputs() {
  document.querySelectorAll('#qbox .opt, #qbox .key, #qbox .key-ok, #qbox [data-act="multi-ok"]').forEach((x) => {
    x.disabled = true;
  });
}

function unlockForRetry() {
  const b = ctx.battle;
  const q = b && b.q;
  if (!q) return;
  if (q.type === 'choice') {
    document.querySelectorAll('#qbox .opt').forEach((btn) => {
      if (!btn.classList.contains('wrong') && !btn.classList.contains('gone')) btn.disabled = false;
    });
  } else if (q.type === 'multi') {
    // 多选第一次答错:清空本次勾选,让孩子根据提示重新判断
    b.multiSel = [];
    document.querySelectorAll('#qbox .opt').forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove('wrong', 'right', 'picked');
      btn.setAttribute('aria-pressed', 'false');
    });
    const ok = document.querySelector('#qbox [data-act="multi-ok"]');
    if (ok) ok.disabled = true;
  } else {
    document.querySelectorAll('#qbox .key, #qbox .key-ok').forEach((x) => (x.disabled = false));
    const d = document.getElementById('disp');
    if (d) {
      d.classList.remove('wrong');
      d.textContent = '';
      d.classList.remove('right');
    }
    b.typed = '';
  }
}

function markOption(given, correct) {
  const b = ctx.battle;
  const q = b.q;
  if (q.type === 'multi') {
    const picked = (Array.isArray(given) ? given : String(given).split(',')).map(Number);
    const right = new Set((q.answers || []).map(Number));
    document.querySelectorAll('#qbox .opt').forEach((btn) => {
      const i = Number(btn.dataset.i);
      btn.classList.remove('wrong', 'right');
      btn.classList.remove('missed');
      if (picked.includes(i)) btn.classList.add(right.has(i) ? 'right' : 'wrong');
      else if (!correct && right.has(i)) btn.classList.add('missed');
    });
    return;
  }
  if (q.type !== 'choice') {
    const d = document.getElementById('disp');
    if (d) {
      d.classList.remove('wrong', 'right');
      d.classList.add(correct ? 'right' : 'wrong');
    }
    return;
  }
  const btn = document.querySelector(`.opt[data-i="${given}"]`);
  if (btn) btn.classList.add(correct ? 'right' : 'wrong');
}

async function submit(given, viaVoice = false) {
  const b = ctx.battle;
  if (!alive(b) || !b.q || b.locked) return;
  const q = b.q;
  const t = now();
  // 连点防护放在任何状态改动之前:这一下退回重答,不扣血、不给奖励
  if (C.registerFastAnswer(b, t)) {
    b.fastStreak = 0;
    b.qStart = now();
    sfx('bump');
    await talk(say(ctx.save, 'star', 'rapid', {}, t));
    toast('慢慢看清题目再选,刚才那下不算哦', 'warn');
    if (alive(b) && b.q === q) b.qStart = now();
    return;
  }
  clearTimeout(b.idleTimer);
  b.locked = true;
  b.viaVoice = !!viaVoice;
  const correct = E.checkAnswer(q, given);
  E.recordAnswer(ctx.save, { correct, attemptNo: C.attemptNoFor(b) }, t);
  markOption(given, correct);
  lockInputs();
  if (correct) await onCorrect(given, t);
  else await onWrong(given, t);
}

// ---------------- 答对:出招 ----------------
async function onCorrect(given, t) {
  const b = ctx.battle;
  const s = ctx.save;
  const q = b.q;
  const events = C.resolveCorrect(b, s, { viaVoice: b.viaVoice, now: t });
  const hit = b.lastHit;
  const m = C.activeMonster(b);
  const killed = events.includes('monster_defeated');

  // 1. 立即播放答对正向音效 + 英雄出招表情 + 收起题目弹窗全屏演出双边 3D 动作与特效
  const curMHit = C.activeMonster(b);
  const foeName = curMHit ? curMHit.name : '对手';
  const heroNm = E.heroNameOf(s);
  sfx(b.combo >= 3 && b.combo % 3 === 0 ? 'combo' : 'correct');
  showHeroMood(hit.weakHit ? 'crit' : b.combo >= 3 ? 'combo' : 'attack', hit.weakHit ? `${heroNm}：看穿弱点了！破防暴击！` : b.combo >= 3 ? `${heroNm}：${b.combo} 连击全开！` : `${heroNm}：看招！精准出击！`);
  setQuestionOpen(false);
  await playAttack(hit);
  if (!alive(b)) return;
  if (battle3D && battle3D.active) battle3D.setCombo(b.combo);
  if (killed && battle3D && battle3D.active) {
    battle3D.defeat();
    battle3D.victory();
  }
  if (killed) {
    sfx('mob_defeat');
    showBossMood('defeated', b.isBoss ? '好厉害的小守护者……这关算你赢啦!' : `${foeName}：呜哇，我服了，给你让路！`);
    showHeroMood('victory', `${heroNm}：耶！成功击退 ${foeName}！`);
  } else if (hit.weakHit) {
    sfx(b.isBoss ? 'boss_hurt' : 'mob_hurt');
    showBossMood('shock', `${foeName}：唔!你怎么看穿了我的弱点?!`);
  } else if (hit.armored) {
    sfx('boss_roar');
    showBossMood('shield', '哼!我的全力护甲挡住了一半威力!');
  } else if (b.combo >= 3) {
    sfx(b.isBoss ? 'boss_hurt' : 'mob_hurt');
    showBossMood('dizzy', `${foeName}：哎呀，${b.combo} 连击太快了，我都头晕啦！`);
  } else {
    sfx(b.isBoss ? 'boss_hurt' : 'mob_hurt');
    showBossMood('hurt', `${foeName}：哎哟！这一招真厉害！`);
  }
  renderFoe({ hit: !killed, defeated: killed });
  renderStatus();
  if (hit.weakHit && hit.armored) setCallout('弱点命中,但被 Boss 护甲减半', 'armor');
  else if (hit.weakHit) setCallout('弱点命中!伤害 ×2 · 太精准啦!', 'weak');
  else if (hit.armored) setCallout('Boss 护甲生效,提示后伤害减半', 'armor');
  else if (hit.affinity) setCallout(`学科共鸣! ${hit.affinity.name} 伤害 +15%`, 'good');
  else {
    const cheers = ['答对啦! 思路真清晰!', '太棒了! 漂亮的一击!', '真聪明! 继续保持!', '稳稳命中! 你越来越厉害啦!'];
    setCallout(b.combo >= 3 ? `${b.combo} 连击爆发! 超厉害!` : cheers[b.asked % cheers.length], 'good');
  }
  if (hit.chase) floatText('追光斩 +2 连击', 'combo', '#hero');
  if (hit.gold > 0) floatText(`+${hit.gold} 金币`, 'gold', '#hero');
  if (hit.affinity) floatText(hit.affinity.fxName || '学科共鸣!', 'combo', '#foe');

  // 2. 状态类事件逐条反馈
  if (events.includes('shield_gain')) {
    toast('护盾 +1', 'ok');
    sfx('shield');
  }
  if (events.includes('level_up')) toast(`升级啦!现在是 ${s.hero.level} 级`, 'ok');
  if (events.includes('heal')) floatText('+1 ♥', 'heal', '#hero');

  // 3. Boss 阶段切换:横幅 + 新弱点/护甲生效
  for (const phase of [2, 3]) {
    if (events.includes(`boss_phase_${phase}`)) {
      await playPhaseBanner(phase, b);
      if (!alive(b)) return;
      renderFoe({ enter: false });
      renderSkills();
    }
  }

  // 4. 错题回访反馈
  if (events.includes('review_defeated')) {
    sfx('combo');
    toast('永久赶走了这只怪!', 'ok');
  } else if (events.includes('review_progress')) {
    toast('打退了一步!下次回访再答对就能永久赶走它', 'ok');
  } else if (events.includes('review_early')) {
    toast(b.review ? '还没到回访时间,这次算练习,不改变回访进度' : '还没到回访时间,这次算练习');
  }

  // 5. 伙伴台词
  if (events.includes('review_defeated')) {
    await talk(say(s, 'star', 'defeated', {}, t));
  } else if (b.guess !== null && b.guess !== undefined) {
    await talk(say(s, 'star', 'guess_right', {}, t));
  } else if (b.combo >= 3 && b.combo % 3 === 0) {
    await talk(say(s, 'star', 'combo', { n: b.combo }, t));
  } else {
    await talk(say(s, 'star', 'correct', {}, t));
  }
  if (!alive(b)) return;

  // 6. 偶尔追问思路(不打断胜利/失败结算)
  const outcomeNow = C.battleOutcome(b);
  if (!killed && outcomeNow === 'ongoing' && C.attemptNoFor(b) === 1 && b.rng() < 0.16) {
    await askWhy();
    if (!alive(b)) return;
  }

  store();
  renderStatus();
  renderSkills();

  // 7. 击倒怪物 → 切到下一只或收尾
  if (killed) {
    sfx('defeat');
    await sleep(620);
    if (!alive(b)) return;
    const nextIdx = C.advanceMonster(b);
    if (nextIdx >= 0) {
      const nm = C.activeMonster(b);
      if (battle3D && battle3D.active && nm) battle3D.setMonster({ regionId: b.region.id, boss: !!nm.boss, monsterName: nm.name });
      if (nm) {
        sfx(nm.boss ? 'boss_roar' : 'mob_growl');
        showBossMood('taunt', `${nm.name}登场：吼呜！轮到我来考考你啦！`);
      }
      renderFoe({ enter: true });
      renderTurn();
      setCallout(`${m.name} 被击败了!`, 'good');
    }
  }
  await sleep(420);
  if (alive(b)) next();
}

async function playAttack(hit) {
  const b = ctx.battle;
  const hero = document.getElementById('hero');
  const arena = document.getElementById('arena');
  const fx = document.getElementById('fx');
  const weak = !!hit?.weakHit;
  sfx('slash');
  if (battle3D && battle3D.active) {
    const wp3 = E.equippedWeapon(ctx.save);
    battle3D.attack({ color: (wp3 && wp3.fxColor) || (b && b.region && b.region.color), crit: weak || !!(hit && hit.affinity) });
  }
  if (hero) {
    hero.classList.remove('attack', 'cast', 'hurt', 'block');
    void hero.offsetWidth;
    hero.classList.add('attack');
    clearTimeout(hero._atkTimer);
    hero._atkTimer = setTimeout(() => {
      if (hero.isConnected) hero.classList.remove('attack');
    }, 680);
  }
  // 把特效层定位到怪物身上(桌面和手机布局不同,实时按实际位置算)
  if (fx && arena) {
    const target = document.querySelector('.foe-art') || document.getElementById('foe');
    if (target) {
      const ar = arena.getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      fx.style.left = `${tr.left - ar.left + tr.width * 0.5}px`;
      fx.style.top = `${tr.top - ar.top + tr.height * 0.48}px`;
    }
  }
  await sleep(185);
  if (!alive(b)) return;
  // 实时 Canvas 体积刀光与物理火花粒子(精准命中 3D 怪物中心)
  if (battleVfx && arena) {
    const target = document.querySelector('.foe-art') || document.getElementById('foe');
    if (target) {
      const ar = arena.getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      const wp = E.equippedWeapon(ctx.save);
      const col = (wp && wp.fxColor) || (b && b.region && b.region.color) || '#ffd43b';
      battleVfx.slash(tr.left - ar.left + tr.width * 0.5, tr.top - ar.top + tr.height * 0.46, { col, crit: weak || !!(hit && hit.affinity) });
    }
  }
  if (fx) {
    const clsId = ctx.save.profile.classId || 'sword';
    const wp = E.equippedWeapon(ctx.save);
    if (wp && wp.fxColor) fx.style.setProperty('--wp-fx', wp.fxColor);
    else fx.style.removeProperty('--wp-fx');
    const slash = document.createElement('div');
    slash.className = `slash ${clsId} ${wp ? 'has-wp' : ''} ${weak ? 'crit' : ''}`;
    fx.appendChild(slash);
    const burst = document.createElement('div');
    burst.className = `impact ${clsId} ${weak ? 'crit' : ''}`;
    fx.appendChild(burst);
    let wave = null;
    if (weak || hit?.chase) {
      wave = document.createElement('div');
      wave.className = `shockwave ${clsId}`;
      fx.appendChild(wave);
    }
    const n = weak ? 14 : 8;
    for (let i = 0; i < n; i++) {
      const sp = document.createElement('i');
      sp.className = `hit-spark ${clsId}`;
      const a = (i / n) * Math.PI * 2 + 0.3;
      const r = 46 + (i % 3) * 20;
      sp.style.setProperty('--dx', `${Math.cos(a) * r}px`);
      sp.style.setProperty('--dy', `${Math.sin(a) * r}px`);
      sp.style.animationDelay = `${(i % 4) * 0.02}s`;
      fx.appendChild(sp);
    }
    setTimeout(() => {
      slash.remove();
      burst.remove();
      if (wave) wave.remove();
      fx.querySelectorAll('.hit-spark').forEach((x) => x.remove());
    }, 820);
  }
  if (arena) {
    arena.classList.remove('shake', 'shake-big');
    void arena.offsetWidth;
    arena.classList.add(weak ? 'shake-big' : 'shake');
  }
  sfx(weak ? 'crit' : 'hit');
  await sleep(60);
  if (!alive(b)) return;
  floatText(`-${hit?.dmg ?? 0}`, weak ? 'crit' : '', '#foe');
  const foeArt = document.querySelector('.foe-art');
  if (foeArt) {
    foeArt.classList.remove('hit');
    void foeArt.offsetWidth;
    foeArt.classList.add('hit');
  }
  await sleep(460);
}

async function playPhaseBanner(phase, b) {
  const info = C.BOSS_PHASE_INFO[phase];
  const el = document.getElementById('phaseBanner');
  sfx('boss_rage');
  sfx('phase');
  if (battle3D && battle3D.active) battle3D.bossPhaseChange(phase);
  showBossMood(phase >= 3 ? 'rage' : 'taunt', phase >= 3 ? '哼!全力护甲开启,可别大意了!' : '有点本事!双弱点星阵,展开!');
  if (el) {
    el.className = `phase-banner show p${phase}`;
    el.innerHTML = `<span>PHASE ${phase}</span><b>${esc(info.name)}</b><small>${esc(info.hint)}</small>`;
  }
  setCallout(`Boss 进入${info.name}`, 'phase');
  const arena = document.getElementById('arena');
  if (arena) {
    arena.classList.remove('phase-flash');
    void arena.offsetWidth;
    arena.classList.add('phase-flash');
  }
  floatText(`弱点:${b.weakAll.map((k) => kpName(k)).join(' / ')}`, 'phase', '#arena');
  await sleep(1250);
  if (el) el.classList.remove('show');
  await sleep(150);
}

async function askWhy() {
  const b = ctx.battle;
  if (!alive(b)) return;
  setQuestionOpen(true);
  await tutorSay(say(ctx.save, 'tutor', 'ask_why', {}, now()));
  if (!alive(b)) return;
  const el = document.getElementById('qbox');
  if (!el) return;
  el.insertAdjacentHTML('beforeend', `<div class="why"><span class="muted small">墨老师想知道:</span><button class="btn secondary sm" data-act="w1">我一步一步算出来的</button><button class="btn secondary sm" data-act="w2">我想起了学过的方法</button><button class="btn ghost sm" data-act="w3">我猜的</button></div>`);
  await new Promise((resolve) => {
    const done = (good) => {
      const w = el.querySelector('.why');
      if (w) w.remove();
      if (!alive(b)) return resolve();
      if (good) {
        b.insp = Math.min(100, b.insp + 5);
        floatText('+5 灵感', 'combo', '#hero');
        renderSkills();
        tutorSay(say(ctx.save, 'tutor', 'praise_process', {}, now())).then(resolve);
      } else {
        tutorSay(scriptLine('tutor', '嗯,猜对了也不错。下次我们一起把方法弄清楚,就不用靠运气啦。', 'encourage')).then(resolve);
      }
    };
    bind(el.querySelector('.why'), { w1: () => done(true), w2: () => done(true), w3: () => done(false) });
  });
}

// ---------------- 答错 ----------------
async function onWrong(given, t) {
  const b = ctx.battle;
  const s = ctx.save;
  const q = b.q;
  if (b.attempt === 1) {
    C.resolveFirstWrong(b, s);
    sfx(b.isBoss ? 'boss_roar' : 'mob_taunt');
    if (battle3D && battle3D.active) {
      battle3D.bossTaunt();
      battle3D.setCombo(b.combo);
    }
    const curMW = C.activeMonster(b);
    if (curMW) showBossMood('taunt', `${curMW.name}：嘻嘻，差一点点哦，再仔细想想！`);
    renderStatus();
    // 先说一句安抚,再由墨老师按错因追问
    if (b.guess !== null && b.guess !== undefined && Number(given) === b.guess) await talk(say(s, 'star', 'guess_wrong_agree', {}, t));
    else await talk(say(s, 'star', 'wrong_first', {}, t));
    if (!alive(b)) return;
    const mis = E.misconceptionFor(q, given);
    await tutorSay(compose('tutor', 'wrong_first', `${mis ? mis + '。' : ''}${q.hints[0]}`));
    if (!alive(b)) return;
    if (detectMood(b) === 'frustrated') await onFrustrated();
    if (!alive(b)) return;
    b.locked = false;
    b.qStart = now();
    unlockForRetry();
    renderSkills();
    return;
  }

  // 第二次仍答错:收起弹窗全屏演出怪物反击/护盾格挡 → 再弹出分步讲解与“我明白了”
  const res = C.resolveSecondWrong(b, s, { given, now: t });
  if (battle3D && battle3D.active) battle3D.setCombo(b.combo);
  setQuestionOpen(false);
  await playEnemyAttack(res.block);
  if (!alive(b)) return;
  if (res.block === 'shield' || res.block === 'guard') {
    showHeroMood('block', `${E.heroNameOf(s)}：护盾完美挡住了！再仔细看一遍思路！`);
  } else {
    showHeroMood('hurt', `${E.heroNameOf(s)}：没关系，看懂讲解我马上反击回来！`);
  }
  setQuestionOpen(true);
  renderStatus();
  showAnswer();
  renderSkills();
  store();
  const m = res.monster;
  if (res.events.includes('guarded')) toast('坚守生效:这次没有掉血', 'ok');
  else if (res.events.includes('blocked')) toast('护盾挡住了这一下', 'ok');
  if (m.boss) toast('Boss 反击了!这道题已记入名册', 'warn');
  await tutorSay(compose('tutor', 'wrong_second', `${q.hints[1]}${q.hints[2]}`));
  if (!alive(b)) return;
  if (!m.boss) {
    sfx('mob_flee');
    showBossMood('flee', `${m.name}：溜啦溜啦！改天我还会回来考你的！`);
    if (battle3D && battle3D.active) battle3D.flee();
    renderFoe({ fled: true });
    if (!b.review) await talk(say(s, 'star', 'flee', {}, t));
    else await talk(scriptLine('star', b.reviewOutcome === 'failed' ? '这次又没认出它……我把它记好了,过几天再来。' : '它又溜走了,下次再来。', 'worry'));
  }
  if (!alive(b)) return;
  if (detectMood(b) === 'frustrated' && C.battleOutcome(b) === 'ongoing') await onFrustrated();
  if (!alive(b)) return;
  const el = document.getElementById('qbox');
  if (!el) return;
  el.insertAdjacentHTML(
    'beforeend',
    `<div class="why why-actions"><span class="muted small">${
      q.wrongKey ? (res.events.includes('review_reset') ? '回访进度重置了,过几天它还会回来。' : '还没到回访时间,这次只算练习。') : '这只怪已经记进逃跑名册,过几天会换个样子回来。'
    }</span><button class="btn primary" data-act="go">我明白了,继续</button><button class="btn ghost" data-act="again">${icon('refresh', { size: 16 })}再讲一遍</button></div>`,
  );
  bind(el.querySelector('.why-actions'), {
    go: () => {
      if (!alive(b)) return;
      if (!m.boss && m.fled) {
        const nextIdx = C.advanceMonster(b);
        if (nextIdx >= 0) {
          const nm = C.activeMonster(b);
          if (battle3D && battle3D.active && nm) battle3D.setMonster({ regionId: b.region.id, boss: !!nm.boss, monsterName: nm.name });
          if (nm) showBossMood('taunt', `${nm.name}登场：下一位挑战者来啦！`);
          renderFoe({ enter: true });
          renderTurn();
        }
      }
      next();
    },
    again: () => {
      if (alive(b)) tutorSay(scriptLine('tutor', `${q.hints[0]}${q.hints[1]}${q.hints[2]}`, 'think'));
    },
  });
}

// 怪物反击:Boss 或逃跑前挥出一击;护盾/坚守格挡时英雄不受伤
async function playEnemyAttack(block) {
  const b = ctx.battle;
  const arena = document.getElementById('arena');
  const foeArt = document.querySelector('.foe-art');
  const hero = document.getElementById('hero');
  if (block === 'hurt') sfx(b && b.isBoss ? 'boss_roar' : 'mob_growl');
  else sfx('block');
  if (battle3D && battle3D.active) battle3D.enemyAttack({ blocked: block !== 'hurt' });
  const atkMob = b && C.activeMonster(b);
  if (atkMob) {
    showBossMood(block === 'hurt' ? 'taunt' : 'shock', block === 'hurt' ? `${atkMob.name}：接我这招！看你能不能稳住！` : `${atkMob.name}：什么？！居然被护盾完全挡下了！`);
  }
  if (foeArt) {
    foeArt.classList.remove('lash');
    void foeArt.offsetWidth;
    foeArt.classList.add('lash');
  }
  await sleep(230);
  if (!alive(b)) return;
  if (block === 'hurt') {
    sfx('hurt');
    if (battleVfx && arena && hero) {
      const ar = arena.getBoundingClientRect();
      const hr = hero.getBoundingClientRect();
      battleVfx.enemyHit(hr.left - ar.left + hr.width * 0.5, hr.top - ar.top + hr.height * 0.45);
    }
    if (hero) {
      hero.classList.remove('hurt', 'block');
      void hero.offsetWidth;
      hero.classList.add('hurt');
    }
    if (arena) {
      arena.classList.remove('hurt-flash');
      void arena.offsetWidth;
      arena.classList.add('hurt-flash');
    }
    floatText('-1 ♥', 'hurt', '#hero');
  } else {
    sfx('block');
    if (battleVfx && arena && hero) {
      const ar = arena.getBoundingClientRect();
      const hr = hero.getBoundingClientRect();
      battleVfx.shield(hr.left - ar.left + hr.width * 0.5, hr.top - ar.top + hr.height * 0.48);
    }
    if (hero) {
      hero.classList.remove('hurt', 'block');
      void hero.offsetWidth;
      hero.classList.add('block');
    }
    floatText(block === 'guard' ? '坚守!' : '格挡!', 'block', '#hero');
    setCallout(block === 'guard' ? '坚守生效,这次不掉血' : '护盾抵消了这次攻击', 'block');
  }
  await sleep(block === 'hurt' ? 520 : 600);
  if (hero && alive(b)) hero.classList.remove('hurt', 'block');
}

async function onFrustrated() {
  const b = ctx.battle;
  b.offset = Math.max(-2, b.offset - 1);
  await talk(say(ctx.save, 'star', 'frustrated', {}, now()));
  if (!alive(b)) return;
  await tutorSay(say(ctx.save, 'tutor', 'frustrated', {}, now()));
}

function showAnswer() {
  const b = ctx.battle;
  const q = b.q;
  if (q.type === 'multi') {
    const right = new Set((q.answers || []).map(Number));
    document.querySelectorAll('.opt').forEach((x) => {
      x.disabled = true;
      x.classList.remove('wrong', 'picked');
      if (right.has(Number(x.dataset.i))) x.classList.add('right');
    });
    const ok = document.querySelector('#qbox [data-act="multi-ok"]');
    if (ok) ok.disabled = true;
    return;
  }
  if (q.type === 'choice') {
    const btn = document.querySelector(`.opt[data-i="${q.answer}"]`);
    if (btn) {
      btn.classList.remove('wrong', 'gone');
      btn.classList.add('right');
    }
    document.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
  } else {
    const d = document.getElementById('disp');
    if (d) {
      d.classList.remove('wrong');
      d.classList.add('right');
      d.innerHTML = `<span class="ans-label">正确答案</span><b>${esc(q.answer)}</b>`;
    }
    document.querySelectorAll('.key, .key-ok').forEach((x) => (x.disabled = true));
  }
}

// ---------------- 战斗技能 ----------------
async function useHelp() {
  const b = ctx.battle;
  if (!alive(b) || b.helpLeft <= 0 || b.locked || !b.q) return;
  b.helpLeft -= 1;
  b.helped = true;
  renderSkills();
  sfx('sparkle');
  await talk(scriptLine('star', `嗯……我想想哦。${b.q.hints[0]}`, 'think'));
}

function useEliminate() {
  const b = ctx.battle;
  const q = b.q;
  if (!alive(b) || !q || q.type !== 'choice' || b.insp < 40 || b.locked || b.eliminated) return;
  b.insp -= 40;
  b.helped = true;
  b.usedHelp = true;
  b.eliminated = true;
  sfx('magic');
  const candidates = [...document.querySelectorAll('.opt')].filter((btn) => Number(btn.dataset.i) !== q.answer && !btn.disabled && !btn.classList.contains('gone'));
  const kill = candidates[Math.floor(b.rng() * candidates.length)];
  if (kill) {
    kill.disabled = true;
    kill.classList.add('gone');
  }
  setCallout('灵光一闪:排除一个错误选项', 'good');
  renderSkills();
}

function useClassSkill() {
  const b = ctx.battle;
  if (!alive(b) || b.locked || !b.q) return;
  const cls = E.CLASSES[ctx.save.profile.classId];
  const sid = cls.skill.id;
  if (b.insp < cls.skill.cost || b.classSkillOn === sid) return;
  if (sid === 'review' || sid === 'harmony') {
    if (b.hearts >= b.maxHearts) return toast('生命已经是满的啦', 'warn');
    b.insp -= cls.skill.cost;
    b.hearts = Math.min(b.maxHearts, b.hearts + 1);
    if (sid === 'harmony') b.insp = Math.min(100, b.insp + 15);
    sfx('heal');
    if (battle3D && battle3D.active) battle3D.heal();
    showHeroMood('heal', `${E.heroNameOf(ctx.save)}：状态满满，继续前进！`);
    const arena = document.getElementById('arena');
    const hero = document.getElementById('hero');
    if (battleVfx && arena && hero) {
      const ar = arena.getBoundingClientRect();
      const hr = hero.getBoundingClientRect();
      battleVfx.heal(hr.left - ar.left + hr.width * 0.5, hr.top - ar.top + hr.height * 0.52);
    }
    floatText(sid === 'harmony' ? '+1 ♥ +15灵感' : '+1 ♥', 'heal', '#hero');
    toast(sid === 'harmony' ? '妙音和鸣:回复 1 颗心并 +15 灵感' : '复盘:回复 1 颗心', 'ok');
  } else {
    b.insp -= cls.skill.cost;
    b.classSkillOn = sid;
    sfx('charge');
    if (battle3D && battle3D.active) battle3D.castSkill(E.heroAuraColor(ctx.save));
    showHeroMood('skill', `${E.heroNameOf(ctx.save)}：${cls.skill.name}，蓄力觉醒！`);
    if (sid === 'insight' && b.q && b.q.type === 'choice' && !b.eliminated) {
      b.eliminated = true;
      const candidates = [...document.querySelectorAll('.opt')].filter((btn) => Number(btn.dataset.i) !== b.q.answer && !btn.disabled && !btn.classList.contains('gone'));
      const kill = candidates[Math.floor(b.rng() * candidates.length)];
      if (kill) {
        kill.disabled = true;
        kill.classList.add('gone');
      }
    }
    setCallout(`${cls.skill.name}已蓄势!`, 'good');
    toast(`${cls.skill.name}:准备好啦`, 'ok');
  }
  renderStatus();
  renderSkills();
}

// ---------------- 结算 ----------------
function finish(outcome, { retreated = false, timedOut = false } = {}) {
  destroyBattleVfx();
  const b = ctx.battle;
  if (!b) return;
  clearTimeout(b.idleTimer);
  if (micCleanup) micCleanup();
  closeModal();
  const s = ctx.save;
  const t = now();
  const stats = C.battleStats(b);
  const cleared = outcome === 'won';
  const reason = C.resultReason(b, outcome, { retreated, timedOut });
  const res = {
    cleared,
    outcome,
    reason,
    retreated: !!retreated,
    timedOut: !!timedOut,
    reviewOutcome: b.review ? b.reviewOutcome : null,
    stats,
    gold: b.gold,
    exp: b.exp,
    stars: 0,
    newStars: 0,
    tickets: 0,
    goals: [],
    levelUps: b.levelUps,
    firstTryRate: undefined,
  };
  if (!b.review) {
    const answered = Math.max(1, b.asked);
    res.firstTryRate = Math.round((b.firstTry / answered) * 100);
    res.stars = E.calcStars({ cleared, firstTryRate: b.firstTry / answered, usedHelp: b.usedHelp, isBoss: b.isBoss });
    const rec = s.stages[b.stage.id] || { stars: 0, clears: 0, fails: 0 };
    if (cleared) {
      res.newStars = Math.max(0, res.stars - rec.stars);
      const firstClear = rec.clears === 0;
      if (firstClear || res.newStars) {
        const bonus = (firstClear ? 5 : 0) + 2 * res.newStars + (b.isBoss && firstClear ? 15 : 0);
        res.gold += E.addGold(s, bonus, b.isBoss && firstClear ? 'Boss 首次通关' : '关卡通关', t);
      } else {
        res.gold += E.addGold(s, 2, '关卡巩固通关', t);
      }
      if (b.isBoss && firstClear) {
        E.addCurrency(s, 'tickets', 2, 'Boss 首次通关', t);
        res.tickets += 2;
      }
      rec.clears += 1;
      rec.fails = 0;
      rec.stars = Math.max(rec.stars, res.stars);
      s.stages[b.stage.id] = rec;
      E.ensureDaily(s, t);
      s.daily.stagesCleared += 1;
      E.dayRecord(s, t).stages += 1;
      if (res.stars === 3) s.daily.threeStars += 1;
      s.companion.bondPts += 1;
    } else if (!retreated && !timedOut) {
      // 没打过:记一次失败,下次开局先降一星起步
      rec.fails = (rec.fails || 0) + 1;
      s.stages[b.stage.id] = rec;
    }
  }
  const beforeTickets = s.wallet.tickets;
  res.goals = E.settleGoals(s, t);
  res.tickets += s.wallet.tickets - beforeTickets;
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
  sfx(cleared ? 'victory' : 'lose');
  go('result', res, b);
}

// ---------------- 键盘操作 ----------------
function onKeyDown(e) {
  if (ctx.screen !== 'battle') return;
  const b = ctx.battle;
  if (!b || !b.q || b.locked || e.repeat) return;
  if (document.getElementById('battleRoot')?.dataset.qOpen !== 'true') return;
  if (document.querySelector('.modal-mask')) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const q = b.q;
  if (q.type === 'choice' || q.type === 'multi') {
    const map = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };
    if (q.type === 'multi' && e.key === 'Enter') {
      e.preventDefault();
      submitMulti();
      return;
    }
    const idx = map[String(e.key).toLowerCase()];
    if (idx === undefined) return;
    const btn = document.querySelector(`.opt[data-i="${idx}"]`);
    if (btn && !btn.disabled) {
      e.preventDefault();
      if (q.type === 'multi') toggleMulti(btn);
      else submit(idx);
    }
    return;
  }
  if (/^[0-9.]$/.test(e.key)) {
    e.preventDefault();
    pressKey(e.key);
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    pressKey('⌫');
  } else if (e.key === 'Enter') {
    e.preventDefault();
    submitTyped();
  }
}
window.addEventListener('keydown', onKeyDown);

register('battle', (stageId, reviewEntry) => start(stageId, reviewEntry));
