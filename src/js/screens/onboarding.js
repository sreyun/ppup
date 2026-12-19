// 首次进入:家长确认 → 选年级 → 认识导师与伙伴 → 起名字 → 告诉小星喜好 → 选职业
import { ctx, go, register, now, store } from '../ctx.js';
import { mount, esc, toast, talk } from '../ui.js';
import { icon } from '../icons.js';
import { portrait } from '../art.js';
import { SUPPORTED_GRADES, termsOf, termByDate, gradeContent } from '../content/index.js';
import * as E from '../engine.js';
import { say } from '../companion.js';
import { hashPin } from '../state.js';
import { stopSpeaking } from '../voice.js';
import { cloudSnapshot } from '../cloud.js';

// 首次进入时还没有存档:说话只显示气泡并朗读,不写对话记录
const obTalk = (line) => talk(line, { noSave: true, band: ob.grade <= 2 ? 'low' : 'high' });

const ADJ = ['勇敢的', '聪明的', '快乐的', '闪亮的', '认真的', '机灵的', '温柔的', '神气的'];
const NOUN = ['小鹿', '海豚', '星星', '小虎', '熊猫', '小鹰', '松鼠', '小龙'];
const FAVS = ['小狗', '小猫', '熊猫', '恐龙', '兔子', '海豚', '足球', '画画', '音乐', '宇宙'];
const STEPS = ['家长确认', '选择年级', '认识伙伴', '起个名字', '小小心愿', '选择职业'];

let ob = {};

function shell(step, body) {
  const dots = STEPS.map((s, i) => `<li class="${i < step ? 'done' : i === step ? 'on' : ''}"><span>${i < step ? icon('check', { size: 14 }) : i + 1}</span>${s}</li>`).join('');
  return `<div class="onboard">
    <div class="onboard-head"><div class="logo">${icon('star', { size: 22, fill: true })}<b>星光秘境</b><span>小学闯关学习</span></div>
    <ol class="stepper" aria-label="进度">${dots}</ol></div>
    <div class="onboard-body">${body}</div>
  </div>`;
}

function render() {
  const s = ob.step;
  if (s === 0) {
    const cloudOn = !!(cloudSnapshot().config && cloudSnapshot().config.accounts);
    mount(
      shell(
        0,
        `<form class="card form-card" data-act="next" data-evt="submit">
          <h1>欢迎来到星光秘境</h1>
          <p class="lead">孩子在这里通过答题闯关学习,墨老师和小星会一路陪着他。开始前,请家长花一分钟完成设置。</p>
          <ul class="checklist">
            <li>${icon('check')}免费,没有充值和内购,也没有广告</li>
            <li>${icon('check')}默认每节 15 至 25 分钟、每天 30 至 45 分钟,可在家长端调整</li>
            <li>${icon('check')}${cloudOn ? '学习数据默认保存在本机浏览器,家长也可在家长端登录账号开启云端同步' : '学习数据只保存在这台设备的浏览器里'}</li>
            <li>${icon('check')}墨老师和小星是程序扮演的游戏角色,会如实告诉孩子</li>
            <li>${icon('check')}语音对话只在按住按钮时收音,玩家之间不能自由聊天</li>
          </ul>
          <div class="field-row">
            <label class="field"><span>设置 4 位家长密码</span><input id="pin1" inputmode="numeric" maxlength="4" type="password" autocomplete="new-password" placeholder="进入家长端时使用"></label>
            <label class="field"><span>再输入一次</span><input id="pin2" inputmode="numeric" maxlength="4" type="password" autocomplete="new-password"></label>
          </div>
          <label class="check"><input type="checkbox" id="agree"><span>我是孩子的监护人,同意孩子使用</span></label>
          <div class="btns end"><button class="btn primary lg" type="submit">确认并继续</button></div>
        </form>`,
      ),
      {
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
    const tiles = SUPPORTED_GRADES.map((g) => {
      const terms = termsOf(g);
      const c = gradeContent(g, terms.includes(suggested) ? suggested : terms[0]);
      const subjects = c.REGIONS.map((r) => r.subject).join(' · ');
      const total = terms.map((t) => gradeContent(g, t)).reduce((a, x) => a + x.REGIONS.reduce((b, r) => b + r.stages.length, 0), 0);
      const kps = terms.map((t) => gradeContent(g, t)).reduce((a, x) => a + x.KNOWLEDGE_POINTS.length, 0);
      // 两个学期都开放时,按当前日期推荐的学期排在前面
      const ordered = terms.slice().sort((a, b) => Number(b === suggested) - Number(a === suggested));
      const btns = ordered
        .map((t) => `<button class="btn ${t === ordered[0] ? 'primary' : 'secondary'} sm" data-act="grade" data-g="${g}" data-t="${t}">${t}学期${t === suggested && terms.length > 1 ? '(推荐)' : ''}</button>`)
        .join('');
      return `<div class="grade-tile"><span class="grade-num">${g}</span><b>${c.label}</b><span class="muted">${subjects}</span><span class="small muted">${kps} 个知识点 · ${total} 个关卡</span><span class="term-btns">${btns}</span></div>`;
    }).join('');
    mount(shell(1, `<div class="card form-card"><h1>孩子在读几年级?</h1><p class="lead">题目按年级和学期的教材单元组织,之后切换年级或学期需要家长密码。</p><div class="grade-grid">${tiles}</div><div class="btns"><button class="btn ghost" data-act="prev">上一步</button></div></div>`), {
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
    });
  } else if (s === 2) {
    const tmp = { profile: { nickname: '小守护者', grade: ob.grade }, companion: { usedLines: {} }, dialogueLog: [] };
    const intro = say(tmp, 'tutor', 'greet_first', {}, now());
    mount(
      shell(
        2,
        `<div class="card form-card meet-card">
          <div class="meet">
            <figure><div class="face-xl" data-face="tutor">${portrait('tutor', 'happy')}</div><figcaption><b>墨老师</b><span>导师 · 约 26 岁 · 讲解与提示</span></figcaption></figure>
            <figure><div class="face-xl" data-face="star">${portrait('star', 'happy')}</div><figcaption><b>小星</b><span>伙伴 · 和你同龄 · 陪你闯关</span></figcaption></figure>
          </div>
          <div id="talk" class="talk center" aria-live="polite"></div>
          <p class="note">墨老师负责讲解与追问,小星负责陪练、读题和给你打气。</p>
          <div class="btns end"><button class="btn ghost" data-act="prev">上一步</button><button class="btn primary lg" data-act="next">你们好!</button></div>
        </div>`,
      ),
      {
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
      return obTalk({ role: 'star', text: ob.grade <= 2 ? '嘿嘿,我是小星!以后我们一起打怪,题目我来帮你读哦。' : '嗨,我是小星。以后打怪我陪着你,题目我先帮你念一遍。', emotion: 'playful' });
    });
  } else if (s === 3) {
    mount(
      shell(
        3,
        `<div class="card form-card">
          <h1>给自己起个闯关名字</h1>
          <p class="lead">名字由词语组合而成,不用填写真实姓名。</p>
          <div class="name-preview">${esc(ob.adj + ob.noun)}</div>
          <div class="pick-label">选一个形容词</div>
          <div class="chips">${ADJ.map((a) => `<button class="chip-btn ${a === ob.adj ? 'on' : ''}" data-act="adj" data-v="${a}" aria-pressed="${a === ob.adj}">${a}</button>`).join('')}</div>
          <div class="pick-label">再选一个名字</div>
          <div class="chips">${NOUN.map((n) => `<button class="chip-btn ${n === ob.noun ? 'on' : ''}" data-act="noun" data-v="${n}" aria-pressed="${n === ob.noun}">${n}</button>`).join('')}</div>
          <div class="btns end"><button class="btn ghost" data-act="prev">上一步</button><button class="btn primary lg" data-act="next">就叫这个</button></div>
        </div>`,
      ),
      {
        prev: () => {
          ob.step = 2;
          render();
        },
        adj: (el) => {
          ob.adj = el.dataset.v;
          render();
        },
        noun: (el) => {
          ob.noun = el.dataset.v;
          render();
        },
        next: () => {
          ob.step = 4;
          render();
        },
      },
    );
  } else if (s === 4) {
    mount(
      shell(
        4,
        `<div class="card form-card">
          <div class="speaker-row"><div class="face-lg" data-face="star">${portrait('star', 'playful')}</div><div id="talk" class="talk" aria-live="polite"></div></div>
          <div class="chips big">${FAVS.map((f) => `<button class="chip-btn" data-act="fav" data-v="${f}">${f}</button>`).join('')}</div>
          <div class="btns end"><button class="btn ghost" data-act="prev">上一步</button><button class="btn ghost" data-act="skip">先保密</button></div>
        </div>`,
      ),
      {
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
    obTalk({ role: 'star', text: `${ob.adj}${ob.noun},你最喜欢什么呀?告诉我嘛,我想记住。`, emotion: 'playful' });
  } else if (s === 5) {
    const cards = Object.values(E.CLASSES)
      .map(
        (c) => `<button class="class-card" data-act="cls" data-c="${c.id}">
          <div class="face-lg">${portrait(c.id, 'proud')}</div>
          <b>${c.name}</b><span class="muted small">${c.hero} · 适合${c.style}</span>
          <div class="class-rule"><span class="tag">被动</span>${esc(c.passive)}</div>
          <div class="class-rule"><span class="tag accent">招牌</span>${c.skill.name}:${esc(c.skill.desc)}</div>
        </button>`,
      )
      .join('');
    mount(shell(5, `<div class="card form-card wide"><h1>选择你的职业</h1><p class="lead">职业只改变“怎么赢”,三种职业一样强,选一个你最喜欢的风格出发吧。</p><div class="class-grid">${cards}</div><div class="btns"><button class="btn ghost" data-act="prev">上一步</button></div></div>`), {
      prev: () => {
        ob.step = 4;
        render();
      },
      cls: (el) => {
        const t = now();
        ctx.save = E.createSave({ grade: ob.grade, term: ob.term || '上', nickname: ob.adj + ob.noun, classId: el.dataset.c, favorite: ob.favorite, pinHash: ob.pinHash, now: t });
        E.ensureDaily(ctx.save, t);
        store();
        go('hub', true);
      },
    });
  }
}

register('onboarding', () => {
  ob = { step: 0, adj: ADJ[0], noun: NOUN[0] };
  render();
});
