// 语法检查:逐个用 node --check 解析 src 下的全部脚本(含依赖浏览器接口、不能在 Node 里运行的 main.js)。
// 同时检查 index.html 引用的文件都存在。无第三方依赖。
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

let failed = 0;
const files = walk('src').filter((f) => f.endsWith('.js'));
for (const f of files) {
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) {
    failed += 1;
    console.error(`语法错误:${f}\n${r.stderr}`);
  } else console.log(`通过:${f}`);
}

const html = readFileSync('index.html', 'utf8');
for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (/^(https?:|data:)/.test(m[1])) continue;
  if (!existsSync(m[1])) {
    failed += 1;
    console.error(`index.html 引用的文件不存在:${m[1]}`);
  }
}

// 相对导入的文件必须存在(浏览器里缺一个文件整页白屏)
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/from '(\.[^']+)'/g)) {
    const target = join(f, '..', m[1]);
    if (!existsSync(target)) {
      failed += 1;
      console.error(`${f} 导入的文件不存在:${m[1]}`);
    }
  }
}

if (failed) {
  console.error(`共 ${failed} 处问题`);
  process.exit(1);
}
console.log(`全部 ${files.length} 个脚本检查通过`);
