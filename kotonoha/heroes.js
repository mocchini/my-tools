// 登場人物のドット絵。線・影・光の形を一枚ずつ重ねる。ポーズごとに頭・体・腕・筆を別に動かす
import { canvas } from './glyph.js'
export const HW = 80, HH = 72
const OX = 4, OY = 6
// 線、影、地、光、つや
const PAL = {
 hairB:['#3a1a2b','#6e3037','#a05440','#cf8259','#f4bd86'], hairK:['#0f1230','#1f2650','#343f78','#5a6bb0','#a3b6ea'], hairS:['#474a78','#8d95c2','#c9d0ec','#f1f4ff','#ffffff'],
 skin:['#8a3f45','#f0ab8c','#ffdcbd','#fff0dc','#fff'], cream:['#7a5a6c','#d9c3c4','#fff3e0','#ffffff','#fff'], green:['#123038','#1f5450','#33806a','#5fb088','#fff'],
 red:['#5a1230','#a8233c','#e2433f','#ff7f5c','#ffc08a'], gold:['#7a3f1c','#cf8a2c','#ffc94a','#ffeb9a','#fff'], wood:['#3a1f2c','#7a4638','#b87a4c','#e6b377','#fff'],
 ink:['#120c28','#271d4a','#3d3070','#5d4d9c','#fff'], pur:['#3d1550','#7c2f91','#b94fc0','#ee95df','#fff'], boot:['#23121f','#4d2832','#7a4440','#a8684f','#fff'],
 white:['#6b6f9c','#c3c9e6','#f4f6ff','#ffffff','#fff'],
 tea: ['#33202c', '#6b4a45', '#9c7560', '#c9a184', '#fff'], night: ['#7383c4', '#12162f', '#20264c', '#3f4c84', '#93a6de'],
}
const MX = 44, MY = 44, MW = 190, MH = 160
const M = canvas(MW, MH).getContext('2d', { willReadFrequently: true }), memo = new Map()
const E = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`
class Art {
  constructor() { this.p = Array(HW * HH).fill(''); this.s = 1; this.at(0, 0) }
  at(x, y, r = 0, cx = 0, cy = 0) { this.x = x; this.y = y; this.r = r; this.cx = cx; this.cy = cy; return this }
  set(x, y, c) { x = Math.round(x) + OX + this.x; y = Math.round(y) + OY + this.y; if (x >= 0 && y >= 0 && x < HW && y < HH) this.p[y * HW + x] = c }
  // 形の内側の画素。余白つきで塗るので、ずらしても欠けない
  mask(d) {
    const k = [d, this.s, this.r, this.r && this.cx, this.r && this.cy].join('|'); let m = memo.get(k); if (m) return m
    M.setTransform(1, 0, 0, 1, 0, 0); M.clearRect(0, 0, MW, MH); M.translate(MX + this.cx, MY + this.cy); M.rotate((this.r * Math.PI) / 180); M.translate(-this.cx, -this.cy); M.translate(32, 64); M.scale(this.s, this.s); M.translate(-32, -64); M.fill(new Path2D(d))
    const a = M.getImageData(0, 0, MW, MH).data; m = new Set(); for (let i = 0; i < MW * MH; i++) if (a[i * 4 + 3] > 127) m.add(i); memo.set(k, m); return m
  }
  part(d, pal, o = {}) {
    const c = PAL[pal], f = this.mask(d), of = (l) => (l || []).map((s) => this.mask(s)), sh = of(o.sh), hi = of(o.hi), hh = of(o.hh), put = (i, v) => this.set((i % MW) - MX, Math.floor(i / MW) - MY, v)
    if (!o.noline) for (const i of f) for (const j of [i + 1, i - 1, i + MW, i - MW]) if (!f.has(j)) put(j, c[0])
    for (const i of f) put(i, hh.some((s) => s.has(i)) ? c[4] : hi.some((s) => s.has(i)) ? c[3] : sh.some((s) => s.has(i)) ? c[1] : c[2])
    return this
  }
  ln(x1, y1, x2, y2, c) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) || 1; for (let i = 0; i <= n; i++) this.set(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, c); return this }
  map(x, y, rows, key) { rows.forEach((r, j) => [...r].forEach((c, i) => { if (key[c]) this.set(x + i, y + j, key[c]) })); return this }
  canvas() { const c = canvas(HW, HH), g = c.getContext('2d'); this.p.forEach((v, i) => { if (v) { g.fillStyle = v; g.fillRect(i % HW, Math.floor(i / HW), 1, 1) } }); return c }
}
const HAND = 'skin', FACE = 'M19 22C19 34 25 39.5 33 39.5C41 39.5 47 34 47 22C47 13 19 13 19 22Z'
// 目と口。ポーズに合わせて変える
function face(A, q, y, [k, d, m, l], sharp) {
  const K = { K: k, D: d, M: m, L: l, W: '#ffffff', w: '#fff6f0' }, x1 = 22, x2 = 37
  if (q.pose === 'hurt') A.map(x1 + 1, y + 2, ['KK...', '.KKK.', '...KK', '.KKK.', 'KK...'], K).map(x2, y + 2, ['...KK', '.KKK.', 'KK...', '.KKK.', '...KK'], K)
  else if (q.blink || q.pose === 'down') A.map(x1, y + 4, ['KK...KK', '.KKKKK.'], K).map(x2, y + 4, ['KK..KK', '.KKKK.'], K)
  else {
    A.map(x1, y, sharp ? ['KKKKK..', '.KKKKKK', '.KWWDDK', '.KWWDDK', '.KDDMMK', '.wDMMMK', '.wMLLM.', '..KLLK.'] : ['..KKKK.', '.KKKKKK', 'KKWWDDK', '.KWWDDK', '.KDDMMK', '.wDMMMK', '.wMLLWK', '..KLLK.'], K)
    A.map(x2, y, sharp ? ['..KKKK', 'KKKKK.', 'KWWDK.', 'KWWDK.', 'KDMMK.', 'KMMMw.', '.MLLw.', '.KLK..'] : ['.KKKK.', 'KKKKKK', 'KWWDK.', 'KWWDK.', 'KDMMK.', 'KMMMw.', 'KLLWw.', '.KLK..'], K)
  }
  for (const x of [20, 43]) A.ln(x, y + 8, x + 2, y + 8, '#ff9c8c').ln(x, y + 9, x + 2, y + 9, '#ffb9a0')
  const R = { m: '#9b3040', r: '#f07a70', w: '#ffffff' }
  if (q.pose === 'cast') A.map(31, y + 9, ['mmmm', 'mrrm', '.mm.'], R); else if (q.pose === 'hurt') A.map(31, y + 10, ['.mm.', 'm..m'], R); else if (q.pose === 'down') A.ln(32, y + 10, 34, y + 10, R.m)
  else A.map(31, y + 9, sharp ? ['m....', '.mmmm', '..rw.'] : q.calm ? ['.....', '..mmm'] : ['.m..m', '..mm.'], R)
}
const DRAW = {
  ふみ(A, q) {
    const brush = () => { A.part('M53 20h3v43h-3z','wood', {sh:['M55 20h1v43h-1z']}).part('M50 17h9v4h-9z','gold', {hi:['M50 17h9v1h-9z']}); A.part('M50 17C47 11 50 4 55.5 -4C60 4 62 11 59 17Z', 'white', {sh:['M57 17C60 10 58 3 55 -4L63 4V17Z']}).part('M52.5 4C53 1 54 -1 55.5 -4C57 -1 58 1 58.5 4C57 6 56 3 55 6C54 4 53 6 52.5 4Z', 'ink', {noline:1}) }
    const front = () => { if (q.down) { A.at(1, 6); A.part('M40 40C46 42 50 48 50 54C47 57 41 56 39 53C38 49 38 44 40 40Z',  'cream', { sh: ['M38 51C42 54 47 53 51 50V58H38Z'] }).part(E(46, 56.5, 2.4, 2), HAND) } else if (q.cast) { A.at(-3, -7, 28, 54.5, 46); brush(); A.at(...q.up); A.part('M39 40C43 36 49 33 53 34C55 38 54 46 51 51C46 52 40 49 39 45Z',  'cream', { sh: ['M42 46C47 48 51 45 55 39V53H40Z'] }).part(E(54, 37, 2.7, 2.6), HAND) } else { A.at(...q.up); A.part('M40 40C45 40 50 43 53 46C52 51 47 55 42 53C40 49 39 44 40 40Z', 'cream', {sh:['M42 50C46 51 50 49 53 46V56H40Z']}).part(E(54.5,46,2.6,2.6),'skin').map(47, 46, ['.p.', 'pyp', '.p.'], { p: '#ff8f9c', y: '#ffc94a' }) } }
    if (q.down) { A.at(-30, 13, 90, 54.5, 46); brush() } else if (!q.cast) { A.at(...q.up, q.hurt ? -8 : 0, 54.5, 46); brush() }
    A.at(...q.hd); A.part('M32 5C16 5 11 16 11 27C11 35 13 41 17 42C23 44 42 44 47 42C51 41 53 35 53 27C53 15 47 5 32 5Z', 'hairB', {sh:['M10 28H54V46H10Z']})
    A.at(0, 0); if (q.down) A.part('M24 53H42C49 55 54 59 55 63.5C42 65.500 22 65.500 11 63.5C12 59 17 55 24 53Z',  'green', { sh: ['M28 55L20 65H25L30 55Z',  'M37 55L44 65H49L40 55Z',  'M10 62H56V66H10Z'], hi: ['M32 56h2l1 6h-4z'] }); else { A.part('M24 60h7v4.5h-8z','boot', {hi:['M25 60h2v3h-2z']}).part('M35 60h7l1 4.500h-8z','boot', {hi:['M36 60h2v3h-2z']}); A.part('M25 47H41C43 52 45.500 56 46.500 60.500C39 62 27 62 19.500 60.500C21 56 23 52 25 47Z', 'green', {sh:['M29 50L26 62H29L31 50Z', 'M36 50L38 62H42L38 50Z', 'M18 58H48V63H18Z'],hi:['M32 50h2l.5 8h-2.500z']}) }
    A.at(...q.up); A.part('M25 39H40C42 42 42 45 41 48H24C23 45 23 42 25 39Z', 'cream', {sh:['M23 39H43V42H23Z']}).ln(30,40,33,44,'#e2433f').ln(36,40,33,44,'#e2433f').part('M24 46.500H42V49H24Z', 'gold', {sh:['M24 48H42V50H24Z']})
    if (!q.cast) front()
    A.at(...q.arm); A.part('M25 40C18 42 14 48 14 54C17 57 23 56 26 53C27 49 27 44 25 40Z', 'cream', {sh:['M13 52C18 54 23 53 27 50V58H13Z']}).map(17,48,['.p.','pyp','.p.'], {p:'#ff8f9c',y:'#ffc94a'}).part(E(18.5,56.5,2.4,2),'skin')
    A.at(...q.hd); A.part(FACE,'skin', {sh:['M18 12H48V24.500C42 22 26 22 18 26Z', 'M24 37C29 39 38 39 43 36V41H24Z']})
    face(A, q, 25, ['#2e1530', '#1d5a54', '#3fa27c', '#a6ecb0'])
    A.map(21,30,['g.......g','g.......g','.g.....g.','..ggggg..'], {g:'#e0922e'}).map(35,30,['g......g','g......g','.g....g.','..gggg..'], {g:'#e0922e'}).ln(30,30,34,30,'#e0922e')
    A.part('M12 30C10 12 19 4 32 4C46 4 54 13 52 30C52 33 51 36 49 38C49 31 48 26 46 21C44 23 42 24 40 24.500C40 22 39 19 37 17C35 21 32 24 28 25C29 22 28.500 20 28 18C25 22 21 24 18.500 24.500C18 30 18 35 16 39C13 37 12 34 12 30Z', 'hairB', {sh:['M11 30C13 34 15 33 17 27L20 24L18 40H11Z', 'M46 21C49 25 50 30 50 39H53V20Z', 'M37 17C35 21 32 24 28 25L29 22C32 21 34 19 36 15Z'],hi:['M17 17C19 11 25 8 32 8C40 8 45 11 48 17C43 13 38 12 32 12C26 12 21 13 17 17Z'],hh:['M22 11.500C24 9.500 27 9 30 9V11C27 11 25 11.500 22 13Z', 'M40 9.500C42 10 44 11 45 13C43 12 42 11.500 40 11.500Z']})
    A.part(`M14 9C13 14 ${9 + q.w} 19 ${6 + q.w} 20C${6 + q.w} 16 8 11 12 8Z`,'gold', {sh:['M4 14H16V22H4Z']}).part('M13 7C8 -2 0 -1 1 5C1 11 8 13 13 9Z', 'gold', {sh:['M2 7C6 10 10 9 13 7V13H1Z'],hi:['M3 2C6 0 8 1 9 3C7 3 5 3 3 4Z']}).part('M14 7C16 -3 25 -4 25 2C25 8 19 11 14 9Z', 'gold', {sh:['M15 9C20 8 24 5 26 1V11H15Z'],hi:['M18 1C20 -1 22 -1 23 0C21 1 19 2 18 4Z']}).part(E(13.8,8,2.4,2.6),'gold', {hi:[E(13.500,7,1.2,1)]})
    if (q.cast) front()
  },
  しゅか(A, q) {
    const spear = () => { A.part('M46.500 61L56.500 16L59.500 17L49.500 62Z', 'red', {hi:['M47 61L57 16L58 16.500L48 61Z']}).part('M54 17L61 18.500L60 22L53 20.500Z', 'gold').part('M54 17C52 10 56 3 63 -3C66 5 66 12 61 18.500Z', 'red', {sh:['M60 18C64 10 64 4 63 -3L67 0V18Z'],hi:['M57 14C56 10 58 6 61 2C61 7 60 11 59 14Z'],hh:['M58 13C57.500 11 58 9 59.500 7C59.500 10 59 11 58.500 13Z']}) }
    const front = () => { if (q.down) { A.at(1, 6); A.part('M40 40C46 42 50 48 50 54C47 57 41 56 39 53C38 49 38 44 40 40Z',  'red', { sh: ['M38 51C42 54 47 53 51 50V58H38Z'] }).part(E(46, 56.5, 2.4, 2), HAND) } else if (q.cast) { A.at(1, -7, 14, 53, 44); spear(); A.at(...q.up); A.part('M39 40C43 36 49 33 53 34C55 38 54 46 51 51C46 52 40 49 39 45Z',  'red', { sh: ['M42 46C47 48 51 45 55 39V53H40Z'] }).part(E(54, 37, 2.7, 2.6), HAND) } else { A.at(...q.up, q.hurt ? -8 : 0, 53, 44); spear(); A.at(...q.up); A.part('M40 40C45 40 50 42 53 44C52 50 47 55 42 53C40 49 39 44 40 40Z', 'red', {sh:['M42 50C46 51 50 48 53 44V56H40Z']}).ln(52,46,47,52,'#ffd35a').part(E(53,44,2.7,2.6),'skin') } }
    A.at(...q.hd); A.part(`M32 6C15 6 10 18 10 30C10 42 9 52 ${4 + q.w} 59C9 60 12 58 14 56C14 59 13 61 ${12 + q.w} 63C18 62 22 59 24 55H42C44 58 48 60 52 60C49 56 53 42 53 30C53 16 47 6 32 6Z`,'hairK', {sh:['M22 34H44V64H22Z', 'M4 59C10 56 14 48 15 40L18 40C18 50 15 58 11 64H4Z'],hi:['M12 36C12 42 12 46 10 50C13 47 14 42 14 36Z']})
    if (q.down) { A.at(-36, 14, 76, 53, 44); spear() }
    A.at(0, 0); if (q.down) A.part('M24 53H42C49 55 54 59 55 63.5C42 65.500 22 65.500 11 63.5C12 59 17 55 24 53Z',  'red', { sh: ['M28 55L20 65H25L30 55Z',  'M37 55L44 65H49L40 55Z',  'M10 62H56V66H10Z'], hi: ['M32 56h2l1 6h-4z'] }); else { A.part('M25 58h5v6h-6z','white', {sh:['M24 62h7v3h-7z']}).part('M35 58h5l1 6h-6z','white', {sh:['M34 62h7v3h-7z']}).part('M23 63h8v2h-8z','red').part('M34 63h8v2h-8z','red'); A.part('M25 47H41C44 51 46 55 47 58C39 61 27 61 19 58C20 54 22 51 25 47Z', 'red', {sh:['M29 49L26 61H29L31 49Z', 'M36 49L39 61H42L38 49Z'],hi:['M32 50h2v7h-2z']}).ln(20,58,25,59,'#ffd35a').ln(26,60,39,60,'#ffd35a').ln(40,59,46,58,'#ffd35a') }
    A.at(...q.up); A.part('M25 39H40C42 42 42 45 41 48H24C23 45 23 42 25 39Z', 'red', {sh:['M23 39H43V42H23Z']}).part('M29 39H37L33 45Z', 'white', {noline:1}).part('M24 45.500H42V49.500H24Z', 'ink', {hi:['M24 45.500H42V46.500H24Z']}).part('M31 45h4v5h-4z','gold')
    if (!q.cast) front()
    A.at(...q.arm); A.part('M25 40C18 42 13 49 13 56C17 59 23 58 26 54C27 49 27 44 25 40Z', 'red', {sh:['M12 54C17 56 23 54 27 50V60H12Z'],hi:['M19 46C17 48 16 50 16 52H18C18 50 19 48 21 46Z']}).ln(14,57,19,58,'#ffd35a').ln(20,58,25,56,'#ffd35a').part(E(18.5,59,2.4,1.8),'skin')
    A.at(...q.hd); A.part(FACE,'skin', {sh:['M18 12H48V25H18Z', 'M24 37C29 39 38 39 43 36V41H24Z']})
    face(A, q, 26, ['#1a1030', '#8c1836', '#e8433f', '#ffc06a'], 1)
    A.part('M11 38C8 13 18 4 32 4C47 4 56 14 52 38C51 40 49 40 48 39C49 33 48 28 47 23H43L42 25L41 23H33L32 25L31 23H23L22 25L21 23H18.500C17 29 18 35 17 40C15 41 12 41 11 38Z', 'hairK', {sh:['M18 20H48V26H18Z', 'M15 26C15 32 15 36 16 41H19V24Z', 'M50 24C51 30 50 35 49 41H54V24Z'],hi:['M16 17C18 11 24 8 32 8C41 8 46 11 49 17C44 13.500 38 12.500 32 12.500C26 12.500 21 13.500 16 17Z'],hh:['M21 12C23 10 27 9 30 9V11C27 11 25 11.500 21 13.500Z', 'M41 9.500C43 10 45 11.500 46 13.500C44 12 43 11.500 41 11.500Z']})
    A.part('M12 9C11 16 7 22 2 24C2 18 4 12 10 7Z', 'red', {sh:['M1 17H14V26H1Z']}).part('M14 9C15 14 19 18 23 19C23 15 20 10 16 7Z', 'red', {sh:['M14 14H25V21H14Z']}).part('M12 7C6 -4 -3 -3 -2 4C-2 11 7 13 12 9Z', 'red', {sh:['M-2 6C4 9 9 9 12 7V13H-2Z'],hi:['M0 1C3 -1 6 0 7 2C4 2 2 2 0 4Z']}).part('M13 7C16 -5 27 -6 27 1C27 8 19 12 13 9Z', 'red', {sh:['M14 9C20 8 25 5 28 0V12H14Z'],hi:['M18 0C20 -2 23 -2 24 -1C22 0 20 1 18 4Z']}).part(E(12.8,8,2.6,2.8),'gold', {hi:[E(12.500,7,1.2,1)]})
    if (q.cast) front()
  },
  くろう(A, q) {
    const front = () => { if (q.down) { A.at(1, 6); A.part('M40 40C46 42 50 48 50 54C47 57 41 56 39 53C38 49 38 44 40 40Z',  'ink', { sh: ['M38 51C42 54 47 53 51 50V58H38Z'] }).part(E(46, 56.5, 2.4, 2), 'boot') } else if (q.cast) { A.at(...q.up); A.part('M39 40C43 36 49 33 53 34C55 38 54 46 51 51C46 52 40 49 39 45Z',  'ink', { sh: ['M42 46C47 48 51 45 55 39V53H40Z'] }).part(E(54, 37, 2.7, 2.6), 'boot'); A.at(q.up[0], q.up[1] + q.w).part('M58 -1C65 7 69 14 69 21C69 28 64 32 58 32C52 32 47 28 47 21C47 14 51 7 58 -1Z',  'pur', { sh: ['M62 8C66 18 64 27 54 31L60 36L72 28V14Z'], hi: ['M57 8C53 13 51 17 51 21C51 24 52 26 54 27C53 20 54 14 57 8Z'], hh: [E(57, 23, 2.2, 3)] }).part(E(69, 6, 2), 'pur').part(E(47, 3, 1.5), 'pur').part(E(72, 13, 1.1), 'pur') } else { A.at(...q.up); A.part('M40 45C46 46 50 48 52 51C50 55 46 57 42 56C40 52 39 48 40 45Z', 'ink', {hi:['M43 47C46 48 48 49 49 51C46 50 44 49 43 48Z']}).part(E(53,50,2.5,2.4),'boot'); if (!q.hurt) { A.at(q.up[0], q.up[1] + q.w); A.part('M56 33C59 37 61 40 61 43C61 46 59 48 56 48C53 48 51 46 51 43C51 40 53 37 56 33Z', 'pur', {sh:['M58 38C60 42 59 46 54 47L57 49L62 46V40Z'],hh:['M53 42h1.500v3h-1.500z']}).part(E(61.5,32,1.6),'pur').part(E(52,30,1.1),'pur') } } }
    A.at(...q.up); A.part(`M24 42C14 42 6 ${46 + q.w} -1 ${42 + q.w}C-1 47 1 50 5 ${51 + q.w}C2 52 0 53 -1 ${55 + q.w}C6 58 16 55 25 47Z`,'pur', {sh:['M-2 50C6 52 16 50 26 43V58H-2Z'],hi:['M6 46C10 46 14 45 18 44V45.500C14 47 10 47.500 6 47Z']})
    A.at(0, 0); if (q.down) A.part('M24 53H42C49 55 54 59 55 63.5C42 65.500 22 65.500 11 63.5C12 59 17 55 24 53Z',  'ink', { sh: ['M28 55L20 65H25L30 55Z',  'M37 55L44 65H49L40 55Z',  'M10 62H56V66H10Z'], hi: ['M32 56h2l1 6h-4z'] }); else { A.part('M26 60h5v4.500h-6z','boot').part('M35 60h5l1 4.500h-6z','boot'); A.part('M24 40H42C46 46 49 53 50 61L46 59L43 62L39 60L36 62L32 60L28 62L24 60L20 62L17 60C18 53 20 46 24 40Z', 'ink', {sh:['M29 46L25 62H29L31 46Z', 'M37 46L41 62H44L39 46Z', 'M17 57H50V63H17Z'],hi:['M22 48L20 56H21L24 48Z']}).ln(33,46,33,59,'#120c28').map(31,49,['yy','..','..','..','yy'], {y:'#c9d0ec'}) }
    if (q.down) { A.at(...q.up).part('M25 39H40L43 50H22Z',  'ink') }
    if (!q.cast) front()
    A.at(...q.hd); A.part(FACE,'skin', {sh:['M18 12H48V25C42 23 26 23 18 27Z', 'M24 37C29 39 38 39 43 36V41H24Z']})
    face(A, { ...q, calm: 1 }, 26, ['#251a44', '#6a2a8c', '#b94fc0', '#ffb4ea'])
    A.at(q.up[0], q.hd[1]); A.part('M23 39C28 42 38 42 43 38.500C45 41 45 44 43 46C37 49 28 49 23 46C21 44 21 41 23 39Z', 'pur', {sh:['M22 44C28 47 38 47 45 42V50H22Z'],hi:['M26 41.500C30 43 35 43 39 41.500V42.500C35 44 30 44 26 43Z']})
    A.at(...q.hd); A.part('M12 33C7 31 7 26 10 22C7 20 6 17 7 14C10 15 11 14 12 12C12 7 15 2 21 0C21 2 22 3 24 3C29 -1 37 -2 43 1C41 2 41 3 42 4C49 5 54 11 54 17C52 16 52 17 53 20C55 25 54 31 50 35C50 29 49 25 46 21C46 24 45 26 43 28C42 24 40 21 37 18C37 24 35 29 29 33.500C30 29 29 26 27 24C25 26 22 27 19 27C20 32 19 37 16 41C15 38 13 36 12 33Z', 'hairS', {sh:['M37 18C37 24 35 29 29 33.500V29C33 26 35 22 35 17Z', 'M12 26C14 30 16 32 18 28L20 26V42H12Z', 'M46 21C49 24 51 30 50 36H56V20Z', 'M7 14C10 18 13 18 16 16L10 23Z'],hi:['M17 14C19 8 25 6 32 6C40 6 46 9 48 15C43 11 38 10 32 10C26 10 21 11 17 14Z'],hh:['M22 9C24 7.500 27 7 30 7V9C27 9 25 9.500 22 11Z']})
    A.part('M14 7C9 5 5 1 4 -4C10 -4 15 0 17 6Z', 'ink', {hi:['M6 -2C10 0 13 3 15 6L14 6.500C10 4 8 2 6 -2Z']}).part(E(16,7,1.8),'gold')
    if (q.cast) front()
  },
  館長(A, q) {
    A.part('M23 60h8v4.5h-9z', 'boot').part('M35 60h8l1 4.5h-9z', 'boot')
    A.at(...q.up).part('M23 39H43C49 44 52 52 53 61C42 64 24 64 13 61C14 52 17 44 23 39Z',  'tea', { sh: ['M12 57H54V65H12Z'], hi: ['M20 45C18 49 17 53 16 57H18C19 52 20 48 22 45Z'] }).part('M27 40H39L41 62H25Z',  'cream', { sh: ['M31 40L29 62H33L33 40Z'] }).part('M25 53H41V56.5H25Z',  'green')
    A.part('M23 41C15 43 11 49 11 55C15 58 21 57 25 54Z',  'tea', { sh: ['M10 53C16 55 21 53 26 49V59H10Z'] }).part('M43 41C51 43 55 49 55 55C51 58 45 57 41 54Z',  'tea', { sh: ['M56 53C50 55 45 53 40 49V59H56Z'] })
    A.at(...q.hd).part(E(33, 21, 18, 17), 'skin', { sh: ['M14 26C20 34 46 34 52 26V40H14Z'], hi: ['M22 10C27 6 37 5 43 9C37 9 28 10 23 14Z'] })
    A.part('M18 16C12 16 10 20 11 23C7 24 7 28 9 30C7 33 9 37 13 37C17 37 21 34 21 29Z',  'white', { sh: ['M6 27C10 31 15 31 20 27V37H6Z'] }).part('M48 16C54 16 56 20 55 23C59 24 59 28 57 30C59 33 57 37 53 37C49 37 45 34 45 29Z',  'white', { sh: ['M60 27C56 31 51 31 46 27V37H60Z'] })
    A.part('M19 29C24 28 29 29 33 31C37 29 42 28 47 29C50 38 45 50 33 56C21 50 16 38 19 29Z',  'white', { sh: ['M22 42C27 47 30 50 33 56L20 52Z',  'M44 42C39 47 36 50 33 56L46 52Z',  'M31 38h1v12h-1z', 'M35 38h1v12h-1z'] }).part('M33 29C28 27 23 29 20 33C25 36 30 35 33 32C36 35 41 36 46 33C43 29 38 27 33 29Z',  'white', { hi: ['M24 30h5v1h-5z'] })
    const K = { K: '#3a1a2b', W: '#ffffff', b: '#c3c9e6' }
    A.map(22, 14, ['.WWWWWW', 'WWWWWWb', 'bb....b'], K).map(37, 14, ['WWWWWW.', 'bWWWWWW', 'b....bb'], K)
    if (q.blink) A.map(23, 22, ['KK..KK', '.KKKK.'], K).map(38, 22, ['KK..KK', '.KKKK.'], K); else A.map(23, 20, ['.KKKK.', 'KWWKKK', 'KWWKKK', 'KKKKKK', '.KKKK.'], K).map(38, 20, ['.KKKK.', 'KWWKKK', 'KWWKKK', 'KKKKKK', '.KKKK.'], K)
    A.part(E(33, 27, 2.4, 1.8), 'skin').ln(20, 27, 22, 27, '#ff9c8c').ln(44, 27, 46, 27, '#ff9c8c')
    A.at(...q.up).part('M22 49H44V60H22Z',  'red', { sh: ['M22 57H44V61H22Z'], hi: ['M23 49h2v8h-2z'] }).ln(28, 53, 38, 53, '#ffc94a').ln(28, 55, 38, 55, '#ffc94a').part(E(21, 55, 2.6, 2.4), 'skin').part(E(45, 55, 2.6, 2.4), 'skin')
  },
  猫(A, q) {
    A.s = 0.74 // 主人公の足もとに座る大きさ
    A.part(`M42 60C50 62 54 56 53 49C52 45 54 42 ${57 + q.w} 42C${60 + q.w} 42 ${60 + q.w} 46 58 47C60 55 55 65 43 64.500Z`, 'night')
    A.part('M23 46H41C46 51 47 58 45 63.5C38 65 26 65 19 63.5C17 58 18 51 23 46Z',  'night', { sh: ['M18 59H46V66H18Z'] })
    A.at(0, q.b).part('M18 33C16 27 16 21 18 17C23 18 27 21 29 25Z',  'night').part('M46 33C48 27 48 21 46 17C41 18 37 21 35 25Z',  'night').part('M20 27C19 24 19 22 20 20C23 21 24 23 26 25Z',  'pur', { noline: 1 }).part('M44 27C45 24 45 22 44 20C41 21 40 23 38 25Z',  'pur', { noline: 1 })
    A.part('M32 24C21 24 14 31 14 39C14 47 22 51 32 51C42 51 50 47 50 39C50 31 43 24 32 24Z',  'night', { sh: ['M14 42C20 47 44 47 50 42V53H14Z'], hi: ['M22 28C26 26 32 25 37 26C32 27 26 28 22 31Z'] })
    const K = { K: '#0b0e26', G: '#ffc94a', L: '#fff0a8', W: '#ffffff' }
    if (q.blink) A.map(23, 45, ['G...G', '.GGG.'], K).map(36, 45, ['G...G', '.GGG.'], K); else A.map(23, 42, ['.GGG.', 'GWKKG', 'GWKKG', 'GKKKG', '.LLL.'], K).map(36, 42, ['.GGG.', 'GWKKG', 'GWKKG', 'GKKKG', '.LLL.'], K)
    A.map(30, 47, ['..p..', 'm.m.m', '.m.m.'], { p: '#ff9c8c', m: '#93a6de' }).ln(20, 48, 21, 48, '#b94fc0').ln(42, 48, 43, 48, '#b94fc0')
    A.part('M23 50C28 53 36 53 41 50V53C36 56 28 56 23 53Z',  'red').part(E(32, 55, 2.6), 'gold', { hi: [E(31.500, 54, 1.2)] }); A.at(0, 0).part('M25 60h6v4.500h-7z', 'night', { hi: ['M26 61h3v1h-3z'] }).part('M34 60h6l1 4.500h-7z', 'night', { hi: ['M36 61h3v1h-3z'] })
  },
}
const cache = new Map()
// pose は ''・cast・hurt・down。b は呼吸の上下、t は髪や布の揺れ
export function hero(name, o = {}) {
  const pose = o.pose || '', b = pose ? 0 : o.b || 0, blink = pose ? 0 : o.blink || 0, sway = pose === 'down' ? 0 : Math.max(-1, Math.min(1, Math.round(o.t || 0))), k = [name, pose, b, blink, sway].join(); let c = cache.get(k)
  if (!c) { const A = new Art(), P = { cast: { up: [0, 0], hd: [1, -1], arm: [0, 0] }, hurt: { up: [-1, 0], hd: [-3, 1], arm: [-2, -1] }, down: { up: [0, 9], hd: [0, 12], arm: [2, 6] } }[pose] || { up: [0, b], hd: [0, b], arm: [0, b] }; DRAW[name](A, { ...P, pose, b, blink, w: sway, [pose || 'idle']: true }); c = A.canvas(); cache.set(k, c) }
  return c
}
export const heroURL = (name, o) => hero(name, o).toDataURL()
