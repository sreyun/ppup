// 高帧率 HTML5 Canvas 2D 体积光效与物理粒子引擎(用于全屏战斗舞台与 3D 珍宝馆演武台)
// 使用 additive 混合模式(lighter)渲染真实弧形光刃、冲击波、重力火花、护盾光罩、治愈微粒与环境光尘。

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function hexToRgba(hex, alpha) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
  if (!m) return `rgba(255, 212, 59, ${alpha})`;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

export function createVfxStage(canvas, { themeColor = '#ffd43b', ambientCount = 26 } = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') {
    return { slash() {}, heal() {}, shield() {}, enemyHit() {}, setColor() {}, destroy() {} };
  }
  const c = canvas.getContext('2d');
  if (!c) return { slash() {}, heal() {}, shield() {}, enemyHit() {}, setColor() {}, destroy() {} };

  let w = 0;
  let h = 0;
  let dpr = 1;
  let color = themeColor;
  let rafId = 0;
  let dead = false;
  let lastT = performance.now();

  const ambient = [];
  const sparks = [];
  const arcs = [];
  const rings = [];

  function resize() {
    if (dead || !canvas.isConnected) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(canvas);

  // 初始化环境漂浮光尘
  const count = reducedMotion() ? 0 : ambientCount;
  for (let i = 0; i < count; i++) {
    ambient.push({
      x: Math.random() * (w || 800),
      y: Math.random() * (h || 500),
      r: 1.4 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function spawnSparks(x, y, { col = color, n = 36, speed = 280, gravity = 320, spread = Math.PI * 2, baseAngle = 0 } = {}) {
    if (reducedMotion()) return;
    for (let i = 0; i < n; i++) {
      const a = baseAngle + (Math.random() - 0.5) * spread;
      const sp = speed * (0.35 + Math.random() * 0.85);
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        g: gravity,
        life: 0,
        maxLife: 0.36 + Math.random() * 0.42,
        r: 1.5 + Math.random() * 2.6,
        col,
      });
    }
  }

  function slash(x, y, { col = color, crit = false } = {}) {
    if (reducedMotion()) return;
    const r = crit ? 118 : 88;
    arcs.push({
      x,
      y,
      r,
      start: -Math.PI * 0.78,
      end: Math.PI * 0.24,
      col,
      crit,
      life: 0,
      maxLife: crit ? 0.48 : 0.38,
    });
    if (crit) {
      arcs.push({
        x,
        y,
        r: r * 0.85,
        start: Math.PI * 0.18,
        end: Math.PI * 1.12,
        col: '#ffffff',
        crit: true,
        life: 0,
        maxLife: 0.44,
      });
    }
    rings.push({ x, y, r: 14, maxR: crit ? 155 : 108, col, life: 0, maxLife: crit ? 0.54 : 0.42, lw: crit ? 6 : 4 });
    spawnSparks(x, y, { col, n: crit ? 58 : 34, speed: crit ? 420 : 300, gravity: 280 });
  }

  function shield(x, y, { col = '#74c0fc' } = {}) {
    if (reducedMotion()) return;
    rings.push({ x, y, r: 22, maxR: 120, col, life: 0, maxLife: 0.55, lw: 5 });
    rings.push({ x, y, r: 10, maxR: 88, col: '#ffffff', life: 0, maxLife: 0.45, lw: 3 });
    spawnSparks(x, y, { col, n: 26, speed: 210, gravity: 40 });
  }

  function heal(x, y, { col = '#51cf66' } = {}) {
    if (reducedMotion()) return;
    rings.push({ x, y, r: 16, maxR: 96, col, life: 0, maxLife: 0.58, lw: 4 });
    spawnSparks(x, y, { col, n: 32, speed: 150, gravity: -160 });
  }

  function enemyHit(x, y) {
    if (reducedMotion()) return;
    rings.push({ x, y, r: 18, maxR: 112, col: '#ff6b6b', life: 0, maxLife: 0.44, lw: 5 });
    spawnSparks(x, y, { col: '#ff8787', n: 34, speed: 320, gravity: 260 });
  }

  function frame(now) {
    if (dead || !canvas.isConnected) return destroy();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;

    c.clearRect(0, 0, w, h);
    c.save();
    c.globalCompositeOperation = 'lighter';

    // 1. 环境漂浮光尘
    for (const p of ambient) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.phase += dt * 1.8;
      if (p.y < -12) {
        p.y = h + 12;
        p.x = Math.random() * w;
      }
      if (p.x < -12) p.x = w + 12;
      if (p.x > w + 12) p.x = -12;
      const a = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(p.phase));
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
      g.addColorStop(0, hexToRgba(color, a));
      g.addColorStop(1, hexToRgba(color, 0));
      c.fillStyle = g;
      c.beginPath();
      c.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
      c.fill();
    }

    // 2. 体积弧形刀光
    for (let i = arcs.length - 1; i >= 0; i--) {
      const a = arcs[i];
      a.life += dt;
      if (a.life >= a.maxLife) {
        arcs.splice(i, 1);
        continue;
      }
      const p = a.life / a.maxLife;
      const alpha = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
      const curEnd = a.start + (a.end - a.start) * Math.min(1, p * 2.2);
      const curStart = a.start + (a.end - a.start) * Math.max(0, (p - 0.35) * 1.4);
      // 外层辉光
      c.strokeStyle = hexToRgba(a.col, alpha * 0.55);
      c.lineWidth = (a.crit ? 26 : 18) * (1 - p * 0.45);
      c.lineCap = 'round';
      c.beginPath();
      c.arc(a.x, a.y, a.r, curStart, curEnd);
      c.stroke();
      // 炽白光核
      c.strokeStyle = `rgba(255,255,255,${alpha * 0.95})`;
      c.lineWidth = (a.crit ? 8 : 5) * (1 - p * 0.4);
      c.beginPath();
      c.arc(a.x, a.y, a.r, curStart, curEnd);
      c.stroke();
    }

    // 3. 能量冲击波环
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        rings.splice(i, 1);
        continue;
      }
      const p = r.life / r.maxLife;
      const ease = 1 - Math.pow(1 - p, 3);
      const curR = r.r + (r.maxR - r.r) * ease;
      const alpha = (1 - p) * 0.85;
      c.strokeStyle = hexToRgba(r.col, alpha);
      c.lineWidth = r.lw * (1 - p * 0.6);
      c.beginPath();
      c.arc(r.x, r.y, curR, 0, Math.PI * 2);
      c.stroke();
    }

    // 4. 物理拖尾火花
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      s.px = s.x;
      s.py = s.y;
      s.vx *= Math.pow(0.92, dt * 60);
      s.vy = s.vy * Math.pow(0.94, dt * 60) + s.g * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const alpha = 1 - s.life / s.maxLife;
      c.strokeStyle = hexToRgba(s.col, alpha * 0.9);
      c.lineWidth = s.r * alpha;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(s.px, s.py);
      c.lineTo(s.x, s.y);
      c.stroke();
      c.fillStyle = `rgba(255,255,255,${alpha})`;
      c.beginPath();
      c.arc(s.x, s.y, s.r * 0.55 * alpha, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
    rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);

  function destroy() {
    dead = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (ro) ro.disconnect();
  }

  return {
    slash,
    shield,
    heal,
    enemyHit,
    setColor(next) {
      if (next) color = next;
    },
    destroy,
  };
}
