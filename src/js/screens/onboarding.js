// 情景代入式全屏剧场引导:序幕(星光来信) → 选年级车票 → 遇见墨老师与小星 → 起冒险名 → 悄悄话 → 觉醒职业
// 支持首次建档,也支持「添加家庭新成员(多子女)」模式(复用已有家长密码,无需重复设置)
import { ctx, go, register, now, store } from '../ctx.js';
import { mount, esc, toast, talk } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, sceneBackdrop } from '../art.js';
import { SUPPORTED_GRADES, termsOf, termByDate, gradeContent } from '../content/index.js';
import * as E from '../engine.js';
import { say } from '../companion.js';
import { hashPin, upsertChild, newChildId, listChildren } from '../state.js';
import { stopSpeaking } from '../voice.js';
import { cloudSnapshot, pushChildSave } from '../cloud.js';

const obTalk = (line) => talk(line, { noSave: true, band: ob.grade <= 2 ? 'low' : 'high' });

const ADJ = ['勇敢的', '聪明的', '快乐的', '闪亮的', '认真的', '机灵的', '温柔的', '神气的'];
const NOUN = ['小鹿', '海豚', '星星', '小虎', '熊猫', '小鹰', '松鼠', '小龙'];
const FAVS = ['小狗', '小猫', '熊猫', '恐龙', '兔子', '海豚', '足球', '画画', '音乐', '宇宙'];
const STEPS = ['星光来信', '登车选级', '初遇伙伴', '冒险徽章', '悄悄话', '觉醒职业'];
const STEP_SCENES = ['ext', 'math', 'chn', 'eng', 'poem', 'ext'];
const STEP_STORY = [
  '一封来自星光大陆的金色来信,正在等待家长拆封……',
  '星光列车即将发车!选一张属于你的年级车票吧。',
  '穿过晨雾弥漫的墨香林,两位新朋友正在石桥边等你!',
  '彩虹港的灯塔亮了!给自己挑一个响亮的守护者名字。',
  '月色下的诗仙阁好安静,小星想悄悄听你说一个喜好。',
  '星光试炼塔点亮了三种守护星印,选一位英雄开启冒险!',
];

let ob = {};

function shell(step, body) {
  const dots = STEPS.map((s, i) => `<li class="${i < step ? 'done' : i === step ? 'on' : ''}"><span>${i < step ? icon('check', { size: 13 }) : i + 1}</span><em>${s}</em></li>`).join('');
  const sceneId = STEP_SCENES[step] || 'ext';
  const storyLine = STEP_STORY[step] || '';
  const hasExisting = listChildren().length > 0;
  return `<div class="stage-fullscreen onboard-stage">
    ${sceneBackdrop(sceneId)}
    <div class="stage-vignette"></div>
    <div class="onboard-shell">
      <header class="onboard-top">
        <div class="logo">${icon('star', { size: 22, fill: true })}<b>星光秘境</b><span>${ob.addChild ? '添加家庭新成员' : '沉浸式闯关学习'}</span></div>
        <ol class="stepper" aria-label="进度">${dots}</ol>
        ${hasExisting ? `<button class="btn glass sm" data-act="backlobby">${icon('back', { size: 15 })}返回大厅</button>` : ''}
      </header>
      <div class="story-caption">${icon('sparkle', { size: 15 })}<span>${esc(storyLine)}</span></div>
      <div class="onboard-body">${body}</div>
    </div>
  </div>`;
}

function render() {
  const s = ob.step;
  const commonHandlers = {
    backlobby: () => {
      stopSpeaking();
      go('profiles');
    },
  };
  if (s === 0) {
    const cloudOn = !!(cloudSnapshot().config && cloudSnapshot().config.accounts);
    mount(
      shell(
        0,
        `<form class="theater-card" data-act="next" data-evt="submit">
          <div class="theater-hero-row">
            <div class="face-lg" data-face="tutor">${portrait('tutor', 'happy')}</div>
            <div>
              <h1>欢迎来到星光秘境</h1>
              <p class="lead">我是墨老师。在这里,孩子将与小星一起踏上数学、语文、英语、古诗词与课外阅读的冒险。开始前,请家长花 30 秒完成守护设置。</p>
            </div>
          </div>
          <ul class="checklist">
            <li>${icon('check')}完全免费、无广告无内购,支持单家庭多子女独立档案</li>
            <li>${icon('check')}每节 15-25 分钟护眼定时,错题自动变身“逃跑的怪”科学复盘</li>
            <li>${icon('check')}${cloudOn ? '支持云端多设备在线同步,大宝二宝可各自在手机/平板上同时学习' : '学习数据安全保存在本机浏览器,无需注册即可开始'}</li>
            <li>${icon('check')}墨老师与小星是程序扮演的学习伙伴,所有对话均对家长透明</li>
          </ul>
          <div class="field-row">
            <label class="field"><span>设置 4 位家长密码</span><input id="pin1" inputmode="numeric" maxlength="4" type="password" autocomplete="new-password" placeholder="进入家长端时使用"></label>
            <label class="field"><span>再输入一次</span><input id="pin2" inputmode="numeric" maxlength="4" type="password" autocomplete="new-password"></label>
          </div>
          <label class="check"><input type="checkbox" id="agree"><span>我是孩子的监护人,同意孩子使用星光秘境</span></label>
          <div class="btns end"><button class="btn primary lg" type="submit">开启星光之旅</button></div>
        </form>`,
      ),
      {
        ...commonHandlers,
        next: async (el, e) => {
          if (e) e.preventDefault();
          const p1 = document.getElementById('pin1').value.trim();
          const p2 = document.getElementById('pin2').value.trim();
          if (!/^\d{4}$/.test(p1)) return toast('请设置 4 位数字密码', 'warn');
          if (p1 !== p2) return toast('两次输入的密码不一样', 'warn');
          if (!document.getElementById('agree').checked) return toast('请先勾选同意', 'warn');
          ob.pinHash = await hashPin(p1);
          ob.step = 1;
          render();
        },
      },
    );
  } else if (s === 1) {
    const suggested = termByDate(new Date(now()));
    const buildTile = (g) => {
      const terms = termsOf(g);
      const c = gradeContent(g, terms.includes(suggested) ? suggested : terms[0]);
      const subjects = c.REGIONS.map((r) => r.subject).join(' · ');
      const total = terms.map((t) => gradeContent(g, t)).reduce((a, x) => a + x.REGIONS.reduce((b, r) => b + r.stages.length, 0), 0);
      const kps = terms.map((t) => gradeContent(g, t)).reduce((a, x) => a + x.KNOWLEDGE_POINTS.length, 0);
      const ordered = terms.slice().sort((a, b) => Number(b === suggested) - Number(a === suggested));
      const btns = ordered
        .map((t) => `<button class="btn ${t === ordered[0] ? 'primary' : 'secondary'} sm" data-act="grade" data-g="${g}" data-t="${t}">${t}学期${t === suggested && terms.length > 1 ? '(推荐)' : ''}</button>`)
        .join('');
      return `<div class="grade-tile ${g >= 6 ? 'junior' : ''}"><span class="grade-num">${g}</span><b>${c.label}</b><span class="muted">${subjects}</span><span class="small muted">${kps} 个知识点 · ${total} 个关卡</span><span class="term-btns">${btns}</span></div>`;
    };
    const primaryTiles = SUPPORTED_GRADES.filter((g) => g <= 5).map(buildTile).join('');
    const juniorTiles = SUPPORTED_GRADES.filter((g) => g >= 6).map(buildTile).join('');
    mount(
      shell(
        1,
        `<div class="theater-card wide">
          <h1>选择你的星光列车车票</h1>
          <p class="lead">覆盖上海小学一至五年级与初中六至九年级（共 18 学期），内置数理思维拔尖、名著精读与跨级先修关卡。</p>
          <div class="grade-section-hd"><span class="tag accent">小学阶段</span><b>一至五年级 · 启蒙与思维筑基</b></div>
          <div class="grade-grid">${primaryTiles}</div>
          ${juniorTiles ? `<div class="grade-section-hd" style="margin-top:16px"><span class="tag violet">初中阶段</span><b>六至九年级 · 进阶与中考冲刺</b></div><div class="grade-grid">${juniorTiles}</div>` : ''}
          ${!ob.addChild ? '<div class="btns"><button class="btn ghost" data-act="prev">上一步</button></div>' : ''}
        </div>`,
      ),
      {
        ...commonHandlers,
        prev: () => {
          ob.step = 0;
          render();
        },
        grade: (el) => {
          ob.grade = Number(el.dataset.g);
          ob.term = el.dataset.t || '上';
          ob.step = 2;
          render();
        },
      },
    );
  } else if (s === 2) {
    const tmp = { profile: { nickname: '小守护者', grade: ob.grade }, companion: { usedLines: {} }, dialogueLog: [] };
    const intro = say(tmp, 'tutor', 'greet_first', {}, now());
    mount(
      shell(
        2,
        `<div class="theater-card meet-card">
          <div class="meet">
            <figure><div class="face-xl" data-face="tutor">${portrait('tutor', 'happy')}</div><figcaption><b>墨老师</b><span>导师 · 沉稳温和 · 思路点拨</span></figcaption></figure>
            <figure><div class="face-xl" data-face="star">${portrait('star', 'happy')}</div><figcaption><b>小星</b><span>伙伴 · 同龄挚友 · 陪你闯关</span></figcaption></figure>
          </div>
          <div id="talk" class="talk center" aria-live="polite"></div>
          <p class="note">墨老师负责拆解难题与启发思考,小星负责读题陪伴、为你加油喝彩。</p>
          <div class="btns end"><button class="btn ghost" data-act="prev">上一步</button><button class="btn primary lg" data-act="next">你们好,一起出发!</button></div>
        </div>`,
      ),
      {
        ...commonHandlers,
        prev: () => {
          stopSpeaking();
          ob.step = 1;
          render();
        },
        next: () => {
          stopSpeaking();
          ob.step = 3;
          render();
        },
      },
    );
    obTalk(intro).then(() => {
      if (ctx.screen !== 'onboarding' || ob.step !== 2) return;
      return obTalk({ role: 'star', text: ob.grade <= 2 ? '嘿嘿,我是小星!以后我们一起打怪,题目我来帮你读哦。' : '嗨,我是小星。以后打怪我陪着你,遇到难题我们一起想办法!', emotion: 'playful' });
    });
  } else if (s === 3) {
    const curNick = (ob.customNick || (ob.adj + ob.noun)).trim();
    mount(
      shell(
        3,
        `<div class="theater-card">
          <h1>领取你的守护者徽章</h1>
          <p class="lead">可以直接输入自定义昵称，也可以一键随机或快速拼词（请勿填写真实姓名）。</p>
          <div class="custom-nick-row">
            <input id="customNick" type="text" maxlength="12" value="${esc(curNick)}" placeholder="输入你的专属冒险昵称（最多 12 字）">
            <button type="button" class="btn secondary" data-act="randnick">🎲 随机一个</button>
          </div>
          <div class="pick-label">或快速拼词 · 选一个形容词</div>
          <div class="chips">${ADJ.map((a) => `<button class="chip-btn ${a === ob.adj && !ob.customNick ? 'on' : ''}" data-act="adj" data-v="${a}" aria-pressed="${a === ob.adj}">${a}</button>`).join('')}</div>
          <div class="pick-label">再选一个名字</div>
          <div class="chips">${NOUN.map((n) => `<button class="chip-btn ${n === ob.noun && !ob.customNick ? 'on' : ''}" data-act="noun" data-v="${n}" aria-pressed="${n === ob.noun}">${n}</button>`).join('')}</div>
          <div class="btns end"><button class="btn ghost" data-act="prev">上一步</button><button class="btn primary lg" data-act="next">就叫这个!</button></div>
        </div>`,
      ),
      {
        ...commonHandlers,
        prev: () => {
          ob.step = 2;
          render();
        },
        randnick: () => {
          ob.adj = ADJ[Math.floor(Math.random() * ADJ.length)];
          ob.noun = NOUN[Math.floor(Math.random() * NOUN.length)];
          ob.customNick = '';
          render();
        },
        adj: (el) => {
          ob.adj = el.dataset.v;
          ob.customNick = '';
          render();
        },
        noun: (el) => {
          ob.noun = el.dataset.v;
          ob.customNick = '';
          render();
        },
        next: () => {
          const inp = document.getElementById('customNick');
          const typed = inp ? inp.value.replace(/[<>&"'`]/g, '').trim().slice(0, 12) : '';
          if (!typed) return toast('请先输入或选择一个冒险昵称', 'warn');
          ob.customNick = typed;
          ob.step = 4;
          render();
        },
      },
    );
  } else if (s === 4) {
    const curNick = ob.customNick || (ob.adj + ob.noun);
    mount(
      shell(
        4,
        `<div class="theater-card">
          <div class="speaker-row"><div class="face-lg" data-face="star">${portrait('star', 'playful')}</div><div id="talk" class="talk" aria-live="polite"></div></div>
          <div class="chips big">${FAVS.map((f) => `<button class="chip-btn" data-act="fav" data-v="${f}">${f}</button>`).join('')}</div>
          <div class="btns end"><button class="btn ghost" data-act="prev">上一步</button><button class="btn ghost" data-act="skip">先保密</button></div>
        </div>`,
      ),
      {
        ...commonHandlers,
        prev: () => {
          stopSpeaking();
          ob.step = 3;
          render();
        },
        fav: (el) => {
          ob.favorite = el.dataset.v;
          ob.step = 5;
          render();
        },
        skip: () => {
          ob.favorite = '';
          ob.step = 5;
          render();
        },
      },
    );
    obTalk({ role: 'star', text: `${curNick},你平时最喜欢什么呀?告诉我嘛,我记在小本本里!`, emotion: 'playful' });
  } else if (s === 5) {
    const g = ob.gender === 'boy' ? 'boy' : 'girl';
    const aura = ob.auraColor || E.HERO_AURA_PRESETS[0].color;
    const customHero = ob.customHeroName || '';
    const auraSwatches = E.HERO_AURA_PRESETS.map(
      (a) => `<button type="button" class="aura-swatch ${a.color === aura ? 'on' : ''}" data-act="aura" data-c="${a.color}" title="${a.name}" style="--sw:${a.color}"><i></i><span>${a.name}</span></button>`,
    ).join('');
    const cards = Object.values(E.CLASSES)
      .map((c) => {
        const hName = customHero || (g === 'boy' ? c.heroBoy || c.hero : c.heroGirl || c.hero);
        return `<button class="class-card" data-act="cls" data-c="${c.id}">
          <div class="face-xl" style="box-shadow:0 0 0 3px ${aura}, 0 0 22px ${aura}55">${portrait(c.id, 'proud', { gender: g, skinColor: aura })}</div>
          <b>${c.name} · ${esc(hName)}</b><span class="muted small">适合${c.style}</span>
          <div class="class-rule"><span class="tag">被动</span><span>${esc(c.passive)}</span></div>
          <div class="class-rule"><span class="tag accent">招牌</span><span>${c.skill.name}:${esc(c.skill.desc)}</span></div>
        </button>`;
      })
      .join('');
    mount(
      shell(
        5,
        `<div class="theater-card wide">
          <div class="class-step-head">
            <div>
              <h1>自定义你的专属角色与星光职业</h1>
              <p class="lead">自由设计性别形象、专属角色名与星光光环色，再选 5 大职业之一启程（随时可在主城重新定制）!</p>
            </div>
            <div class="seg gender-seg" role="tablist" aria-label="形象性别选择">
              <button type="button" class="seg-btn ${g === 'girl' ? 'on' : ''}" data-act="gender" data-g="girl">元气女生</button>
              <button type="button" class="seg-btn ${g === 'boy' ? 'on' : ''}" data-act="gender" data-g="boy">阳光男生</button>
            </div>
          </div>
          <div class="hero-designer-bar">
            <label class="field">
              <span>自定义英雄角色名（选填，留空用职业默认名）</span>
              <input id="customHeroName" type="text" maxlength="12" value="${esc(customHero)}" placeholder="例如 星耀剑神 / 清风侠 / 留空默认">
            </label>
            <div class="field">
              <span>专属角色光环色（实时生效于 3D 战斗舞台）</span>
              <div class="aura-swatches">${auraSwatches}</div>
            </div>
          </div>
          <div class="class-grid class-grid-5">${cards}</div>
          <div class="btns"><button class="btn ghost" data-act="prev">上一步</button></div>
        </div>`,
      ),
      {
        ...commonHandlers,
        prev: () => {
          ob.step = 4;
          render();
        },
        gender: (el) => {
          const inp = document.getElementById('customHeroName');
          if (inp) ob.customHeroName = inp.value.trim().slice(0, 12);
          ob.gender = el.dataset.g === 'boy' ? 'boy' : 'girl';
          render();
        },
        aura: (el) => {
          const inp = document.getElementById('customHeroName');
          if (inp) ob.customHeroName = inp.value.trim().slice(0, 12);
          ob.auraColor = el.dataset.c;
          render();
        },
        cls: (el) => {
          const t = now();
          const inp = document.getElementById('customHeroName');
          const heroNm = inp ? inp.value.replace(/[<>&"'`]/g, '').trim().slice(0, 12) : ob.customHeroName || '';
          const finalNick = ob.customNick || (ob.adj + ob.noun);
          const save = E.createSave({
            grade: ob.grade,
            term: ob.term || '上',
            nickname: finalNick,
            classId: el.dataset.c,
            gender: g,
            customHeroName: heroNm,
            auraColor: aura,
            favorite: ob.favorite,
            pinHash: ob.pinHash,
            now: t,
          });
          E.ensureDaily(save, t);
          const cid = ob.addChild ? newChildId() : 'primary';
          upsertChild(save, cid);
          ctx.save = save;
          ctx.hubRegion = null;
          ctx.session.greeted = false;
          ctx.session.closed = false;
          ctx.session.closeReason = null;
          ctx.session.timeUp = false;
          store();
          if (cloudSnapshot().loggedIn) {
            pushChildSave(cid, save, { force: true }).catch(() => {});
          }
          go('hub', true);
        },
      },
    );
  }
}

register('onboarding', (opts = {}) => {
  const existingPin = ctx.save && ctx.save.parent && ctx.save.parent.pinHash;
  const addChild = !!(opts && opts.addChild && existingPin);
  ob = {
    step: addChild ? 1 : 0,
    addChild,
    pinHash: addChild ? existingPin : '',
    gender: 'girl',
    adj: ADJ[0],
    noun: NOUN[0],
  };
  render();
});
