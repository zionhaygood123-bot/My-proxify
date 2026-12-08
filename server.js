// Z-prox: web proxy with a Christmas dashboard. Requires Node 18+. No dependencies.
const http = require('http');
const dns = require('dns').promises;
const net = require('net');

const PORT = process.env.PORT || 3000;

// ---------- Dashboard page ----------
// Edit the LINKS list below to change what shows up in each tab.
const HOME = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Z-prox</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;height:100vh;overflow:hidden;font-family:system-ui,sans-serif;color:#eee;
    background:radial-gradient(ellipse at 50% 0%,#1d2b4f 0%,#0b1226 55%,#05070f 100%)}
  .snow{position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden}
  .flake{position:absolute;top:-10px;color:#fff;opacity:.8;animation:fall linear infinite}
  @keyframes fall{to{transform:translateY(110vh) translateX(40px)}}
  .lights{position:fixed;bottom:0;left:0;right:0;height:10px;z-index:3;
    background:repeating-linear-gradient(90deg,#e33 0 20px,#fb3 20px 40px,#3c5 40px 60px,#4af 60px 80px);
    animation:blink 1.6s infinite alternate;opacity:.9}
  @keyframes blink{from{opacity:.4}to{opacity:1}}
  #clock{position:fixed;top:14px;left:18px;font-size:14px;font-weight:600;z-index:2}
  nav{position:fixed;left:18px;top:60px;bottom:30px;width:190px;z-index:2;padding:12px;border-radius:18px;
    background:rgba(20,25,45,.75);border:1px solid #3a3f5c;backdrop-filter:blur(8px);display:flex;flex-direction:column;gap:4px}
  nav button{display:flex;gap:10px;align-items:center;background:none;border:0;color:#ddd;font-size:15px;
    padding:11px 12px;border-radius:10px;cursor:pointer;text-align:left}
  nav button:hover{background:rgba(255,255,255,.08)}
  nav button.on{background:rgba(255,170,40,.2);color:#ffb52e;font-weight:700}
  nav .logo{font-weight:800;font-size:18px;padding:6px 12px 12px;border-bottom:1px solid #3a3f5c;margin-bottom:6px}
  main{position:fixed;left:230px;right:18px;top:18px;bottom:30px;z-index:1}
  .view{display:none;height:100%}.view.on{display:block}
  #v-home{text-align:center;padding-top:14vh}
  .tree{font-size:80px;filter:drop-shadow(0 0 18px #3c5)}
  h1{font-size:64px;letter-spacing:8px;margin:10px 0 4px;font-weight:300}
  h1 b{color:#ffb52e;font-weight:300}
  .sub{color:#9aa;letter-spacing:3px;margin-bottom:30px}
  .bar{display:flex;gap:8px;max-width:560px;margin:0 auto}
  .bar input{flex:1;padding:14px 18px;border-radius:30px;border:1px solid #3a3f5c;background:rgba(20,25,45,.85);color:#fff;font-size:16px;outline:none}
  .bar input:focus{border-color:#ffb52e}
  .bar button{padding:0 22px;border-radius:30px;border:0;background:#ffb52e;color:#222;font-weight:700;cursor:pointer}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px;padding:50px 20px 20px}
  .grid h2{grid-column:1/-1;margin:0 0 4px;font-weight:600}
  .tile{padding:22px 14px;border-radius:14px;background:rgba(20,25,45,.8);border:1px solid #3a3f5c;cursor:pointer;text-align:center;font-weight:600}
  .tile:hover{border-color:#ffb52e;transform:translateY(-2px)}
  .empty{grid-column:1/-1;color:#889}
  #v-browse{display:none;flex-direction:column;gap:10px}
  #v-browse.on{display:flex}
  #frame{flex:1;width:100%;border:1px solid #3a3f5c;border-radius:14px;background:#fff}
</style></head><body>
<div class="snow" id="snow"></div>
<div class="lights"></div>
<div id="clock"></div>
<nav>
  <div class="logo">🎄 Z-prox</div>
  <button data-v="home" class="on">🏠 Home</button>
  <button data-v="play">🎮 Play</button>
  <button data-v="apps">🧩 Apps</button>
  <button data-v="chat">💬 Chat</button>
  <button data-v="ai">🤖 AI</button>
  <button data-v="listen">🎧 Listen</button>
  <button data-v="watch">🎬 Watch</button>
  <button data-v="browse">🌐 Browse</button>
</nav>
<main>
  <div class="view on" id="v-home">
    <div class="tree">🎄</div>
    <h1>z<b>-prox</b></h1>
    <div class="sub">merry christmas</div>
    <div class="bar"><input id="homeq" placeholder="Search or enter a URL"><button id="homego">Go</button></div>
  </div>
  <div class="view" id="v-play"><div class="grid" id="g-play"></div></div>
  <div class="view" id="v-apps"><div class="grid" id="g-apps"></div></div>
  <div class="view" id="v-chat"><div class="grid" id="g-chat"></div></div>
  <div class="view" id="v-ai"><div class="grid" id="g-ai"></div></div>
  <div class="view" id="v-listen"><div class="grid" id="g-listen"></div></div>
  <div class="view" id="v-watch"><div class="grid" id="g-watch"></div></div>
  <div class="view" id="v-browse">
    <div class="bar" style="max-width:none;width:100%"><input id="brq" placeholder="Search or enter a URL"><button id="brgo">Go</button></div>
    <iframe id="frame"></iframe>
  </div>
</main>
<script>
// ---- Edit these to change the tiles in each tab: ['Name','https://site.com'] ----
var LINKS = {
  play:   [['Poki','https://poki.com'],['CrazyGames','https://www.crazygames.com']],
  apps:   [['Wikipedia','https://www.wikipedia.org'],['DuckDuckGo','https://html.duckduckgo.com/html/'],['Internet Archive','https://archive.org']],
  chat:   [['Old Reddit','https://old.reddit.com']],
  ai:     [],
  listen: [['Archive Audio','https://archive.org/details/audio']],
  watch:  [['Internet Archive Video','https://archive.org/details/movies']]
};

function show(v){
  document.querySelectorAll('.view').forEach(function(e){e.classList.remove('on')});
  document.getElementById('v-'+v).classList.add('on');
  document.querySelectorAll('nav button').forEach(function(b){b.classList.toggle('on',b.dataset.v===v)});
}
function openUrl(u){
  show('browse');
  document.getElementById('frame').src='/p?url='+encodeURIComponent(u);
  document.getElementById('brq').value=u;
}
function go(q){
  q=q.trim(); if(!q) return;
  var u;
  if(q.indexOf('http://')===0||q.indexOf('https://')===0) u=q;
  else if(q.indexOf(' ')<0 && q.indexOf('.')>0) u='https://'+q;
  else u='https://html.duckduckgo.com/html/?q='+encodeURIComponent(q);
  openUrl(u);
}
document.querySelectorAll('nav button').forEach(function(b){b.onclick=function(){show(b.dataset.v)}});
document.getElementById('homego').onclick=function(){go(document.getElementById('homeq').value)};
document.getElementById('brgo').onclick=function(){go(document.getElementById('brq').value)};
['homeq','brq'].forEach(function(id){
  document.getElementById(id).onkeydown=function(e){if(e.key==='Enter') go(this.value)};
});
Object.keys(LINKS).forEach(function(k){
  var g=document.getElementById('g-'+k);
  if(!LINKS[k].length){g.innerHTML='<div class="empty">Nothing here yet. Add links in server.js.</div>';return;}
  LINKS[k].forEach(function(l){
    var d=document.createElement('div'); d.className='tile'; d.textContent=l[0];
    d.onclick=function(){openUrl(l[1])}; g.appendChild(d);
  });
});
setInterval(function(){document.getElementById('clock').textContent=new Date().toLocaleTimeString()},1000);
var s=document.getElementById('snow');
for(var i=0;i<45;i++){
  var f=document.createElement('div'); f.className='flake'; f.textContent='❄';
  f.style.left=Math.random()*100+'vw'; f.style.fontSize=(8+Math.random()*14)+'px';
  f.style.animationDuration=(8+Math.random()*12)+'s'; f.style.animationDelay=(-Math.random()*15)+'s';
  s.appendChild(f);
}
</script>
</body></html>`;

// ---------- Safety: block private/internal addresses (SSRF protection) ----------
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
    // GET forms (like search boxes): keep the real target in a hidden field
    .replace(/<form\b([^>]*)>/gi, (m, attrs) => {
      const am = attrs.match(/\saction\s*=\s*(["'])(.*?)\1/i);
      const act = am ? am[2].replace(/&amp;/g, '&') : '';
      let abs;
      try { abs = new URL(act || pageUrl, pageUrl).href; } catch { return m; }
      const clean = attrs
        .replace(/\saction\s*=\s*(["'])(.*?)\1/i, '')
        .replace(/\smethod\s*=\s*(["'])(.*?)\1/i, '');
      return '<form' + clean + ' action="/p" method="get"><input type="hidden" name="__u" value="' +
        abs.replace(/"/g, '&quot;') + '">';
    })
    .replace(/(\s(?:href|src|poster)\s*=\s*)(["'])(.*?)\2/gi, (m, attr, q, val) => {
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
    try {
      const formTarget = reqUrl.searchParams.get('__u');
      if (formTarget) {
        target = new URL(formTarget);
        for (const [k, v] of reqUrl.searchParams) {
          if (k !== '__u' && k !== 'url') target.searchParams.set(k, v);
        }
      } else {
        target = new URL(reqUrl.searchParams.get('url'));
      }
    } catch { res.writeHead(400); return res.end('Bad URL'); }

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

      if (upstream.status >= 300 && upstream.status < 400 && upstream.headers.get('location')) {
        const next = new URL(upstream.headers.get('location'), target).href;
        res.writeHead(302, { location: proxify(next) });
        return res.end();
      }

      const type = upstream.headers.get('content-type') || 'application/octet-stream';
      const buf = Buffer.from(await upstream.arrayBuffer());
      const headers = { 'content-type': type };

      if (type.includes('text/html')) {
        res.writeHead(upstream.status, headers);
        return res.end(rewriteHTML(buf.toString('utf8'), target.href));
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

server.listen(PORT, () => console.log('Z-prox running on http://localhost:' + PORT));
