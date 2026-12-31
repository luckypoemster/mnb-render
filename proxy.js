// Host-based router: api-mnb.* -> Laravel (nginx :8000), else Next frontend (:3254).
const http = require('http');

function forward(port, req, res) {
  const headers = { ...req.headers, host: `127.0.0.1:${port}` };
  const upstream = http.request(
    { host: '127.0.0.1', port, path: req.url, method: req.method, headers },
    (up) => { res.writeHead(up.statusCode, up.headers); up.pipe(res); }
  );
  upstream.on('error', () => { res.writeHead(502); res.end('upstream unavailable'); });
  req.pipe(upstream);
}

http.createServer((req, res) => {
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').split(':')[0];
  if (host.startsWith('api-mnb.')) return forward(8000, req, res);
  return forward(3254, req, res);
}).listen(process.env.PORT || 10000, () => console.log('mnb proxy listening'));
