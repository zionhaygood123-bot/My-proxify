// Minimal web proxy. Requires Node 18+. No dependencies.
// Run:  node server.js   then open http://localhost:3000

const http = require('http');
const dns = require('dns').promises;
const net = require('net');

const PORT = process.env.PORT || 3000;

const HOME = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Proxy</title>
<style>
  body{font-family:system-ui,sans-serif;background:#111;color:#eee;display:grid;place-items:center;min-height:100vh;margin:0}
  main{width:min(520px,90vw);text-align:center}
  input{width:100%;padding:14px;border-radius:10px;border:1px solid #444;background:#1c1c1c;color:#eee;font-size:16px;box-sizing:border-box}
  button{margin-top:12px;padding:12px 28px;border:0;border-radius:10px;background:#4f8cff;color:#fff;font-size:16px;cursor:pointer}
  small{color:#888;display:block;margin-top:18px}
</style></head><body><main>
<h1>Web Proxy</h1>
<form action="/go" method="get">
  <input name="q" placeholder="Enter a URL, e.g. example.com" autofocus>
  <button>Go</button>
</form>
<small>Simple sites work best. Don't enter passwords here.</small>
</main></body></html>`;

// --- Safety: block requests to private/internal addresses (SSRF protection) ---
function isPrivateIP(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127);
  }
  const l = ip.toLowerCase();
  return l === '::1' || l === '::' || l.startsWith('fc') || l.startsWith('fd') ||
    l.startsWith('fe80') || l.startsWith('::ffff:');
}

async function isSafe(u) {
  if (!['http:', 'https:'].includes(u.protocol)) return false;
  try {
    const addrs = await dns.lookup(u.hostname, { all: true });
    return addrs.length > 0 && addrs.every(a => !isPrivateIP(a.address));
  } catch { return false; }
}

const proxify = (abs) => '/p?url=' + encodeURIComponent(abs);

function rewriteHTML(html, pageUrl) {
  return html
    .replace(/<meta[^>]+http-equiv=["']?content-security-policy["']?[^>]*>/gi, '')
    .replace(/(\s(?:href|src|action|poster)\s*=\s*)(["'])(.*?)\2/gi, (m, attr, q, val) => {
      const v = val.replace(/&amp;/g, '&').trim();
      if (!v || /^(#|javascript:|data:|mailto:|tel:|blob:)/i.test(v)) return m;
      try { return attr + q + proxify(new URL(v, pageUrl).href) + q; }
      catch { return m; }
    });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, 'http://localhost');

  if (reqUrl.pathname === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(HOME);
  }

  if (reqUrl.pathname === '/go') {
    let q = (reqUrl.searchParams.get('q') || '').trim();
    if (!q) { res.writeHead(302, { location: '/' }); return res.end(); }
    if (!/^https?:\/\//i.test(q)) q = 'https://' + q;
    res.writeHead(302, { location: proxify(q) });
    return res.end();
  }

  if (reqUrl.pathname === '/p') {
    let target;
    try { target = new URL(reqUrl.searchParams.get('url')); }
    catch { res.writeHead(400); return res.end('Bad URL'); }

    if (!(await isSafe(target))) { res.writeHead(403); return res.end('Blocked'); }

    try {
      const upstream = await fetch(target, {
        redirect: 'manual',
        headers: {
          'user-agent': req.headers['user-agent'] || 'Mozilla/5.0',
          'accept': req.headers['accept'] || '*/*',
          'accept-language': req.headers['accept-language'] || 'en-US,en;q=0.9'
        },
        signal: AbortSignal.timeout(15000)
      });

      // Follow redirects through the proxy
      if (upstream.status >= 300 && upstream.status < 400 && upstream.headers.get('location')) {
        const next = new URL(upstream.headers.get('location'), target).href;
        res.writeHead(302, { location: proxify(next) });
        return res.end();
      }

      const type = upstream.headers.get('content-type') || 'application/octet-stream';
      const buf = Buffer.from(await upstream.arrayBuffer());
      const headers = { 'content-type': type };

      if (type.includes('text/html')) {
        const out = rewriteHTML(buf.toString('utf8'), target.href);
        res.writeHead(upstream.status, headers);
        return res.end(out);
      }
      res.writeHead(upstream.status, headers);
      return res.end(buf);
    } catch (e) {
      res.writeHead(502, { 'content-type': 'text/plain' });
      return res.end('Could not load that page: ' + e.message);
    }
  }

  res.writeHead(404); res.end('Not found');
});

server.listen(PORT, () => console.log('Proxy running on http://localhost:' + PORT));
