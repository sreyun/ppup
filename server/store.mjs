// 极简 JSON 文件存储:一个家庭一个文件,外加“用户名 → 家庭编号”的索引。
// 只在单进程里使用;同一个文件的写入排队执行,写临时文件再改名,避免写一半断电留下坏文件。
// 读侧加了内存缓存:每次带令牌的请求都要读一次家庭记录(含整份存档),不缓存就得反复读盘 + 解析。
import { mkdir, readFile, writeFile, rename, rm, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';

const CACHE_MAX = 200;

export function createStore(dir) {
  const famDir = join(dir, 'families');
  const indexFile = join(dir, 'users.json');
  const queues = new Map();
  const cache = new Map();
  let index = null;

  function remember(id, fam) {
    if (!fam) return fam;
    if (cache.size >= CACHE_MAX && !cache.has(id)) cache.delete(cache.keys().next().value);
    cache.set(id, fam);
    return fam;
  }

  async function init() {
    await mkdir(famDir, { recursive: true });
    index = Object.assign(Object.create(null), (await readJson(indexFile)) || {});
  }

  // 同一路径的写操作串行,完成后回收队列条目避免内存泄漏
  function serial(key, fn) {
    const prev = queues.get(key) || Promise.resolve();
    const next = prev.then(fn, fn);
    const tail = next.catch(() => {});
    queues.set(key, tail);
    tail.finally(() => {
      if (queues.get(key) === tail) queues.delete(key);
    });
    return next;
  }

  async function readJson(file) {
    try {
      return JSON.parse(await readFile(file, 'utf8'));
    } catch (e) {
      if (e.code === 'ENOENT') return null;
      throw e;
    }
  }

  async function writeJson(file, data, mode) {
    const tmp = `${file}.${randomBytes(4).toString('hex')}.tmp`;
    const opts = mode ? { encoding: 'utf8', mode } : 'utf8';
    try {
      await writeFile(tmp, JSON.stringify(data), opts);
      await rename(tmp, file);
    } catch (e) {
      await rm(tmp, { force: true }).catch(() => {});
      throw e;
    }
  }

  const famFile = (id) => join(famDir, `${id}.json`);
  const validId = (id) => /^[a-f0-9]{16,32}$/.test(String(id));

  return {
    init,
    dir,
    findUser(username) {
      return index[username] || null;
    },
    userCount() {
      return Object.keys(index).length;
    },
    async createFamily(username, record) {
      return serial(indexFile, async () => {
        if (index[username]) return null;
        const id = randomBytes(12).toString('hex');
        const fam = { id, username, createdAt: Date.now(), save: null, rev: 0, saveUpdatedAt: 0, ...record };
        await writeJson(famFile(id), fam, 0o600);
        index[username] = id;
        try {
          await writeJson(indexFile, index, 0o600);
        } catch (e) {
          delete index[username];
          await rm(famFile(id), { force: true }).catch(() => {});
          throw e;
        }
        return remember(id, fam);
      });
    },
    async getFamily(id) {
      if (!validId(id)) return null;
      const hit = cache.get(id);
      if (hit) return hit;
      return remember(id, await readJson(famFile(id)));
    },
    // fn 收到当前记录,返回新记录(或 null 表示不改)
    async updateFamily(id, fn) {
      if (!validId(id)) return null;
      return serial(famFile(id), async () => {
        const cur = cache.get(id) || (await readJson(famFile(id)));
        if (!cur) return null;
        const next = await fn(cur);
        if (!next) return cur;
        await writeJson(famFile(id), next, 0o600);
        return remember(id, next);
      });
    },
    async deleteFamily(id) {
      if (!validId(id)) return;
      // 先锁索引再锁家庭文件,防止并发 updateFamily 把已删账号重新写回
      await serial(indexFile, () =>
        serial(famFile(id), async () => {
          const fam = cache.get(id) || (await readJson(famFile(id)));
          cache.delete(id);
          if (fam && index[fam.username] === id) {
            const prev = index[fam.username];
            delete index[fam.username];
            try {
              await writeJson(indexFile, index, 0o600);
            } catch (e) {
              index[fam.username] = prev;
              throw e;
            }
          }
          await rm(famFile(id), { force: true });
          cache.delete(id);
        }),
      );
    },
    async flush() {
      await Promise.allSettled([...queues.values()]);
    },
    async listFamilyIds() {
      return (await readdir(famDir)).filter((n) => n.endsWith('.json')).map((n) => n.slice(0, -5));
    },
  };
}
