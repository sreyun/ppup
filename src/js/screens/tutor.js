// 问墨老师:二期自由提问。需要服务端开通 AI、家长登录、家长打开开关并同步存档。
// 回答由大模型生成,但入口和输出都经过儿童安全过滤;越界或不安内容会记入家长端“需要关注”。
import { ctx, go, register, now, store, band } from '../ctx.js';
import { mount, esc, toast, appBar, appBarHandlers } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, sceneBackdrop } from '../art.js';
import { logDialogue } from '../companion.js';
import { speak, stopSpeaking } from '../voice.js';
import { loadCloudConfig, cloudSnapshot, refreshAccount, askTutor, cloudErrorText } from '../cloud.js';

const SUGGESTIONS = ['为什么天是蓝的?', '遇到不会的题,第一步该做什么?', '月亮为什么会变形状?'];
let state = { messages: [], left: null, busy: false, note: '' };

function authProblem(cs, s) {
  if (!cs.configLoaded) return { kind: 'loading', text: '正在检查云端服务…' };
  if (cs.token && !cs.account && cs.config.accounts) return { kind: 'loading', text: '正在恢复家长登录…' };
  if (!cs.config.ai && !(cs.account && cs.account.activeModel)) return { kind: 'off', text: '云端暂时没有开通“墨老师自由提问”。' };
  if (!cs.token) return { kind: 'login', text: '自由提问需要先由家长登录账号。' };
  if (!cs.account) return { kind: 'loading', text: '正在恢复家长登录…' };
  if (!s.settings.aiTutor) return { kind: 'switch', text: '家长还没有打开“墨老师自由提问”开关。' };
  return null;
}

function gateScreen(problem) {
  const needsParent = problem.kind === 'login' || problem.kind === 'switch';
  mount(
    `<div class="stage-fullscreen sub-stage">
      ${sceneBackdrop('math')}
      <div class="stage-vignette"></div>
      ${appBar('')}
      <main class="page narrow tutor-gate sub-world">
        <section class="panel tutor-gate-card">
          <div class="face-lg" data-face="tutor">${portrait('tutor', 'encourage')}</div>
          <h2>还不能向墨老师自由提问</h2>
          <p class="muted">${esc(problem.text)}</p>
          <p class="small muted">为了孩子的使用安全,自由提问默认关闭:需要家长登录账号、确认监护同意,并在家长端打开开关后把存档同步到云端。每次提问都有每日额度与内容安全过滤。</p>
          ${state.note ? `<div class="notice">${esc(state.note)}</div>` : ''}
          <div class="btns center">
            <button class="btn ghost" data-act="home">${icon('back', { size: 16 })}回到地图</button>
            ${needsParent ? `<button class="btn primary" data-act="setup">${icon('user', { size: 16 })}请家长设置</button>` : ''}
            ${problem.kind === 'loading' || problem.kind === 'off' ? `<button class="btn secondary" data-act="recheck">${icon('refresh', { size: 16 })}重新检查</button>` : ''}
          </div>
        </section>
      </main>
    </div>`,
    {
      ...appBarHandlers,
      home: () => go('hub'),
      recheck: async () => {
        state.note = '';
        gateScreen.refreshTried = false;
        try {
          await loadCloudConfig();
          if (cloudSnapshot().token && !cloudSnapshot().account) await refreshAccount();
        } catch (e) {
          state.note = cloudErrorText(e);
        }
        if (ctx.screen === 'tutor') render();
      },
      setup: () => {
        ctx.parentTab = cloudSnapshot().loggedIn ? 'time' : 'cloud';
        go('parentGate', 'parent');
      },
    },
  );
}

function messageHtml(m) {
  if (m.who === 'sys') return `<div class="msg sys"><span>${esc(m.text)}</span></div>`;
  if (m.who === 'me') return `<div class="msg me"><span>${esc(m.text)}</span></div>`;
  return `<div class="msg tutor"><span>${esc(m.text)}</span></div>`;
}

function draw(reRender = false) {
  if (reRender) return render();
  const log = document.getElementById('tutorLog');
  if (log) {
    log.innerHTML = state.messages.map(messageHtml).join('') + (state.busy ? '<div class="msg tutor typing"><span>墨老师正在想……</span></div>' : '');
    log.scrollTop = log.scrollHeight;
  }
  const cs = cloudSnapshot();
  const left = state.left;
  const out = left === 0;
  const input = document.getElementById('tutorIn');
  const btn = document.getElementById('tutorSend');
  if (input) {
    input.disabled = state.busy || out;
    input.placeholder = out ? '今天的问题额度用完啦,明天再来问墨老师吧' : '把不懂的问题告诉墨老师…';
  }
  if (btn) btn.disabled = state.busy || out;
  const quota = document.getElementById('tutorQuota');
  if (quota) quota.textContent = out ? '今天的问题额度已经用完' : left === null ? `每天最多 ${cs.config.aiDaily || 0} 次提问` : `今天还能问 ${left} 次`;
  document.querySelectorAll('#tutorSugs .chip-btn').forEach((b) => (b.disabled = state.busy || out));
  return undefined;
}

async function ask(text) {
  const question = String(text || '').trim();
  if (!question || state.busy) return;
  const s = ctx.save;
  if (state.left === 0) return toast('今天的问题额度用完啦,明天再来问墨老师吧', 'warn');
  state.busy = true;
  state.note = '';
  state.messages.push({ who: 'me', text: question });
  draw();
  const t = now();
  logDialogue(s, 'child', question, 'ai', t);
  try {
    const r = await askTutor({ question, grade: s.profile.grade, subject: courseOfSafe(s), nickname: s.profile.nickname });
    state.messages.push({ who: 'tutor', text: r.answer || '墨老师想了想,没找到合适的说法,换个问法再试试?' });
    if (typeof r.left === 'number') state.left = r.left;
    if (r.flag) {
      s.attention = s.attention || [];
      s.attention.push({ t: now(), flag: r.flag, text: question });
      state.note = r.flag === 'distress' ? '这段话让墨老师有些担心,已经记进家长端的“需要关注”,请记得抱抱孩子、聊聊发生了什么。' : '这个问题不太适合在这里聊,墨老师已经温和地引导回学习;家长端“需要关注”里也记了一笔。';
    }
    logDialogue(s, 'tutor', r.answer || '', r.blocked ? 'safety' : 'ai', now());
    store();
    if (s.settings.voice && ctx.screen === 'tutor') speak(r.answer || '', { role: 'tutor', band: band(), emotion: 'encourage', prefs: s.settings });
  } catch (e) {
    let msg = cloudErrorText(e);
    if (e.code === 'ai_off') msg = '家长还没有把打开自由提问后的存档同步到云端。请家长到“家长端 → 账号与同步”上传一次本机存档。';
    else if (e.code === 'ai_disabled') msg = '云端暂时没有开通自由提问。';
    else if (e.status === 401) msg = '家长登录已过期,请重新登录后再问。';
    state.messages.push({ who: 'sys', text: msg });
    state.note = e.code === 'ai_off' ? '需要家长在“账号与同步”上传一次存档,让自由提问开关在云端生效。' : '';
    if (e.status === 401) gateScreen.refreshTried = false;
  }
  state.busy = false;
  if (ctx.screen === 'tutor') draw();
  else return;
}

// 当前学科只作为模型上下文;自由提问不局限于某一科,这里取当前课程的年级信息即可
function courseOfSafe(s) {
  return s.profile.grade <= 2 ? '小学数学与语文' : '小学数学、语文、英语';
}

function render() {
  const s = ctx.save;
  const cs = cloudSnapshot();
  if (!cs.configLoaded && !gateScreen.pending) {
    gateScreen.pending = true;
    loadCloudConfig().then(() => {
      gateScreen.pending = false;
      if (ctx.screen === 'tutor') render();
    });
  }
  if (cs.token && !cs.account && cs.config.accounts && !gateScreen.refreshTried) {
    gateScreen.refreshTried = true;
    refreshAccount()
      .catch((e) => {
        state.note = cloudErrorText(e);
      })
      .finally(() => {
        if (ctx.screen === 'tutor') render();
      });
  }
  const problem = authProblem(cs, s);
  if (problem) return gateScreen(problem);
  if (!state.greeted) {
    state.messages = [
      {
        who: 'tutor',
        text: `${s.profile.nickname},你好,我是墨老师,由程序扮演。有不懂的地方或者好奇的问题都可以问我。遇到题目,我会先给你思路和提示,不直接报答案;如果问题不适合在这里聊,我会告诉你。`,
      },
    ];
    state.greeted = true;
  }
  mount(
    `<div class="stage-fullscreen sub-stage">
      ${sceneBackdrop('math')}
      <div class="stage-vignette"></div>
      ${appBar('')}
      <main class="page narrow tutor-page sub-world">
        <section class="chat-card tutor-card">
          <div class="chat-head tutor-head">
            <div class="face-lg" data-face="tutor">${portrait('tutor', 'happy')}</div>
            <div class="tutor-head-txt"><b>墨老师 · 自由提问</b><span class="muted small">由程序扮演 · 回答由云端大模型生成并经过儿童安全过滤</span></div>
            <span class="tag accent" id="tutorQuota">${state.left === null ? `每天最多 ${cs.config.aiDaily || 0} 次提问` : state.left === 0 ? '今天的问题额度已经用完' : `今天还能问 ${state.left} 次`}</span>
          </div>
          <div id="tutorLog" class="chatlog tutor-log" aria-live="polite"></div>
          <div class="tutor-sugs" id="tutorSugs">${SUGGESTIONS.map((q) => `<button class="chip-btn sm" data-act="sug" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
          <div class="chat-input">
            <form class="type-row" data-act="send" data-evt="submit" autocomplete="off">
              <input id="tutorIn" maxlength="120" placeholder="把不懂的问题告诉墨老师…" aria-label="向墨老师提问">
              <button class="btn primary" id="tutorSend" type="submit">${icon('sparkle', { size: 16 })}提问</button>
            </form>
            <p class="small muted tutor-note">不要输入姓名、学校、住址、电话等个人信息;墨老师不会记住个人信息。每次提问会占用当日额度,回答问题请以课本和老师讲解为准。${state.note ? `<b class="tutor-warn">${esc(state.note)}</b>` : ''}</p>
          </div>
        </section>
        <div class="btns center"><button class="btn glass" data-act="home">${icon('back', { size: 16 })}回到地图</button><button class="btn glass" data-act="clear">${icon('refresh', { size: 16 })}清空本次对话</button></div>
      </main>
    </div>`,
    {
      ...appBarHandlers,
      home: () => go('hub'),
      send: (el, e) => {
        e.preventDefault();
        const inp = document.getElementById('tutorIn');
        const v = inp.value.trim();
        if (!v) return;
        inp.value = '';
        ask(v);
      },
      sug: (el) => ask(el.dataset.q),
      clear: () => {
        stopSpeaking();
        state = { messages: [], left: state.left, busy: false, note: '', greeted: false };
        render();
      },
    },
  );
  // 让输入框重新获得焦点,准备下一次提问
  draw();
  const inp = document.getElementById('tutorIn');
  if (inp && !inp.disabled) inp.focus();
}

// 进入页面时开一次新的对话(保留今天剩余额度的提示);登录状态变化时清空旧对话
register('tutor', () => {
  const cs = cloudSnapshot();
  gateScreen.refreshTried = false;
  state = { messages: [], left: cs.loggedIn ? state.left : null, busy: false, note: '' };
  render();
});
