const fs = require('node:fs'),
  path = require('node:path')
const root = path.dirname(require.resolve('openmoji/package.json'))
const icons = Array.from(
  '🍓🎈🐹🐠🐇🎯🥁🧩🥕🔍👀🐾🧺🔺🔢🧮📖⏰🃏🎵🗾🏯🌏🔤🍎🎧⚽🧤🏓🎳🐬🎿🎨👾🌟🎹👗🎂🚀💎🏗🐸💡🚰🛒💰🌻♻🍳🚂🏅🦉🎓🐘🦋🏆🦄🐉👑',
)
if (new Set(icons).size !== 59) throw Error(icons.length)
fs.mkdirSync('stickers', { recursive: true })
for (let icon of icons) {
  let code = icon.codePointAt(0).toString(16).toUpperCase()
  let source = [code, code + '-FE0F']
    .map((k) => path.join(root, 'color/svg', k + '.svg'))
    .find((p) => fs.existsSync(p))
  if (!source) throw Error(icon)
  fs.copyFileSync(source, 'stickers/' + code + '.svg')
}
fs.copyFileSync(path.join(root, 'LICENSE.txt'), 'stickers/LICENSE.txt')
fs.writeFileSync(
  'stickers.js',
  '// OpenMoji 17.0.0 • CC BY-SA 4.0 • see stickers/LICENSE.txt\nconst decals=' +
    JSON.stringify(
      icons.map((icon) => './stickers/' + icon.codePointAt(0).toString(16).toUpperCase() + '.svg'),
    ) +
    '\n',
)
