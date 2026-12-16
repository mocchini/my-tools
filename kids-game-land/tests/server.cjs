const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path')
http
  .createServer((req, res) => {
    let name = req.url.split('?')[0].replace(/^\/my-tools\/kids-game-land\//, '') || 'index.html'
    if (!/^(?:stickers\/)?[\w.-]+\.(svg|png|js|html|css|webmanifest)$/.test(name)) {
      res.writeHead(404)
      return res.end()
    }
    fs.readFile(path.join(__dirname, '..', name), (err, data) => {
      res.writeHead(err ? 404 : 200, {
        'Content-Type': {
          svg: 'image/svg+xml',
          png: 'image/png',
          js: 'text/javascript',
          html: 'text/html',
          css: 'text/css',
          webmanifest: 'application/manifest+json',
        }[name.split('.').pop()],
      })
      res.end(data)
    })
  })
  .listen(4189, '127.0.0.1')
