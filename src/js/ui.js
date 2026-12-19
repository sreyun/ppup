// 界面公共部件:挂载与事件绑定、弹窗、提示、角色说话、顶部导航栏。
import { ctx, go, now, store, band, onNavigate } from './ctx.js';
import { icon } from './icons.js';
import { portrait } from './art.js';
import { say, logDialogue, CHARACTERS } from './companion.js';
import { speak, setVoiceEnabled } from './voice.js';
import * as E from './engine.js';
import { courseOf } from './content/index.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const app = () => document.getElementById('app');

export function mount(html, handlers = {}) {
  clearTypeTimers();
  const root = app();
  root.innerHTML = html;
  bind(root, handlers);
}

// 事件委托:一个容器只挂一组监听,重绘时不用给每个按钮重新绑定。
// 之前每渲染一次就给所有 [data-act] 元素逐个 addEventListener,题目和技能栏重绘频繁,白花不少时间。
const DELEGATED_EVENTS = ['click', 'pointerdown', 'submit', 'change', 'input'];

export function bind(root, handlers) {
  if (!root) return;
  const state = root.__acts || (root.__acts = { handlers: {}, bound: false });
  // 每次重绘都换成最新的处理函数(闭包里是当前的题目、战斗状态)
  state.handlers = handlers || {};
  if (state.bound) return;
  state.bound = true;
  for (const evt of DELEGATED_EVENTS) {
    root.addEventListener(evt, (e) => {
      const target = e.target;
      const el = target && target.closest ? target.closest('[data-act]') : null;
      if (!el || !root.contains(el)) return;
      if ((el.dataset.evt || 'click') !== evt) return;
      const fn = state.handlers[el.dataset.act];
      if (!fn) return;
      // 内层容器已经处理过就不再往外层重复触发
      if (e.__ppupHandled) return;
      e.__ppupHandled = true;
      fn(el, e);
    });
  }
}

export function toast(text, kind = '') {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div');
  t.className = `toast ${kind}`;
  t.setAttribute('role', 'status');
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2400);
}

let modalSeq = 0;

export function modal(html, handlers = {}, { wide = false, dismissible = true, onCancel = null } = {}) {
  closeModal();
  const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const m = document.createElement('div');
  m.className = 'modal-mask';
  const titleId = `modal-title-${++modalSeq}`;
  m.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  const dialog = m.querySelector('.modal');
  const heading = dialog && dialog.querySelector('h3');
  if (heading) {
    heading.id = heading.id || titleId;
    dialog.setAttribute('aria-labelledby', heading.id);
  }
  let cleaned = false;
  const onKey = (e) => {
    if (e.key === 'Escape' && dismissible) {
      e.preventDefault();
      cleanup(true);
      return;
    }
    if (e.key === 'Tab' && dialog) {
      const focusables = [...dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      if (!focusables.length) return;
      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
  };
  const cleanup = (triggerCancel = false) => {
    if (cleaned) return;
    cleaned = true;
    document.removeEventListener('keydown', onKey, true);
    m.remove();
    if (triggerCancel && typeof onCancel === 'function') onCancel();
    if (prevFocus && prevFocus.isConnected) prevFocus.focus();
  };
  m.__cleanup = cleanup;
  document.body.appendChild(m);
  document.addEventListener('keydown', onKey, true);
  bind(m, { close: () => cleanup(true), ...handlers });
  const first = m.querySelector('input, select, textarea, button.primary, button');
  if (first) first.focus();
  return m;
}

export function closeModal() {
  document.querySelectorAll('.modal-mask').forEach((m) => {
    if (typeof m.__cleanup === 'function') m.__cleanup(true);
    else m.remove();
  });
}

// 确认对话框:返回 Promise<boolean>
export function confirmBox({ title, body, ok = '确定', cancel = '再想想', danger = false }) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => {
      if (settled) return;
      settled = true;
      resolve(v);
    };
    const m = modal(
      `<h3>${esc(title)}</h3><div class="modal-body">${body}</div>
       <div class="btns end"><button class="btn ghost" data-act="no">${esc(cancel)}</button><button class="btn ${danger ? 'danger' : 'primary'}" data-act="yes">${esc(ok)}</button></div>`,
      {
        yes: () => {
          done(true);
          if (m.__cleanup) m.__cleanup(false);
        },
        no: () => {
          done(false);
          if (m.__cleanup) m.__cleanup(false);
        },
      },
      { onCancel: () => done(false) },
    );
  });
}

const talkTokens = {};
const typeTimers = {};

function clearTypeTimers() {
  for (const k of Object.keys(typeTimers)) {
    if (typeTimers[k]) {
      clearInterval(typeTimers[k]);
      typeTimers[k] = null;
    }
  }
}

onNavigate(() => {
  clearTypeTimers();
  closeModal();
});

function shouldTypewrite() {
  if (typeof window === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.webdriver) return false;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

// 角色说一句:自然逐字打字机显字(点击气泡立刻完整显示)+ 换上对应表情 + 对应声线朗读
export function talk(line, { target = '#talk', speakIt = true, noSave = false, band: bandOverride } = {}) {
  if (!line) return Promise.resolve();
  const box = document.querySelector(target);
  if (box) {
    if (typeTimers[target]) {
      clearInterval(typeTimers[target]);
      typeTimers[target] = null;
    }
    const ch = CHARACTERS[line.role];
    const full = String(line.text || '');
    const animate = speakIt && shouldTypewrite() && full.length > 6;
    box.innerHTML = `<div class="bubble ${line.role} ${animate ? 'typing-in' : ''}" aria-live="polite"><div class="who">${esc(ch ? ch.name : '')}</div><div class="text">${animate ? '' : esc(full)}</div></div>`;
    if (animate) {
      const txtEl = box.querySelector('.text');
      const bub = box.querySelector('.bubble');
      const chars = [...full];
      let idx = 0;
      const finishType = () => {
        if (typeTimers[target]) {
          clearInterval(typeTimers[target]);
          typeTimers[target] = null;
        }
        if (txtEl && txtEl.isConnected) txtEl.textContent = full;
        if (bub && bub.isConnected) bub.classList.remove('typing-in');
      };
      if (bub) bub.addEventListener('click', finishType, { once: true });
      typeTimers[target] = setInterval(() => {
        if (!txtEl || !txtEl.isConnected) return finishType();
        idx += 2;
        txtEl.textContent = chars.slice(0, idx).join('');
        if (idx >= chars.length) finishType();
      }, 42);
    }
  }
  document.querySelectorAll(`[data-face="${line.role}"]`).forEach((f) => {
    f.innerHTML = portrait(line.role, line.emotion);
  });
  if (!speakIt) return Promise.resolve();
  let p;
  if (noSave) p = speak(line.text, { role: line.role, band: bandOverride || 'low', emotion: line.emotion });
  else if (!ctx.save || !ctx.save.settings.voice) return Promise.resolve();
  else p = speak(line.text, { role: line.role, band: bandOverride || band(), emotion: line.emotion, prefs: ctx.save.settings });
  // 说话时嘴巴动起来,说完停下(按角色序号防连续说话时提前移除)
  const tok = (talkTokens[line.role] = (talkTokens[line.role] || 0) + 1);
  const faces = document.querySelectorAll(`[data-face="${line.role}"]`);
  faces.forEach((f) => f.classList.add('talking'));
  return p.finally(() => {
    if (talkTokens[line.role] === tok) faces.forEach((f) => f.classList.remove('talking'));
  });
}

export function scriptLine(role, text, emotion = 'encourage') {
  if (ctx.save) logDialogue(ctx.save, role, text, 'script', now());
  return { role, text, emotion };
}

// 台词库开头一句 + 本题的具体讲解,合成一句话记录和朗读
export function compose(role, scene, extra) {
  const l = say(ctx.save, role, scene, {}, now());
  ctx.save.dialogueLog.pop();
  return scriptLine(role, `${l.text}${extra}`, l.emotion);
}

export function skinColor() {
  const it = E.ITEMS.find((i) => i.id === ctx.save.equipped.skin);
  return it ? it.color : undefined;
}

// 顶部导航栏:身份与等级、主导航、货币、声音与家长入口
const NAV = [
  ['hub', '闯关地图', 'map'],
  ['arena', '星光擂台', 'trophy'],
  ['wrongbook', '逃跑名册', 'book'],
  ['shop', '商城', 'bag'],
  ['chat', '和小星聊聊', 'chat'],
];

export function appBar(active) {
  const s = ctx.save;
  const h = s.hero;
  const pct = Math.round((h.exp / E.expToNext(h.level)) * 100);
  const cls = E.CLASSES[s.profile.classId];
  const due = E.dueWrongs(s, now(), true).length;
  const nav = NAV.filter(([k]) => k !== 'chat' || s.settings.voiceChat)
    .map(
      ([k, label, ic]) =>
        `<button class="nav-item ${active === k ? 'on' : ''}" data-act="nav" data-to="${k}" ${active === k ? 'aria-current="page"' : ''}>${icon(ic, { size: 18 })}<span>${label}</span>${k === 'wrongbook' && due ? `<em class="badge">${due}</em>` : ''}</button>`,
    )
    .join('');
  return `<header class="appbar">
    <div class="appbar-in">
      <div class="brand">
        <div class="avatar" data-face="${s.profile.classId}">${portrait(s.profile.classId, 'happy', { skinColor: skinColor(), gender: E.heroGender(s) })}</div>
        <div class="who">
          <b>${esc(s.profile.nickname)}</b>
          <span class="muted small">${courseOf(s).fullLabel} · ${cls.name} · Lv.${h.level}</span>
          <span class="xp" title="经验 ${h.exp}/${E.expToNext(h.level)}"><i style="width:${pct}%"></i></span>
        </div>
      </div>
      <nav class="nav" aria-label="主导航">${nav}</nav>
      <div class="wallet">
        <span class="chip gold" title="金币">${icon('coin', { size: 16 })}${s.wallet.gold}</span>
        <span class="chip ticket" title="星愿券">${icon('ticket', { size: 16 })}${s.wallet.tickets}</span>
        <button class="icon-btn" data-act="profiles" title="家庭大厅(切换多子女)" aria-label="家庭成员切换">${icon('star')}</button>
        <button class="icon-btn" data-act="voice" title="${s.settings.voice ? '关闭声音' : '打开声音'}" aria-label="声音开关" aria-pressed="${s.settings.voice ? 'true' : 'false'}">${icon(s.settings.voice ? 'speaker' : 'mute')}</button>
        <button class="icon-btn" data-act="parent" title="家长" aria-label="家长">${icon('user')}</button>
      </div>
    </div>
  </header>`;
}

export const appBarHandlers = {
  nav: (el) => go(el.dataset.to),
  profiles: () => go('profiles'),
  voice: (el) => {
    const s = ctx.save;
    s.settings.voice = !s.settings.voice;
    setVoiceEnabled(s.settings.voice);
    store();
    el.innerHTML = icon(s.settings.voice ? 'speaker' : 'mute');
    el.title = s.settings.voice ? '关闭声音' : '打开声音';
    el.setAttribute('aria-pressed', s.settings.voice ? 'true' : 'false');
    toast(s.settings.voice ? '声音已打开' : '声音已关闭');
  },
  parent: () => go('parentGate', 'parent'),
};

export function stars(n, max = 3) {
  let out = '';
  for (let i = 0; i < max; i++) out += `<span class="st ${i < n ? 'on' : ''}">${icon('star', { size: 16, fill: i < n })}</span>`;
  return `<span class="stars" aria-label="${n} 星">${out}</span>`;
}

export function bar(pct, cls = '') {
  return `<span class="pbar ${cls}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></span>`;
}
