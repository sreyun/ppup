// 界面与流程:首次进入、主城、战斗、结算、逃跑名册、商城、和小星聊天、家长端、时长控制。
import { gradeContent, findStage, kpName, SUPPORTED_GRADES } from './content/index.js';
import * as E from './engine.js';
import { say, openingLine, chatReply, detectMood, rememberSession, logDialogue, CHARACTERS } from './companion.js';
import { speak, stopSpeaking, setVoiceEnabled, recognitionSupported, createListener, speechSupported } from './voice.js';
import { matchVoice } from './voicematch.js';
import { portrait, monsterSvg } from './art.js';
import { loadSave, persist, wipeSave, hashPin } from './state.js';
import { makeRng, newSeed, dayKey } from './util.js';

const MINUTE_MS = 60 * 1000;

const app = document.getElementById('app');
let save = loadSave(Date.now());
let battle = null;
let session = { start: Date.now(), lastTick: Date.now(), activeMs: 0, sinceBreak: 0, timeUp: false, closed: false };
let chatRound = 0;

// ---------------- 小工具 ----------------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const now = () => Date.now();
const band = () => (save && save.profile.grade <= 2 ? 'low' : 'high');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function mount(html, handlers = {}) {
  app.innerHTML = html;
  bind(app, handlers);
}

function bind(root, handlers) {
  root.querySelectorAll('[data-act]').forEach((el) => {
    const name = el.dataset.act;
    const evt = el.dataset.evt || 'click';
    if (handlers[name]) el.addEventListener(evt, (e) => handlers[name](el, e));
  });
}

function store() {
  if (save) persist(save);
}

// 角色说一句:显示在对话气泡里,并用该角色的声线朗读
function talk(line, { target = '#talk', speakIt = true } = {}) {
  if (!line) return Promise.resolve();
  const box = document.querySelector(target);
  if (box) {
    const ch = CHARACTERS[line.role];
    box.innerHTML = `<div class="bubble ${line.role}"><div class="who">${esc(ch ? ch.name : '')}</div><div class="text">${esc(line.text)}</div></div>`;
    const face = document.querySelector(`[data-face="${line.role}"]`);
    if (face) face.innerHTML = portrait(line.role, line.emotion);
  }
  if (!speakIt || !save || !save.settings.voice) return Promise.resolve();
  return speak(line.text, { role: line.role, band: band() });
}

// 台词库的开头一句 + 本题的具体讲解,合成一句话记录和朗读
function compose(role, scene, extra) {
  const l = say(save, role, scene, {}, now());
  save.dialogueLog.pop();
  return scriptLine(role, `${l.text}${extra}`, l.emotion);
}

function scriptLine(role, text, emotion = 'encourage') {
  if (save) logDialogue(save, role, text, 'script', now());
  return { role, text, emotion };
}

function toast(text) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

function modal(html, handlers = {}) {
  closeModal();
  const m = document.createElement('div');
  m.className = 'modal-mask';
  m.innerHTML = `<div class="modal">${html}</div>`;
  document.body.appendChild(m);
  bind(m, { close: closeModal, ...handlers });
  return m;
}

function closeModal() {
  document.querySelectorAll('.modal-mask').forEach((m) => m.remove());
}

// ---------------- 时长控制 ----------------
function inWindow(t) {
  const h = new Date(t).getHours();
  return h >= save.settings.windowStart && h < save.settings.windowEnd;
}

function tick() {
  if (!save || document.hidden) {
    session.lastTick = now();
    return;
  }
  const t = now();
  const dt = Math.min(t - session.lastTick, 60 * 1000);
  session.lastTick = t;
  session.activeMs += dt;
  session.sinceBreak += dt;
  E.ensureDaily(save, t);
  save.daily.minutes += dt / MINUTE_MS;
  store();
  const sessionMin = session.activeMs / MINUTE_MS;
  if (!session.timeUp && (sessionMin >= save.settings.sessionMinutes || save.daily.minutes >= save.settings.dailyMinutes)) {
    session.timeUp = true;
    if (!battle) showClosing('time');
  }
  if (session.sinceBreak >= 15 * MINUTE_MS && !session.timeUp) {
    session.sinceBreak = 0;
    eyeBreak();
  }
}

function eyeBreak() {
  const line = say(save, 'star', 'eye_break', {}, now());
  let left = 20;
  const m = modal(`<div class="center"><div class="face-big" data-face="star">${portrait('star', 'happy')}</div><p class="big">${esc(line.text)}</p><p class="count" id="eb">${left}</p></div>`);
  talk(line, { target: '#none' });
  const timer = setInterval(() => {
    left -= 1;
    const el = m.querySelector('#eb');
    if (el) el.textContent = left;
    if (left <= 0) {
      clearInterval(timer);
      closeModal();
    }
  }, 1000);
}

// ---------------- 首次进入 ----------------
const ADJ = ['勇敢的', '聪明的', '快乐的', '闪亮的', '认真的', '机灵的'];
const NOUN = ['小鹿', '海豚', '星星', '小虎', '熊猫', '小鹰'];
const FAVS = ['小狗', '小猫', '熊猫', '恐龙', '兔子', '海豚', '足球', '画画'];
let onboard = {};

function startOnboarding() {
  onboard = { step: 0, adj: ADJ[0], noun: NOUN[0] };
  renderOnboarding();
}

function renderOnboarding() {
  const s = onboard.step;
  if (s === 0) {
    mount(
      `<div class="page narrow">
        <h1>星光秘境</h1>
        <p class="sub">小学闯关学习 · 一期体验版</p>
        <div class="card">
          <h2>家长确认</h2>
          <p>这是一款免费的学习产品:孩子通过答题闯关,导师和伙伴是由程序扮演的游戏角色。</p>
          <ul class="list">
            <li>体验版的全部数据只保存在这台设备的浏览器里,不上传。</li>
            <li>默认每节 15 至 25 分钟、每天 30 至 45 分钟,可在家长端调整。</li>
            <li>没有充值和内购,没有广告,玩家之间不能自由聊天。</li>
            <li>语音对话需要使用麦克风,只在按住按钮时收音。</li>
          </ul>
          <label>设置 4 位家长密码(进入家长端时使用)</label>
          <input id="pin1" inputmode="numeric" maxlength="4" type="password" placeholder="4 位数字">
          <input id="pin2" inputmode="numeric" maxlength="4" type="password" placeholder="再输入一次">
          <label class="check"><input type="checkbox" id="agree"> 我是孩子的监护人,同意孩子使用</label>
          <button class="primary" data-act="next">确认并继续</button>
        </div>
      </div>`,
      {
        next: async () => {
          const p1 = document.getElementById('pin1').value.trim();
          const p2 = document.getElementById('pin2').value.trim();
          if (!/^\d{4}$/.test(p1)) return toast('请设置 4 位数字密码');
          if (p1 !== p2) return toast('两次输入的密码不一样');
          if (!document.getElementById('agree').checked) return toast('请先勾选同意');
          onboard.pinHash = await hashPin(p1);
          onboard.step = 1;
          renderOnboarding();
        },
      },
    );
  } else if (s === 1) {
    mount(
      `<div class="page narrow">
        <h1>选择年级</h1>
        <p class="sub">体验版开放二年级和五年级(上学期),切换年级需要家长密码。</p>
        <div class="grid2">
          ${SUPPORTED_GRADES.map((g) => `<button class="tile" data-act="grade" data-g="${g}"><span class="tile-big">${gradeContent(g).label}</span><span>上学期 · 语文 数学 英语 古诗词</span></button>`).join('')}
        </div>
      </div>`,
      {
        grade: (el) => {
          onboard.grade = Number(el.dataset.g);
          onboard.step = 2;
          renderOnboarding();
        },
      },
    );
  } else if (s === 2) {
    const tmp = { profile: { nickname: '小守护者', grade: onboard.grade }, companion: { usedLines: {} }, dialogueLog: [] };
    const intro = say(tmp, 'tutor', 'greet_first', {}, now());
    mount(
      `<div class="page narrow">
        <div class="meet">
          <div class="meet-one"><div class="face-big" data-face="tutor">${portrait('tutor', 'happy')}</div><b>墨老师</b><span>导师 · 约 26 岁</span></div>
          <div class="meet-one"><div class="face-big" data-face="star">${portrait('star', 'happy')}</div><b>小星</b><span>伙伴 · 和你同龄</span></div>
        </div>
        <div id="talk" class="talk"></div>
        <p class="note">人物为占位立绘,正式版为 3D 写实模型;声音为浏览器合成语音。</p>
        <button class="primary" data-act="next">你好!</button>
      </div>`,
      {
        next: () => {
          stopSpeaking();
          onboard.step = 3;
          renderOnboarding();
        },
      },
    );
    talk(intro).then(() => {
      const l = scriptLine('star', onboard.grade <= 2 ? '我是小星!以后我们一起打怪,我帮你读题!' : '我是小星。以后打怪我罩着你,题我帮你念。', 'playful');
      return talk(l);
    });
  } else if (s === 3) {
    mount(
      `<div class="page narrow">
        <h1>给自己起个名字</h1>
        <p class="sub">名字由词语组合而成,不用填写真实姓名。</p>
        <div class="pick-row">${ADJ.map((a) => `<button class="chip ${a === onboard.adj ? 'on' : ''}" data-act="adj" data-v="${a}">${a}</button>`).join('')}</div>
        <div class="pick-row">${NOUN.map((n) => `<button class="chip ${n === onboard.noun ? 'on' : ''}" data-act="noun" data-v="${n}">${n}</button>`).join('')}</div>
        <p class="big center">${esc(onboard.adj + onboard.noun)}</p>
        <button class="primary" data-act="next">就叫这个</button>
      </div>`,
      {
        adj: (el) => {
          onboard.adj = el.dataset.v;
          renderOnboarding();
        },
        noun: (el) => {
          onboard.noun = el.dataset.v;
          renderOnboarding();
        },
        next: () => {
          onboard.step = 4;
          renderOnboarding();
        },
      },
    );
  } else if (s === 4) {
    mount(
      `<div class="page narrow">
        <div class="row-face"><div class="face" data-face="star">${portrait('star', 'think')}</div><div id="talk" class="talk"></div></div>
        <div class="pick-row">${FAVS.map((f) => `<button class="chip" data-act="fav" data-v="${f}">${f}</button>`).join('')}</div>
        <button class="ghost" data-act="skip">先不告诉你</button>
      </div>`,
      {
        fav: (el) => {
          onboard.favorite = el.dataset.v;
          onboard.step = 5;
          renderOnboarding();
        },
        skip: () => {
          onboard.favorite = '';
          onboard.step = 5;
          renderOnboarding();
        },
      },
    );
    talk(scriptLine('star', `${onboard.adj}${onboard.noun},你最喜欢什么呀?我想记住。`, 'playful'));
  } else if (s === 5) {
    mount(
      `<div class="page">
        <h1>选择你的职业</h1>
        <p class="sub">职业只改变“怎么赢”,三种职业一样强。每天可以免费换一次。</p>
        <div class="grid3">
          ${Object.values(E.CLASSES)
            .map(
              (c) => `<button class="tile class-tile" data-act="cls" data-c="${c.id}">
              <div class="face">${portrait(c.id, 'proud')}</div>
              <span class="tile-big">${c.name}</span><span class="muted">${c.hero} · 适合${c.style}</span>
              <span class="small">${c.passive}</span><span class="small">招牌技能:${c.skill.name}(${c.skill.desc})</span>
            </button>`,
            )
            .join('')}
        </div>
      </div>`,
      {
        cls: (el) => {
          const t = now();
          save = E.createSave({ grade: onboard.grade, nickname: onboard.adj + onboard.noun, classId: el.dataset.c, favorite: onboard.favorite, pinHash: onboard.pinHash, now: t });
          E.ensureDaily(save, t);
          store();
          renderHub(true);
        },
      },
    );
  }
}

// ---------------- 主城 ----------------
function topBar() {
  const h = save.hero;
  const pct = Math.round((h.exp / E.expToNext(h.level)) * 100);
  const cls = E.CLASSES[save.profile.classId];
  return `<header class="top">
    <div class="me"><div class="face-sm">${portrait(save.profile.classId, 'happy', { skinColor: skinColor() })}</div>
      <div><b>${esc(save.profile.nickname)}</b><span class="muted"> ${gradeContent(save.profile.grade).label} · ${cls.name} Lv.${h.level}</span>
      <div class="bar"><i style="width:${pct}%"></i></div></div></div>
    <div class="money"><span title="金币">金币 ${save.wallet.gold}</span><span title="星愿券">星愿券 ${save.wallet.tickets}</span>
      <button class="icon" data-act="voice" title="声音开关">${save.settings.voice ? '声音:开' : '声音:关'}</button></div>
  </header>`;
}

function skinColor() {
  const it = E.ITEMS.find((i) => i.id === save.equipped.skin);
  return it ? it.color : undefined;
}

const commonHandlers = {
  voice: (el) => {
    save.settings.voice = !save.settings.voice;
    setVoiceEnabled(save.settings.voice);
    store();
    el.textContent = save.settings.voice ? '声音:开' : '声音:关';
  },
};

let rerender = () => renderHub();

function stageUnlocked(region, idx) {
  if (idx === 0) return true;
  const prev = region.stages[idx - 1];
  return (save.stages[prev.id] && save.stages[prev.id].stars > 0) || save.settings.demoDue;
}

function renderHub(first = false) {
  rerender = () => renderHub();
  battle = null;
  document.body.classList.toggle('band-low', band() === 'low');
  const t = now();
  E.ensureDaily(save, t);
  if (!inWindow(t)) return showClosing('window');
  if (session.timeUp) return showClosing('time');
  const d = save.daily;
  const content = gradeContent(save.profile.grade);
  const due = E.dueWrongs(save, t, save.profile.grade).length;
  const goals = d.goals
    .map((g) => {
      const p = E.goalProgress(save, g);
      const ok = d.goalRewarded.includes(g.id);
      return `<li class="${ok ? 'done' : ''}"><span>${esc(g.text)}</span><span>${p}/${g.target}</span></li>`;
    })
    .join('');
  const choose = d.chosenGoal
    ? ''
    : `<div class="choose-goal"><span>第三个目标你来选:</span>${E.CHOOSABLE_GOALS.map((g) => `<button class="chip" data-act="goal" data-g="${g.id}">${esc(g.text)}</button>`).join('')}</div>`;
  const regions = content.REGIONS.map(
    (r) => `<section class="region" style="--rc:${r.color}">
      <h3>${esc(r.name)} <span class="muted">${esc(r.subject)} · ${esc(r.chapter)}</span></h3>
      <div class="stages">${r.stages
        .map((st, i) => {
          const rec = save.stages[st.id];
          const open = stageUnlocked(r, i);
          const stars = rec ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : '☆☆☆';
          return `<button class="stage ${st.boss ? 'boss' : ''} ${open ? '' : 'locked'}" ${open ? `data-act="stage" data-s="${st.id}"` : 'disabled'}>
            <span>${esc(st.name)}</span><span class="stars">${open ? stars : '未解锁'}</span></button>`;
        })
        .join('')}</div></section>`,
  ).join('');
  mount(
    `${topBar()}
    <main class="hub">
      <div class="hub-side">
        <div class="row-face"><div class="face" data-face="tutor">${portrait('tutor', 'happy')}</div><div id="talk" class="talk"></div></div>
        <div class="card goals"><h3>今日三个小目标</h3><ul>${goals}</ul>${choose}</div>
        <div class="hub-btns">
          <button data-act="wrong">逃跑名册${due ? `<em>${due}</em>` : ''}</button>
          <button data-act="shop">商城</button>
          <button data-act="chat" ${save.settings.voiceChat ? '' : 'disabled'}>和小星聊聊</button>
          <button data-act="parent">家长</button>
          <button data-act="finish">今天到这里</button>
        </div>
      </div>
      <div class="hub-main">${regions}</div>
    </main>`,
    {
      ...commonHandlers,
      stage: (el) => startBattle(el.dataset.s),
      goal: (el) => {
        E.chooseGoal(save, el.dataset.g);
        store();
        renderHub();
      },
      wrong: () => renderWrongBook(),
      shop: () => renderShop(),
      chat: () => renderChat(),
      parent: () => parentGate(renderParent),
      finish: () => showClosing('self'),
    },
  );
  if (first || !session.greeted) {
    session.greeted = true;
    const line = openingLine(save, t);
    store();
    talk(line);
  }
}

// ---------------- 战斗 ----------------
function startBattle(stageId, reviewEntry) {
  const t = now();
  const rng = makeRng(newSeed());
  let stageInfo;
  if (reviewEntry) {
    stageInfo = { region: { name: '逃跑名册', color: '#888' }, stage: { id: 'review', name: '老对手回来了', kps: [reviewEntry.kp], monsters: ['逃跑的怪'] } };
  } else {
    stageInfo = findStage(save.profile.grade, stageId);
  }
  const { stage, region } = stageInfo;
  const isBoss = !!stage.boss;
  const monsters = reviewEntry
    ? [{ name: '逃跑的怪', hp: 1, max: 1 }]
    : isBoss
      ? [{ name: stage.boss, hp: E.MONSTER_HP.boss, max: E.MONSTER_HP.boss, boss: true }]
      : stage.monsters.map((n) => ({ name: n, hp: E.MONSTER_HP.normal, max: E.MONSTER_HP.normal }));
  const weak = isBoss
    ? stage.kps
        .map((k) => ({ k, s: E.getMastery(save, k).score }))
        .sort((a, b) => a.s - b.s)
        .slice(0, 2)
        .map((x) => x.k)
    : [];
  battle = {
    stage,
    region,
    isBoss,
    review: reviewEntry || null,
    rng,
    plan: reviewEntry ? [{ source: 'wrong', kp: reviewEntry.kp, wrongKey: reviewEntry.key }] : E.buildPlan(save, stage, rng, t, isBoss ? 16 : 10),
    idx: 0,
    monsters,
    mIdx: 0,
    hearts: E.BASE_HEARTS,
    shield: save.profile.classId === 'shield' ? 1 : 0,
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
    defeatedWrong: 0,
    weak,
    guessDone: false,
    voiceFails: 0,
  };
  for (const k of new Set(stage.kps)) battle.before[k] = E.getMastery(save, k).score;
  renderBattleFrame();
  const open = isBoss ? say(save, 'tutor', 'boss_intro', { kp: kpName(save.profile.grade, weak[0] || stage.kps[0]) }, t) : reviewEntry ? say(save, 'tutor', 'review_intro', {}, t) : say(save, 'star', 'battle_start', {}, t);
  talk(open).then(() => nextQuestion());
}

function renderBattleFrame() {
  rerender = () => renderBattleFrame();
  const b = battle;
  mount(
    `${topBar()}
    <main class="battle" style="--rc:${b.region.color}">
      <div class="battle-head"><span>${esc(b.region.name)} · ${esc(b.stage.name)}</span><button class="ghost small-btn" data-act="quit">撤退</button></div>
      <div class="arena">
        <div class="side left"><div class="face" data-face="star">${portrait('star', 'happy')}</div><div class="name">小星</div></div>
        <div class="foe" id="foe"></div>
        <div class="side right"><div class="face" data-face="tutor">${portrait('tutor', 'think')}</div><div class="name">墨老师</div></div>
      </div>
      <div class="status" id="status"></div>
      <div id="talk" class="talk"></div>
      <div class="qbox" id="qbox"></div>
      <div class="skills" id="skills"></div>
    </main>`,
    {
      ...commonHandlers,
      quit: () => {
        modal(`<p>要撤退回主城吗?已经得到的经验和金币会保留。</p><div class="btns"><button data-act="close">继续战斗</button><button class="primary" data-act="yes">撤退</button></div>`, {
          yes: () => {
            closeModal();
            finishBattle(false, true);
          },
        });
      },
    },
  );
  renderFoe();
  renderStatus();
}

function renderFoe(hit) {
  const b = battle;
  const m = b.monsters[b.mIdx];
  const el = document.getElementById('foe');
  if (!el || !m) return;
  const ratio = Math.max(0, m.hp) / m.max;
  let phase = '';
  if (m.boss) phase = ratio > 0.66 ? '第一阶段 · 基础' : ratio > 0.33 ? '第二阶段 · 进阶' : '第三阶段 · 挑战';
  el.innerHTML = `<div class="foe-name">${esc(m.name)} ${phase ? `<span class="muted">${phase}</span>` : ''}</div>
    <div class="foe-art ${hit ? 'hit' : ''}">${monsterSvg(m.name, { boss: m.boss, hpRatio: ratio })}</div>
    <div class="hp"><i style="width:${Math.round(ratio * 100)}%"></i></div>
    <div class="muted small">第 ${b.mIdx + 1} / ${b.monsters.length} 只</div>`;
}

function renderStatus() {
  const b = battle;
  const el = document.getElementById('status');
  if (!el) return;
  el.innerHTML = `<span class="hearts">${'♥'.repeat(Math.max(0, b.hearts))}${'♡'.repeat(Math.max(0, E.BASE_HEARTS - b.hearts))}</span>
    ${b.shield ? `<span class="shield">护盾 ×${b.shield}</span>` : ''}
    <span class="combo">${b.combo ? `连击 ${b.combo}` : ''}</span>
    <span class="insp">灵感 <span class="bar small"><i style="width:${b.insp}%"></i></span> ${b.insp}</span>`;
}

function renderSkills() {
  const b = battle;
  const el = document.getElementById('skills');
  if (!el) return;
  const cls = E.CLASSES[save.profile.classId];
  const q = b.q;
  const canElim = q && q.type === 'choice' && b.insp >= 40 && !b.eliminated;
  el.innerHTML = `<button data-act="help" ${b.helpLeft > 0 && !b.locked ? '' : 'disabled'}>请教小星 <small>剩 ${b.helpLeft} 次</small></button>
    <button data-act="elim" ${canElim && !b.locked ? '' : 'disabled'}>灵光一闪 <small>40 灵感 · 排除一个错误选项</small></button>
    <button data-act="cls" ${b.insp >= cls.skill.cost && !b.locked && !b.classSkillOn ? '' : 'disabled'}>${cls.skill.name} <small>${cls.skill.cost} 灵感 · ${cls.skill.desc}</small></button>
    <button data-act="read">读题</button>
    ${micButton()}`;
  bind(el, {
    help: useHelp,
    elim: useEliminate,
    cls: useClassSkill,
    read: () => readQuestion(),
    ...micHandlers(),
  });
}

function micButton() {
  if (!save.settings.voiceChat || !recognitionSupported() || battle.voiceFails >= 2) return '';
  return `<button class="mic" data-act="micdown" data-evt="pointerdown">按住说答案</button>`;
}

let listener = null;
function micHandlers() {
  return {
    micdown: (el) => {
      const q = battle && battle.q;
      if (!q || battle.locked) return;
      el.classList.add('on');
      el.textContent = '正在听…松开结束';
      listener = createListener({
        lang: q.lang === 'en' ? 'en-US' : 'zh-CN',
        onResult: (alts) => onVoiceAnswer(alts),
        onError: () => onVoiceFail(),
      });
      if (!listener) return;
      listener.start();
      const up = () => {
        el.classList.remove('on');
        el.textContent = '按住说答案';
        listener && listener.stop();
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointerup', up);
    },
  };
}

function onVoiceAnswer(alts) {
  const b = battle;
  if (!b || !b.q || b.locked) return;
  const r = matchVoice(b.q, alts);
  if (!r) return onVoiceFail();
  b.voiceFails = 0;
  if (r.kind === 'command') {
    if (r.cmd === 'read') return readQuestion();
    if (r.cmd === 'help') return useHelp();
    if (r.cmd === 'explain') return talk(scriptLine('tutor', b.q.hints[0], 'think'));
    return;
  }
  b.viaVoice = true;
  submit(r.value);
}

function onVoiceFail() {
  const b = battle;
  if (!b) return;
  b.voiceFails += 1;
  if (b.voiceFails >= 2) {
    talk(scriptLine('star', '我还是没听清,我们用点的吧。', 'worry'));
    renderSkills();
  } else talk(scriptLine('star', '我没听清,能再说一遍吗?', 'think'));
}

function readQuestion() {
  const q = battle.q;
  if (!q || !save.settings.voice) return Promise.resolve();
  if (q.lang === 'en' && q.speak) {
    return speak(stripBlank(q.stem), { role: 'star', band: band() }).then(() => speak(q.speak, { role: 'star', band: band(), lang: 'en-US', interrupt: false }));
  }
  return speak(stripBlank(q.stem), { role: 'star', band: band() });
}

function stripBlank(s) {
  return s.replace(/\(\s*\)|\uff08\s*\uff09|_+/g, '什么');
}

function nextQuestion() {
  const b = battle;
  if (!b) return;
  if (b.monsters.every((m) => m.hp <= 0 || m.fled)) return finishBattle(true);
  if (b.hearts <= 0) return finishBattle(false);
  if (session.timeUp && b.asked > 0) {
    talk(say(save, 'tutor', 'time_up', {}, now()));
    return finishBattle(b.monsters.every((m) => m.hp <= 0 || m.fled));
  }
  if (b.idx >= b.plan.length) {
    // 题目计划用完但怪还在:继续出本关新内容
    for (let i = 0; i < 4; i++) b.plan.push({ source: 'new', kp: b.stage.kps[i % b.stage.kps.length] });
  }
  const slot = b.plan[b.idx++];
  const t = now();
  let q;
  if (slot.source === 'wrong' && save.wrongBook[slot.wrongKey]) {
    q = E.variantFor(save, save.wrongBook[slot.wrongKey], b.rng, t);
    q.wrongKey = slot.wrongKey;
  } else {
    const diff = E.targetDifficulty(E.getMastery(save, slot.kp).score, b.offset);
    q = E.pickQuestion(save, slot.kp, diff, b.used, b.rng, t);
  }
  b.used.add(q.id);
  b.used.add(q.stem);
  b.q = q;
  b.attempt = 1;
  b.helped = false;
  b.eliminated = false;
  b.locked = false;
  b.viaVoice = false;
  b.qStart = t;
  b.asked += 1;
  b.guess = null;
  renderQuestion();
  renderSkills();
  clearTimeout(b.idleTimer);
  b.idleTimer = setTimeout(() => {
    if (battle === b && b.q === q && !b.locked) talk(say(save, 'star', 'idle', {}, now()));
  }, 30000);
  // 小星“示弱”:每关最多一次,说出自己的猜测,请孩子判断
  if (!b.guessDone && b.idx >= 3 && q.type === 'choice' && b.rng() < 0.35) {
    b.guessDone = true;
    const wrongIdx = q.options.findIndex((_, i) => i !== q.answer);
    b.guess = wrongIdx;
    talk(say(save, 'star', 'guess', { opt: q.options[wrongIdx] }, now()));
  } else if (band() === 'low') readQuestion();
}

function renderQuestion() {
  const b = battle;
  const q = b.q;
  const el = document.getElementById('qbox');
  const tag = q.difficulty >= 5 ? '<span class="tag">挑战</span>' : '';
  const src = q.wrongKey ? '<span class="tag warn">老对手</span>' : '';
  const weak = b.weak.includes(q.kp) ? '<span class="tag hot">弱点</span>' : '';
  const stars = '★'.repeat(q.difficulty);
  const body =
    q.type === 'choice'
      ? `<div class="options">${q.options.map((o, i) => `<button class="opt" data-act="opt" data-i="${i}"><b>${'ABCD'[i]}</b> ${esc(o)}</button>`).join('')}</div>`
      : `<div class="input-row"><div class="display" id="disp"></div></div>
         <div class="keypad">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '⌫'].map((k) => `<button data-act="key" data-k="${k}">${k}</button>`).join('')}<button class="primary wide" data-act="ok">确定</button></div>`;
  el.innerHTML = `<div class="qmeta">${esc(kpName(save.profile.grade, q.kp))} <span class="diff">${stars}</span> ${tag}${src}${weak}</div>
    <div class="stem">${esc(q.stem)}</div>${body}`;
  let typed = '';
  bind(el, {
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
  const b = battle;
  const q = b.q;
  if (!b || b.locked) return;
  b.locked = true;
  clearTimeout(b.idleTimer);
  const t = now();
  const elapsed = t - b.qStart;
  b.fastStreak = elapsed < 1000 ? b.fastStreak + 1 : 0;
  const correct = E.checkAnswer(q, given);
  markOption(given, correct);
  // 连续 3 题用时不足 1 秒视为乱点:这几题不计奖励、不计掌握度
  if (detectMood(b) === 'rapid') {
    b.fastStreak = 0;
    await talk(say(save, 'star', 'rapid', {}, t));
    toast('刚才这几题答得太快,不计奖励');
    b.noReward = 3;
  }
  if (correct) await onCorrect(given);
  else await onWrong(given);
}

function markOption(given, correct) {
  if (battle.q.type !== 'choice') return;
  const btn = document.querySelector(`.opt[data-i="${given}"]`);
  if (btn) {
    btn.classList.add(correct ? 'right' : 'wrong');
    if (!correct) btn.disabled = true;
  }
}

async function onCorrect(given) {
  const b = battle;
  const q = b.q;
  const t = now();
  const attemptNo = b.helped ? Math.max(2, b.attempt) : b.attempt;
  const counts = !(b.noReward > 0);
  if (b.noReward > 0) b.noReward -= 1;
  // 伤害
  let dmg = E.calcDamage(save, { attemptNo, difficulty: q.difficulty, combo: b.combo });
  if (b.weak.includes(q.kp)) dmg *= 2;
  const m = b.monsters[b.mIdx];
  m.hp = b.review ? 0 : m.hp - dmg;
  if (attemptNo === 1) {
    b.combo += 1;
    b.firstTry += 1;
    if (b.classSkillOn === 'chase') b.combo += 2;
  }
  if (b.classSkillOn === 'chase') b.classSkillOn = null;
  if (b.classSkillOn === 'guard') b.classSkillOn = null;
  b.maxCombo = Math.max(b.maxCombo, b.combo);
  b.streakRight += 1;
  b.streakWrong = 0;
  b.insp = Math.min(100, b.insp + 20 + (b.combo > 0 && b.combo % 5 === 0 ? 10 : 0));
  if (save.profile.classId === 'shield' && b.combo > 0 && b.combo % 5 === 0) b.shield = Math.min(2, b.shield + 1);
  b.offset = E.nextOffset(b.offset, b);
  // 奖励与掌握度(同一道手写题 24 小时内重复答对不再发奖励)
  const repeat = !q.generated && save.answered[q.id] && t - save.answered[q.id] < 24 * 3600 * 1000;
  if (counts) {
    E.applyMastery(save, q.kp, { correct: true, attemptNo, difficulty: q.difficulty }, t);
    if (!repeat) {
      b.gold += E.addGold(save, E.goldForAnswer({ attemptNo, difficulty: q.difficulty }), '答对题目', t);
      const exp = E.expForAnswer({ attemptNo, difficulty: q.difficulty });
      b.exp += exp;
      const ups = E.addExp(save, exp);
      if (ups) {
        b.levelUps += ups;
        toast(`升级了!现在是 ${save.hero.level} 级`);
      }
    }
    save.answered[q.id] = t;
    E.ensureDaily(save, t);
    save.daily.correct += 1;
    save.daily.maxCombo = Math.max(save.daily.maxCombo, b.combo);
    if (b.viaVoice) save.daily.voiceAnswers += 1;
  }
  // 错题回访
  if (q.wrongKey) {
    const entry = save.wrongBook[q.wrongKey];
    const due = entry && E.isWrongDue(entry, save, t);
    const r = due ? E.reviewWrong(save, q.wrongKey, true, t) : null;
    if (r === 'defeated') {
      b.defeatedWrong += 1;
      save.daily.defeated += 1;
      b.gold += E.addGold(save, 15, '永久击败一只逃跑的怪', t);
      if (save.profile.classId === 'medic') b.hearts = Math.min(E.BASE_HEARTS, b.hearts + 1);
      await talk(say(save, 'star', 'defeated', {}, t));
    } else if (r === 'progress') toast('这只怪被打退了一步,下次回访再答对就能永久赶走它');
    else if (!due) toast('还没到回访时间,这次算练习');
  }
  store();
  renderFoe(true);
  renderStatus();
  // 小星示弱后的回应
  if (b.guess !== null && b.guess !== undefined) {
    await talk(say(save, 'star', 'guess_right', {}, t));
  } else if (b.combo >= 3 && b.combo % 3 === 0) {
    await talk(say(save, 'star', 'combo', { n: b.combo }, t));
  } else {
    await talk(say(save, 'star', 'correct', {}, t));
  }
  // 追问“你是怎么想到的”:一次答对后 20% 概率
  if (attemptNo === 1 && b.rng() < 0.2) await askWhy();
  await sleep(500);
  if (m.hp <= 0 && b.mIdx < b.monsters.length - 1) {
    b.mIdx += 1;
    renderFoe();
  }
  nextQuestion();
}

function askWhy() {
  return new Promise((resolve) => {
    const line = say(save, 'tutor', 'ask_why', {}, now());
    talk(line);
    const el = document.getElementById('qbox');
    el.insertAdjacentHTML(
      'beforeend',
      `<div class="why"><button data-act="w1">我一步一步算出来的</button><button data-act="w2">我想起了学过的方法</button><button data-act="w3">我猜的</button></div>`,
    );
    const done = (good) => {
      if (good) {
        battle.insp = Math.min(100, battle.insp + 5);
        renderStatus();
        talk(say(save, 'tutor', 'praise_process', {}, now())).then(resolve);
      } else {
        talk(scriptLine('tutor', '猜对了也不错。下次我们一起把方法弄清楚,就不用靠运气了。', 'encourage')).then(resolve);
      }
    };
    bind(el.querySelector('.why'), { w1: () => done(true), w2: () => done(true), w3: () => done(false) });
  });
}

async function onWrong(given) {
  const b = battle;
  const q = b.q;
  const t = now();
  b.streakWrong += 1;
  b.streakRight = 0;
  b.combo = save.profile.classId === 'sword' ? Math.floor(b.combo / 2) : 0;
  b.offset = E.nextOffset(b.offset, b);
  const mis = E.misconceptionFor(q, given);
  renderStatus();
  if (b.attempt === 1) {
    // 一级提示:按所选错误选项的错因追问,不说对错
    b.attempt = 2;
    if (b.guess !== null && b.guess !== undefined && Number(given) === b.guess) await talk(say(save, 'star', 'guess_wrong_agree', {}, t));
    await talk(compose('tutor', 'wrong_first', `${mis ? mis + '。' : ''}${q.hints[0]}`));
    if (detectMood(b) === 'frustrated') await onFrustrated();
    b.locked = false;
    b.qStart = now();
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
  } else b.hearts -= 1;
  E.applyMastery(save, q.kp, { correct: false, attemptNo: 2, difficulty: q.difficulty }, t);
  if (q.wrongKey) E.reviewWrong(save, q.wrongKey, false, t);
  else E.addWrong(save, q, mis, t);
  store();
  renderStatus();
  showAnswer();
  await talk(compose('tutor', 'wrong_second', `${q.hints[1]}${q.hints[2]}`));
  const m = b.monsters[b.mIdx];
  if (m.boss) {
    toast('Boss 反击了!这道题已记入名册');
  } else if (!b.review) {
    m.fled = true;
    b.fled.push({ name: m.name, stem: q.stem });
    await talk(say(save, 'star', 'flee', {}, t));
  } else {
    m.fled = true;
  }
  if (detectMood(b) === 'frustrated') await onFrustrated();
  const el = document.getElementById('qbox');
  el.insertAdjacentHTML('beforeend', `<div class="why"><button class="primary" data-act="go">我明白了</button><button data-act="again">再讲一遍</button></div>`);
  bind(el.querySelector('.why'), {
    go: () => {
      if (m.fled && b.mIdx < b.monsters.length - 1) {
        b.mIdx += 1;
        renderFoe();
      }
      nextQuestion();
    },
    again: () => talk(scriptLine('tutor', `${q.hints[0]}${q.hints[1]}${q.hints[2]}`, 'think')),
  });
}

async function onFrustrated() {
  const b = battle;
  b.offset = Math.max(-2, b.offset - 1);
  await talk(say(save, 'star', 'frustrated', {}, now()));
  await talk(say(save, 'tutor', 'frustrated', {}, now()));
}

function showAnswer() {
  const q = battle.q;
  if (q.type === 'choice') {
    const btn = document.querySelector(`.opt[data-i="${q.answer}"]`);
    if (btn) btn.classList.add('right');
    document.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
  } else {
    const d = document.getElementById('disp');
    if (d) d.innerHTML = `正确答案:<b>${esc(q.answer)}</b>`;
  }
}

async function useHelp() {
  const b = battle;
  if (!b || b.helpLeft <= 0 || b.locked) return;
  b.helpLeft -= 1;
  b.helped = true;
  b.usedHelp = true;
  renderSkills();
  await talk(scriptLine('star', `我想想……${b.q.hints[0]}`, 'think'));
}

function useEliminate() {
  const b = battle;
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
  renderStatus();
  renderSkills();
}

function useClassSkill() {
  const b = battle;
  const cls = E.CLASSES[save.profile.classId];
  if (b.insp < cls.skill.cost || b.locked) return;
  b.insp -= cls.skill.cost;
  if (cls.skill.id === 'review') {
    b.hearts = Math.min(E.BASE_HEARTS, b.hearts + 1);
    toast('复盘:回复 1 颗心');
  } else {
    b.classSkillOn = cls.skill.id;
    toast(`${cls.skill.name}:已准备好`);
  }
  renderStatus();
  renderSkills();
}

function finishBattle(cleared, retreated = false) {
  const b = battle;
  if (!b) return;
  clearTimeout(b.idleTimer);
  const t = now();
  const res = { cleared, retreated, gold: b.gold, exp: b.exp, stars: 0, newStars: 0, goals: [], levelUps: b.levelUps };
  if (!b.review) {
    const answered = Math.max(1, b.asked);
    res.stars = E.calcStars({ cleared, firstTryRate: b.firstTry / answered, usedHelp: b.usedHelp, isBoss: b.isBoss });
    const rec = save.stages[b.stage.id] || { stars: 0, clears: 0 };
    if (cleared) {
      res.newStars = Math.max(0, res.stars - rec.stars);
      const firstClear = rec.clears === 0;
      if (firstClear || res.newStars) {
        const bonus = (firstClear ? 30 : 0) + 10 * res.newStars + (b.isBoss && firstClear ? 150 : 0);
        res.gold += E.addGold(save, bonus, b.isBoss && firstClear ? 'Boss 首次通关' : '关卡通关', t);
      }
      if (b.isBoss && firstClear) E.addCurrency(save, 'tickets', 2, 'Boss 首次通关', t);
      rec.clears += 1;
      rec.stars = Math.max(rec.stars, res.stars);
      save.stages[b.stage.id] = rec;
      E.ensureDaily(save, t);
      save.daily.stagesCleared += 1;
      if (res.stars === 3) save.daily.threeStars += 1;
      save.companion.bondPts += 1;
    }
  }
  res.goals = E.settleGoals(save, t);
  res.mastery = Object.keys(b.before).map((k) => {
    const after = E.getMastery(save, k).score;
    return { name: kpName(save.profile.grade, k), before: b.before[k], after, label: E.MASTERY_LABEL[E.masteryState(after)] };
  });
  res.fled = b.fled;
  rememberSession(
    save,
    t,
    res.mastery.filter((m) => m.after > m.before).map((m) => m.name),
  );
  store();
  battle = null;
  renderResult(res, b);
}

function renderResult(res, b) {
  rerender = () => renderResult(res, b);
  const title = b.review ? '名册回访' : res.cleared ? '通关!' : res.retreated ? '已撤退' : '撤退修整';
  const stars = b.review ? '' : `<div class="big-stars">${'★'.repeat(res.stars)}${'☆'.repeat(3 - res.stars)}</div>`;
  const mastery = res.mastery
    .map((m) => `<li><span>${esc(m.name)}</span><span>${m.before} → <b>${m.after}</b> <em class="lbl">${m.label}</em></span></li>`)
    .join('');
  const fled = res.fled.length ? `<div class="card"><h3>逃跑的怪(已记入名册,过几天会回来)</h3><ul class="list">${res.fled.map((f) => `<li>${esc(f.name)}:${esc(f.stem)}</li>`).join('')}</ul></div>` : '';
  const goals = res.goals.length ? `<p class="ok">完成目标:${res.goals.map((g) => esc(g.text)).join('、')}</p>` : '';
  mount(
    `${topBar()}
    <main class="page result">
      <h1>${title}</h1>${stars}
      <div class="row-face"><div class="face" data-face="star">${portrait('star', res.cleared ? 'proud' : 'encourage')}</div><div id="talk" class="talk"></div></div>
      <div class="card"><p>金币 +${res.gold} · 经验 +${res.exp}${res.levelUps ? ` · 升到 ${save.hero.level} 级` : ''}</p>${goals}
        <h3>掌握度变化</h3><ul class="list kv">${mastery}</ul></div>
      ${fled}
      <div class="btns"><button class="primary" data-act="home">${session.timeUp ? '今天到这里' : '回到主城'}</button>
      ${b.review ? '<button data-act="wb">回到名册</button>' : !session.timeUp && b.stage ? '<button data-act="again">再来一次</button>' : ''}</div>
    </main>`,
    {
      ...commonHandlers,
      home: () => (session.timeUp ? showClosing('time') : renderHub()),
      again: () => startBattle(b.stage.id),
      wb: () => renderWrongBook(),
    },
  );
  const line = b.review ? null : res.cleared ? say(save, 'star', 'stage_clear', {}, now()) : say(save, 'star', 'stage_retreat', {}, now());
  if (line) talk(line);
  if (res.levelUps) setTimeout(() => talk(say(save, 'star', 'level_up', { n: save.hero.level }, now())), 2500);
  store();
}

// ---------------- 逃跑名册 ----------------
function renderWrongBook() {
  rerender = renderWrongBook;
  const t = now();
  const all = Object.values(save.wrongBook);
  const active = all.filter((w) => !w.defeatedAt).sort((a, b) => a.due - b.due);
  const defeated = all.filter((w) => w.defeatedAt).length;
  const rows = active
    .map((w) => {
      const due = E.isWrongDue(w, save, t);
      const when = due ? '<span class="tag hot">可以回访</span>' : `<span class="tag">${Math.ceil((w.due - t) / 86400000)} 天后回来</span>`;
      return `<div class="wb-row"><div><b>${esc(kpName(save.profile.grade, w.kp))}</b> ${when}<div class="muted">${esc(w.stem)}</div>${w.cause ? `<div class="small">当时可能:${esc(w.cause)}</div>` : ''}<div class="small">回访进度 ${w.streak}/2</div></div>
        <button data-act="fight" data-k="${esc(w.key)}">${due ? '迎战' : '练一练'}</button></div>`;
    })
    .join('');
  mount(
    `${topBar()}
    <main class="page">
      <div class="head-row"><h1>逃跑名册</h1><button class="ghost" data-act="back">回主城</button></div>
      <p class="sub">答错两次的题会变成“逃跑的怪”,在第 1、3、7、14 天以变式题回来。连续两次回访答对,就能永久赶走它。已永久赶走 ${defeated} 只。</p>
      ${rows || '<div class="card center">名册是空的,一只逃跑的怪都没有。</div>'}
    </main>`,
    {
      ...commonHandlers,
      back: () => renderHub(),
      fight: (el) => startBattle(null, save.wrongBook[el.dataset.k]),
    },
  );
}

// ---------------- 商城 ----------------
function renderShop() {
  rerender = renderShop;
  const t = now();
  const owned = (id) => save.inventory.find((x) => x.itemId === id && !x.returned);
  const groups = [
    ['weapon', '装备铺 · 武器'],
    ['skin', '衣帽间 · 皮肤(只改外观)'],
    ['home', '家园小店'],
  ];
  const html = groups
    .map(([kind, title]) => {
      const items = E.ITEMS.filter((i) => i.kind === kind)
        .map((i) => {
          const o = owned(i.id);
          const equipped = save.equipped.weapon === i.id || save.equipped.skin === i.id;
          let btn;
          if (!o) btn = `<button data-act="buy" data-id="${i.id}">${i.price} 金币</button>`;
          else if (i.kind === 'home') btn = '<span class="muted">已拥有</span>';
          else btn = equipped ? '<span class="tag">使用中</span>' : `<button data-act="equip" data-id="${o.instanceId}">装备</button>`;
          const ret = o && E.canReturn(o, t) ? `<button class="ghost small-btn" data-act="ret" data-id="${o.instanceId}">24 小时内可退回</button>` : '';
          const wp = !o ? E.wishProgress(save, i.price) : null;
          return `<div class="shop-item"><div class="swatch" style="background:${i.color || '#ddd'}"></div><b>${esc(i.name)}</b><span class="muted">${i.rarity} · ${esc(i.desc)}</span>
            ${wp && wp.lack ? `<span class="small">还差 ${wp.lack} 金币,大约再学 ${wp.days} 天</span>` : ''}${btn}${ret}</div>`;
        })
        .join('');
      return `<h3>${title}</h3><div class="shop-grid">${items}</div>`;
    })
    .join('');
  const wishes = (save.wishes || [])
    .map((w, i) => {
      const st = w.status === 'pending' ? '<span class="tag">等家长确认</span>' : w.status === 'done' ? '<span class="tag">已兑换</span>' : `<button data-act="wish" data-i="${i}" ${save.wallet.gold >= w.price ? '' : 'disabled'}>兑换</button>`;
      return `<div class="shop-item"><b>${esc(w.title)}</b><span>${w.price} 金币</span>${st}</div>`;
    })
    .join('');
  mount(
    `${topBar()}
    <main class="page">
      <div class="head-row"><h1>商城</h1><button class="ghost" data-act="back">回主城</button></div>
      <p class="sub">金币只能靠学习获得。买东西前会告诉你买完还剩多少。</p>
      ${html}
      <h3>心愿单 <span class="muted small">家长在家长端设置的现实奖励</span></h3>
      <div class="shop-grid">${wishes || '<span class="muted">还没有心愿,可以请爸爸妈妈在家长端添加。</span>'}</div>
    </main>`,
    {
      ...commonHandlers,
      back: () => renderHub(),
      buy: (el) => {
        const item = E.ITEMS.find((i) => i.id === el.dataset.id);
        if (save.wallet.gold < item.price) return toast(`还差 ${item.price - save.wallet.gold} 金币`);
        modal(`<p>确定用 <b>${item.price}</b> 金币买“${esc(item.name)}”吗?</p><p>买完后还剩 <b>${save.wallet.gold - item.price}</b> 金币。</p><div class="btns"><button data-act="close">再想想</button><button class="primary" data-act="yes">买</button></div>`, {
          yes: () => {
            try {
              E.buyItem(save, item.id, now());
              store();
              closeModal();
              toast('买好啦');
              renderShop();
            } catch (e) {
              toast(e.message);
            }
          },
        });
      },
      equip: (el) => {
        E.equipItem(save, el.dataset.id);
        store();
        renderShop();
      },
      ret: (el) => {
        E.returnItem(save, el.dataset.id, now());
        store();
        toast('已原价退回');
        renderShop();
      },
      wish: (el) => {
        const w = save.wishes[Number(el.dataset.i)];
        modal(`<p>用 ${w.price} 金币兑换“${esc(w.title)}”吗?兑换后要等爸爸妈妈确认。</p><div class="btns"><button data-act="close">再想想</button><button class="primary" data-act="yes">兑换</button></div>`, {
          yes: () => {
            w.status = 'pending';
            store();
            closeModal();
            renderShop();
          },
        });
      },
    },
  );
}

// ---------------- 和小星聊聊(语音对话) ----------------
function renderChat() {
  rerender = renderChat;
  chatRound = 0;
  const canMic = recognitionSupported();
  mount(
    `${topBar()}
    <main class="page narrow">
      <div class="head-row"><h1>和小星聊聊</h1><button class="ghost" data-act="back">回主城</button></div>
      <div class="row-face"><div class="face-big" data-face="star">${portrait('star', 'happy')}</div><div id="talk" class="talk"></div></div>
      <div id="chatlog" class="chatlog"></div>
      ${canMic ? '<button class="mic big-mic" data-act="hold" data-evt="pointerdown">按住和小星说话</button>' : '<p class="muted">这个浏览器不支持语音识别,可以打字聊天(推荐用电脑版 Chrome 体验语音)。</p>'}
      <div class="input-row"><input id="chatin" placeholder="也可以打字" maxlength="40"><button data-act="send">发送</button></div>
      <p class="note">只在按住按钮时收音;说过的话会转成文字,小星会记住你说的喜好,家长可以在家长端查看和清除。</p>
    </main>`,
    {
      ...commonHandlers,
      back: () => renderHub(),
      send: () => {
        const v = document.getElementById('chatin').value.trim();
        if (v) {
          document.getElementById('chatin').value = '';
          handleChat(v);
        }
      },
      hold: (el) => {
        el.classList.add('on');
        el.textContent = '正在听…松开结束';
        const l = createListener({
          lang: 'zh-CN',
          onResult: (alts) => handleChat(alts[0].text),
          onError: () => talk(scriptLine('star', '我没听清,能再说一遍吗?', 'think')),
        });
        if (!l) return;
        l.start();
        const up = () => {
          el.classList.remove('on');
          el.textContent = '按住和小星说话';
          l.stop();
          window.removeEventListener('pointerup', up);
        };
        window.addEventListener('pointerup', up);
      },
    },
  );
  const fav = save.companion.memory.favorite;
  talk(scriptLine('star', fav ? `嗨,${save.profile.nickname}!你上次说喜欢${fav},最近还喜欢吗?` : `嗨,${save.profile.nickname}!今天过得怎么样?`, 'happy'));
}

function handleChat(text) {
  chatRound += 1;
  const log = document.getElementById('chatlog');
  if (log) log.insertAdjacentHTML('beforeend', `<div class="me-say">${esc(text)}</div>`);
  const r = chatReply(save, text, now(), chatRound);
  if (r.flag) {
    save.attention = save.attention || [];
    save.attention.push({ t: now(), flag: r.flag, text });
  }
  store();
  talk(r);
  if (log) log.insertAdjacentHTML('beforeend', `<div class="star-say">${esc(r.text)}</div>`);
  if (r.end) setTimeout(() => renderHub(), 4000);
}

// ---------------- 结束与收尾 ----------------
function showClosing(reason) {
  stopSpeaking();
  session.closed = true;
  const t = now();
  const learned = Object.values(save.mastery).filter((m) => m.last && dayKey(m.last) === dayKey(t)).length;
  let line;
  if (reason === 'window') line = say(save, 'tutor', 'out_of_window', { n: save.settings.windowStart }, t);
  else line = say(save, 'tutor', 'closing', { n: learned }, t);
  store();
  mount(
    `<main class="page narrow center closing">
      <div class="face-big" data-face="tutor">${portrait('tutor', 'happy')}</div>
      <div id="talk" class="talk"></div>
      <p class="muted">今天已学习 ${Math.round(save.daily.minutes)} 分钟</p>
      ${reason === 'self' ? '<button data-act="back">我还想再学一会儿</button>' : ''}
      <button class="ghost" data-act="parent">家长</button>
    </main>`,
    {
      back: () => {
        session.closed = false;
        renderHub();
      },
      parent: () => parentGate(renderParent),
    },
  );
  talk(line);
}

// ---------------- 家长端 ----------------
function parentGate(next) {
  modal(
    `<h3>家长验证</h3><input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="4 位家长密码"><div class="btns"><button data-act="close">取消</button><button class="primary" data-act="ok">进入</button></div>`,
    {
      ok: async () => {
        const v = document.getElementById('pin').value.trim();
        if ((await hashPin(v)) !== save.parent.pinHash) return toast('密码不对');
        closeModal();
        stopSpeaking();
        next();
      },
    },
  );
}

function renderParent() {
  rerender = renderParent;
  const t = now();
  const rep = E.masteryReport(save);
  const weak = E.weakestKps(save, 3);
  const st = save.settings;
  const active = Object.values(save.wrongBook).filter((w) => !w.defeatedAt).length;
  const log = save.dialogueLog
    .slice(-40)
    .reverse()
    .map((d) => `<li><span class="muted">${new Date(d.t).toLocaleString()}</span> <b>${d.role === 'child' ? '孩子' : (CHARACTERS[d.role] || {}).name || d.role}</b>:${esc(d.text)}</li>`)
    .join('');
  const attention = (save.attention || []).map((a) => `<li><span class="muted">${new Date(a.t).toLocaleString()}</span> ${a.flag === 'distress' ? '孩子提到了可能让他不安的事' : '孩子说了否定自己的话'}:“${esc(a.text)}”</li>`).join('');
  const facts = save.companion.memory.facts.map((f) => `<li>${esc(f.text)}</li>`).join('');
  const wishes = (save.wishes || [])
    .map((w, i) => `<li>${esc(w.title)} · ${w.price} 金币 · ${w.status === 'pending' ? `<button data-act="wishok" data-i="${i}">确认兑换</button>` : w.status === 'done' ? '已兑换' : '未兑换'} <button class="ghost small-btn" data-act="wishdel" data-i="${i}">删除</button></li>`)
    .join('');
  const sel = (id, opts, v) => `<select id="${id}">${opts.map((o) => `<option value="${o}" ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
  mount(
    `<main class="page parent">
      <div class="head-row"><h1>家长端</h1><button class="ghost" data-act="back">返回</button></div>
      <div class="grid2">
        <div class="card"><h3>今日概览</h3>
          <p>今日学习 ${Math.round(save.daily.minutes)} 分钟 · 答对 ${save.daily.correct} 题 · 通关 ${save.daily.stagesCleared} 关</p>
          <p>名册里还有 ${active} 只逃跑的怪 · 金币 ${save.wallet.gold}</p>
          <p>最需要加强:${weak.length ? weak.map((w) => `${esc(w.name)}(${w.score})`).join('、') : '还没有足够的数据'}</p>
        </div>
        <div class="card"><h3>需要关注</h3>${attention ? `<ul class="list">${attention}</ul>` : '<p class="muted">暂无</p>'}</div>
      </div>
      <div class="card"><h3>知识点掌握度</h3><ul class="list kv">${rep.map((r) => `<li><span>${esc(r.name)}</span><span>${r.score} <em class="lbl">${r.label}</em></span></li>`).join('')}</ul></div>
      <div class="grid2">
        <div class="card"><h3>时间管理</h3>
          <label>单节时长(分钟)</label>${sel('sm', [10, 15, 20, 25, 30], st.sessionMinutes)}
          <label>每日总时长(分钟)</label>${sel('dm', [20, 30, 45, 60], st.dailyMinutes)}
          <label>可用时段</label><div class="input-row">${sel('ws', [6, 7, 8, 9, 10, 14, 15, 16], st.windowStart)} 点 至 ${sel('we', [17, 18, 19, 20, 21, 22, 23, 24], st.windowEnd)} 点</div>
          <button data-act="savetime">保存</button>
          <button data-act="extend">今天再延长 10 分钟</button>
        </div>
        <div class="card"><h3>功能开关</h3>
          <label class="check"><input type="checkbox" id="fv" ${st.voice ? 'checked' : ''}> 语音朗读</label>
          <label class="check"><input type="checkbox" id="fc" ${st.voiceChat ? 'checked' : ''}> 语音对话(使用麦克风)</label>
          <label class="check"><input type="checkbox" id="fd" ${st.demoDue ? 'checked' : ''}> 演示模式:错题立即到期、关卡全部解锁</label>
          <button data-act="savesw">保存</button>
        </div>
      </div>
      <div class="grid2">
        <div class="card"><h3>心愿单</h3><ul class="list">${wishes || '<li class="muted">暂无</li>'}</ul>
          <div class="input-row"><input id="wt" placeholder="例如:周末去科技馆" maxlength="20"><input id="wp" type="number" placeholder="金币" min="100" step="100"><button data-act="wishadd">添加</button></div></div>
        <div class="card"><h3>小星记住的事</h3><ul class="list">${facts || '<li class="muted">暂无</li>'}</ul><p>喜欢的东西:${esc(save.companion.memory.favorite || '未设置')}</p><button data-act="forget">清除全部记忆</button></div>
      </div>
      <div class="card"><h3>对话记录(最近 40 条)</h3><ul class="list log">${log || '<li class="muted">暂无</li>'}</ul></div>
      <div class="card"><h3>年级与数据</h3>
        <p>当前:${gradeContent(save.profile.grade).label}。切换年级会保留各年级的掌握度。</p>
        ${SUPPORTED_GRADES.map((g) => `<button data-act="grade" data-g="${g}" ${g === save.profile.grade ? 'disabled' : ''}>切换到${gradeContent(g).label}</button>`).join('')}
        <button class="danger" data-act="wipe">删除全部数据</button>
      </div>
    </main>`,
    {
      back: () => (session.closed && !session.timeUp ? showClosing('self') : renderHub()),
      savetime: () => {
        st.sessionMinutes = Number(document.getElementById('sm').value);
        st.dailyMinutes = Number(document.getElementById('dm').value);
        st.windowStart = Number(document.getElementById('ws').value);
        st.windowEnd = Number(document.getElementById('we').value);
        session.timeUp = false;
        store();
        toast('已保存');
      },
      extend: () => {
        st.dailyMinutes = Math.round(save.daily.minutes) + 10;
        session.activeMs = Math.max(0, (st.sessionMinutes - 10) * 60000);
        session.timeUp = false;
        store();
        toast('今天可以再学 10 分钟');
      },
      savesw: () => {
        st.voice = document.getElementById('fv').checked;
        st.voiceChat = document.getElementById('fc').checked;
        st.demoDue = document.getElementById('fd').checked;
        setVoiceEnabled(st.voice);
        store();
        toast('已保存');
      },
      wishadd: () => {
        const title = document.getElementById('wt').value.trim();
        const price = Number(document.getElementById('wp').value);
        if (!title || !(price > 0)) return toast('请填写心愿和金币数');
        save.wishes = save.wishes || [];
        save.wishes.push({ title, price, status: 'open' });
        store();
        renderParent();
      },
      wishok: (el) => {
        const w = save.wishes[Number(el.dataset.i)];
        try {
          E.addCurrency(save, 'gold', -w.price, `兑换心愿:${w.title}`, now());
          w.status = 'done';
        } catch (e) {
          toast(e.message);
        }
        store();
        renderParent();
      },
      wishdel: (el) => {
        save.wishes.splice(Number(el.dataset.i), 1);
        store();
        renderParent();
      },
      forget: () => {
        save.companion.memory = { favorite: '', facts: [], lastSummary: null };
        store();
        toast('已清除');
        renderParent();
      },
      grade: (el) => {
        save.profile.grade = Number(el.dataset.g);
        save.daily = null;
        E.ensureDaily(save, now());
        store();
        renderParent();
      },
      wipe: () => {
        modal(`<p>删除这台设备上的全部学习数据?删除后无法恢复。</p><div class="btns"><button data-act="close">取消</button><button class="danger" data-act="yes">删除</button></div>`, {
          yes: () => {
            wipeSave();
            location.reload();
          },
        });
      },
    },
  );
}

// ---------------- 启动 ----------------
function boot() {
  if (!speechSupported()) console.info('当前浏览器不支持语音合成,将只显示文字');
  if (!save) return startOnboarding();
  setVoiceEnabled(save.settings.voice);
  renderHub(true);
}

setInterval(tick, 15000);
document.addEventListener('visibilitychange', () => {
  session.lastTick = now();
});
boot();
