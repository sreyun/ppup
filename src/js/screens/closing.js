// 收尾:时间到、不在可用时段,或孩子自己选择“今天到这里”
import { ctx, go, register, now, store } from '../ctx.js';
import { mount, talk, toast } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, sceneBackdrop } from '../art.js';
import { say } from '../companion.js';
import { stopSpeaking } from '../voice.js';
import * as E from '../engine.js';
import { dayKey } from '../util.js';

function render(reason) {
  stopSpeaking();
  const s = ctx.save;
  ctx.session.closed = true;
  ctx.session.closeReason = reason || 'self';
  const t = now();
  const learned = Object.values(s.mastery).filter((m) => m.last && dayKey(m.last) === dayKey(t)).length;
  const line = reason === 'window' ? say(s, 'tutor', 'out_of_window', { n: s.settings.windowStart }, t) : say(s, 'tutor', 'closing', { n: learned }, t);
  const rec = E.dayRecord(s, t);
  store();
  const title = reason === 'window' ? '现在是休息时间' : reason === 'time' ? '今天的学习时间到啦' : '今天辛苦啦';
  mount(
    `<div class="stage-fullscreen sub-stage closing-stage">
      ${sceneBackdrop('poem')}
      <div class="stage-vignette"></div>
      <main class="page narrow closing sub-world">
        <section class="closing-card">
          <div class="face-xl" data-face="tutor">${portrait('tutor', 'happy')}</div>
          <h1>${title}</h1>
          <div id="talk" class="talk center" aria-live="polite"></div>
          <div class="kpis small">
            <div class="kpi"><b>${Math.round(s.daily.minutes)}</b><span>今天学习(分钟)</span></div>
            <div class="kpi ok"><b>${s.daily.correct}</b><span>答对</span></div>
            <div class="kpi"><b>${rec.stages}</b><span>通关</span></div>
            <div class="kpi"><b>${learned}</b><span>练过的知识点</span></div>
          </div>
          <p class="muted">${reason === 'window' ? `星光大陆每天 ${s.settings.windowStart}:00 到 ${s.settings.windowEnd}:00 开放。` : '让眼睛休息一下,去活动活动身体吧。'}</p>
          <div class="btns center">
            ${reason === 'self' ? `<button class="btn primary" data-act="back">${icon('back', { size: 16 })}我还想再学一会儿</button>` : ''}
            <button class="btn secondary" data-act="parent">${icon('user', { size: 16 })}家长端</button>
          </div>
        </section>
      </main>
    </div>`,
    {
      back: () => {
        // 自己选择的“今天到这里”:重新开一节计时;已经到每日上限时不能绕过,需要家长延长
        const s2 = ctx.save;
        if (s2.daily.minutes >= s2.settings.dailyMinutes) {
          toast('今天的每日学习时长已经用完啦,请家长在家长端延长后再继续', 'warn');
          return;
        }
        ctx.session.activeMs = 0;
        ctx.session.closed = false;
        ctx.session.closeReason = null;
        ctx.session.lastTick = now();
        go('hub');
      },
      parent: () => go('parentGate', 'parent'),
    },
  );
  talk(line);
}

register('closing', render);
