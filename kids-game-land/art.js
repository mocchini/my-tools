// Small inline illustrations, in local coordinates.
const seq = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)),
  draw = (n, f) => seq(n, f).join('')
const svg = (body, w = 240, h = 120) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`
const group = (x, y, b, s = 1, a = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${b}</g>`
const oval = (x, y, r, c, v = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${v}" fill="${c}"/>`
const path = (d, c, stroke = 'none', width = 1) =>
  `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const ink = '#543340',
  pink = '#ff8394',
  gold = '#ffcf2e',
  red = '#ff505b',
  white = '#fff'
function star(x, y, r, c = gold, a = 0) {
  return group(
    x,
    y,
    path('M0 -19 L6 -7 19 -5 10 5 12 18 0 12 -12 18 -10 5 -19 -5 -6 -7Z', c, c, 5),
    r / 21,
    a,
  )
}
const face = (x, y, s = 1) =>
  group(
    x,
    y,
    [-1, 1]
      .map(
        (t) => oval(t * 19, 4, 6, pink, 3.5) + oval(t * 12, -1, 3.4, ink, 5) + oval(t * 12 - 1, -3, 1, white),
      )
      .join('') + path('M-5 2 Q0 10 5 2', 'none', ink, 2.5),
    s,
  )
const puff = (x, y, s = 1) =>
  group(x, y, oval(0, 0, 34, white, 10) + oval(-10, -9, 13, white) + oval(8, -4, 13, white), s)
function bunny() {
  return (
    [-1, 1]
      .map((t) => group(t * 18, -32, oval(0, 0, 13, '#fff', 32) + oval(0, 0, 7, '#ffb8b8', 22), 1, t * 12))
      .join('') +
    oval(0, 30, 33, '#ff9975') +
    oval(0, 0, 43, white, 34) +
    face(0, 2, 1.35) +
    oval(-30, 32, 10, white, 12) +
    group(43, 15, oval(0, 0, 10, white, 16), 1, 35) +
    star(30, -26, 10)
  )
}
function berry() {
  return (
    path('M-41 -9 Q-42 -37 0 -32 Q44 -38 42 -6 Q36 28 5 45 Q-5 49 -24 29 Q-41 11 -41 -9', '#e63648') +
    oval(0, -6, 40, red, 30) +
    path(
      'M-2 -30 Q-26 -52 -29 -41 L-17 -32 Q-42 -32 -38 -20 Q-20 -18 -9 -24 Q-10 -15 0 -11 Q9 -16 9 -25 Q22 -17 34 -21 Q35 -31 17 -32 L27 -44 Q15 -50 2 -35 L7 -50 H-3Z',
      '#47b956',
    ) +
    face(0, 2, 1.1) +
    [-28, -16, 0, 16, 28].map((x, i) => oval(x, [-8, 19, 30, 19, -8][i], 2, '#ffe898', 3)).join('') +
    oval(-24, -14, 5, '#fff8', 3)
  )
}
function balloon(c) {
  return (
    path('M0 30 Q16 48 0 69', 'none', '#81567d', 1.4) +
    path('M0 26L-5 36H5Z', c) +
    oval(0, 0, 27, c, 32) +
    face(0, 4, 0.81) +
    group(-13, -16, oval(0, 0, 4, '#fff9', 8), 1, 35)
  )
}
function mole() {
  return (
    oval(0, 25, 50, '#aada63', 13) +
    oval(0, 24, 43, '#885043', 10) +
    path('M-31 24V-4 A31 31 0 0 1 31 -4 V24 Q0 34 -31 24', '#a35f42') +
    oval(0, 12, 24, '#ffdbac', 17) +
    face(0, 0, 1.28) +
    oval(0, 2, 8, '#65393d', 5) +
    [-28, 28].map((x) => oval(x, 21, 9, '#ffcd98', 7)).join('')
  )
}
function fish() {
  return (
    path('M24 0 Q48 -34 50 -18 L48 0 Q56 33 24 7 M-16 -18 Q2 -46 17 -18', '#ff8a29') +
    oval(0, 0, 35, '#ffae32', 25) +
    path('M8 -21Q21 0 8 21L17 18Q29 0 17 -18', white) +
    face(-13, 0, 0.78) +
    oval(-15, -15, 7, '#fff9', 3)
  )
}
const sparkle = path('M0 -9Q1 0 8 0Q1 1 0 9Q-1 1 -8 0Q-1 0 0 -9', white)
const scenes = [
  group(120, 58, berry(), 1, -14) + group(59, 84, berry(), 0.49, 22) + group(179, 74, berry(), 0.55, 20),
  group(72, 61, balloon('#499afa'), 0.82, -18) +
    group(165, 61, balloon('#ffb51c'), 0.85, 17) +
    group(120, 42, balloon('#ff5477'), 1.04),
  group(63, 84, mole(), 0.59, -8) +
    group(179, 86, mole(), 0.55, 8) +
    group(118, 62, mole(), 1.17) +
    star(170, 25, 10, gold, 20),
  group(110, 57, fish(), 1.23, -9) +
    group(178, 88, fish(), 0.58, 10) +
    draw(3, (i) => oval(52 + (i % 2) * 10, 36 + i * 16, 4 + i, '#ffffffa0')),
  group(117, 68, bunny(), 0.92, 12) +
    star(181, 52, 17, gold, 14) +
    path('M40 52h26M48 64h13', 'none', white, 5),
  draw(5, (i) => oval(120, 60, 50 - i * 10, i % 2 ? white : red)) +
    path('M120 60L179 12', 'none', '#344e80', 6) +
    path('M155 30L160 10L181 6L180 25L160 32', '#437be9'),
  group(
    120,
    63,
    oval(0, 8, 44, red, 34) +
      oval(0, -10, 44, '#ffc444', 30) +
      oval(0, -11, 38, '#fff3d6', 25) +
      face(0, -12) +
      path('M-47 -47L-24 -24M47 -47L24 -24', 'none', '#ae653e', 7),
    1,
    -8,
  ),
  group(120, 67, bunny(), 0.9) +
    path('M120 0V40C89 20 89 78 120 58V120 M0 50H78C66 22 106 22 94 50H240', 'none', white, 3),
]
const colors = ['#ffd7aa', '#b5ebff', '#dbf4a7', '#92e1f9', '#ffe9a6', '#ffd1ce', '#dfccff', '#ffc9e1']
function art(g) {
  let i = g.i
  let hills = oval(60, 128, 122, '#ffffff47', 38) + oval(200, 134, 115, '#ffffff66', 46)
  let body =
    i === 20
      ? '<image href="./japan.svg" x="70" y="4" width="100" height="112"/>'
      : scenes[i] || `<image href="${decals[g.s]}" x="64" y="4" width="112" height="112"/>`
  return svg(
    `<rect width="240" height="120" fill="${colors[i % 8]}"/>` +
      hills +
      group(46, 47, sparkle) +
      group(198, 78, sparkle, 0.77) +
      star(190, 35, 7, white, 15) +
      oval(76, 23, 3, white) +
      body,
  )
}
function park() {
  let tower =
    path('M-15 0V-47H15V0', '#ffe8cf') +
    path('M0 -74L-21 -43H21Z', red) +
    path('M0 -73V-89L18 -84L0 -79', gold) +
    oval(0, -28, 5, '#7dbcec', 8)
  let castle =
    group(0, 0, tower, 1.5) +
    group(-36, 0, tower) +
    group(36, 0, tower) +
    path('M-31 0V-40H31V0', '#fff1ce') +
    path('M-13 0V-15A13 13 0 0 1 13 -15V0', '#b97971')
  let rainbow = draw(5, (i) =>
    path(
      `M${85 + i * 11} 165a${127 - i * 11} ${127 - i * 11} 0 0 1 ${254 - i * 22} 0`,
      'none',
      [red, '#ff9e37', gold, '#68da94', '#9985ed'][i],
      12,
    ),
  )
  return svg(
    puff(550, 80, 2) +
      puff(920, 90, 2) +
      puff(403, 37, 0.8) +
      rainbow +
      puff(115, 140, 1.7) +
      puff(318, 129, 1.5) +
      group(982, 172, castle, 1.1) +
      oval(129, 221, 273, '#96de80', 78) +
      oval(1070, 222, 255, '#8cdc87', 79) +
      oval(546, 239, 646, '#b5ec87', 78) +
      group(235, 135, bunny(), 1.42, -9) +
      group(875, 82, balloon('#ff6581'), 1.14, 14) +
      group(828, 116, balloon('#ffb322'), 0.8, -10) +
      star(337, 67, 17, gold, -13) +
      star(779, 35, 12, gold, 15) +
      draw(14, (i) => oval(60 + i * 86, 170 + 7 * Math.sin(i), 4, i % 2 ? white : gold)),
    1200,
    190,
  )
}
function logo() {
  let letters = 'わくわくゲームランド'
  let paint = [
    '#ff6263',
    '#ff9832',
    '#ff6263',
    '#ff9832',
    '#3e99ee',
    '#43bd9a',
    '#368eee',
    '#ff6888',
    '#ff9a24',
    '#45b76b',
  ]
  let layer = (stroke, width, dy) =>
    draw(10, (i) => {
      let x = i < 4 ? 135 + i * 61 : 47 + (i - 4) * 75,
        y = (i < 4 ? 71 : 158) + dy
      return `<text transform="rotate(${[-7, 4, -5, 6][i % 4]} ${x} ${y})" x="${x}" y="${y}" text-anchor="middle" fill="${paint[i]}" font-size="${i < 4 ? 63 : 80}" font-weight="1000" stroke="${stroke || paint[i]}" stroke-width="${width}" stroke-linejoin="round">${letters[i]}</text>`
    })
  return svg(
    layer('#4986bc', 22, 5) +
      layer(white, 22, 0) +
      layer('', 4, 0) +
      star(75, 55, 19, gold, -15) +
      star(375, 43, 15, gold, 13),
    470,
    190,
  )
}

// Individual sticker art and decorative scenery.
function tile(x, y, character, color, a = 0) {
  return group(
    x,
    y,
    path('M-20 -22H20V22H-20Z', color, color, 10) +
      `<text text-anchor="middle" y="14" fill="white" font-size="40" font-weight="bold">${character}</text>`,
    1,
    a,
  )
}
function pairCard(x, y, a) {
  return group(
    x,
    y,
    path('M-27 -36H27V36H-27Z', '#fff', white, 10) +
      path('M-23 -32H23V32H-23Z', '#86cef5', '#86cef5', 6) +
      group(0, 6, bunny(), 0.54),
    1,
    a,
  )
}
function globe() {
  return (
    oval(0, 0, 48, '#46a9ef') +
    path(
      'M-41 -25Q-22 -53 7 -46L2 -32L-10 -28L-13 -14L-26 -14L-26 3L-41 -12Z M24 -39L32 -25L21 -15L28 -2L41 -8L46 -13Q41 -30 24 -39M-17 12L-3 6L16 18L-6 43L-8 27L-18 22Z M33 10L42 19L28 29L22 22Z',
      '#83d566',
    ) +
    face(0, -3, 1.14)
  )
}
function apple() {
  return (
    path('M0 -31Q-49 -50 -40 1Q-31 48 0 36Q27 50 40 0Q49 -48 0 -31', red) +
    path('M0 -30Q-6 -43 3 -52', 'none', '#825343', 5) +
    path('M0 -34Q10 -57 33 -47Q30 -30 0 -34', '#55be62') +
    face(0, 3, 1.24) +
    oval(-23, -14, 5, '#fff9', 8)
  )
}
const blue = '#458ef1',
  leaf = '#52bf86'
scenes.push(
  path('M53 24H113V40H71V75H93V61H127V97H54V90M134 24H180V52H154V76H183V97H148', 'none', blue, 10) +
    group(73, 45, bunny(), 0.52) +
    star(177, 86, 14),
  group(
    112,
    56,
    oval(0, 0, 39, blue) +
      oval(0, 0, 31, '#e3faff') +
      path('M27 27L55 54', 'none', '#5965bf', 16) +
      group(0, -1, berry(), 0.56),
    1,
    -10,
  ),
  group(80, 65, apple(), 0.83, -10) + group(162, 65, apple(), 0.83, 10) + star(183, 31, 12),
  group(76, 74, bunny().replace(/#[0-9a-f]{3,6}/g, '#485377'), 0.76, -8) + group(163, 74, bunny(), 0.76, 10),
  path('M50 52H188L176 100H62Z', '#d49248') +
    group(80, 43, berry(), 0.62) +
    group(125, 50, apple(), 0.69) +
    group(158, 45, fish(), 0.63) +
    path('M49 58H190', 'none', '#ffc76a', 14) +
    face(120, 80),
  star(64, 61, 26) + oval(120, 61, 25, red) + star(176, 61, 26) + face(120, 62, 0.84),
  tile(68, 70, 1, red, -11) + tile(120, 47, 2, blue) + tile(171, 69, 3, leaf, 12),
  tile(68, 61, '＋', leaf, -8) + tile(120, 54, '−', blue, 6) + tile(172, 64, '×', red, 10),
  tile(68, 63, 'あ', red, -11) + tile(120, 47, 'い', leaf) + tile(172, 64, 'う', blue, 10),
  group(
    120,
    62,
    oval(0, 0, 50, red) +
      oval(0, 0, 42, white) +
      draw(12, (i) => group(0, 0, oval(0, -35, 2.5, '#6687b2'), 1, i * 30)) +
      path('M-17 -15L0 0L22 -21', 'none', blue, 6) +
      face(0, 15, 0.82),
  ),
  pairCard(88, 59, -14) + pairCard(150, 59, 12),
  draw(4, (i) =>
    group(
      60 + i * 40,
      60,
      oval(0, 0, 19, [red, blue, gold, leaf][i], 30) + face(0, 3, 0.64),
      1,
      i % 2 ? 8 : -8,
    ),
  ) + star(113, 20, 11),
  draw(9, (i) =>
    group(54 + i * 16, 92 - i * 7 - (i > 5 ? 16 : 0), path('M-7 -7H7V7H-7Z', i === 5 ? red : leaf, white, 2)),
  ) +
    group(79, 51, bunny(), 0.57) +
    star(169, 26, 15),
  group(122, 62, globe()) + star(68, 40, 17) + star(171, 77, 11),
  group(
    74,
    55,
    path('M0 -26V49', 'none', '#557da7', 5) + path('M2 -26H80V24H2Z', white) + oval(42, -1, 15, red),
    1,
    -14,
  ) +
    group(
      126,
      51,
      path('M0 -26V49', 'none', '#557da7', 5) +
        path('M2 -26H75V24H2Z', white) +
        path('M2 -26H26V24H2Z', blue) +
        path('M51 -26H75V24H51Z', red),
      1,
      14,
    ),
  tile(68, 65, 'A', blue, -11) + tile(120, 45, 'B', red) + tile(172, 66, 'C', leaf, 10),
  group(115, 66, apple(), 1.1, -7) + star(175, 38, 13),
  group(120, 74, bunny(), 1.05) +
    path('M69 73Q66 19 120 19Q174 19 171 73', 'none', '#5965bf', 9) +
    oval(73, 75, 13, '#7685ed', 22) +
    oval(167, 75, 13, '#7685ed', 22) +
    star(182, 28, 11),
)
function backdrop(mode) {
  let body =
    mode === 'ocean'
      ? draw(17, (i) => oval(18 + i * 23, 572, 26, i % 2 ? '#61c8ac' : '#469aa0', 22 + (i % 4) * 14)) +
        draw(11, (i) => oval(20 + i * 37, 80 + ((i * 127) % 400), 4 + (i % 6), '#ffffff59'))
      : mode === 'music'
        ? draw(14, (i) => group(24 + i * 27, 35 + ((i * 163) % 490), sparkle, 0.4 + (i % 4) * 0.23))
        : puff(67, 102, 1.55) +
          puff(296, 50, 1.35) +
          puff(236, 161, 0.8) +
          oval(286, 537, 208, '#a5e48b', mode === 'track' ? 132 : 45) +
          oval(72, 557, 210, '#8ed87d', mode === 'track' ? 129 : 40)
  return (
    '<div class="scenery">' +
    svg(body, 380, 560).replace('<svg ', '<svg preserveAspectRatio="none" ') +
    '</div>'
  )
}
