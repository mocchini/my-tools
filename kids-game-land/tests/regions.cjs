// Derive border hit areas from the paths in the supplied SVG, offline.
const { chromium } = require('playwright-core'),
  fs = require('fs')
;(async () => {
  let browser = await chromium.launch({ channel: 'msedge' }),
    p = await browser.newPage({ viewport: { width: 840, height: 1118 } })
  let source = fs.readFileSync('japan.svg', 'utf8')
  await p.setContent(
    '<style>body{margin:0}svg{width:840px;height:1118px}</style>' +
      source.slice(source.indexOf('<svg')).replace('width="559.88837"', 'viewBox="0 0 560 745"'),
  )
  let result = await p.evaluate(() => {
    let S = 3,
      W = 560 * S,
      H = 745 * S,
      canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    let ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.scale(S, S)
    for (let e of document.querySelectorAll('path')) {
      if (e.id === 'path5492') continue
      let path = new Path2D(e.getAttribute('d'))
      if (e.style.fill === 'none') {
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 1.4
        ctx.stroke(path)
      } else {
        ctx.fillStyle = e.style.fill
        ctx.fill(path, 'evenodd')
      }
    }
    let a = new Uint32Array(ctx.getImageData(0, 0, W, H).data.buffer),
      regions = []
    for (let j = 0; j < a.length; j++) {
      let col = a[j]
      if (col >>> 24 !== 255 || col === 0xffffffff) continue
      let q = [j],
        x = 0,
        y = 0
      a[j] = 0
      for (let t of q) {
        x += t % W
        y += Math.floor(t / W)
        for (let i of [t - 1, t + 1, t - W, t + W])
          if (a[i] === col) {
            a[i] = 0
            q.push(i)
          }
      }
      if (q.length > 180)
        regions.push({ q, x: Math.round(x / q.length / S), y: Math.round(y / q.length / S) })
    }
    regions.sort((a, b) => b.q.length - a.q.length)
    return regions.map(({ q, x, y }, i) => {
      let set = new Set(q),
        edges = new Map(),
        stride = W + 1
      for (let t of q) {
        let v = t + Math.floor(t / W)
        if (!set.has(t - W)) edges.set(v, v + 1)
        if (!set.has(t + 1)) edges.set(v + 1, v + stride + 1)
        if (!set.has(t + W)) edges.set(v + stride + 1, v + stride)
        if (!set.has(t - 1)) edges.set(v + stride, v)
      }
      let longest = []
      while (edges.size) {
        let points = [],
          v = edges.keys().next().value
        while (edges.has(v)) {
          points.push([(v % stride) / S, Math.floor(v / stride) / S])
          let next = edges.get(v)
          edges.delete(v)
          v = next
        }
        if (points.length > longest.length) longest = points
      }
      function simplify(arr) {
        let [x, y] = arr[0],
          [u, v] = arr.at(-1),
          k = 0,
          max = 0.53
        for (let j = 1; j < arr.length - 1; j++) {
          let [a, b] = arr[j],
            d = Math.abs((v - y) * (a - x) - (u - x) * (b - y)) / Math.hypot(u - x, v - y)
          if (d > max) {
            k = j
            max = d
          }
        }
        return k
          ? simplify(arr.slice(0, k + 1))
              .slice(0, -1)
              .concat(simplify(arr.slice(k)))
          : [arr[0], arr.at(-1)]
      }
      let path =
        'M' +
        simplify(longest)
          .map((pt) => pt.map((n) => Math.round(n * 10) / 10).join(','))
          .join(' ') +
        'Z'
      let label = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      label.setAttribute('x', x)
      label.setAttribute('y', y)
      label.style = 'text-anchor:middle;font:bold 9px Arial'
      label.textContent = i
      document.querySelector('svg').append(label)
      return [x, y, path]
    })
  })
  // Source area indices in prefecture code order. Sado and Awaji share their parent targets.
  let order = [
    0, 7, 1, 14, 5, 8, 2, 25, 19, 23, 36, 24, 46, 42, 4, 33, 28, 31, 37, 3, 6, 9, 29, 21, 35, 32, 45, 10, 39,
    30, 38, 18, 16, 11, 22, 34, 43, 26, 15, 27, 41, 40, 17, 20, 12, 13, 44,
  ]
  if (new Set(order).size !== 47 || result.length !== 49) throw Error('Inspect source regions')
  result[4][2] += result[47][2]
  result[10][2] += result[48][2]
  let centers = {
    13: [43, 707],
    15: [163, 610],
    24: [419, 503],
    40: [23, 657],
    45: [237, 555],
    44: [508, 670],
    28: [274, 471],
    9: [354, 526],
  }
  let data = order.map((i) => [...(centers[i] || result[i].slice(0, 2)), result[i][2]])
  fs.writeFileSync(
    'borders.js',
    '// Hit areas from japan.svg. See tests/regions.cjs.\nconst areas = [\n' +
      data.map((row) => JSON.stringify(row)).join(',\n') +
      '\n]\n',
  )
  console.log(result.map(([x, y, d], i) => i + ':' + x + ',' + y + ' ' + d.length).join(' '))
  fs.writeFileSync((process.env.TEMP || require('node:os').tmpdir()) + '/kids-qa/paths.json', JSON.stringify(result))
  await p.screenshot({ path: (process.env.TEMP || require('node:os').tmpdir()) + '/kids-qa/regions.png' })
  await browser.close()
})()
