// 和小星聊聊:按住说话或打字,小星会记住喜好;每次最多 3 轮,然后引导回到闯关
import { ctx, go, register, now, store } from '../ctx.js';
import { mount, esc, talk, scriptLine, appBar, appBarHandlers } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, sceneBackdrop } from '../art.js';
import { chatReply } from '../companion.js';
import { recognitionSupported, createListener } from '../voice.js';
import { cloudSnapshot, askTutor } from '../cloud.js';

let endTimer = null;
let micCleanup = null;
let chatHistory = [];
let chatBusy = false;

function canUseAiChat(s) {
  const cs = cloudSnapshot();
  const hasModel = !!(cs.config.aiTutor || (cs.account && cs.account.activeModel));
  return !!(cs.loggedIn && hasModel && s && s.settings && s.settings.aiTutor);
}

function clearChatTimers() {
  if (endTimer) {
    clearTimeout(endTimer);
    endTimer = null;
  }
  if (micCleanup) micCleanup();
}

function addMsg(who, text) {
  const log = document.getElementById('chatlog');
  if (!log) return;
  log.insertAdjacentHTML('beforeend', `<div class="msg ${who}"><span>${esc(text)}</span></div>`);
  log.scrollTop = log.scrollHeight;
}

async function handle(text) {
  if (chatBusy) return;
  const s = ctx.save;
  ctx.chatRound += 1;
  addMsg('me', text);
  chatHistory.push({ who: 'me', text });
  const r = chatReply(s, text, now(), ctx.chatRound);
  if (r.flag) {
    s.attention = s.attention || [];
    s.attention.push({ t: now(), flag: r.flag, text });
  }
  store();

  const useAi = !r.flag && canUseAiChat(s);
  let replyLine = r;
  if (useAi) {
    chatBusy = true;
    const log = document.getElementById('chatlog');
    const pending = document.createElement('div');
    pending.className = 'msg star pending';
    pending.innerHTML = '<span>小星正在认真思考…</span>';
    if (log) {
      log.appendChild(pending);
      log.scrollTop = log.scrollHeight;
    }
    try {
      const res = await askTutor({
        question: text,
        grade: s.profile.grade,
        nickname: s.profile.nickname,
        role: 'star',
        favorite: (s.companion && s.companion.memory && s.companion.memory.favorite) || '',
        history: chatHistory.slice(-6),
      });
      if (pending.isConnected) pending.remove();
      if (ctx.screen !== 'chat') {
        chatBusy = false;
        return;
      }
      if (res && res.answer) {
        replyLine = scriptLine('star', res.answer, res.blocked ? 'serious' : 'happy');
        if (res.flag) {
          s.attention = s.attention || [];
          s.attention.push({ t: now(), flag: res.flag, text });
          store();
        }
      }
    } catch (_) {
      if (pending.isConnected) pending.remove();
    }
    chatBusy = false;
  }

  if (ctx.screen !== 'chat') return;
  chatHistory.push({ who: 'star', text: replyLine.text });
  if (chatHistory.length > 12) chatHistory.splice(0, chatHistory.length - 12);
  addMsg('star', replyLine.text);
  talk(replyLine);
  const maxRounds = useAi ? 8 : 3;
  if (ctx.chatRound >= maxRounds) {
    if (endTimer) clearTimeout(endTimer);
    endTimer = setTimeout(() => {
      endTimer = null;
      if (ctx.screen === 'chat') go('hub');
    }, 5000);
  }
}

function render() {
  clearChatTimers();
  chatHistory = [];
  chatBusy = false;
  const s = ctx.save;
  ctx.chatRound = 0;
  const canMic = recognitionSupported();
  const aiOn = canUseAiChat(s);
  mount(
    `<div class="stage-fullscreen sub-stage">
      ${sceneBackdrop('chn')}
      <div class="stage-vignette"></div>
      ${appBar('chat')}
      <main class="page narrow chat sub-world">
        <section class="chat-card">
          <div class="chat-head">
            <div class="face-lg" data-face="star">${portrait('star', 'happy')}</div>
            <div>
              <b>小星 ${aiOn ? '<span class="tag ok">AI 智能伙伴</span>' : '<span class="tag">本地伙伴模式</span>'}</b>
              <span class="muted small">${aiOn ? '已接入你配置的大模型 · 会记住喜好并陪你探索知识' : '伙伴 · 登录家长账号并配置模型即可开启智能对话'}</span>
            </div>
          </div>
          <div id="chatlog" class="chatlog" aria-live="polite"></div>
          <div id="talk" hidden></div>
          <div class="chat-input">
            ${canMic ? `<button class="mic-big" data-act="hold" data-evt="pointerdown">${icon('mic', { size: 22 })}<span>按住说话</span></button>` : ''}
            <form class="type-row" data-act="send" data-evt="submit"><input id="chatin" aria-label="和小星聊天输入框" placeholder="${canMic ? '也可以打字' : '打字和小星聊天'}" maxlength="40" autocomplete="off"><button class="btn primary" type="submit">发送</button></form>
          </div>
          <p class="note">${canMic ? '只在按住按钮时收音,说的话会转成文字。' : '这个浏览器不支持语音识别,推荐用电脑版 Chrome 或 Edge 体验语音。'}家长可以在家长端查看和清除聊天记录与小星的记忆。</p>
        </section>
      </main>
    </div>`,
    {
      ...appBarHandlers,
      nav: (el) => {
        clearChatTimers();
        appBarHandlers.nav(el);
      },
      parent: () => {
        clearChatTimers();
        appBarHandlers.parent();
      },
      send: (el, e) => {
        e.preventDefault();
        const inp = document.getElementById('chatin');
        const v = inp.value.trim();
        if (v) {
          inp.value = '';
          handle(v);
        }
      },
      hold: (el) => {
        if (micCleanup) micCleanup();
        el.classList.add('on');
        const sp0 = el.querySelector('span');
        if (sp0) sp0.textContent = '正在听…松开结束';
        const l = createListener({
          lang: 'zh-CN',
          onResult: (alts) => {
            if (ctx.screen === 'chat') handle(alts[0].text);
          },
          onError: () => {
            if (ctx.screen !== 'chat') return;
            const line = scriptLine('star', '嗯?我没听清,能再说一遍吗?', 'think');
            addMsg('star', line.text);
            talk(line);
          },
        });
        if (!l) {
          el.classList.remove('on');
          if (sp0) sp0.textContent = '按住说话';
          return;
        }
        const up = () => {
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
          micCleanup = null;
          l.stop();
          if (el.isConnected) {
            el.classList.remove('on');
            const sp = el.querySelector('span');
            if (sp) sp.textContent = '按住说话';
          }
        };
        micCleanup = up;
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
        l.start();
      },
    },
  );
  const holdBtn = document.querySelector('.mic-big');
  if (holdBtn) {
    holdBtn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        holdBtn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      }
    });
    holdBtn.addEventListener('keyup', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && micCleanup) {
        e.preventDefault();
        micCleanup();
      }
    });
  }
  const fav = s.companion.memory.favorite;
  const hello = scriptLine('star', fav ? `嗨,${s.profile.nickname}!你上次说喜欢${fav},最近还喜欢吗?` : `嗨,${s.profile.nickname}!今天过得怎么样呀?`, 'happy');
  addMsg('star', hello.text);
  talk(hello);
}

register('chat', render);
