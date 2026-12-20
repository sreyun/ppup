// 入口:加载存档、注册页面、计时(单节与每日时长、护眼休息)。各页面在 screens/ 下。
import { ctx, go, now, store } from './ctx.js';
import { modal, talk } from './ui.js';
import { portrait } from './art.js';
import { say } from './companion.js';
import { setVoiceEnabled, speechSupported } from './voice.js';
import { setSfxEnabled } from './sfx.js';
import { loadSave, listChildren } from './state.js';
import * as E from './engine.js';
import './screens/onboarding.js';
import './screens/profiles.js';
import './screens/hub.js';
import './screens/arena.js';
import './screens/battle.js';
import './screens/result.js';
import './screens/wrongbook.js';
import './screens/shop.js';
import './screens/chat.js';
import { loadCloudConfig } from './cloud.js';
import './screens/closing.js';
import './screens/parent.js';
import './screens/tutor.js';

const MINUTE_MS = 60 * 1000;

function tick() {
  const s = ctx.save;
  const ses = ctx.session;
  if (!s || document.hidden || ses.closed || ctx.screen === 'parent') {
    ses.lastTick = now();
    return;
  }
  const t = now();
  const dt = Math.min(t - ses.lastTick, MINUTE_MS);
  ses.lastTick = t;
  ses.activeMs += dt;
  ses.sinceBreak += dt;
  E.ensureDaily(s, t);
  s.daily.minutes += dt / MINUTE_MS;
  E.addMinutes(s, dt / MINUTE_MS, t);
  store();
  const sessionMin = ses.activeMs / MINUTE_MS;
  if (!ses.timeUp && (sessionMin >= s.settings.sessionMinutes || s.daily.minutes >= s.settings.dailyMinutes)) {
    ses.timeUp = true;
    // 战斗中不打断:答完当前这道题再收尾
    if (!ctx.battle) go('closing', 'time');
  }
  const eyeMin = Math.max(2, Number(s.settings.eyeBreakMinutes) || 15);
  if (ses.sinceBreak >= eyeMin * MINUTE_MS && !ses.timeUp) {
    ses.sinceBreak = 0;
    eyeBreak();
  }
}

// 护眼休息:小星带着看远处 20 秒
function eyeBreak() {
  const line = say(ctx.save, 'star', 'eye_break', {}, now());
  let left = 20;
  const m = modal(`<div class="center eye-break"><div class="face-xl" data-face="star">${portrait('star', 'happy')}</div><h3>护眼时间</h3><p>${line.text}</p><div class="count" id="eb">${left}</div></div>`, {}, { dismissible: false });
  talk(line, { target: '#none' });
  const timer = setInterval(() => {
    if (!m.isConnected) {
      clearInterval(timer);
      return;
    }
    left -= 1;
    const el = m.querySelector('#eb');
    if (el) el.textContent = left;
    if (left <= 0) {
      clearInterval(timer);
      if (m.__cleanup) m.__cleanup();
      else m.remove();
    }
  }, 1000);
}

function boot() {
  if (!speechSupported()) console.info('当前浏览器不支持语音合成,将只显示文字');
  ctx.save = loadSave(now());
  if (!ctx.save) return go('onboarding');
  setVoiceEnabled(ctx.save.settings.voice);
  setSfxEnabled(ctx.save.settings.sfx);
  if (listChildren().length > 1) return go('profiles');
  return go('hub', true);
}

setInterval(tick, 15000);
document.addEventListener('visibilitychange', () => {
  ctx.session.lastTick = now();
});
loadCloudConfig();
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && !navigator.webdriver) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
boot();
