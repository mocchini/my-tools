// 静的サーバーと Chrome(CDP) の補助
import { createServer } from 'node:http'
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, extname, dirname, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
export const root = dirname(dirname(fileURLToPath(import.meta.url))), sleep = (t) => new Promise((r) => setTimeout(r, t))
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
export async function launch() {
  const server = createServer(async (q, r) => {
    const p = normalize(join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'))); if (!p.startsWith(root)) return r.writeHead(403).end()
    try { const b = await readFile(p); r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(b) } catch { r.writeHead(404).end() }
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${server.address().port}/`
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find(existsSync); if (!exe) throw Error('Chrome か Edge が必要です')
  const dir = await mkdtemp(join(tmpdir(), 'pixels-')), proc = spawn(exe, ['--headless=new', '--disable-background-timer-throttling', '--remote-debugging-port=0', '--window-size=1920,1080', `--user-data-dir=${dir}`, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
  const url = await new Promise((ok, ng) => { let s = ''; proc.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]) }); setTimeout(() => ng(Error('起動できません')), 15000) }), port = new URL(url).port, errors = []
  const open = async (path = '') => {
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r))
    let id = 0; const cb = new Map()
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { cb.get(m.id)?.(m); cb.delete(m.id) } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === 'Page.javascriptDialogOpening') cmd('Page.handleJavaScriptDialog', { accept: true }) }
    const cmd = (method, params = {}) => new Promise((r) => { cb.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
    await cmd('Runtime.enable'); await cmd('Page.enable')
    const page = {
      cmd, close: () => cmd('Page.close'),
      ev: async (x) => { const r = (await cmd('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || x); return r.result.value },
      until: async (x, ms = 15000) => { const e = Date.now() + ms; while (Date.now() < e) { try { const v = await page.ev(x); if (v) return v } catch { /* 読み込み中 */ } await sleep(100) } throw Error(`待っても成立しません: ${x}`) },
      mouse: (type, x, y, o = {}) => cmd('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...o }),
      click: async (x, y) => { await page.mouse('mousePressed', x, y); await page.mouse('mouseReleased', x, y) },
      key: async (key) => { await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key }) },
      shot: async () => Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'),
      go: async (p) => { await cmd('Page.navigate', { url: base + p }); await sleep(300) },
    }
    await page.go(path); return page
  }
  return { open, errors, base, close: async () => { const end = new Promise((r) => proc.once('exit', r)); proc.kill(); await Promise.race([end, sleep(3000)]); server.close(); for (let i = 0; i < 5; i++) try { await rm(dir, { recursive: true, force: true }); break } catch { await sleep(400) } } }
}
