// 全局运行状态与页面切换。各页面模块只依赖这里,互相不直接导入,避免循环依赖。
import { persist } from './state.js';
import { stopSpeaking } from './voice.js';

export const ctx = {
  save: null,
  battle: null,
  screen: '',
  hubRegion: null,
  shopTab: 'weapon',
  parentTab: 'overview',
  wbFilter: 'all',
  chatRound: 0,
  cloudMode: 'login',
  cloudBusy: false,
  cloudNotice: '',
  // 自定义模型配置面板状态(仅家长端内存数据,密钥不上屏,只显示脱敏尾号)
  mc: { loaded: false, configs: [], activeId: '', editingId: '', busy: '', notice: '', error: '', test: null, models: null, modelsFor: '', form: null },
  session: { start: Date.now(), lastTick: Date.now(), activeMs: 0, sinceBreak: 0, timeUp: false, closed: false, closeReason: null, greeted: false },
};

const screens = {};
const navHooks = [];

export function register(name, fn) {
  screens[name] = fn;
}

export function onNavigate(fn) {
  if (typeof fn === 'function') navHooks.push(fn);
}

export function go(name, ...args) {
  if (!screens[name]) throw new Error(`没有这个页面:${name}`);
  stopSpeaking();
  // parentGate 是叠在当前页面上的验证弹窗,不覆盖 ctx.screen,取消后原页面状态保持完好
  if (name === 'parentGate') {
    return screens[name](...args);
  }
  for (const fn of navHooks) {
    try {
      fn(name, ctx.screen);
    } catch (_) {
      // 导航清理钩子失败不阻断切页
    }
  }
  ctx.screen = name;
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') window.scrollTo(0, 0);
  return screens[name](...args);
}

export const now = () => Date.now();

export function store() {
  if (ctx.save) {
    ctx.save.updatedAt = now();
    persist(ctx.save);
  }
}

export function band() {
  return ctx.save && ctx.save.profile.grade <= 2 ? 'low' : 'high';
}
