// 星光擂台:全服/分年级实时排名 + 多人在线互动 1v1 KO 对战(支持好友房间号、真人自动匹配、实时互动表情与弹窗答题)
import { ctx, go, register, onNavigate, now, store } from '../ctx.js';
import { mount, esc, toast, appBar, appBarHandlers, skinColor } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, hero3D, sceneBackdrop } from '../art.js';
import { createVfxStage } from '../vfx.js';
import { courseOf, kpName } from '../content/index.js';
import * as E from '../engine.js';
import { sfx } from '../sfx.js';
import { speak } from '../voice.js';
import { makeRng } from '../util.js';
import { listChildren, getActiveChildId } from '../state.js';
import {
  cloudSnapshot,
  fetchLeaderboard,
  arenaMatch,
  arenaRoomState,
  arenaStartBot,
  arenaSubmitAnswer,
  arenaSendEmote,
  cloudErrorText,
} from '../cloud.js';

const EMOTES = ['加油!', '接招吧!', '你好厉害!', '一起进步!', '差点就赢了!', '握手言和!'];

let st = {
  tab: 'rank', // 'rank' | 'duel'
  gradeFilter: 0, // 0 = 全部年级
  leaderboard: [],
  onlinePlayers: 0,
  loading: false,
  room: null,
  myKey: '',
  localDuel: null, // 离线/单机模式下也可畅玩即时 1v1 KO 擂台
  questions: [],
  qStart: 0,
  qOpen: false,
  busy: false,
  lastFx: '',
  lastReadQ: '',
  pollTimer: null,
  nextTimer: null,
};

function readDuelQuestion(q) {
  if (!q || !ctx.save || !ctx.save.settings.voice) return;
  const key = `${st.room?.id || ''}:${q.id}:${q.stem}`;
  if (st.lastReadQ === key) return;
  st.lastReadQ = key;
  const prefs = ctx.save.settings;
  const bnd = ctx.save.profile.grade <= 2 ? 'low' : 'high';
  const lead = speak(q.read || q.stem, { role: 'narrator', band: bnd, emotion: 'encourage', prefs });
  if (q.lang === 'en' && q.speak) {
    lead.then(() => {
      if (ctx.screen === 'arena' && st.qOpen) speak(q.speak, { role: 'narrator', band: bnd, lang: 'en-US', interrupt: false, prefs });
    });
  }
}

let koVfx = null;
function destroyKoVfx() {
  if (koVfx) {
    koVfx.destroy();
    koVfx = null;
  }
}

function stopPoll() {
  destroyKoVfx();
  if (st.pollTimer) {
    clearInterval(st.pollTimer);
    st.pollTimer = null;
  }
  if (st.nextTimer) {
    clearTimeout(st.nextTimer);
    st.nextTimer = null;
  }
}

onNavigate((next) => {
  if (next !== 'arena') {
    stopPoll();
    st.busy = false;
  }
});

function formatNum(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  return String(Math.round(n * 1000) / 1000);
}

function buildInputOptions(answer, rng) {
  const ansStr = formatNum(answer);
  const num = Number(answer);
  const vals = new Set([ansStr]);
  if (Number.isFinite(num)) {
    const step = Number.isInteger(num) ? 1 : 0.1;
    const offsets = [step, -step, step * 2, step * 3, -step * 2, step * 4, step * 5];
    for (const d of offsets) {
      if (vals.size >= 4) break;
      const cand = Math.round((num + d) * 1000) / 1000;
      if (cand >= 0 || num < 0) vals.add(formatNum(cand));
    }
    let extra = 1;
    while (vals.size < 4) {
      vals.add(formatNum(num + extra * step * 6));
      extra += 1;
    }
  } else {
    while (vals.size < 4) vals.add(`${ansStr}${vals.size}`);
  }
  const arr = [...vals];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDuelQuestions(save, seed, count = 5) {
  const rng = makeRng(seed || Date.now());
  const content = courseOf(save);
  const kps = content.KNOWLEDGE_POINTS.map((k) => k.id);
  const used = new Set();
  const out = [];
  let guard = 0;
  while (out.length < count && guard < count * 8) {
    guard += 1;
    const kp = kps[Math.floor(rng() * kps.length)];
    const q = E.pickQuestion(save, kp, 2 + (out.length % 3), used, rng, now());
    if (!q || q.type === 'multi') continue;
    used.add(q.id);
    if (q.stem) used.add(q.stem);
    if (q.type !== 'choice') {
      out.push({ ...q, _koOpts: buildInputOptions(q.answer, rng) });
    } else {
      out.push(q);
    }
  }
  return out;
}

async function loadRank(quiet = false) {
  const cs = cloudSnapshot();
  st.loading = true;
  if (cs.config.accounts) {
    try {
      const out = await fetchLeaderboard(st.gradeFilter);
      st.leaderboard = out.leaderboard || [];
      st.onlinePlayers = out.onlinePlayers || 0;
    } catch (e) {
      if (!quiet) toast(cloudErrorText(e), 'warn');
    }
  } else {
    // 单机模式展示本机家庭成员星光榜
    const kids = listChildren();
    st.leaderboard = kids
      .filter((k) => !st.gradeFilter || k.grade === st.gradeFilter)
      .map((k, i) => ({
        rank: i + 1,
        playerKey: k.id,
        nickname: k.nickname,
        grade: k.grade,
        term: k.term,
        classId: k.classId,
        level: k.level,
        stars: k.stars,
        streak: k.streak,
        todayCorrect: k.todayCorrect,
        online: k.id === getActiveChildId(),
        koWins: 0,
        koPoints: 0,
        rankScore: k.stars * 10 + k.level * 25 + k.streak * 15,
      }))
      .sort((a, b) => b.rankScore - a.rankScore)
      .map((r, i) => ({ ...r, rank: i + 1 }));
    st.onlinePlayers = st.leaderboard.filter((x) => x.online).length;
  }
  st.loading = false;
  if (ctx.screen === 'arena') render();
}

function startPolling() {
  stopPoll();
  if (!st.room || st.localDuel) return;
  st.pollTimer = setInterval(async () => {
    if (ctx.screen !== 'arena' || !st.room) return stopPoll();
    try {
      const out = await arenaRoomState(st.room.id);
      const prevStatus = st.room.status;
      st.room = out.room;
      if (prevStatus === 'waiting' && st.room.status === 'playing') {
        st.questions = buildDuelQuestions(ctx.save, st.room.seed, st.room.totalQuestions || 5);
        st.qStart = now();
        st.qOpen = true;
        sfx('phase');
        toast('对手加入啦,KO 对决开始!', 'ok');
      }
      if (st.room.status === 'finished') {
        st.qOpen = false;
        stopPoll();
      }
      render();
    } catch (_) {
      stopPoll();
    }
  }, 1500);
}

function renderRankView() {
  const s = ctx.save;
  const cs = cloudSnapshot();
  const activeId = getActiveChildId();
  const grades = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const rows = st.leaderboard
    .map((r) => {
      const cls = E.CLASSES[r.classId] || E.CLASSES.sword;
      const isMe = r.playerKey === activeId || (r.playerKey && r.playerKey.endsWith(`:${activeId}`) && r.nickname === s.profile.nickname);
      const medal = r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : r.rank === 3 ? '🥉' : `#${r.rank}`;
      return `<li class="rank-row ${isMe ? 'me' : ''} ${r.rank <= 3 ? `top${r.rank}` : ''}">
        <span class="rank-no">${medal}</span>
        <div class="rank-ava">${portrait(r.classId, r.rank <= 3 ? 'proud' : 'happy')}</div>
        <div class="rank-info">
          <div class="rank-name"><b>${esc(r.nickname)}</b>${isMe ? '<span class="tag accent">我</span>' : ''}${r.online ? '<span class="tag ok online-pill"><i></i>在线</span>' : ''}</div>
          <div class="rank-sub">${r.grade}年级${esc(r.term || '上')} · ${esc(cls.name)} · Lv.${r.level} · KO胜 ${r.koWins || 0} 场</div>
        </div>
        <div class="rank-score"><b>${r.rankScore}</b><span>星光分 · ${r.stars}★</span></div>
      </li>`;
    })
    .join('');

  return `<div class="arena-grid">
    <section class="panel arena-panel">
      <div class="panel-head">
        <div>
          <h2>星光荣耀排行榜</h2>
          <p class="small muted">${cs.config.accounts ? `全服实时排名 · 当前 ${st.onlinePlayers} 位小守护者在线` : '家庭星光榜 · 登录家长云端账号即可参与全服排名'}</p>
        </div>
        <button class="btn secondary sm" data-act="refreshRank" ${st.loading ? 'disabled' : ''}>${icon('refresh', { size: 15 })}刷新</button>
      </div>
      <div class="chips filter">${grades
        .map((g) => `<button class="chip-btn sm ${st.gradeFilter === g ? 'on' : ''}" data-act="gfilter" data-g="${g}">${g === 0 ? '全部年级' : `${g}年级榜`}</button>`)
        .join('')}</div>
      <ol class="rank-list">${rows || '<li class="muted" style="padding:18px;text-align:center">暂无上榜记录,打一场 KO 赛或同步存档立即上榜!</li>'}</ol>
    </section>

    <section class="panel arena-panel arena-launch">
      <div class="panel-head"><h3>多人在线互动 KO 擂台</h3><span class="tag accent">5 题极速对决</span></div>
      <p class="muted small">答得又快又准就能打出暴击连招,率先把对手血量打到 0 即可 <b>KO 获胜</b>!支持真人同年级匹配、发 4 位房间号约战兄妹或同学,全程仅开放友善互动表情。</p>
      <div class="arena-hero-preview">
        <div class="face-xl">${portrait(s.profile.classId, 'proud', { gender: E.heroGender(s) })}</div>
        <div>
          <b>${esc(s.profile.nickname)}</b>
          <div class="small muted">${courseOf(s).fullLabel} · ${E.CLASSES[s.profile.classId].name} · Lv.${s.hero.level}</div>
        </div>
      </div>
      <div class="arena-btns">
        <button class="btn primary lg" data-act="quickMatch">${icon('bolt', { size: 18 })}快速匹配真人 / 立刻开战</button>
        <button class="btn secondary" data-act="createRoom">${icon('plus', { size: 16 })}创建好友房间(生成 4 位邀请码)</button>
      </div>
      <form class="join-room-row" data-act="joinRoom" data-evt="submit">
        <input id="roomCodeIn" inputmode="numeric" maxlength="4" placeholder="输入 4 位好友房间号" aria-label="好友房间号">
        <button class="btn secondary" type="submit">加入对战</button>
      </form>
      <p class="small muted">${cs.loggedIn ? '已连接云端:胜负积分将自动计入全服排行榜!' : '未登录家长云端账号时,可先体验星光影子对手 KO 练习赛;登录后开启全服真人匹配与上榜。'}</p>
    </section>
  </div>`;
}

function renderDuelStage() {
  const s = ctx.save;
  const r = st.room;
  const me = r.players.find((p) => p.key === st.myKey) || r.players[0];
  const foe = r.players.find((p) => p.key !== me.key) || null;
  const q = r.status === 'playing' && !me.finished ? st.questions[me.idx] : null;
  const isWin = r.status === 'finished' && r.winnerKey === me.key;
  const isDraw = r.status === 'finished' && r.winnerKey === 'draw';

  const emoteFeed = (r.emotes || [])
    .slice(-3)
    .map((e) => `<span class="ko-emote-pill"><b>${esc(e.from)}:</b> ${esc(e.text)}</span>`)
    .join('');

  let qHtml = '';
  if (q) {
    const opts =
      q.type === 'choice'
        ? `<div class="options">${q.options.map((o, i) => `<button class="opt" data-act="koOpt" data-i="${i}" ${st.busy ? 'disabled' : ''}><span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${esc(o)}</span></button>`).join('')}</div>`
        : `<div class="options">${(q._koOpts || [q.answer])
            .map((v, i) => `<button class="opt" data-act="koOpt" data-val="${esc(v)}" ${st.busy ? 'disabled' : ''}><span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${esc(v)}</span></button>`)
            .join('')}</div>`;
    qHtml = `<div class="q-modal-backdrop" role="dialog" aria-modal="true" aria-label="KO 答题弹窗">
      <div class="q-modal-sheet">
        <section class="qcard qcard-modal">
          <div class="q-meta">
            <div class="q-meta-l"><span class="kp">${esc(kpName(q.kp))}</span><span class="tag accent">KO 第 ${me.idx + 1}/${r.totalQuestions} 题</span></div>
            <button class="btn ghost sm" type="button" data-act="koPeek">${icon('eye', { size: 15 })}看擂台</button>
          </div>
          <div class="q-main"><div class="stem">${esc(q.stem)}</div></div>
          ${opts}
        </section>
      </div>
    </div>`;
  }

  const waitCard =
    r.status === 'waiting'
      ? `<div class="ko-overlay-card">
          <span class="tag accent">等待好友或同年级对手加入…</span>
          <h2>房间邀请码:<b>${esc(r.code)}</b></h2>
          <p class="muted">把这 4 位数字告诉兄妹或同学,对方在「星光擂台」输入房间号即可实时联机 KO 对决!</p>
          <div class="btns center">
            <button class="btn primary" data-act="startBot">${icon('bolt', { size: 16 })}不等了,立刻挑战星光影子</button>
            <button class="btn ghost" data-act="leaveDuel">退出房间</button>
          </div>
        </div>`
      : r.status === 'finished'
        ? `<div class="ko-overlay-card">
            <div class="face-xl">${portrait(me.classId, isWin ? 'proud' : 'encourage', { gender: E.heroGender(s) })}</div>
            <h1>${isWin ? 'KO 获胜!' : isDraw ? '旗鼓相当 · 平局!' : '惜败 · 下局赢回来!'}</h1>
            <p class="muted">${esc(me.nickname)} (HP ${me.hp}) VS ${esc(foe ? foe.nickname : '对手')} (HP ${foe ? foe.hp : 0})</p>
            <div class="btns center">
              <button class="btn primary" data-act="quickMatch">再来一局</button>
              <button class="btn secondary" data-act="leaveDuel">查看最新排行榜</button>
            </div>
          </div>`
        : me.finished && r.status === 'playing'
          ? `<div class="ko-overlay-card"><h2>你已答完 5 题!</h2><p class="muted">等待对手完成最后一题即可揭晓胜负…</p></div>`
          : '';

  return `<div class="battle-fullscreen ko-fullscreen" id="koRoot" data-q-open="${st.qOpen && !!q ? 'true' : 'false'}">
    <section class="arena full-arena">
      <div class="scene-layer">${sceneBackdrop('ext')}</div>
      <div class="arena-vignette"></div>
      <header class="hud hud-float">
        <button class="icon-btn glass-btn" data-act="leaveDuel" title="退出擂台">${icon('back')}</button>
        <div class="hud-title"><span class="eyebrow">星光在线 KO 擂台 · 房间 ${esc(r.code)}</span><b>${esc(me.nickname)} VS ${esc(foe ? foe.nickname : '等待对手')}</b></div>
        ${!st.qOpen && q ? `<button class="btn primary sm q-resume-btn" data-act="koOpen">${icon('book', { size: 14 })}回到题目</button>` : ''}
      </header>

      <div class="ko-stage">
        <div class="ko-fighter left">
          <div class="ko-fighter-3d">${hero3D(me.classId, { gender: E.heroGender(s), skinColor: skinColor(), weapon: E.equippedWeapon(s) })}</div>
          <b>${esc(me.nickname)}</b>
          <div class="ko-hp"><i style="width:${me.hp}%"></i><span>HP ${me.hp}/100</span></div>
          <span class="tag accent">连击 ${me.combo} · 得分 ${me.score}</span>
        </div>
        <div class="ko-vs">
          <span>VS</span>
          ${st.lastFx ? `<div class="ko-fx-pop">${esc(st.lastFx)}</div>` : ''}
        </div>
        <div class="ko-fighter right">
          <div class="ko-fighter-3d">${foe ? hero3D(foe.classId, { gender: foe.isBot ? 'boy' : 'girl' }) : portrait('star', 'think')}</div>
          <b>${esc(foe ? foe.nickname : '等待对手…')}</b>
          <div class="ko-hp foe"><i style="width:${foe ? foe.hp : 100}%"></i><span>HP ${foe ? foe.hp : 100}/100</span></div>
          <span class="tag">${foe ? `连击 ${foe.combo} · 得分 ${foe.score}` : '可邀请好友加入'}</span>
        </div>
      </div>
      <canvas class="vfx-canvas" id="koVfxCanvas" aria-hidden="true"></canvas>

      ${waitCard}
      ${qHtml}

      <div class="battle-bottom-chrome">
        <div class="ko-emote-bar">
          <div class="ko-emote-feed">${emoteFeed}</div>
          <div class="ko-emote-btns">${EMOTES.map((t) => `<button class="chip-btn sm" data-act="koEmote" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        </div>
      </div>
    </section>
  </div>`;
}

function startLocalBotDuel() {
  const s = ctx.save;
  const seed = Date.now();
  const meKey = getActiveChildId();
  st.localDuel = true;
  st.myKey = meKey;
  st.questions = buildDuelQuestions(s, seed, 5);
  st.room = {
    id: `local_${seed}`,
    code: '练习',
    grade: s.profile.grade,
    status: 'playing',
    seed,
    totalQuestions: st.questions.length,
    winnerKey: '',
    players: [
      { key: meKey, nickname: s.profile.nickname, grade: s.profile.grade, classId: s.profile.classId, level: s.hero.level, hp: 100, score: 0, combo: 0, idx: 0, finished: false, isBot: false },
      { key: 'bot', nickname: '闪亮的星影', grade: s.profile.grade, classId: s.profile.classId === 'sword' ? 'shield' : 'sword', level: s.hero.level, hp: 100, score: 0, combo: 0, idx: 0, finished: false, isBot: true },
    ],
    emotes: [{ from: '闪亮的星影', text: '准备好了吗?一起切磋 5 题!', at: now() }],
  };
  st.qStart = now();
  st.qOpen = true;
  st.lastFx = '';
  st.tab = 'duel';
  render();
}

function render() {
  if (st.tab === 'duel' && st.room) {
    const meNow = st.room.players.find((p) => p.key === st.myKey) || st.room.players[0];
    const qNow = st.qOpen && st.room.status === 'playing' && meNow && !meNow.finished ? st.questions[meNow.idx] : null;
    if (qNow) readDuelQuestion(qNow);
    mount(renderDuelStage(), {
      leaveDuel: () => {
        stopPoll();
        st.room = null;
        st.localDuel = null;
        st.tab = 'rank';
        st.qOpen = false;
        loadRank(true);
        render();
      },
      koPeek: () => {
        st.qOpen = false;
        render();
      },
      koOpen: () => {
        st.qOpen = true;
        render();
      },
      startBot: async () => {
        if (!st.room || st.localDuel) return;
        try {
          const out = await arenaStartBot(st.room.id);
          st.room = out.room;
          st.questions = buildDuelQuestions(ctx.save, st.room.seed, st.room.totalQuestions || 5);
          st.qStart = now();
          st.qOpen = true;
          render();
        } catch (e) {
          toast(cloudErrorText(e), 'warn');
        }
      },
      koEmote: async (el) => {
        const text = el.dataset.t;
        if (!st.room) return;
        if (st.localDuel) {
          st.room.emotes.push({ from: ctx.save.profile.nickname, text, at: now() });
          render();
          return;
        }
        try {
          const out = await arenaSendEmote(st.room.id, getActiveChildId(), text);
          st.room = out.room;
          render();
        } catch (e) {
          toast(cloudErrorText(e), 'warn');
        }
      },
      koOpt: async (el) => {
        if (st.busy || !st.room) return;
        const me = st.room.players.find((p) => p.key === st.myKey);
        const q = me && st.questions[me.idx];
        if (!q) return;
        st.busy = true;
        const given = q.type === 'choice' ? Number(el.dataset.i) : el.dataset.val;
        const correct = E.checkAnswer(q, given);
        const fast = now() - st.qStart < 8000;
        st.qOpen = false;
        render();

        if (st.localDuel) {
          const foe = st.room.players.find((p) => p.key !== me.key);
          me.idx += 1;
          if (correct) {
            me.combo += 1;
            const dmg = 22 + (fast ? 6 : 0) + Math.min(12, (me.combo - 1) * 4);
            me.score += dmg;
            foe.hp = Math.max(0, foe.hp - dmg);
            st.lastFx = `太棒了! 暴击 -${dmg}!`;
            sfx('correct');
            sfx('crit');
          } else {
            me.combo = 0;
            me.hp = Math.max(0, me.hp - 12);
            st.lastFx = '答错受击 -12';
            sfx('hurt');
          }
          if (foe.hp > 0 && me.hp > 0) {
            foe.idx += 1;
            if (((st.room.seed + foe.idx * 37) % 10) < 7) {
              foe.combo += 1;
              const bd = 18 + Math.min(8, (foe.combo - 1) * 4);
              foe.score += bd;
              me.hp = Math.max(0, me.hp - bd);
            } else foe.combo = 0;
          }
          if (me.idx >= st.room.totalQuestions) me.finished = true;
          if (foe.hp <= 0 || me.hp <= 0 || me.finished) {
            st.room.status = 'finished';
            st.room.winnerKey = foe.hp <= 0 ? me.key : me.hp <= 0 ? foe.key : me.hp > foe.hp ? me.key : me.hp < foe.hp ? foe.key : 'draw';
            if (st.room.winnerKey === me.key) {
              E.addGold(ctx.save, 5, '星光擂台 KO 胜利', now());
              store();
              sfx('victory');
            }
          }
        } else {
          try {
            const out = await arenaSubmitAnswer({ roomId: st.room.id, childId: getActiveChildId(), correct, fast });
            st.room = out.room;
            st.lastFx = correct ? `命中 -${out.dmg}!` : '答错受击 -12';
            sfx(correct ? 'crit' : 'hurt');
            if (st.room.status === 'finished' && st.room.winnerKey === st.myKey) {
              E.addGold(ctx.save, 8, '在线擂台 KO 胜利', now());
              store();
              sfx('victory');
            }
          } catch (e) {
            toast(cloudErrorText(e), 'warn');
          }
        }
        render();
        if (st.nextTimer) clearTimeout(st.nextTimer);
        st.nextTimer = setTimeout(() => {
          st.nextTimer = null;
          st.busy = false;
          if (ctx.screen === 'arena' && st.room && st.room.status === 'playing') {
            st.qStart = now();
            st.qOpen = true;
            render();
          }
        }, 780);
      },
      quickMatch: () => startMatch({}),
    });
    destroyKoVfx();
    const kCanvas = document.getElementById('koVfxCanvas');
    if (kCanvas) {
      const wp = E.equippedWeapon(ctx.save);
      const col = (wp && wp.fxColor) || '#ffd43b';
      koVfx = createVfxStage(kCanvas, { themeColor: col, ambientCount: 22 });
      if (st.lastFx && st.lastFx.includes('暴击')) {
        const r = kCanvas.getBoundingClientRect();
        setTimeout(() => koVfx && koVfx.slash(r.width * 0.72, r.height * 0.44, { col, crit: true }), 60);
      } else if (st.lastFx && st.lastFx.includes('受击')) {
        const r = kCanvas.getBoundingClientRect();
        setTimeout(() => koVfx && koVfx.enemyHit(r.width * 0.28, r.height * 0.44), 60);
      }
    }
    return;
  }

  mount(
    `<div class="stage-fullscreen arena-stage-bg">
      ${sceneBackdrop('ext')}
      <div class="stage-vignette"></div>
      ${appBar('arena')}
      <main class="page hub-world">
        ${renderRankView()}
      </main>
    </div>`,
    {
      ...appBarHandlers,
      refreshRank: () => loadRank(false),
      gfilter: (el) => {
        st.gradeFilter = Number(el.dataset.g) || 0;
        loadRank(false);
      },
      quickMatch: () => startMatch({}),
      createRoom: () => startMatch({ createOnly: true }),
      joinRoom: (el, e) => {
        e.preventDefault();
        const code = (document.getElementById('roomCodeIn')?.value || '').trim();
        if (!/^\d{4}$/.test(code)) return toast('请输入 4 位数字房间号', 'warn');
        return startMatch({ code });
      },
    },
  );
}

async function startMatch({ code = '', createOnly = false } = {}) {
  const cs = cloudSnapshot();
  if (!cs.loggedIn) {
    if (code) return toast('加入好友在线房间需要先登录家长云端账号', 'warn');
    toast('单机练习模式:开启星光影子 KO 赛!');
    return startLocalBotDuel();
  }
  const cid = getActiveChildId();
  try {
    const out = await arenaMatch({
      childId: cid,
      nickname: ctx.save.profile.nickname,
      grade: ctx.save.profile.grade,
      classId: ctx.save.profile.classId,
      code,
      createOnly,
    });
    st.localDuel = false;
    st.room = out.room;
    st.myKey = out.myKey;
    st.tab = 'duel';
    st.lastFx = '';
    if (st.room.status === 'playing') {
      st.questions = buildDuelQuestions(ctx.save, st.room.seed, st.room.totalQuestions || 5);
      st.qStart = now();
      st.qOpen = true;
    } else {
      st.qOpen = false;
    }
    startPolling();
    render();
  } catch (e) {
    toast(cloudErrorText(e), 'warn');
  }
}

register('arena', () => {
  stopPoll();
  st.tab = 'rank';
  st.room = null;
  st.localDuel = null;
  st.qOpen = false;
  st.busy = false;
  render();
  loadRank(true);
});
