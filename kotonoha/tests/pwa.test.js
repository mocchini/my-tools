import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
const root = fileURLToPath(new URL('../', import.meta.url)), src = readFileSync(root + 'sw.js', 'utf8'), files = vm.runInNewContext(src.match(/FILES = (\[[^\]]+\])/)[1])
test('配信ファイルが漏れなくキャッシュされる', () => { for (const f of files) assert.ok(existsSync(root + f), f); for (const f of readdirSync(root, { withFileTypes: true })) if (f.isFile() && !['sw.js', 'README.md', 'start.bat', 'FONT-LICENSE.txt'].includes(f.name)) assert.ok(files.includes('./' + f.name), f.name) })
test('ほかのアプリのキャッシュを消さない', async () => {
  const on = {}, gone = []; let done
  vm.runInNewContext(src, { self: { addEventListener: (n, f) => (on[n] = f), clients: { claim() {} } }, caches: { keys: async () => ['meishi-v1', 'pixels-pwa-v2', 'kotonoha-pwa-v1', 'kotonoha-pwa-v2'], delete: async (k) => gone.push(k) }, URL, location: {} })
  on.activate({ waitUntil: (p) => (done = p) }); await done; assert.deepEqual(gone, ['kotonoha-pwa-v1'])
})
