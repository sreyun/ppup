import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { ctx, register, go, onNavigate } from '../src/js/ctx.js';

test('静态导入导出一致性检查全部通过', () => {
  const r = spawnSync(process.execPath, ['scripts/check-imports.mjs'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});

test('parentGate 弹窗不覆盖 ctx.screen,取消后原页面状态保持完整', () => {
  let navEvents = [];
  onNavigate((to, from) => navEvents.push({ to, from }));
  let gateCalled = false;
  register('__test_hub', () => 'hub-rendered');
  register('parentGate', (next) => {
    gateCalled = next;
    return 'gate-opened';
  });

  go('__test_hub');
  assert.equal(ctx.screen, '__test_hub');
  const beforeCount = navEvents.length;

  const res = go('parentGate', 'parent');
  assert.equal(res, 'gate-opened');
  assert.equal(gateCalled, 'parent');
  assert.equal(ctx.screen, '__test_hub');
  assert.equal(navEvents.length, beforeCount, '打开验证弹窗不应触发切页清理钩子');
});
