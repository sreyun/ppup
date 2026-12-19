// 家长端:概览、学习报告、时间与功能、声音、心愿单、记忆与对话、年级与数据
import { ctx, go, register, now, store } from '../ctx.js';
import { mount, esc, toast, modal, closeModal, confirmBox, bar } from '../ui.js';
import { icon } from '../icons.js';
import { COURSES, COURSE_KEYS, courseOf } from '../content/index.js';
import * as E from '../engine.js';
import { CHARACTERS } from '../companion.js';
import { hashPin, wipeSave } from '../state.js';
import { listVoices, speak, stopSpeaking, setVoiceEnabled, voiceFor } from '../voice.js';

const TABS = [
  ['overview', '概览', 'eye'],
  ['report', '学习报告', 'book'],
  ['time', '时间与功能', 'clock'],
  ['voice', '声音', 'speaker'],
  ['wish', '心愿单', 'trophy'],
  ['memory', '记忆与对话', 'chat'],
  ['data', '年级与数据', 'settings'],
];
const SUBJECT_NAME = { math: '数学', chn: '语文', eng: '英语', poem: '古诗词' };

register('parentGate', (nextScreen = 'parent') => {
  stopSpeaking();
  modal(
    `<h3>${icon('lock', { size: 18 })} 家长验证</h3><p class="muted small">请输入设置时的 4 位家长密码。</p>
     <form data-act="ok" data-evt="submit"><input id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="current-password" placeholder="4 位家长密码">
     <div class="btns end"><button type="button" class="btn ghost" data-act="close">取消</button><button class="btn primary" type="submit">进入</button></div></form>`,
    {
      ok: async (el, e) => {
        e.preventDefault();
        const v = document.getElementById('pin').value.trim();
        if ((await hashPin(v)) !== ctx.save.parent.pinHash) return toast('密码不对', 'warn');
        closeModal();
        return go(nextScreen);
      },
    },
  );
});

function overview() {
  const s = ctx.save;
  const t = now();
  const days = E.recentDays(s, t, 7);
  const max = Math.max(10, ...days.map((d) => d.minutes));
  const week = days.reduce((a, d) => ({ m: a.m + d.minutes, n: a.n + d.answered, f: a.f + d.firstTry, st: a.st + d.stages }), { m: 0, n: 0, f: 0, st: 0 });
  const rep = E.masteryReport(s);
  const mastered = rep.filter((r) => r.state === 'mastered' || r.state === 'solid').length;
  const weak = E.weakestKps(s, 3);
  const active = Object.values(s.wrongBook).filter((w) => !w.defeatedAt).length;
  const att = (s.attention || []).slice(-5).reverse();
  const bars = days
    .map((d) => `<div class="col"><span class="col-bar" style="height:${Math.round((d.minutes / max) * 100)}%" title="${Math.round(d.minutes)} 分钟"></span><span class="col-lbl">${d.day.slice(5).replace('-', '/')}</span></div>`)
    .join('');
  return `<div class="kpis">
      <div class="kpi"><b>${Math.round(week.m)}</b><span>近 7 天学习(分钟)</span></div>
      <div class="kpi"><b>${week.n ? Math.round((week.f / week.n) * 100) + '%' : '—'}</b><span>近 7 天一次答对率</span></div>
      <div class="kpi ok"><b>${mastered}/${rep.length}</b><span>已掌握的知识点</span></div>
      <div class="kpi hot"><b>${active}</b><span>名册里的错题</span></div>
    </div>
    <div class="grid2">
      <section class="panel"><div class="panel-head"><h3>每天学习时长</h3><span class="muted small">分钟</span></div><div class="chart-cols">${bars}</div></section>
      <section class="panel"><div class="panel-head"><h3>本周建议</h3></div>
        ${weak.length ? `<p>最需要加强:</p><ul class="list">${weak.map((w) => `<li><b>${esc(w.name)}</b><span class="muted">掌握度 ${w.score}</span></li>`).join('')}</ul><p class="small muted">孩子下次进入时,这些知识点会作为复习内容和 Boss 弱点出现。</p>` : '<p class="muted">数据还不够,多学几关后这里会给出建议。</p>'}
      </section>
    </div>
    <section class="panel"><div class="panel-head"><h3>需要关注</h3><span class="muted small">孩子在聊天中提到可能让他不安的事,或说了否定自己的话</span></div>
      ${att.length ? `<ul class="list">${att.map((a) => `<li><span class="tag ${a.flag === 'distress' ? 'hot' : ''}">${a.flag === 'distress' ? '可能不安' : '否定自己'}</span><span>“${esc(a.text)}”</span><span class="muted small">${new Date(a.t).toLocaleString()}</span></li>`).join('')}</ul>` : '<p class="muted">暂无</p>'}
    </section>`;
}

function report() {
  const rep = E.masteryReport(ctx.save);
  const groups = {};
  for (const r of rep) (groups[r.subject] = groups[r.subject] || []).push(r);
  return Object.entries(groups)
    .map(
      ([sub, list]) => `<section class="panel"><div class="panel-head"><h3>${SUBJECT_NAME[sub] || sub}</h3><span class="muted small">0-39 生疏 · 40-79 练习中 · 80 以上已掌握</span></div>
      <ul class="mastery-list">${list
        .map((r) => `<li><div class="m-row"><span>${esc(r.name)}</span><span class="m-num"><b>${r.score}</b> <em class="lbl">${r.label}</em>${r.last ? ` <span class="muted small">${new Date(r.last).toLocaleDateString()}</span>` : ''}</span></div>${bar(r.score, r.score >= 80 ? 'ok' : r.score >= 40 ? '' : 'low')}</li>`)
        .join('')}</ul></section>`,
    )
    .join('');
}

function timeTab() {
  const st = ctx.save.settings;
  const sel = (id, opts, v, unit = '') => `<select id="${id}">${opts.map((o) => `<option value="${o}" ${o === v ? 'selected' : ''}>${o}${unit}</option>`).join('')}</select>`;
  return `<div class="grid2">
    <section class="panel form"><div class="panel-head"><h3>时间管理</h3></div>
      <label class="field"><span>单节时长</span>${sel('sm', [10, 15, 20, 25, 30], st.sessionMinutes, ' 分钟')}</label>
      <label class="field"><span>每日总时长</span>${sel('dm', [20, 30, 45, 60], st.dailyMinutes, ' 分钟')}</label>
      <div class="field-row"><label class="field"><span>每天从</span>${sel('ws', [6, 7, 8, 9, 10, 14, 15, 16], st.windowStart, ':00')}</label><label class="field"><span>到</span>${sel('we', [17, 18, 19, 20, 21, 22, 23, 24], st.windowEnd, ':00')}</label></div>
      <p class="small muted">护眼休息固定每 15 分钟一次,不能关闭。今天已学 ${Math.round(ctx.save.daily.minutes)} 分钟。</p>
      <div class="btns"><button class="btn primary" data-act="savetime">保存</button><button class="btn secondary" data-act="extend">今天再延长 10 分钟</button></div>
    </section>
    <section class="panel form"><div class="panel-head"><h3>功能开关</h3></div>
      <label class="switch"><input type="checkbox" id="fv" ${st.voice ? 'checked' : ''}><span>语音朗读</span></label>
      <label class="switch"><input type="checkbox" id="fc" ${st.voiceChat ? 'checked' : ''}><span>语音对话与“和小星聊聊”(使用麦克风)</span></label>
      <label class="switch"><input type="checkbox" id="fd" ${st.demoDue ? 'checked' : ''}><span>演示模式:关卡全部解锁、错题立即可回访</span></label>
      <div class="btns"><button class="btn primary" data-act="savesw">保存</button></div>
    </section>
  </div>`;
}

function voiceTab() {
  const st = ctx.save.settings;
  const list = listVoices('zh-CN');
  const roles = [
    ['tutor', '墨老师', '约 26 岁的青年男声,沉稳温和'],
    ['star', '小星', '与孩子同龄的童声,活泼调皮'],
    ['narrator', '读题', '清晰柔和的女声'],
  ];
  const band = ctx.save.profile.grade <= 2 ? 'low' : 'high';
  const rows = roles
    .map(([role, name, desc]) => {
      const cur = voiceFor(role, band, st);
      const opts = [`<option value="">自动挑选(当前:${esc(cur.voice ? cur.voice.name : '系统默认')})</option>`]
        .concat(list.map((v) => `<option value="${esc(v.uri)}" ${st.voices && st.voices[role] === v.uri ? 'selected' : ''}>${esc(v.name)}${v.natural ? '(自然人声)' : ''}</option>`))
        .join('');
      return `<div class="voice-row"><div><b>${name}</b><span class="muted small">${desc}</span></div><select data-role="${role}" class="vsel">${opts}</select><button class="btn secondary" data-act="preview" data-role="${role}">${icon('play', { size: 14 })}试听</button></div>`;
    })
    .join('');
  const naturals = list.filter((v) => v.natural).length;
  return `<section class="panel form"><div class="panel-head"><h3>角色声音</h3><span class="muted small">系统里有 ${list.length} 个中文音色,其中 ${naturals} 个自然人声</span></div>
    ${naturals ? '' : '<div class="notice">当前浏览器没有自然人声,声音会偏机械。推荐用电脑版 Microsoft Edge 打开,它自带“晓晓、晓伊、云希、云夏”等自然人声。</div>'}
    ${rows}
    <label class="field"><span>整体语速</span><select id="vr">${[0.85, 0.9, 0.95, 1, 1.05, 1.1].map((r) => `<option value="${r}" ${Number(st.voiceRate || 1) === r ? 'selected' : ''}>${r === 1 ? '标准' : r < 1 ? '慢一点 ' + r : '快一点 ' + r}</option>`).join('')}</select></label>
    <div class="btns"><button class="btn primary" data-act="savevoice">保存</button></div>
    <p class="small muted">正式版会换成授权的云端音色,每个角色一个与年龄相符的专属声音。</p>
  </section>`;
}

function wishTab() {
  const s = ctx.save;
  const rows = (s.wishes || [])
    .map(
      (w, i) => `<li><b>${esc(w.title)}</b><span>${w.price} 金币</span><span>${w.status === 'pending' ? '<span class="tag hot">孩子申请兑换</span>' : w.status === 'done' ? '<span class="tag ok">已兑换</span>' : '<span class="tag">未兑换</span>'}</span>
      <span class="row-btns">${w.status === 'pending' ? `<button class="btn primary sm" data-act="wishok" data-i="${i}">确认兑换</button>` : ''}<button class="btn ghost sm" data-act="wishdel" data-i="${i}">删除</button></span></li>`,
    )
    .join('');
  return `<section class="panel form"><div class="panel-head"><h3>心愿单</h3><span class="muted small">孩子用学习得来的金币兑换现实奖励,由您确认并兑现。参考:每天正常学习约得 400 金币</span></div>
    <ul class="list table">${rows || '<li class="muted">还没有心愿</li>'}</ul>
    <div class="field-row"><label class="field grow"><span>心愿</span><input id="wt" placeholder="例如:周末去科技馆" maxlength="20"></label><label class="field"><span>需要金币</span><input id="wp" type="number" min="100" step="100" placeholder="2000"></label></div>
    <div class="btns"><button class="btn primary" data-act="wishadd">添加</button></div>
  </section>`;
}

function memoryTab() {
  const s = ctx.save;
  const log = s.dialogueLog
    .slice(-60)
    .reverse()
    .map((d) => `<li><span class="muted small">${new Date(d.t).toLocaleString()}</span><b>${d.role === 'child' ? '孩子' : (CHARACTERS[d.role] || {}).name || d.role}</b><span>${esc(d.text)}</span></li>`)
    .join('');
  const facts = s.companion.memory.facts.map((f) => `<li>${esc(f.text)}<span class="muted small">${new Date(f.t).toLocaleDateString()}</span></li>`).join('');
  return `<div class="grid2">
    <section class="panel"><div class="panel-head"><h3>小星记住的事</h3></div>
      <p>喜欢的东西:<b>${esc(s.companion.memory.favorite || '未设置')}</b></p>
      <ul class="list">${facts || '<li class="muted">暂无</li>'}</ul>
      <p class="small muted">住址、电话、学校、健康等敏感内容不会被记住。</p>
      <div class="btns"><button class="btn danger" data-act="forget">清除全部记忆</button></div>
    </section>
    <section class="panel"><div class="panel-head"><h3>对话记录</h3><span class="muted small">最近 60 条</span></div><ul class="list log">${log || '<li class="muted">暂无</li>'}</ul></section>
  </div>`;
}

function dataTab() {
  const s = ctx.save;
  const cur = courseOf(s);
  return `<section class="panel form"><div class="panel-head"><h3>年级与学期</h3></div>
      <p>当前:<b>${cur.label}${cur.termLabel}</b>。切换后各年级、各学期的掌握度和关卡进度分别保留。</p>
      <div class="btns wrap">${COURSE_KEYS.map((k) => {
        const c = COURSES[k];
        return `<button class="btn secondary" data-act="grade" data-g="${c.grade}" data-t="${c.term}" ${k === cur.key ? 'disabled' : ''}>${c.label}${c.termLabel}</button>`;
      }).join('')}</div>
    </section>
    <section class="panel form"><div class="panel-head"><h3>数据</h3></div>
      <p class="small muted">体验版的全部数据只保存在这台设备的浏览器里。</p>
      <div class="btns"><button class="btn danger" data-act="wipe">删除全部数据</button></div>
    </section>`;
}

const BODIES = { overview, report, time: timeTab, voice: voiceTab, wish: wishTab, memory: memoryTab, data: dataTab };

function render() {
  const s = ctx.save;
  const tab = ctx.parentTab;
  mount(
    `<div class="parent">
      <header class="parent-bar"><div class="parent-in"><div class="logo">${icon('user', { size: 20 })}<b>家长端</b><span class="muted small">${esc(s.profile.nickname)} · ${courseOf(s).fullLabel}</span></div><button class="btn secondary" data-act="back">${icon('back', { size: 16 })}返回孩子界面</button></div></header>
      <div class="parent-layout">
        <nav class="side-nav" aria-label="家长端菜单">${TABS.map(([k, v, ic]) => `<button class="side-item ${tab === k ? 'on' : ''}" data-act="tab" data-t="${k}">${icon(ic, { size: 18 })}${v}</button>`).join('')}</nav>
        <main class="parent-main"><h1>${TABS.find((x) => x[0] === tab)[1]}</h1>${BODIES[tab]()}</main>
      </div>
    </div>`,
    {
      back: () => (ctx.session.closed && !ctx.session.timeUp ? go('closing', 'self') : go('hub')),
      tab: (el) => {
        ctx.parentTab = el.dataset.t;
        render();
      },
      savetime: () => {
        const st = s.settings;
        st.sessionMinutes = Number(document.getElementById('sm').value);
        st.dailyMinutes = Number(document.getElementById('dm').value);
        st.windowStart = Number(document.getElementById('ws').value);
        st.windowEnd = Number(document.getElementById('we').value);
        ctx.session.timeUp = false;
        store();
        toast('已保存', 'ok');
      },
      extend: () => {
        s.settings.dailyMinutes = Math.round(s.daily.minutes) + 10;
        ctx.session.activeMs = Math.max(0, (s.settings.sessionMinutes - 10) * 60000);
        ctx.session.timeUp = false;
        ctx.session.closed = false;
        store();
        toast('今天可以再学 10 分钟', 'ok');
      },
      savesw: () => {
        const st = s.settings;
        st.voice = document.getElementById('fv').checked;
        st.voiceChat = document.getElementById('fc').checked;
        st.demoDue = document.getElementById('fd').checked;
        setVoiceEnabled(st.voice);
        store();
        toast('已保存', 'ok');
      },
      preview: (el) => {
        const role = el.dataset.role;
        const sel = document.querySelector(`.vsel[data-role="${role}"]`);
        const prefs = { ...s.settings, voices: { ...(s.settings.voices || {}), [role]: sel.value || undefined }, voiceRate: Number(document.getElementById('vr').value) };
        const samples = { tutor: '我们再看看,这里藏着一个小陷阱。你先想一想,个位满十了吗?', star: '哇,你一下就找到啦!嘿嘿,下一只怪交给我们!', narrator: '一盒彩笔二十四元,买三盒要多少元?' };
        const band = s.profile.grade <= 2 ? 'low' : 'high';
        setVoiceEnabled(true);
        speak(samples[role], { role: role === 'narrator' ? 'narrator' : role, band, emotion: role === 'star' ? 'playful' : 'encourage', prefs });
      },
      savevoice: () => {
        s.settings.voices = {};
        document.querySelectorAll('.vsel').forEach((sel) => {
          if (sel.value) s.settings.voices[sel.dataset.role] = sel.value;
        });
        s.settings.voiceRate = Number(document.getElementById('vr').value);
        store();
        toast('已保存', 'ok');
      },
      wishadd: () => {
        const title = document.getElementById('wt').value.trim();
        const price = Number(document.getElementById('wp').value);
        if (!title || !(price > 0)) return toast('请填写心愿和金币数', 'warn');
        s.wishes = s.wishes || [];
        s.wishes.push({ title, price, status: 'open' });
        store();
        return render();
      },
      wishok: (el) => {
        const w = s.wishes[Number(el.dataset.i)];
        try {
          E.addCurrency(s, 'gold', -w.price, `兑换心愿:${w.title}`, now());
          w.status = 'done';
          toast('已兑换,记得兑现哦', 'ok');
        } catch (e) {
          toast(e.message, 'warn');
        }
        store();
        render();
      },
      wishdel: (el) => {
        s.wishes.splice(Number(el.dataset.i), 1);
        store();
        render();
      },
      forget: async () => {
        if (!(await confirmBox({ title: '清除小星的全部记忆?', body: '<p>小星会忘记孩子说过的喜好和近况。</p>', ok: '清除', danger: true }))) return;
        s.companion.memory = { favorite: '', facts: [], lastSummary: null };
        store();
        toast('已清除', 'ok');
        render();
      },
      grade: (el) => {
        s.profile.grade = Number(el.dataset.g);
        s.profile.term = el.dataset.t || '上';
        s.daily = null;
        E.ensureDaily(s, now());
        ctx.hubRegion = null;
        store();
        toast(`已切换到${courseOf(s).label}${courseOf(s).termLabel}`, 'ok');
        render();
      },
      wipe: async () => {
        if (!(await confirmBox({ title: '删除全部学习数据?', body: '<p>这台设备上的进度、金币、记忆都会删除,无法恢复。</p>', ok: '删除', danger: true }))) return;
        wipeSave();
        location.reload();
      },
    },
  );
}

register('parent', render);
