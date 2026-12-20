// 战斗音效:全部用 Web Audio 实时合成,不依赖任何音频文件,离线也能播放。
// 家长端或战斗界面可以单独关闭音效;浏览器没有音频能力时所有函数安全地什么都不做。
let ac = null;
let enabled = true;
let master = null;

const AudioCtor = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;

export function setSfxEnabled(v) {
  enabled = !!v;
  if (!enabled && ac && ac.state === 'running') {
    // 关掉时把正在发声的节点快速淡出:master 断开即可
    try {
      master.gain.setTargetAtTime(0, ac.currentTime, 0.02);
    } catch (_) {
      /* 忽略 */
    }
  } else if (enabled && ac && master) {
    try {
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      master.gain.setTargetAtTime(0.5, ac.currentTime, 0.02);
    } catch (_) {
      /* 忽略 */
    }
  }
}

export function sfxEnabled() {
  return enabled && !!AudioCtor;
}

function ensure() {
  if (!AudioCtor) return null;
  // 自动化/无声卡环境里,WebAudio 可能没有可用输出设备并抛异步错误;此时安静地跳过音效
  if (typeof navigator !== 'undefined' && navigator.webdriver) return null;
  try {
    if (!ac) {
      ac = new AudioCtor();
      master = ac.createGain();
      master.gain.value = 0.5;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    master.gain.setTargetAtTime(0.5, ac.currentTime, 0.02);
    return ac;
  } catch (_) {
    ac = null;
    return null;
  }
}

function tone({ freq = 440, to = null, type = 'sine', dur = 0.16, vol = 0.25, delay = 0, curve = 'exp' }) {
  const a = ensure();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) {
    if (curve === 'exp') osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    else osc.frequency.linearRampToValueAtTime(to, t0 + dur);
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.03);
}

let noiseBuf = null;
function noise({ dur = 0.16, vol = 0.2, delay = 0, hp = 300, lp = 4000 }) {
  const a = ensure();
  if (!a) return;
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * 0.5)), a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t0 = a.currentTime + delay;
  const src = a.createBufferSource();
  src.buffer = noiseBuf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = Math.max(80, Math.min(8000, (hp + lp) / 2));
  f.Q.value = 0.7;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}

// 每个音效是一小段合成的“动作—结果”音,长度都很短,不抢语音朗读
export function sfx(name) {
  if (!enabled || !AudioCtor) return;
  switch (name) {
    case 'correct':
      tone({ freq: 587, type: 'triangle', dur: 0.12, vol: 0.18 });
      tone({ freq: 784, type: 'triangle', dur: 0.14, vol: 0.18, delay: 0.07 });
      tone({ freq: 1047, type: 'sine', dur: 0.22, vol: 0.16, delay: 0.14 });
      break;
    case 'slash':
      noise({ dur: 0.16, vol: 0.16, hp: 1200, lp: 6000 });
      tone({ freq: 880, to: 320, type: 'sawtooth', dur: 0.14, vol: 0.07 });
      break;
    case 'hit':
      noise({ dur: 0.12, vol: 0.3, hp: 120, lp: 900 });
      tone({ freq: 160, to: 60, type: 'square', dur: 0.12, vol: 0.16 });
      break;
    case 'crit':
      noise({ dur: 0.16, vol: 0.34, hp: 100, lp: 1400 });
      tone({ freq: 220, to: 55, type: 'square', dur: 0.18, vol: 0.2 });
      tone({ freq: 1320, to: 1980, type: 'triangle', dur: 0.22, vol: 0.12, delay: 0.02 });
      break;
    case 'enemy':
      tone({ freq: 180, to: 420, type: 'sawtooth', dur: 0.22, vol: 0.12 });
      break;
    case 'hurt':
      tone({ freq: 260, to: 90, type: 'square', dur: 0.26, vol: 0.2 });
      noise({ dur: 0.18, vol: 0.22, hp: 80, lp: 500 });
      break;
    case 'block':
      tone({ freq: 640, to: 900, type: 'triangle', dur: 0.12, vol: 0.18 });
      tone({ freq: 1280, to: 720, type: 'sine', dur: 0.2, vol: 0.14, delay: 0.05 });
      break;
    case 'shield':
      tone({ freq: 520, to: 780, type: 'sine', dur: 0.22, vol: 0.16 });
      break;
    case 'bump':
      tone({ freq: 200, to: 140, type: 'sine', dur: 0.14, vol: 0.16 });
      break;
    case 'sparkle':
      tone({ freq: 1046, to: 1568, type: 'sine', dur: 0.14, vol: 0.12 });
      tone({ freq: 1568, to: 2093, type: 'sine', dur: 0.16, vol: 0.1, delay: 0.06 });
      break;
    case 'magic':
      tone({ freq: 660, to: 1320, type: 'triangle', dur: 0.24, vol: 0.14 });
      tone({ freq: 990, to: 1980, type: 'sine', dur: 0.24, vol: 0.08, delay: 0.05 });
      break;
    case 'charge':
      tone({ freq: 220, to: 660, type: 'sawtooth', dur: 0.32, vol: 0.1 });
      break;
    case 'heal':
      [523, 659, 784].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.22, vol: 0.13, delay: i * 0.07 }));
      break;
    case 'phase':
      tone({ freq: 110, to: 55, type: 'sawtooth', dur: 0.5, vol: 0.16 });
      noise({ dur: 0.4, vol: 0.18, hp: 200, lp: 1200 });
      [392, 466, 587].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.3, vol: 0.09, delay: 0.1 + i * 0.09 }));
      break;
    // 坏兽与 Boss 专属合成叫声/吼叫/受击/狂暴/逃跑音效
    case 'mob_growl':
      // 普通坏兽登场低吼 + 俏皮呼噜声
      tone({ freq: 195, to: 125, type: 'sawtooth', dur: 0.24, vol: 0.16 });
      tone({ freq: 290, to: 170, type: 'triangle', dur: 0.18, vol: 0.11, delay: 0.05 });
      noise({ dur: 0.2, vol: 0.14, hp: 160, lp: 900 });
      break;
    case 'boss_roar':
      // 传说 Boss 登场震慑咆哮(低频震颤 + 金属号角感)
      tone({ freq: 92, to: 48, type: 'sawtooth', dur: 0.62, vol: 0.22 });
      tone({ freq: 138, to: 72, type: 'square', dur: 0.52, vol: 0.12, delay: 0.04 });
      noise({ dur: 0.52, vol: 0.22, hp: 120, lp: 1100, delay: 0.03 });
      tone({ freq: 220, to: 110, type: 'sawtooth', dur: 0.38, vol: 0.1, delay: 0.14 });
      break;
    case 'mob_hurt':
      // 坏兽吃痛惨叫(高频急降呜咽)
      tone({ freq: 520, to: 190, type: 'sawtooth', dur: 0.2, vol: 0.14 });
      tone({ freq: 340, to: 140, type: 'triangle', dur: 0.16, vol: 0.12, delay: 0.04 });
      break;
    case 'boss_hurt':
      // Boss 受创闷吼(沉重低音颤抖)
      tone({ freq: 155, to: 68, type: 'sawtooth', dur: 0.34, vol: 0.2 });
      noise({ dur: 0.22, vol: 0.18, hp: 90, lp: 700 });
      break;
    case 'mob_taunt':
      // 坏兽得意挑衅/被戳咯咯叫
      tone({ freq: 320, to: 490, type: 'triangle', dur: 0.1, vol: 0.14 });
      tone({ freq: 440, to: 620, type: 'triangle', dur: 0.12, vol: 0.14, delay: 0.11 });
      break;
    case 'boss_rage':
      // Boss 狂暴换阶段怒吼
      tone({ freq: 78, to: 168, type: 'sawtooth', dur: 0.42, vol: 0.22 });
      tone({ freq: 168, to: 58, type: 'sawtooth', dur: 0.48, vol: 0.2, delay: 0.38 });
      noise({ dur: 0.58, vol: 0.24, hp: 180, lp: 1800, delay: 0.08 });
      break;
    case 'mob_flee':
      // 坏兽慌张溜走嗖嗖声
      tone({ freq: 420, to: 980, type: 'sine', dur: 0.16, vol: 0.14 });
      tone({ freq: 620, to: 1320, type: 'triangle', dur: 0.18, vol: 0.12, delay: 0.12 });
      noise({ dur: 0.2, vol: 0.14, hp: 800, lp: 4200, delay: 0.08 });
      break;
    case 'mob_defeat':
      // 坏兽/Boss 战败消散哀鸣
      tone({ freq: 460, to: 96, type: 'sawtooth', dur: 0.45, vol: 0.17 });
      tone({ freq: 240, to: 62, type: 'triangle', dur: 0.42, vol: 0.14, delay: 0.08 });
      noise({ dur: 0.32, vol: 0.22, hp: 140, lp: 1200 });
      break;
    case 'defeat':
      noise({ dur: 0.3, vol: 0.26, hp: 100, lp: 700 });
      tone({ freq: 330, to: 82, type: 'triangle', dur: 0.36, vol: 0.16 });
      break;
    case 'combo':
      [660, 880, 1100].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.18, vol: 0.12, delay: i * 0.07 }));
      break;
    case 'victory':
      [523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.32, vol: 0.15, delay: i * 0.11 }));
      break;
    case 'lose':
      [392, 330, 262].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.36, vol: 0.13, delay: i * 0.14 }));
      break;
    case 'click':
      tone({ freq: 720, to: 880, type: 'sine', dur: 0.06, vol: 0.08 });
      break;
    default:
      break;
  }
}
