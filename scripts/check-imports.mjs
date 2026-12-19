// 静态检查所有前端/后端 ES Module 的导入导出一致性(防止命名空间调用不存在的函数或错误具名导入)
import fs from 'node:fs';
import path from 'node:path';

const ROOTS = ['src/js', 'server'];
const files = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (p.endsWith('.js') || p.endsWith('.mjs')) files.push(path.resolve(p));
  }
}

for (const r of ROOTS) walk(r);

// 提取一个模块文件声明的所有导出符号(包括 export function/const/let/var/class、export { a, b as c }、export * from)
const exportCache = new Map();

function getExports(absPath, visiting = new Set()) {
  if (exportCache.has(absPath)) return exportCache.get(absPath);
  if (visiting.has(absPath) || !fs.existsSync(absPath)) return new Set();
  visiting.add(absPath);
  const src = fs.readFileSync(absPath, 'utf8');
  const out = new Set();

  for (const m of src.matchAll(/\bexport\s+(?:async\s+)?(?:function|class|const|let|var)\s+(\w+)/g)) {
    out.add(m[1]);
  }
  for (const m of src.matchAll(/\bexport\s+\{([^}]+)\}(?:\s+from\s+['"]([^'"]+)['"])?/g)) {
    for (const part of m[1].split(',')) {
      const p = part.trim();
      if (!p) continue;
      const asMatch = p.match(/^(\w+)\s+as\s+(\w+)$/);
      out.add(asMatch ? asMatch[2] : p);
    }
  }
  for (const m of src.matchAll(/\bexport\s+\*\s+from\s+['"]([^'"]+)['"]/g)) {
    const target = path.resolve(path.dirname(absPath), m[1]);
    for (const k of getExports(target, visiting)) out.add(k);
  }
  if (/\bexport\s+default\b/.test(src)) out.add('default');

  exportCache.set(absPath, out);
  return out;
}

const issues = [];

for (const f of files) {
  const relFile = path.relative(process.cwd(), f);
  const src = fs.readFileSync(f, 'utf8');
  // 去掉注释再扫描,减少误报
  const clean = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/.*$/gm, '$1');

  // 1. import * as Alias from './...'
  const codeNoImports = clean.replace(/^\s*import\b.*$/gm, '').replace(/(['"`])(?:\\.|(?!\1)[^\\])*\1/g, '""');
  for (const m of clean.matchAll(/\bimport\s+\*\s+as\s+(\w+)\s+from\s+['"]([^'"]+)['"]/g)) {
    const [, alias, spec] = m;
    if (!spec.startsWith('.')) continue;
    const target = path.resolve(path.dirname(f), spec);
    if (!fs.existsSync(target)) {
      issues.push(`${relFile}: 找不到模块 ${spec}`);
      continue;
    }
    const ex = getExports(target);
    for (const u of codeNoImports.matchAll(new RegExp(`\\b${alias}\\.(\\w+)`, 'g'))) {
      if (!ex.has(u[1])) {
        issues.push(`${relFile}: ${alias}.${u[1]} 在 ${spec} 中未导出`);
      }
    }
  }

  // 2. import { a, b as c } from './...'
  for (const m of clean.matchAll(/\bimport\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g)) {
    const [, names, spec] = m;
    if (!spec.startsWith('.')) continue;
    const target = path.resolve(path.dirname(f), spec);
    if (!fs.existsSync(target)) {
      issues.push(`${relFile}: 找不到模块 ${spec}`);
      continue;
    }
    const ex = getExports(target);
    for (const part of names.split(',')) {
      const p = part.trim();
      if (!p) continue;
      const orig = p.split(/\s+as\s+/)[0].trim();
      if (orig && !ex.has(orig)) {
        issues.push(`${relFile}: 具名导入 ${orig} 在 ${spec} 中未导出`);
      }
    }
  }
}

console.log(`check-imports: 已检查 ${files.length} 个模块,发现 ${issues.length} 个问题`);
for (const i of issues) console.error('  -', i);
if (issues.length) process.exit(1);
