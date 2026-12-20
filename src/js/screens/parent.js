// 家长端:概览、学习报告、时间与功能、声音、心愿单、记忆与对话、年级与数据
import { ctx, go, register, now, store } from '../ctx.js';
import { mount, esc, toast, modal, closeModal, confirmBox, bar } from '../ui.js';
import { icon } from '../icons.js';
import { COURSES, COURSE_KEYS, courseOf, kpName } from '../content/index.js';
import * as E from '../engine.js';
import { CHARACTERS } from '../companion.js';
import { hashPin, wipeSave, validateCloudSave, persist, flushSave, listChildren, getActiveChildId, setActiveChild, upsertChild } from '../state.js';
import { listVoices, speak, stopSpeaking, setVoiceEnabled, voiceFor } from '../voice.js';
import { setSfxEnabled } from '../sfx.js';
import {
  loadCloudConfig,
  cloudSnapshot,
  refreshAccount,
  register as cloudRegister,
  login as cloudLogin,
  logout as cloudLogout,
  pullSave,
  pushSave,
  pullChildSave,
  pushChildSave,
  changePassword,
  deleteAccount,
  cloudErrorText,
  listModelConfigs,
  saveModelConfig,
  deleteModelConfig,
  selectModelConfig,
  fetchModelList,
  testModelConnection,
} from '../cloud.js';

const TABS = [
  ['overview', '概览', 'eye'],
  ['report', '学习报告', 'book'],
  ['time', '时间与功能', 'clock'],
  ['voice', '声音', 'speaker'],
  ['wish', '心愿单', 'trophy'],
  ['memory', '记忆与对话', 'chat'],
  ['cloud', '账号与同步', 'cloud'],
  ['model', '模型配置', 'sparkle'],
  ['data', '年级与数据', 'settings'],
];
const SUBJECT_NAME = { math: '数学', chn: '语文', eng: '英语', poem: '古诗词', ext: '综合拓展' };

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
    <section class="panel"><div class="panel-head"><h3>需要关注</h3><span class="muted small">孩子在聊天或提问中提到可能让他不安、否定自己或需要引导的内容</span></div>
      ${att.length ? `<ul class="list">${att.map((a) => `<li><span class="tag ${a.flag === 'distress' ? 'hot' : ''}">${a.flag === 'distress' ? '可能不安' : a.flag === 'self_down' ? '否定自己' : '安全引导'}</span><span>“${esc(a.text)}”</span><span class="muted small">${new Date(a.t).toLocaleString()}</span></li>`).join('')}</ul>` : '<p class="muted">暂无</p>'}
    </section>
    <section class="panel form">
      <div class="panel-head"><h3>给孩子的星光加油纸条</h3><span class="muted small">育儿提示:夸赞孩子的专注、方法与坚持,比夸“聪明”更能建立成长型思维</span></div>
      ${s.parentNote ? `<div class="notice">${esc(s.parentNote.from)}当前留言:“${esc(s.parentNote.text)}” · ${s.parentNote.ackAt ? '孩子已经看到并回了一个抱抱 ❤️' : '等待孩子在主城打开'}</div>` : ''}
      <div class="field-row">
        <label class="field"><span>署名</span><input id="pnFrom" maxlength="10" value="${esc((s.parentNote && s.parentNote.from) || '爸爸妈妈')}" placeholder="例如 妈妈 / 爸爸"></label>
        <label class="field"><span>鼓励的话(最多 80 字,留空清除)</span><input id="pnText" maxlength="80" value="${esc((s.parentNote && s.parentNote.text) || '')}" placeholder="写一句具体表扬孩子今天努力的话…"></label>
      </div>
      <div class="chips">${E.PARENT_NOTE_PRESETS.map((p, i) => `<button class="chip-btn sm" type="button" data-act="pnpreset" data-i="${i}">模板 ${i + 1}</button>`).join('')}</div>
      <div class="btns"><button class="btn primary" data-act="pnsave">放到孩子的主城</button>${s.parentNote ? '<button class="btn ghost" data-act="pnclear">撤回纸条</button>' : ''}</div>
    </section>`;
}

function report() {
  const s = ctx.save;
  const cur = courseOf(s);
  const rep = E.masteryReport(s);
  const groups = {};
  for (const r of rep) (groups[r.subject] = groups[r.subject] || []).push(r);
  const totalKps = rep.length || 1;
  const masteredKps = rep.filter((r) => r.score >= 80).length;
  const overallAvg = Math.round(rep.reduce((a, b) => a + b.score, 0) / totalKps);
  const activeWrongs = Object.values(s.wrongBook || {}).filter((w) => !w.defeatedAt);
  const weak = E.weakestKps(s, 3);
  const summaryKpis = [
    `<div class="kpi ${overallAvg >= 80 ? 'ok' : overallAvg < 40 ? 'hot' : ''}"><b>${overallAvg}%</b><span>${esc(cur.fullLabel)}综合掌握</span></div>`,
    `<div class="kpi ok"><b>${masteredKps}/${rep.length}</b><span>已掌握知识点</span></div>`,
    ...Object.entries(groups).map(([sub, list]) => {
      const avg = Math.round(list.reduce((a, b) => a + b.score, 0) / Math.max(1, list.length));
      return `<div class="kpi ${avg >= 80 ? 'ok' : avg < 40 ? 'hot' : ''}"><b>${avg}%</b><span>${SUBJECT_NAME[sub] || sub}均分</span></div>`;
    }),
  ].join('');
  const wrongs = activeWrongs
    .slice()
    .sort((a, b) => (b.times || 1) - (a.times || 1) || (a.due || 0) - (b.due || 0))
    .slice(0, 10);
  const focusBanner = weak.length
    ? `<section class="panel report-focus">
        <div class="panel-head"><h3>薄弱点行动建议</h3><span class="tag accent">智能诊断</span></div>
        <p class="small muted">以下知识点当前掌握度偏低，建议孩子下次闯关优先巩固，系统也会在复习与 Boss 战中自动加重它们的出现频率：</p>
        <div class="chips">${weak.map((w) => `<span class="tag hot">${esc(w.name)} · ${w.score}分</span>`).join('')}</div>
      </section>`
    : '';
  const wrongDiag = `<section class="panel"><div class="panel-head"><h3>近期错题与错因诊断</h3><span class="tag ${activeWrongs.length ? 'hot' : 'ok'}">共 ${activeWrongs.length} 道待巩固</span></div>
    ${
      wrongs.length
        ? `<ul class="mastery-list">${wrongs
            .map(
              (w) => `<li><div class="m-row"><span><b>${esc(kpName(w.kp) || w.kp || '综合知识点')}</b> · ${esc(String(w.stem || '').slice(0, 56))}</span><span class="tag hot">错 ${w.times || 1} 次</span></div>${w.cause ? `<div class="small muted">可能错因：${esc(w.cause)}</div>` : ''}</li>`,
            )
            .join('')}</ul>`
        : '<p class="muted small">目前没有待巩固错题，孩子当前知识掌握非常扎实！</p>'
    }</section>`;
  const subjectPanels = Object.entries(groups)
    .map(([sub, list]) => {
      const avg = Math.round(list.reduce((a, b) => a + b.score, 0) / Math.max(1, list.length));
      return `<section class="panel"><div class="panel-head"><h3>${SUBJECT_NAME[sub] || sub} <span class="tag ${avg >= 80 ? 'ok' : avg < 40 ? 'hot' : ''}">${avg}分</span></h3><span class="muted small">0-39 生疏 · 40-79 练习中 · 80 以上已掌握</span></div>
      <ul class="mastery-list">${list
        .map((r) => `<li><div class="m-row"><span>${esc(r.name)}</span><span class="m-num"><b>${r.score}</b> <em class="lbl">${r.label}</em>${r.last ? ` <span class="muted small">${new Date(r.last).toLocaleDateString()}</span>` : ''}</span></div>${bar(r.score, r.score >= 80 ? 'ok' : r.score >= 40 ? '' : 'low')}</li>`)
        .join('')}</ul></section>`;
    })
    .join('');
  return `<div class="kpis">${summaryKpis}</div>${focusBanner}${wrongDiag}${subjectPanels}`;
}

function timeTab() {
  const st = ctx.save.settings;
  const eyeMin = Math.max(2, Number(st.eyeBreakMinutes) || 15);
  const hoursStart = Array.from({ length: 24 }, (_, i) => i);
  const hoursEnd = Array.from({ length: 24 }, (_, i) => i + 1);
  const fmtHour = (h) => `${String(h).padStart(2, '0')}:00`;
  const selHour = (id, list, v) =>
    `<select id="${id}">${list.map((o) => `<option value="${o}" ${o === v ? 'selected' : ''}>${fmtHour(o)}</option>`).join('')}</select>`;
  return `<div class="grid2">
    <section class="panel form"><div class="panel-head"><h3>学习时长与护眼自定义</h3><span class="tag ok">家长可控</span></div>
      <div class="field-row">
        <label class="field"><span>单次学习时长（5–180 分钟）</span><input id="sm" type="number" min="5" max="180" step="1" value="${Math.round(Number(st.sessionMinutes) || 15)}"></label>
        <label class="field"><span>每日总学习时长（10–360 分钟）</span><input id="dm" type="number" min="10" max="360" step="1" value="${Math.round(Number(st.dailyMinutes) || 30)}"></label>
      </div>
      <div class="chips" style="margin:6px 0 12px">
        <button type="button" class="chip-btn sm" data-act="timepreset" data-sm="15" data-dm="30" data-eb="10">低年级轻松(15/30分)</button>
        <button type="button" class="chip-btn sm" data-act="timepreset" data-sm="25" data-dm="45" data-eb="15">标准专注(25/45分)</button>
        <button type="button" class="chip-btn sm" data-act="timepreset" data-sm="40" data-dm="90" data-eb="20">高年级冲刺(40/90分)</button>
      </div>
      <div class="field-row">
        <label class="field"><span>每日开放时间（起）</span>${selHour('ws', hoursStart, Number(st.windowStart) ?? 7)}</label>
        <label class="field"><span>每日开放时间（止）</span>${selHour('we', hoursEnd, Number(st.windowEnd) ?? 21)}</label>
      </div>
      <label class="field"><span>护眼休息间隔（不得低于 2 分钟，上限 60 分钟）</span><input id="eb" type="number" min="2" max="60" step="1" value="${eyeMin}"></label>
      <p class="small muted">每学习 <b>${eyeMin} 分钟</b> 将自动进入 20 秒远眺护眼休息（最小间隔 2 分钟，不可关闭）。今天已学 <b>${Math.round(ctx.save.daily.minutes)}</b> 分钟。</p>
      <div class="btns"><button class="btn primary" data-act="savetime">保存时长设置</button><button class="btn secondary" data-act="extend">今天再延长 10 分钟</button></div>
    </section>
    <section class="panel form"><div class="panel-head"><h3>功能开关</h3></div>
      <label class="switch"><input type="checkbox" id="fv" ${st.voice ? 'checked' : ''}><span>语音朗读</span></label>
      <label class="switch"><input type="checkbox" id="fs" ${st.sfx ? 'checked' : ''}><span>战斗音效(出招、命中、阶段提示与胜负音乐)</span></label>
      <label class="switch"><input type="checkbox" id="fc" ${st.voiceChat ? 'checked' : ''}><span>语音对话与“和小星聊聊”(使用麦克风)</span></label>
      <label class="switch"><input type="checkbox" id="fa" ${st.aiTutor ? 'checked' : ''}><span>墨老师自由提问(需服务端开通 AI、家长账号登录,并上传存档后生效)</span></label>
      <label class="switch"><input type="checkbox" id="fd" ${st.demoDue ? 'checked' : ''}><span>演示模式:关卡全部解锁、错题立即可回访</span></label>
      <div class="btns"><button class="btn primary" data-act="savesw">保存</button></div>
      <p class="small muted">已登录家长账号时,保存会自动尝试把存档同步到云端;如果云端有更新,会保留本机设置并提示你到“账号与同步”处理。</p>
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
      return `<div class="voice-row"><div><b>${name}</b><span class="muted small">${desc}</span></div><select data-role="${role}" class="vsel" aria-label="${name}的声音">${opts}</select><button class="btn secondary" data-act="preview" data-role="${role}">${icon('play', { size: 14 })}试听</button></div>`;
    })
    .join('');
  const naturals = list.filter((v) => v.natural).length;
  return `<section class="panel form"><div class="panel-head"><h3>角色声音</h3><span class="muted small">系统里有 ${list.length} 个中文音色,其中 ${naturals} 个自然人声</span></div>
    ${naturals ? '' : '<div class="notice">当前浏览器没有自然人声,声音会偏机械。推荐用电脑版 Microsoft Edge 打开,它自带“晓晓、晓伊、云希、云夏”等自然人声。</div>'}
    ${rows}
    <label class="field"><span>整体语速</span><select id="vr" aria-label="整体语速">${[0.85, 0.9, 0.95, 1, 1.05, 1.1].map((r) => `<option value="${r}" ${Number(st.voiceRate || 1) === r ? 'selected' : ''}>${r === 1 ? '标准' : r < 1 ? '慢一点 ' + r : '快一点 ' + r}</option>`).join('')}</select></label>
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
  return `<section class="panel form"><div class="panel-head"><h3>心愿单</h3><span class="muted small">孩子用学习得来的金币兑换现实奖励,由您确认并兑现。参考:每天正常学习约得 50–70 金币</span></div>
    <ul class="list table">${rows || '<li class="muted">还没有心愿</li>'}</ul>
    <div class="field-row"><label class="field grow"><span>心愿</span><input id="wt" placeholder="例如:周末去科技馆" maxlength="20"></label><label class="field"><span>需要金币</span><input id="wp" type="number" min="50" step="50" placeholder="300"></label></div>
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
  const primaryKeys = COURSE_KEYS.filter((k) => COURSES[k].grade <= 5);
  const juniorKeys = COURSE_KEYS.filter((k) => COURSES[k].grade >= 6);
  const renderGradeBtns = (keys) =>
    keys
      .map((k) => {
        const c = COURSES[k];
        return `<button class="btn ${k === cur.key ? 'primary' : 'secondary'} sm" data-act="grade" data-g="${c.grade}" data-t="${c.term}" ${k === cur.key ? 'disabled' : ''}>${c.label}${c.termLabel}</button>`;
      })
      .join('');
  return `<section class="panel form"><div class="panel-head"><h3>年级与学期</h3><span class="tag accent">${cur.label}${cur.termLabel}</span></div>
      <p>当前：<b>${cur.label}${cur.termLabel}</b>。切换后各年级、各学期的掌握度和关卡进度均独立保留，支持小学 1-5 年级至初中 6-9 年级全学段切换。</p>
      <div class="grade-group-label">小学阶段（一至五年级）</div>
      <div class="btns wrap">${renderGradeBtns(primaryKeys)}</div>
      ${juniorKeys.length ? `<div class="grade-group-label" style="margin-top:14px">初中阶段（六至九年级）</div><div class="btns wrap">${renderGradeBtns(juniorKeys)}</div>` : ''}
    </section>
    <section class="panel form"><div class="panel-head"><h3>数据</h3></div>
      <p class="small muted">${cloudSnapshot().config.accounts ? '学习数据保存在本机浏览器;登录家长账号后可在“账号与同步”备份到云端。' : '全部学习数据只保存在这台设备的浏览器里。'}</p>
      <div class="btns"><button class="btn danger" data-act="wipe">删除全部数据</button></div>
    </section>`;
}

function fmtTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function cloudTab() {
  const s = ctx.save;
  const cs = cloudSnapshot();
  const cfg = cs.config;
  if (!cs.configLoaded) return '<section class="panel"><div class="panel-head"><h3>账号与同步</h3></div><p class="muted">正在检查云端服务…</p></section>';
  if (!cfg.accounts) {
    return `<section class="panel cloud-off">
      <div class="panel-head"><h3>当前是单机模式</h3><span class="tag">未连接云端</span></div>
      <p>所有学习进度、金币和记忆只保存在这台设备的浏览器里,不会上传。这适合纯静态部署或离线使用。</p>
      <p class="small muted">如果要使用家长账号、跨设备同步和“墨老师自由提问”,请用项目自带的服务端启动:<code>npm start</code>,然后刷新页面。</p>
    </section>`;
  }
  if (!cs.token) {
    const mode = ctx.cloudMode === 'register' ? 'register' : 'login';
    const isReg = mode === 'register';
    return `<section class="panel form cloud-card">
      <div class="panel-head"><h3>${isReg ? '注册家长账号' : '登录家长账号'}</h3>
        <div class="seg" role="tablist">
          <button class="seg-btn ${!isReg ? 'on' : ''}" data-act="cloudmode" data-m="login" role="tab" aria-selected="${!isReg}">登录</button>
          <button class="seg-btn ${isReg ? 'on' : ''}" data-act="cloudmode" data-m="register" role="tab" aria-selected="${isReg}">注册</button>
        </div>
      </div>
      <p class="lead">账号只给家长使用:登录后可以把本机学习进度备份到云端,并在另一台设备上恢复。</p>
      <form data-act="${isReg ? 'cregister' : 'clogin'}" data-evt="submit" autocomplete="on">
        <label class="field"><span>账号(手机号、邮箱或 3 位以上字母数字)</span><input id="cu" name="username" autocomplete="username" maxlength="64" placeholder="例如 mama01"></label>
        <label class="field"><span>密码(至少 8 位,同时包含字母和数字)</span><input id="cp" name="password" type="password" autocomplete="${isReg ? 'new-password' : 'current-password'}" maxlength="128" placeholder="${isReg ? '例如 abc12345' : '输入密码'}"></label>
        ${isReg ? '<label class="check"><input type="checkbox" id="cconsent"><span>我是孩子的监护人,同意把学习存档用于云端同步与自由提问,不用于广告</span></label>' : ''}
        <div class="btns"><button class="btn primary" type="submit">${isReg ? '注册并登录' : '登录'}</button></div>
      </form>
      <p class="small muted">孩子界面不需要登录;账号密码只用于云端服务,本机只保存一枚可随时退出的登录令牌。忘记密码请联系部署者重置数据。</p>
    </section>`;
  }
  if (!cs.account) {
    return `<section class="panel"><div class="panel-head"><h3>正在恢复登录…</h3></div><p class="muted">如果一直停在这里,可能是登录已过期。</p><div class="btns"><button class="btn secondary" data-act="crefresh">重新检查</button><button class="btn ghost" data-act="clogout">退出登录</button></div></section>`;
  }
  const a = cs.account;
  const last = Math.max(Number(cs.meta.lastPushAt) || 0, Number(cs.meta.lastPullAt) || 0);
  const dirty = !!(a.hasSave && last && s.updatedAt && s.updatedAt > last + 1500);
  return `<section class="panel cloud-card">
      <div class="cloud-head">
        <div class="cloud-avatar">${icon('cloud', { size: 24 })}</div>
        <div class="cloud-who"><b>${esc(a.username)}</b><span class="muted small">已登录 · 云端第 ${a.rev} 版 · ${a.hasSave ? `有存档(更新于 ${fmtTime(a.saveUpdatedAt)})` : '还没有存档'}${dirty ? ' · 本机有未上传改动' : ''}</span></div>
        <button class="btn ghost sm" data-act="clogout">${icon('logout', { size: 15 })}退出登录</button>
      </div>
      ${ctx.cloudNotice ? `<div class="notice">${esc(ctx.cloudNotice)}</div>` : ''}
      <div class="cloud-actions">
        <button class="btn primary" data-act="cpush" ${ctx.cloudBusy ? 'disabled' : ''}>${icon('arrowUp', { size: 16 })}上传本机存档</button>
        <button class="btn secondary" data-act="cpull" ${ctx.cloudBusy ? 'disabled' : ''}>${icon('arrowDown', { size: 16 })}下载云端存档</button>
        <button class="btn ghost" data-act="crefresh" ${ctx.cloudBusy ? 'disabled' : ''}>${icon('refresh', { size: 16 })}刷新状态</button>
      </div>
      <p class="small muted">上传:用本机进度更新云端;下载:用云端进度替换本机。若云端在你登录后被别处更新,上传前会先询问,不会静默覆盖。${last ? `上次同步:${fmtTime(last)}` : ''}</p>
      <p class="small muted">自由提问开关在“时间与功能”里;打开并保存时如果已登录,会自动尝试上传存档,让云端生效。</p>
    </section>
    <section class="panel form cloud-card">
      <div class="panel-head"><h3>修改密码</h3><span class="muted small">修改后旧登录令牌立即失效</span></div>
      <form data-act="cpwd" data-evt="submit">
        <div class="field-row">
          <label class="field"><span>原密码</span><input id="cpold" type="password" autocomplete="current-password" maxlength="128"></label>
          <label class="field"><span>新密码(至少 8 位,字母 + 数字)</span><input id="cpnew" type="password" autocomplete="new-password" maxlength="128"></label>
        </div>
        <div class="btns"><button class="btn secondary" type="submit">${icon('key', { size: 16 })}修改密码</button></div>
      </form>
    </section>
    <section class="panel form cloud-card danger-zone">
      <div class="panel-head"><h3>删除云端账号</h3></div>
      <p class="small muted">会同时删除云端存档、账号和登录令牌,无法恢复;本机当前进度不会被删除。需要输入账号密码确认。</p>
      <div class="field-row end">
        <label class="field"><span>账号密码</span><input id="cdelpin" type="password" autocomplete="current-password" maxlength="128"></label>
        <button class="btn danger" data-act="cdel" style="align-self:flex-end">${icon('x', { size: 16 })}删除云端账号</button>
      </div>
    </section>`;
}

// ---------- 自定义模型配置 ----------
const MC_PROTO = { openai: 'OpenAI 标准协议', anthropic: 'Anthropic 标准协议' };

function headersToText(h) {
  return Object.entries(h || {})
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
}

function parseHeaders(text) {
  const raw = String(text || '').trim();
  if (!raw) return { ok: true, headers: {} };
  if (raw.startsWith('{')) {
    try {
      const obj = JSON.parse(raw);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) return { ok: true, headers: obj };
    } catch (_) {
      return { ok: false, message: '自定义请求头的 JSON 格式不对' };
    }
  }
  const out = {};
  for (const line of raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const i = line.indexOf(':');
    if (i <= 0) return { ok: false, message: `自定义请求头“${line}”格式不对,应为 名称: 值` };
    out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { ok: true, headers: out };
}

function mcEmptyForm() {
  return { protocol: 'openai', name: '', model: '', baseUrl: '', apiKey: '', timeoutMs: 20000, retries: 0, headersText: '', temperature: 0.4, maxTokens: 400, topP: 1 };
}

function mcFormFromConfig(c) {
  return {
    protocol: c.protocol || 'openai',
    name: c.name || '',
    model: c.model || '',
    baseUrl: c.baseUrl || '',
    apiKey: '',
    timeoutMs: c.connection ? c.connection.timeoutMs : 20000,
    retries: c.connection ? c.connection.retries : 0,
    headersText: headersToText(c.connection && c.connection.headers),
    temperature: c.params ? c.params.temperature : 0.4,
    maxTokens: c.params ? c.params.maxTokens : 400,
    topP: c.params ? c.params.topP : 1,
  };
}

function mcFormToConfig() {
  const f = ctx.mc.form;
  if (!f) return { ok: false, message: '表单已关闭' };
  const hr = parseHeaders(f.headersText);
  if (!hr.ok) return hr;
  const num = (v, d) => (String(v ?? '').trim() === '' || !Number.isFinite(Number(v)) ? d : Number(v));
  return {
    ok: true,
    config: {
      name: String(f.name || '').trim(),
      protocol: f.protocol,
      model: String(f.model || '').trim(),
      baseUrl: String(f.baseUrl || '').trim(),
      apiKey: String(f.apiKey || ''),
      timeoutMs: num(f.timeoutMs, 20000),
      retries: num(f.retries, 0),
      headers: hr.headers,
      temperature: num(f.temperature, 0.4),
      maxTokens: num(f.maxTokens, 400),
      topP: num(f.topP, 1),
    },
  };
}

function mcTestHtml() {
  const tc = ctx.mc.test;
  if (!tc) return '';
  if (tc.ok) {
    const cnt = Array.isArray(tc.models) ? tc.models.length : 0;
    const hit = tc.modelListed ? '当前模型在可用列表里' : '当前模型不在接口返回的列表里(仍可能可用)';
    return `<div class="mcfg-test ok"><b>${esc(tc.label || '连接测试')}:连接成功</b><span>耗时 ${tc.latencyMs} 毫秒 · 接口返回 ${cnt} 个可用模型 · ${hit}</span></div>`;
  }
  const msg = (tc.error && tc.error.message) || '连接测试没有通过';
  return `<div class="mcfg-test fail"><b>${esc(tc.label || '连接测试')}:连接失败</b><span>${esc(msg)}</span></div>`;
}

function modelTab() {
  const cs = cloudSnapshot();
  const cfg = cs.config;
  const mc = ctx.mc;
  const head = '<section class="panel cloud-card"><div class="panel-head"><h3>自定义模型配置</h3><span class="muted small">墨老师自由提问使用</span></div>';
  if (!cs.configLoaded) return `${head}<p class="muted">正在检查云端服务…</p></section>`;
  if (!cfg.accounts) {
    return `${head}<p>当前是单机模式,自定义模型配置保存在家长账号里,需要先用项目自带的服务端启动:<code>npm start</code>。</p></section>`;
  }
  if (!cs.token || !cs.account) {
    return `${head}<p>模型配置保存在家长账号里,API 密钥只存在服务端、不会回传到页面。请先登录家长账号。</p><div class="btns"><button class="btn primary" data-act="tab" data-t="cloud">${icon('user', { size: 16 })}去登录家长账号</button></div></section>`;
  }

  const defaults = cfg.ai ? `服务端已配置默认模型(每天 ${cfg.aiDaily} 次提问),未选择自定义配置时继续使用它。` : '服务端没有配置默认模型:选择一份可用的自定义配置后,墨老师自由提问才能使用。';
  const active = mc.configs.find((c) => c.id === mc.activeId);
  const rows = mc.configs
    .map((c) => {
      const on = c.id === mc.activeId;
      const lt = c.lastTest;
      const ltHtml = lt
        ? lt.ok
          ? `<span class="tag ok">上次测试通过 · ${Number(lt.latencyMs) || 0}ms</span>`
          : `<span class="tag hot">上次测试失败</span> <span class="small muted">${esc(lt.message || '')}</span>`
        : '';
      const busyTest = mc.busy === `test:${c.id}`;
      return `<div class="mcfg ${on ? 'on' : ''}">
        <div class="mcfg-main">
          <div class="mcfg-title"><b>${esc(c.name)}</b>${on ? '<span class="tag ok">当前使用</span>' : ''}<span class="tag">${esc(MC_PROTO[c.protocol] || c.protocol)}</span></div>
          <div class="mcfg-meta"><span>模型 <code>${esc(c.model)}</code></span><span>接口 <code>${esc(c.baseUrl)}</code></span><span>密钥 ${esc(c.keyHint || '已保存')}</span><span>超时 ${c.connection.timeoutMs} ms · 重试 ${c.connection.retries} 次</span><span>温度 ${c.params.temperature} · 最多 ${c.params.maxTokens} 字</span></div>
          ${ltHtml ? `<div class="mcfg-meta">${ltHtml}${lt.at ? ` <span class="muted small">${fmtTime(lt.at)}</span>` : ''}</div>` : ''}
        </div>
        <div class="row-btns">
          ${on ? `<button class="btn ghost sm" data-act="mcunselect" ${mc.busy ? 'disabled' : ''}>取消选择</button>` : `<button class="btn primary sm" data-act="mcselect" data-id="${esc(c.id)}" ${mc.busy ? 'disabled' : ''}>设为当前</button>`}
          <button class="btn secondary sm" data-act="mctest" data-id="${esc(c.id)}" ${mc.busy ? 'disabled' : ''}>${busyTest ? '测试中…' : '连接测试'}</button>
          <button class="btn secondary sm" data-act="mcedit" data-id="${esc(c.id)}" ${mc.busy ? 'disabled' : ''}>编辑</button>
          <button class="btn ghost sm" data-act="mcdel" data-id="${esc(c.id)}" ${mc.busy ? 'disabled' : ''}>删除</button>
        </div>
      </div>`;
    })
    .join('');

  const listHtml = `<section class="panel cloud-card">
    <div class="panel-head"><h3>已保存的配置</h3><span class="muted small">${active ? `当前使用:${esc(active.name)}` : '当前未选择自定义配置,使用默认模型'}</span></div>
    <p class="small muted">${esc(defaults)} 调用时优先使用选中的自定义配置;未选择、配置异常或调用失败时会自动回退到默认配置。</p>
    ${rows || '<p class="muted">还没有自定义配置。点下方“新建配置”开始。</p>'}
    <div class="btns"><button class="btn primary" data-act="mcnew" ${mc.busy || mc.configs.length >= 10 ? 'disabled' : ''}>${icon('plus', { size: 16 })}新建配置</button></div>
  </section>`;

  let formHtml = '';
  if (mc.editingId !== null && mc.form) {
    const f = mc.form;
    const editing = !!mc.editingId;
    const editingCfg = editing ? mc.configs.find((c) => c.id === mc.editingId) : null;
    const models = Array.isArray(mc.models) ? mc.models : null;
    formHtml = `<section class="panel form cloud-card">
      <form data-act="mcsave" data-evt="submit" autocomplete="off">
      <div class="panel-head"><h3>${editing ? `编辑配置:${esc(editingCfg ? editingCfg.name : '')}` : '新建配置'}</h3><span class="muted small">${editing ? 'API 密钥留空表示继续使用已保存的密钥' : '带 * 的为必填项'}</span></div>
      ${mc.error ? `<div class="mcfg-test fail"><span>${esc(mc.error)}</span></div>` : ''}
      <div class="field-row">
        <label class="field"><span>标准协议 *</span>
          <select data-act="mcfield" data-evt="change" data-field="protocol">
            <option value="openai" ${f.protocol === 'openai' ? 'selected' : ''}>OpenAI 协议(/chat/completions)</option>
            <option value="anthropic" ${f.protocol === 'anthropic' ? 'selected' : ''}>Anthropic 协议(/messages)</option>
          </select>
        </label>
        <label class="field"><span>显示名称 *</span><input data-act="mcfield" data-evt="input" data-field="name" value="${esc(f.name)}" maxlength="30" placeholder="例如:我的通义千问"></label>
      </div>
      <div class="field-row">
        <label class="field"><span>接口地址 *</span><input data-act="mcfield" data-evt="input" data-field="baseUrl" value="${esc(f.baseUrl)}" maxlength="300" placeholder="例如 https://api.openai.com/v1(只填域名会自动补 /v1)"></label>
        <label class="field"><span>API 密钥 *</span><input data-act="mcfield" data-evt="input" data-field="apiKey" type="password" autocomplete="off" value="${esc(f.apiKey)}" maxlength="300" placeholder="${editing ? '留空表示沿用已保存的密钥' : '只保存在服务端,不会回传到页面'}"></label>
      </div>
      <div class="field-row">
        <label class="field"><span>模型标识 *</span><input id="mcModel" data-act="mcfield" data-evt="input" data-field="model" value="${esc(f.model)}" maxlength="100" placeholder="例如 gpt-4o-mini、claude-3-5-sonnet-20241022"></label>
        <label class="field"><span>可用模型(可选)</span>
          <select data-act="mcmodel" data-evt="change" ${mc.busy === 'models' ? 'disabled' : ''}>
            <option value="">${mc.busy === 'models' ? '正在加载…' : models ? `已加载 ${models.length} 个,点此选择` : '先点下方“加载可用模型”'}</option>
            ${(models || []).map((m) => `<option value="${esc(m.id)}" ${m.id === f.model ? 'selected' : ''}>${esc(m.name ? `${m.id}(${m.name})` : m.id)}</option>`).join('')}
          </select>
        </label>
      </div>
      ${mc.modelsError ? `<div class="mcfg-test fail"><span>${esc(mc.modelsError)}</span></div>` : ''}
      <div class="field-row">
        <label class="field"><span>超时时间(毫秒,3000-60000)</span><input data-act="mcfield" data-evt="input" data-field="timeoutMs" type="number" min="3000" max="60000" step="1000" value="${esc(f.timeoutMs)}"></label>
        <label class="field"><span>失败重试次数(0-3)</span><input data-act="mcfield" data-evt="input" data-field="retries" type="number" min="0" max="3" step="1" value="${esc(f.retries)}"></label>
      </div>
      <div class="field-row">
        <label class="field"><span>温度(0-2)</span><input data-act="mcfield" data-evt="input" data-field="temperature" type="number" min="0" max="2" step="0.1" value="${esc(f.temperature)}"></label>
        <label class="field"><span>最大输出长度(50-2000)</span><input data-act="mcfield" data-evt="input" data-field="maxTokens" type="number" min="50" max="2000" step="50" value="${esc(f.maxTokens)}"></label>
        <label class="field"><span>核采样 topP(0-1)</span><input data-act="mcfield" data-evt="input" data-field="topP" type="number" min="0" max="1" step="0.05" value="${esc(f.topP)}"></label>
      </div>
      <label class="field"><span>自定义请求头(可选,每行一个“名称: 值”,最多 10 个;不能覆盖鉴权头)</span><textarea data-act="mcfield" data-evt="input" data-field="headersText" rows="2" placeholder="例如 X-Tenant-Id: abc123">${esc(f.headersText)}</textarea></label>
      ${mcTestHtml()}
      <div class="cloud-actions">
        <button type="button" class="btn secondary" data-act="mcmodels" ${mc.busy ? 'disabled' : ''}>${icon('refresh', { size: 16 })}${mc.busy === 'models' ? '正在加载…' : '加载可用模型'}</button>
        <button type="button" class="btn secondary" data-act="mctestform" ${mc.busy ? 'disabled' : ''}>${icon('bolt', { size: 16 })}${mc.busy === 'testform' ? '正在测试…' : '连接测试'}</button>
        <button type="button" class="btn ghost" data-act="mccancel" ${mc.busy ? 'disabled' : ''}>取消</button>
        <button type="submit" class="btn primary" ${mc.busy ? 'disabled' : ''}>${icon('check', { size: 16 })}${mc.busy === 'save' ? '正在保存…' : '保存配置'}</button>
      </div>
      <p class="small muted">提示:连接测试会用当前表单里的内容(保存前也可以测)请求接口的模型列表,验证地址、密钥和协议是否匹配,不会消耗提问次数。</p>
      </form>
    </section>`;
  }

  return `${head}<p class="small muted">${esc(defaults)} 配置支持 OpenAI 标准协议与 Anthropic 标准协议;密钥只保存在服务端,页面只显示尾号。</p>
    ${ctx.mc.notice ? `<div class="notice">${esc(ctx.mc.notice)}</div>` : ''}
    ${mc.busy === 'load' && !mc.loaded ? '<p class="muted">正在读取配置…</p>' : ''}
  </section>
    ${listHtml}
    ${mc.test && !formHtml ? `<section class="panel cloud-card">${mcTestHtml()}</section>` : ''}
    ${formHtml}`;
}

const BODIES = { overview, report, time: timeTab, voice: voiceTab, wish: wishTab, memory: memoryTab, cloud: cloudTab, model: modelTab, data: dataTab };

// 读取账号下的模型配置(进入“模型配置”页时调用)
async function mcLoad() {
  const mc = ctx.mc;
  if (mc.loading) return;
  mc.loading = true;
  mc.busy = 'load';
  mc.error = '';
  try {
    const out = await listModelConfigs();
    mc.configs = out.configs;
    if (!out.activeId || !out.configs.some((c) => c.id === out.activeId)) mc.activeId = '';
    else mc.activeId = out.activeId;
    mc.loaded = true;
    // 上次打开的编辑表单对应的配置已不存在时收起表单
    if (mc.editingId && !mc.configs.some((c) => c.id === mc.editingId)) {
      mc.editingId = '';
      mc.form = null;
    }
  } catch (e) {
    mc.error = cloudErrorText(e);
  }
  mc.busy = '';
  mc.loading = false;
}

function renderIfOpen() {
  if (ctx.screen === 'parent') render();
}

function render() {
  const s = ctx.save;
  const tab = ctx.parentTab;
  const kids = listChildren();
  const activeCid = getActiveChildId();
  const kidBar = `<div class="parent-kids">
    <span class="small muted">当前查看:</span>
    ${kids.map((k) => `<button class="chip-btn sm ${k.id === activeCid ? 'on' : ''}" data-act="switchkid" data-id="${esc(k.id)}">${esc(k.nickname)} · ${k.grade}年级</button>`).join('')}
    ${kids.length < 6 ? `<button class="chip-btn sm" data-act="addkid">${icon('plus', { size: 13 })}添加子女</button>` : ''}
  </div>`;
  mount(
    `<div class="parent">
      <header class="parent-bar"><div class="parent-in"><div class="logo">${icon('user', { size: 20 })}<b>家长端</b><span class="muted small">${esc(s.profile.nickname)} · ${courseOf(s).fullLabel}</span></div><button class="btn secondary" data-act="back">${icon('back', { size: 16 })}返回孩子界面</button></div></header>
      ${kidBar}
      <div class="parent-layout">
        <nav class="side-nav" aria-label="家长端菜单">${TABS.map(([k, v, ic]) => `<button class="side-item ${tab === k ? 'on' : ''}" data-act="tab" data-t="${k}" ${tab === k ? 'aria-current="page"' : ''}>${icon(ic, { size: 18 })}${v}</button>`).join('')}</nav>
        <main class="parent-main"><h1>${TABS.find((x) => x[0] === tab)[1]}</h1>${BODIES[tab]()}</main>
      </div>
    </div>`,
    {
      back: () => {
        ctx.session.lastTick = now();
        if (ctx.session.closed && ctx.session.closeReason === 'self' && !ctx.session.timeUp) {
          return go('closing', 'self');
        }
        ctx.session.closed = false;
        ctx.session.closeReason = null;
        return go('hub');
      },
      switchkid: (el) => {
        const nextSave = setActiveChild(el.dataset.id, now());
        if (!nextSave) return;
        ctx.save = nextSave;
        ctx.hubRegion = null;
        ctx.session.activeMs = 0;
        ctx.session.timeUp = false;
        ctx.session.closed = false;
        ctx.session.closeReason = null;
        ctx.session.greeted = false;
        ctx.session.lastTick = now();
        toast(`已切换到 ${nextSave.profile.nickname} 的档案`, 'ok');
        render();
      },
      addkid: () => go('onboarding', { addChild: true }),
      tab: async (el) => {
        const next = el.dataset.t;
        ctx.parentTab = next;
        if (next === 'cloud') {
          try {
            if (!cloudSnapshot().configLoaded) await loadCloudConfig();
            if (cloudSnapshot().token && !cloudSnapshot().loggedIn) await refreshAccount();
          } catch (e) {
            toast(cloudErrorText(e), 'warn');
          }
        }
        if (next === 'model') {
          try {
            if (!cloudSnapshot().configLoaded) await loadCloudConfig();
            if (cloudSnapshot().token && !cloudSnapshot().loggedIn) await refreshAccount();
          } catch (e) {
            toast(cloudErrorText(e), 'warn');
          }
          if (cloudSnapshot().loggedIn) await mcLoad();
        }
        renderIfOpen();
      },
      timepreset: (el) => {
        const smEl = document.getElementById('sm');
        const dmEl = document.getElementById('dm');
        const ebEl = document.getElementById('eb');
        if (smEl) smEl.value = el.dataset.sm;
        if (dmEl) dmEl.value = el.dataset.dm;
        if (ebEl) ebEl.value = el.dataset.eb;
        toast('已填入预设时长，点“保存时长设置”生效', 'ok');
      },
      savetime: () => {
        const st = s.settings;
        const rawSm = Number(document.getElementById('sm').value);
        const rawDm = Number(document.getElementById('dm').value);
        const rawEb = Number(document.getElementById('eb').value);
        const ws = Number(document.getElementById('ws').value);
        const we = Number(document.getElementById('we').value);
        if (!Number.isFinite(rawSm) || rawSm < 5 || rawSm > 180) return toast('单次学习时长需在 5–180 分钟之间', 'warn');
        if (!Number.isFinite(rawDm) || rawDm < 10 || rawDm > 360) return toast('每日总学习时长需在 10–360 分钟之间', 'warn');
        if (!Number.isFinite(rawEb) || rawEb < 2 || rawEb > 60) return toast('护眼休息间隔时长不得低于 2 分钟（2–60 分钟）', 'warn');
        if (we <= ws) return toast('每日开放结束时间需要晚于开始时间', 'warn');
        st.sessionMinutes = Math.round(rawSm);
        st.dailyMinutes = Math.max(st.sessionMinutes, Math.round(rawDm));
        st.eyeBreakMinutes = Math.max(2, Math.round(rawEb));
        st.windowStart = ws;
        st.windowEnd = we;
        ctx.session.timeUp = s.daily.minutes >= st.dailyMinutes;
        if (!ctx.session.timeUp) {
          ctx.session.closed = false;
          ctx.session.closeReason = null;
        }
        store();
        toast(`已保存：单次 ${st.sessionMinutes} 分 / 每日 ${st.dailyMinutes} 分 / 护眼每 ${st.eyeBreakMinutes} 分`, 'ok');
        render();
      },
      extend: () => {
        s.settings.dailyMinutes = Math.max(s.settings.dailyMinutes, Math.round(s.daily.minutes)) + 10;
        ctx.session.activeMs = Math.max(0, (s.settings.sessionMinutes - 10) * 60000);
        ctx.session.timeUp = false;
        ctx.session.closed = false;
        ctx.session.closeReason = null;
        store();
        toast('今天可以再学 10 分钟', 'ok');
        render();
      },
      savesw: async () => {
        const st = s.settings;
        st.voice = document.getElementById('fv').checked;
        st.sfx = document.getElementById('fs').checked;
        st.voiceChat = document.getElementById('fc').checked;
        st.aiTutor = document.getElementById('fa').checked;
        st.demoDue = document.getElementById('fd').checked;
        setVoiceEnabled(st.voice);
        setSfxEnabled(st.sfx);
        store();
        const cs = cloudSnapshot();
        if (cs.loggedIn) {
          try {
            const cid = getActiveChildId();
            if (cid && cid !== 'primary') await pushChildSave(cid, s);
            else await pushSave(s, { baseRev: cs.account.rev });
            toast('已保存并同步到云端', 'ok');
          } catch (e) {
            if (e.code === 'conflict') toast('已保存到本机;云端有更新,请到“账号与同步”处理', 'warn');
            else toast(`已保存到本机;云端同步失败:${cloudErrorText(e)}`, 'warn');
          }
        } else {
          toast(st.aiTutor ? '已保存。自由提问还需要登录家长账号并把存档上传到云端后才生效' : '已保存', st.aiTutor ? 'warn' : 'ok');
        }
        renderIfOpen();
      },
      preview: (el) => {
        const role = el.dataset.role;
        const sel = document.querySelector(`.vsel[data-role="${role}"]`);
        const prefs = { ...s.settings, voices: { ...(s.settings.voices || {}), [role]: sel.value || undefined }, voiceRate: Number(document.getElementById('vr').value) };
        const samples = { tutor: '我们再看看,这里藏着一个小陷阱。你先想一想,个位满十了吗?', star: '哇,你一下就找到啦!嘿嘿,下一只怪交给我们!', narrator: '一盒彩笔二十四元,买三盒要多少元?' };
        const band = s.profile.grade <= 2 ? 'low' : 'high';
        speak(samples[role], { role: role === 'narrator' ? 'narrator' : role, band, emotion: role === 'star' ? 'playful' : 'encourage', prefs, force: true });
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
      pnpreset: (el) => {
        const text = E.PARENT_NOTE_PRESETS[Number(el.dataset.i)];
        const inp = document.getElementById('pnText');
        if (inp && text) inp.value = text;
      },
      pnsave: () => {
        const from = document.getElementById('pnFrom')?.value || '爸爸妈妈';
        const text = document.getElementById('pnText')?.value || '';
        const saved = E.setParentNote(s, { from, text }, now());
        store();
        toast(saved ? '星光加油纸条已放到孩子的主城啦!' : '已清空加油纸条', 'ok');
        render();
      },
      pnclear: () => {
        E.setParentNote(s, { text: '' }, now());
        store();
        toast('已撤回加油纸条', 'ok');
        render();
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
        const w = (s.wishes || [])[Number(el.dataset.i)];
        if (!w || w.status !== 'pending') return;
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
      wishdel: async (el) => {
        const idx = Number(el.dataset.i);
        const w = (s.wishes || [])[idx];
        if (!w) return;
        const ok = await confirmBox({
          title: `删除心愿“${w.title}”?`,
          body: `<p>${w.status === 'pending' ? '孩子已经发起兑换申请,删除后将无法确认。' : '删除后不可恢复。'}</p>`,
          ok: '删除',
          danger: true,
        });
        if (!ok) return;
        s.wishes.splice(idx, 1);
        store();
        renderIfOpen();
      },
      forget: async () => {
        if (!(await confirmBox({ title: '清除小星的全部记忆?', body: '<p>小星会忘记孩子说过的喜好和近况。</p>', ok: '清除', danger: true }))) return;
        s.companion.memory = { favorite: '', facts: [], lastSummary: null };
        store();
        toast('已清除', 'ok');
        renderIfOpen();
      },
      grade: (el) => {
        s.profile.grade = Number(el.dataset.g);
        s.profile.term = el.dataset.t || '上';
        E.ensureDaily(s, now());
        ctx.hubRegion = null;
        store();
        toast(`已切换到${courseOf(s).label}${courseOf(s).termLabel}`, 'ok');
        render();
      },
      cloudmode: (el) => {
        ctx.cloudMode = el.dataset.m === 'register' ? 'register' : 'login';
        ctx.cloudNotice = '';
        render();
      },
      clogin: async (el, e) => {
        e.preventDefault();
        if (ctx.cloudBusy) return;
        const u = document.getElementById('cu').value.trim();
        const p = document.getElementById('cp').value;
        if (!u || !p) return toast('请填写账号和密码', 'warn');
        ctx.cloudBusy = true;
        const btn = el.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;
        let ok = false;
        try {
          const acc = await cloudLogin(u, p);
          ctx.cloudMode = 'login';
          ctx.cloudNotice = acc.hasSave ? '登录成功。云端已有存档,可以下载到本机,或用本机进度上传更新。' : '登录成功。云端还没有存档,可以先把本机进度上传备份。';
          toast('登录成功', 'ok');
          ok = true;
        } catch (err) {
          toast(cloudErrorText(err), 'warn');
        }
        ctx.cloudBusy = false;
        if (btn && btn.isConnected) btn.disabled = false;
        if (ok) renderIfOpen();
      },
      cregister: async (el, e) => {
        e.preventDefault();
        if (ctx.cloudBusy) return;
        const u = document.getElementById('cu').value.trim();
        const p = document.getElementById('cp').value;
        if (!u || !p) return toast('请填写账号和密码', 'warn');
        if (!document.getElementById('cconsent').checked) return toast('请先勾选监护人同意', 'warn');
        ctx.cloudBusy = true;
        const btn = el.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;
        let ok = false;
        try {
          await cloudRegister(u, p, true);
          ctx.cloudMode = 'login';
          ctx.cloudNotice = '注册成功。云端还没有存档,可以先把本机进度上传备份。';
          toast('注册成功,已登录', 'ok');
          ok = true;
        } catch (err) {
          toast(cloudErrorText(err), 'warn');
        }
        ctx.cloudBusy = false;
        if (btn && btn.isConnected) btn.disabled = false;
        if (ok) renderIfOpen();
      },
      clogout: () => {
        cloudLogout();
        ctx.cloudNotice = '';
        toast('已退出家长账号', 'ok');
        render();
      },
      crefresh: async () => {
        if (ctx.cloudBusy) return;
        ctx.cloudBusy = true;
        try {
          if (!cloudSnapshot().configLoaded) await loadCloudConfig();
          if (cloudSnapshot().token) await refreshAccount();
          else await loadCloudConfig();
        } catch (err) {
          toast(cloudErrorText(err), 'warn');
        }
        ctx.cloudBusy = false;
        renderIfOpen();
      },
      cpush: async () => {
        if (ctx.cloudBusy) return;
        const acc = cloudSnapshot().account;
        if (!acc) return;
        const cid = getActiveChildId() || 'primary';
        ctx.cloudBusy = true;
        ctx.cloudNotice = '';
        try {
          if (cid !== 'primary') {
            const out = await pushChildSave(cid, ctx.save, { force: false });
            ctx.cloudNotice = `已上传「${ctx.save.profile.nickname}」档案到云端(第 ${out.rev || 1} 版)。`;
          } else {
            await pushSave(ctx.save, { baseRev: acc.rev });
            ctx.cloudNotice = `本机存档已上传到云端(第 ${cloudSnapshot().account.rev} 版)。`;
          }
          toast('已上传到云端', 'ok');
        } catch (err) {
          if (err.code === 'conflict') {
            const remoteRev = err.data && err.data.rev;
            const ok = await confirmBox({
              title: '云端存档有更新',
              body: `<p>云端现在已经是第 <b>${Number(remoteRev) || acc.rev + 1}</b> 版,比你登录时看到的更新。</p><p>要用本机存档覆盖云端吗?覆盖后,别处上传的云端进度会丢失。</p>`,
              ok: '用本机覆盖云端',
              cancel: '先不覆盖',
              danger: true,
            });
            if (ok) {
              try {
                if (cid !== 'primary') await pushChildSave(cid, ctx.save, { baseRev: remoteRev, force: true });
                else await pushSave(ctx.save, { baseRev: remoteRev, force: true });
                ctx.cloudNotice = '已用本机存档覆盖云端。';
                toast('已覆盖云端存档', 'ok');
              } catch (err2) {
                toast(cloudErrorText(err2), 'warn');
              }
            }
          } else if (err.status === 401) {
            toast('登录已过期,请重新登录', 'warn');
          } else {
            toast(cloudErrorText(err), 'warn');
          }
        }
        ctx.cloudBusy = false;
        renderIfOpen();
      },
      cpull: async () => {
        if (ctx.cloudBusy) return;
        const cid = getActiveChildId() || 'primary';
        ctx.cloudBusy = true;
        ctx.cloudNotice = '';
        try {
          const remote = cid !== 'primary' ? await pullChildSave(cid) : await pullSave();
          if (!remote.save) {
            ctx.cloudNotice = '云端还没有存档,可以先点“上传本机存档”。';
            toast('云端还没有存档', 'warn');
          } else {
            const incoming = validateCloudSave(remote.save);
            if (!incoming) {
              toast('云端存档版本不受支持,没有覆盖本机', 'warn');
            } else {
              const ok = await confirmBox({
                title: '下载云端存档?',
                body: `<p>云端存档是第 <b>${remote.rev}</b> 版,最后更新于 ${fmtTime(remote.updatedAt)}。</p><p>下载后会<b>替换本机进度</b>:本机当前的金币、关卡、错题、记忆等会被云端存档覆盖,无法撤销。建议先确认本机没有需要保留的新进度。</p>`,
                ok: '下载并替换本机',
                cancel: '先不下载',
                danger: true,
              });
              if (ok) {
                incoming.childId = cid;
                incoming.updatedAt = remote.updatedAt || incoming.updatedAt;
                ctx.save = incoming;
                E.ensureDaily(incoming, now());
                upsertChild(incoming, cid);
                persist(incoming);
                flushSave(); // 整份替换,立刻落盘,不等防抖
                setVoiceEnabled(incoming.settings.voice);
                setSfxEnabled(incoming.settings.sfx);
                ctx.hubRegion = null;
                ctx.session.activeMs = 0;
                ctx.session.timeUp = false;
                ctx.session.closed = false;
                ctx.session.closeReason = null;
                ctx.session.lastTick = now();
                ctx.cloudNotice = `已下载云端第 ${remote.rev} 版存档,本机进度已更新。`;
                toast('已下载云端存档', 'ok');
              }
            }
          }
        } catch (err) {
          toast(cloudErrorText(err), 'warn');
        }
        ctx.cloudBusy = false;
        renderIfOpen();
      },
      cpwd: async (el, e) => {
        e.preventDefault();
        if (ctx.cloudBusy) return;
        const oldP = document.getElementById('cpold').value;
        const newP = document.getElementById('cpnew').value;
        if (!oldP || !newP) return toast('请填写原密码和新密码', 'warn');
        ctx.cloudBusy = true;
        try {
          await changePassword(oldP, newP);
          toast('密码已修改,其他设备上的登录已失效', 'ok');
          ctx.cloudBusy = false;
          return renderIfOpen();
        } catch (err) {
          toast(cloudErrorText(err), 'warn');
        }
        ctx.cloudBusy = false;
        return undefined;
      },
      cdel: async () => {
        if (ctx.cloudBusy) return;
        const pass = document.getElementById('cdelpin').value;
        if (!pass) return toast('请输入账号密码确认', 'warn');
        const ok = await confirmBox({
          title: '删除云端账号?',
          body: '<p>云端存档、账号和所有登录令牌都会被永久删除,无法恢复。本机当前进度会保留,但不再同步。</p>',
          ok: '永久删除云端账号',
          cancel: '再想想',
          danger: true,
        });
        if (!ok) return;
        ctx.cloudBusy = true;
        try {
          await deleteAccount(pass);
          ctx.cloudNotice = '';
          toast('云端账号已删除', 'ok');
        } catch (err) {
          toast(cloudErrorText(err), 'warn');
        }
        ctx.cloudBusy = false;
        renderIfOpen();
      },
      // ---------- 自定义模型配置 ----------
      mcfield: (el) => {
        const mc = ctx.mc;
        if (!mc.form) return;
        const f = el.dataset.field;
        if (!f) return;
        if (el.type === 'checkbox') mc.form[f] = el.checked;
        else if (['timeoutMs', 'retries', 'temperature', 'maxTokens', 'topP'].includes(f)) mc.form[f] = el.value === '' ? '' : Number(el.value);
        else mc.form[f] = el.value;
        if (f === 'protocol' || f === 'baseUrl') {
          mc.models = null;
          mc.modelsError = '';
        }
      },
      mcnew: () => {
        const mc = ctx.mc;
        mc.editingId = '';
        mc.form = mcEmptyForm();
        mc.error = '';
        mc.notice = '';
        mc.test = null;
        mc.models = null;
        mc.modelsError = '';
        render();
      },
      mcedit: (el) => {
        const mc = ctx.mc;
        const c = mc.configs.find((x) => x.id === el.dataset.id);
        if (!c) return;
        mc.editingId = c.id;
        mc.form = mcFormFromConfig(c);
        mc.error = '';
        mc.notice = '';
        mc.test = null;
        mc.models = null;
        mc.modelsError = '';
        render();
      },
      mccancel: () => {
        const mc = ctx.mc;
        mc.editingId = null;
        mc.form = null;
        mc.error = '';
        mc.models = null;
        mc.modelsError = '';
        mc.test = null;
        render();
      },
      mcmodel: (el) => {
        const mc = ctx.mc;
        if (!mc.form || !el.value) return;
        mc.form.model = el.value;
        const input = document.getElementById('mcModel');
        if (input) input.value = el.value;
      },
      mcmodels: async () => {
        const mc = ctx.mc;
        if (mc.busy) return;
        const parsed = mcFormToConfig();
        if (!parsed.ok) {
          mc.modelsError = parsed.message;
          mc.models = null;
          return render();
        }
        if (!parsed.config.baseUrl) {
          mc.modelsError = '请先填写接口地址';
          return render();
        }
        if (!parsed.config.apiKey && !(mc.editingId && mc.configs.find((c) => c.id === mc.editingId && c.hasKey))) {
          mc.modelsError = '请先填写 API 密钥(或先保存配置再加载)';
          return render();
        }
        mc.busy = 'models';
        mc.modelsError = '';
        render();
        try {
          const out = await fetchModelList({ config: { ...parsed.config, id: mc.editingId || undefined } });
          mc.models = out.models;
          mc.notice = out.models.length ? `已加载 ${out.models.length} 个可用模型。` : '';
          if (out.modelListed) mc.notice = `已加载 ${out.models.length} 个可用模型,当前模型标识在列表里。`;
          else if (out.models.length && mc.form && !mc.form.model.trim()) mc.form.model = out.models[0].id;
        } catch (e) {
          mc.models = null;
          mc.modelsError = cloudErrorText(e);
        }
        mc.busy = '';
        renderIfOpen();
      },
      mctestform: async () => {
        const mc = ctx.mc;
        if (mc.busy) return;
        const parsed = mcFormToConfig();
        if (!parsed.ok) {
          mc.error = parsed.message;
          return render();
        }
        if (!parsed.config.baseUrl) {
          mc.error = '请先填写接口地址';
          return render();
        }
        if (!parsed.config.apiKey && !(mc.editingId && mc.configs.find((c) => c.id === mc.editingId && c.hasKey))) {
          mc.error = '请先填写 API 密钥(或先保存配置再测试)';
          return render();
        }
        mc.busy = 'testform';
        mc.test = null;
        render();
        try {
          mc.test = await testModelConnection({ config: { ...parsed.config, id: mc.editingId || undefined } });
          mc.test.label = '连接测试';
        } catch (e) {
          mc.test = { ok: false, latencyMs: 0, error: { message: cloudErrorText(e) }, label: '连接测试' };
        }
        mc.busy = '';
        renderIfOpen();
      },
      mcsave: async (el, e) => {
        e.preventDefault();
        const mc = ctx.mc;
        if (mc.busy) return;
        const parsed = mcFormToConfig();
        if (!parsed.ok) {
          mc.error = parsed.message;
          return render();
        }
        const editing = !!mc.editingId;
        mc.busy = 'save';
        mc.error = '';
        mc.notice = '';
        render();
        try {
          const out = await saveModelConfig(editing ? mc.editingId : '', parsed.config);
          mc.configs = out.configs;
          mc.activeId = out.activeId || '';
          mc.editingId = null;
          mc.form = null;
          mc.models = null;
          mc.modelsError = '';
          mc.test = null;
          const saved = out.config;
          mc.busy = '';
          mc.notice = `${editing ? '配置已更新' : '配置已保存'}:${saved.name}。${out.activeId === saved.id ? '当前正在使用它。' : '需要点“设为当前”才会优先使用;未选择时继续用默认模型。'}`;
          toast(editing ? '模型配置已更新' : '模型配置已保存', 'ok');
          renderIfOpen();
          return undefined;
        } catch (err) {
          mc.busy = '';
          mc.error = cloudErrorText(err);
          toast(mc.error, 'warn');
          renderIfOpen();
          return undefined;
        }
      },
      mcselect: async (el) => {
        const mc = ctx.mc;
        if (mc.busy) return;
        mc.busy = 'select';
        mc.notice = '';
        try {
          const out = await selectModelConfig(el.dataset.id);
          mc.configs = out.configs;
          mc.activeId = out.activeId || '';
          mc.notice = '已设为当前使用的模型配置。之后孩子向墨老师提问会优先使用它。';
          toast('已切换到自定义模型', 'ok');
        } catch (err) {
          toast(cloudErrorText(err), 'warn');
        }
        mc.busy = '';
        renderIfOpen();
      },
      mcunselect: async () => {
        const mc = ctx.mc;
        if (mc.busy) return;
        mc.busy = 'select';
        mc.notice = '';
        try {
          const out = await selectModelConfig('');
          mc.configs = out.configs;
          mc.activeId = '';
          mc.notice = '已取消选择,自由提问将使用默认模型配置。';
          toast('已恢复默认模型', 'ok');
        } catch (err) {
          toast(cloudErrorText(err), 'warn');
        }
        mc.busy = '';
        renderIfOpen();
      },
      mctest: async (el) => {
        const mc = ctx.mc;
        if (mc.busy) return;
        const c = mc.configs.find((x) => x.id === el.dataset.id);
        if (!c) return;
        mc.busy = `test:${c.id}`;
        mc.test = null;
        render();
        try {
          const out = await testModelConnection({ id: c.id }, { persist: true });
          mc.test = { ...out, label: `连接测试:${c.name}` };
          const fresh = await listModelConfigs();
          mc.configs = fresh.configs;
          mc.activeId = fresh.activeId || '';
        } catch (e) {
          mc.test = { ok: false, latencyMs: 0, error: { message: cloudErrorText(e) }, label: `连接测试:${c.name}` };
        }
        mc.busy = '';
        renderIfOpen();
      },
      mcdel: async (el) => {
        const mc = ctx.mc;
        if (mc.busy) return;
        const c = mc.configs.find((x) => x.id === el.dataset.id);
        if (!c) return;
        const ok = await confirmBox({
          title: `删除模型配置“${c.name}”?`,
          body: '<p>删除后这份配置里的密钥和参数都会从云端移除,无法恢复。' + (c.id === mc.activeId ? '它是当前正在使用的配置,删除后会自动恢复使用默认模型。</p>' : '</p>'),
          ok: '删除配置',
          cancel: '再想想',
          danger: true,
        });
        if (!ok) return;
        mc.busy = 'del';
        mc.notice = '';
        try {
          const out = await deleteModelConfig(c.id);
          mc.configs = out.configs;
          mc.activeId = out.activeId || '';
          if (mc.editingId === c.id) {
            mc.editingId = null;
            mc.form = null;
          }
          mc.notice = `已删除配置:${c.name}。`;
          toast('已删除模型配置', 'ok');
        } catch (err) {
          toast(cloudErrorText(err), 'warn');
        }
        mc.busy = '';
        renderIfOpen();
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
