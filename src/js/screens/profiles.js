// 家庭星光大厅:多人多子女在线选择、兄妹共学星光榜、跨设备同步与在线加油赞
import { ctx, go, register, now } from '../ctx.js';
import { mount, esc, toast } from '../ui.js';
import { icon } from '../icons.js';
import { portrait, sceneBackdrop } from '../art.js';
import { CLASSES, ensureDaily } from '../engine.js';
import { listChildren, getActiveChildId, setActiveChild, upsertChild, validateCloudSave } from '../state.js';
import { cloudSnapshot, listCloudChildren, pullChildSave, pushChildSave, cheerCloudChild, cloudErrorText } from '../cloud.js';

let lobby = { cloudList: null, loading: false, syncedAt: 0 };

function mergedChildren() {
  const local = listChildren();
  const byId = new Map();
  for (const c of local) {
    byId.set(c.id, { ...c, local: true, cloud: false, online: false, cheers: [] });
  }
  for (const rc of lobby.cloudList || []) {
    const prev = byId.get(rc.id);
    if (prev) {
      byId.set(rc.id, {
        ...prev,
        cloud: true,
        online: !!rc.online,
        cheers: rc.cheers || [],
        cloudRev: rc.rev,
        cloudUpdatedAt: rc.updatedAt,
        // 展示最新鲜的汇总数据
        ...(rc.updatedAt > prev.updatedAt ? { level: rc.level, stars: rc.stars, gold: rc.gold, todayCorrect: rc.todayCorrect, streak: rc.streak } : {}),
      });
    } else {
      byId.set(rc.id, { ...rc, local: false, cloud: true, cloudRev: rc.rev, cloudUpdatedAt: rc.updatedAt });
    }
  }
  return [...byId.values()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

async function refreshCloud(quiet = false) {
  const cs = cloudSnapshot();
  if (!cs.loggedIn || lobby.loading) return;
  lobby.loading = true;
  try {
    const out = await listCloudChildren();
    lobby.cloudList = out.children;
    lobby.syncedAt = now();
  } catch (e) {
    if (!quiet) toast(cloudErrorText(e), 'warn');
  }
  lobby.loading = false;
  if (ctx.screen === 'profiles') render();
}

function render() {
  const activeId = getActiveChildId();
  const cs = cloudSnapshot();
  const list = mergedChildren();
  const onlineCount = list.filter((c) => c.online).length;
  const currentNick = (ctx.save && ctx.save.profile && ctx.save.profile.nickname) || '家人';

  const cards = list
    .map((c) => {
      const cls = CLASSES[c.classId] || CLASSES.sword;
      const isCur = c.id === activeId;
      const cheersCount = Array.isArray(c.cheers) ? c.cheers.length : 0;
      const syncTag = c.cloud && !c.local
        ? '<span class="tag accent">云端档案 · 点此同步</span>'
        : c.online
          ? '<span class="tag ok online-pill"><i></i>在线学习中</span>'
          : isCur
            ? '<span class="tag accent">当前角色</span>'
            : '<span class="tag">本机档案</span>';
      return `<article class="profile-card ${isCur ? 'current' : ''}">
        <button class="profile-enter" data-act="enter" data-id="${esc(c.id)}" data-cloudonly="${c.cloud && !c.local ? '1' : ''}">
          <div class="profile-avatar">${portrait(c.classId, 'happy', { gender: c.gender })}</div>
          <div class="profile-info">
            <div class="profile-top">
              <b>${esc(c.nickname)}</b>
              ${syncTag}
            </div>
            <div class="profile-meta">${c.grade}年级${esc(c.term)}学期 · ${esc(cls.name)} · Lv.${c.level}</div>
            <div class="profile-stats">
              <span>${icon('star', { size: 14, fill: true })} ${c.stars || 0} 星</span>
              <span>${icon('fire', { size: 14 })} 连续 ${c.streak || 0} 天</span>
              <span>${icon('check', { size: 14 })} 今日答对 ${c.todayCorrect || 0} 题</span>
            </div>
          </div>
          <span class="profile-go">${icon('play', { size: 18 })}</span>
        </button>
        ${cs.loggedIn && c.cloud ? `<div class="profile-foot">
          <span class="small muted">${cheersCount ? `已收到 ${cheersCount} 个家庭星光赞` : '兄妹互赞,一起进步'}</span>
          <button class="btn ghost sm" data-act="cheer" data-id="${esc(c.id)}">${icon('heart', { size: 14, fill: true })}给TA加油</button>
        </div>` : ''}
      </article>`;
    })
    .join('');

  mount(
    `<div class="stage-fullscreen lobby-screen">
      ${sceneBackdrop('ext')}
      <div class="stage-vignette"></div>
      <div class="lobby-shell">
        <header class="lobby-head">
          <div class="lobby-brand">
            <span class="lobby-logo">${icon('star', { size: 22, fill: true })}</span>
            <div>
              <h1>家庭星光大厅</h1>
              <p>${cs.loggedIn ? `已连接云端家庭账号「${esc(cs.account.username)}」 · ${list.length} 位守护者${onlineCount ? ` · ${onlineCount} 位在线` : ''}` : `共 ${list.length} 位小守护者 · 支持多子女独立档案与跨设备在线共学`}</p>
            </div>
          </div>
          <div class="lobby-actions">
            ${cs.loggedIn ? `<button class="btn glass sm" data-act="sync" ${lobby.loading ? 'disabled' : ''}>${icon('refresh', { size: 15 })}${lobby.loading ? '同步中…' : '刷新在线状态'}</button>` : ''}
            <button class="btn glass sm" data-act="parent">${icon('user', { size: 15 })}家长端</button>
          </div>
        </header>

        <section class="lobby-grid">
          ${cards}
          ${list.length < 6 ? `<button class="profile-card add-card" data-act="add">
            <span class="add-plus">${icon('plus', { size: 28 })}</span>
            <b>添加家庭新成员</b>
            <span class="small">给弟弟妹妹或哥哥姐姐建专属档案</span>
          </button>` : ''}
        </section>

        <footer class="lobby-foot">
          <div class="lobby-tip">
            <div class="face-sm" data-face="star">${portrait('star', 'happy')}</div>
            <span>小星提示:每位小朋友都有独立的年级、错题名册和冒险进度;登录同一个家长账号后,手机、平板和电脑可同时在线学习不冲突!</span>
          </div>
          ${!cs.loggedIn && cs.config.accounts ? `<button class="btn primary sm" data-act="cloudlogin">${icon('cloud', { size: 15 })}登录家庭账号开启多设备在线同步</button>` : ''}
        </footer>
      </div>
    </div>`,
    {
      enter: async (el) => {
        const id = el.dataset.id;
        const cloudOnly = el.dataset.cloudonly === '1';
        if (cloudOnly) {
          try {
            toast('正在从云端同步档案…');
            const remote = await pullChildSave(id);
            const incoming = validateCloudSave(remote.save);
            if (!incoming) return toast('云端档案格式不受支持', 'warn');
            incoming.childId = id;
            ensureDaily(incoming, now());
            upsertChild(incoming, id);
            ctx.save = incoming;
          } catch (e) {
            return toast(cloudErrorText(e), 'warn');
          }
        } else {
          const loaded = setActiveChild(id, now());
          if (!loaded) return toast('读取档案失败', 'warn');
          ctx.save = loaded;
          // 已登录云端时安全同步:若云端更新则拉取,否则按 baseRev 上传(避免旧设备误覆盖云端进度)
          if (cloudSnapshot().loggedIn) {
            const rc = cloudChildren.find((c) => c.id === id);
            if (rc && (rc.updatedAt || 0) > (loaded.updatedAt || 0)) {
              try {
                const remote = await pullChildSave(id);
                const incoming = validateCloudSave(remote.save);
                if (incoming) {
                  incoming.childId = id;
                  ensureDaily(incoming, now());
                  upsertChild(incoming, id);
                  ctx.save = incoming;
                }
              } catch (_) {
                // 网络异常时仍允许使用本地档案
              }
            } else {
              pushChildSave(id, loaded, { baseRev: rc ? rc.rev : 0 }).catch(() => {});
            }
          }
        }
        ctx.hubRegion = null;
        ctx.session.activeMs = 0;
        ctx.session.timeUp = false;
        ctx.session.closed = false;
        ctx.session.closeReason = null;
        ctx.session.greeted = false;
        ctx.session.lastTick = now();
        return go('hub', true);
      },
      add: () => go('onboarding', { addChild: true }),
      sync: () => refreshCloud(false),
      cheer: async (el) => {
        try {
          await cheerCloudChild(el.dataset.id, currentNick);
          toast('已送出一枚星光加油赞!', 'ok');
          await refreshCloud(true);
        } catch (e) {
          toast(cloudErrorText(e), 'warn');
        }
      },
      parent: () => {
        if (!ctx.save) return toast('请先选择或创建一位孩子档案', 'warn');
        return go('parentGate', 'parent');
      },
      cloudlogin: () => {
        if (!ctx.save) return go('onboarding');
        ctx.parentTab = 'cloud';
        return go('parentGate', 'parent');
      },
    },
  );
}

register('profiles', () => {
  render();
  if (cloudSnapshot().loggedIn) refreshCloud(true);
});
