// 内容审计命令行:node scripts/content-audit.mjs
// 有错误时退出码为 1,用于 npm run verify 与流水线;--strict 时警告也算失败。
import { auditContent, auditSummary } from '../src/js/content/validate.js';

const strict = process.argv.includes('--strict');
const { errors, warnings, stats } = auditContent();

console.log(`课程 ${stats.courses} 册 · 知识点 ${stats.kps} 个 · 手写题 ${stats.questions} 道 · 关卡 ${stats.stages} 个`);
console.log(`按学科: ${JSON.stringify(stats.bySubject)}`);
console.log(`按题型: ${JSON.stringify(stats.byType)}`);
console.log(`按难度: ${JSON.stringify(stats.byDifficulty)}`);

const print = (title, list) => {
  if (!list.length) return;
  console.log(`\n${title}(${list.length})`);
  const byCode = {};
  for (const e of list) (byCode[e.code] ||= []).push(e);
  for (const [code, items] of Object.entries(byCode).sort((a, b) => b[1].length - a[1].length)) {
    console.log(`  ${code} × ${items.length}`);
    for (const it of items.slice(0, 12)) console.log(`    - ${it.where}:${it.detail}`);
    if (items.length > 12) console.log(`    … 其余 ${items.length - 12} 条`);
  }
};

print('错误', errors);
print('警告', warnings);
console.log(`\n合计:错误 ${errors.length},警告 ${warnings.length}`);
void auditSummary;

if (errors.length || (strict && warnings.length)) process.exit(1);
