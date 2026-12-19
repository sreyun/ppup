// 和小星聊聊:按住说话或打字,小星会记住喜好;每次最多 3 轮,然后引导回到闯关
import { ctx, go, register, now, store } from '../ctx.js';
import { mount, esc, talk, scriptLine, appBar, appBarHandlers } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, sceneBackdrop } from '../art.js';
import { chatReply } from '../companion.js';
import { recognitionSupported, createListener } from '../voice.js';

let endTimer = null;
let micCleanup = null;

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

function handle(text) {
  const s = ctx.save;
  ctx.chatRound += 1;
  addMsg('me', text);
  const r = chatReply(s, text, now(), ctx.chatRound);
  if (r.flag) {
    s.attention = s.attention || [];
    s.attention.push({ t: now(), flag: r.flag, text });
  }
  store();
  addMsg('star', r.text);
  talk(r);
  if (r.end) {
    if (endTimer) clearTimeout(endTimer);
    endTimer = setTimeout(() => {
      endTimer = null;
      if (ctx.screen === 'chat') go('hub');
    }, 4500);
  }
}

function render() {
  clearChatTimers();
  const s = ctx.save;
  ctx.chatRound = 0;
  const canMic = recognitionSupported();
  mount(
    `<div class="stage-fullscreen sub-stage">
      ${sceneBackdrop('chn')}
      <div class="stage-vignette"></div>
      ${appBar('chat')}
      <main class="page narrow chat sub-world">
        <section class="chat-card">
          <div class="chat-head"><div class="face-lg" data-face="star">${portrait('star', 'happy')}</div><div><b>小星</b><span class="muted small">伙伴 · 由程序扮演 · 会记住你说的喜好</span></div></div>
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
