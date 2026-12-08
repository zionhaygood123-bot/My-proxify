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
var GAMES=[['🐍 Snake','/games/snake'],['🔢 2048','/games/2048'],['⭕ Tic-Tac-Toe','/games/tictactoe'],['🎁 Gift Clicker','/games/clicker']];
GAMES.forEach(function(l){
  var d=document.createElement('div'); d.className='tile'; d.textContent=l[0];
  d.onclick=function(){show('browse');document.getElementById('frame').src=l[1];document.getElementById('brq').value='';};
  document.getElementById('g-play').appendChild(d);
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

// ---------- Built-in games (served from your own site, so nothing can block them) ----------
const GH = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:16px;background:#0b1226;color:#eee;font-family:system-ui,sans-serif;text-align:center}canvas{background:#0f1a36;border:2px solid #3a3f5c;border-radius:10px;max-width:100%}button{padding:10px 18px;border:0;border-radius:10px;background:#ffb52e;color:#222;font-weight:700;cursor:pointer;font-size:15px;margin:4px}.t{font-size:20px;margin:8px 0}</style>';

const GAME_PAGES = {
snake: GH + `<h2>🐍 Snake</h2><div class="t" id="sc"></div><canvas id="c" width="400" height="400"></canvas><p>Arrow keys or WASD. Click the game first. Space restarts.</p><script>
var g=document.getElementById('c').getContext('2d'),U=20,N=20,s,d,nd,f,score,over;
function place(){do{f={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}while(s.some(function(p){return p.x==f.x&&p.y==f.y}));}
function init(){s=[{x:10,y:10}];d={x:1,y:0};nd=d;score=0;over=false;place();}
function draw(){g.fillStyle='#0f1a36';g.fillRect(0,0,400,400);g.fillStyle='#e33';g.fillRect(f.x*U+2,f.y*U+2,16,16);g.fillStyle='#3c5';s.forEach(function(p){g.fillRect(p.x*U+1,p.y*U+1,18,18)});document.getElementById('sc').textContent='Score: '+score+(over?' - Game over (press Space)':'');}
function step(){if(over)return;d=nd;var h={x:s[0].x+d.x,y:s[0].y+d.y};
 if(h.x<0||h.y<0||h.x>=N||h.y>=N||s.some(function(p){return p.x==h.x&&p.y==h.y})){over=true;draw();return;}
 s.unshift(h);if(h.x==f.x&&h.y==f.y){score++;place();}else s.pop();draw();}
document.onkeydown=function(e){var M={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};var m=M[e.key];
 if(m){e.preventDefault();if(!(m[0]==-d.x&&m[1]==-d.y))nd={x:m[0],y:m[1]};}
 if(e.key==' '){e.preventDefault();if(over){init();draw();}}};
init();draw();setInterval(step,110);
</script>`,

'2048': GH + `<h2>🔢 2048</h2><div class="t">Score: <span id="sc">0</span></div><div id="bd" style="display:grid;grid-template-columns:repeat(4,80px);gap:8px;justify-content:center;margin:12px auto;padding:8px;background:#1a2547;border-radius:12px;width:max-content"></div><button onclick="init()">Restart</button><p>Arrow keys to slide. Click the game first.</p><script>
var b,score,P={0:'#26335a',2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e'};
function add(){var e=[];b.forEach(function(v,i){if(!v)e.push(i)});if(e.length)b[e[Math.floor(Math.random()*e.length)]]=Math.random()<0.9?2:4;}
function init(){b=[];for(var i=0;i<16;i++)b.push(0);score=0;add();add();render();}
function render(){var bd=document.getElementById('bd');bd.innerHTML='';
 b.forEach(function(v){var c=document.createElement('div');c.style.cssText='height:80px;line-height:80px;border-radius:8px;font-weight:800;font-size:26px;background:'+(P[v]||'#3c3c3c')+';color:'+(v<=4?'#333':'#fff');c.textContent=v||'';bd.appendChild(c);});
 document.getElementById('sc').textContent=score;}
function slide(line){var a=line.filter(Boolean),o=[];for(var i=0;i<a.length;i++){if(a[i]==a[i+1]){o.push(a[i]*2);score+=a[i]*2;i++;}else o.push(a[i]);}while(o.length<4)o.push(0);return o;}
function move(dir){var nb=b.slice(),moved=false;
 for(var i=0;i<4;i++){var idx=[];for(var j=0;j<4;j++)idx.push(dir<2?i*4+j:j*4+i);if(dir%2==1)idx.reverse();
  var out=slide(idx.map(function(k){return b[k]}));idx.forEach(function(k,n){if(nb[k]!==out[n])moved=true;nb[k]=out[n];});}
 if(moved){b=nb;add();render();}}
document.onkeydown=function(e){var D={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3};if(e.key in D){e.preventDefault();move(D[e.key]);}};
init();
</script>`,

tictactoe: GH + `<h2>⭕ Tic-Tac-Toe</h2><div class="t" id="msg">You are X. Your move!</div><div id="bd" style="display:grid;grid-template-columns:repeat(3,90px);gap:6px;justify-content:center;margin:12px auto;width:max-content"></div><button onclick="init()">New game</button><script>
var B,done,L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function win(p){return L.some(function(l){return l.every(function(i){return B[i]==p})})}
function find(p){for(var k=0;k<L.length;k++){var l=L[k],c=0,e=-1;l.forEach(function(i){if(B[i]==p)c++;else if(!B[i])e=i;});if(c==2&&e>=0)return e;}return -1;}
function full(){return B.every(function(v){return v})}
function render(){var bd=document.getElementById('bd');bd.innerHTML='';
 B.forEach(function(v,i){var c=document.createElement('button');c.style.cssText='width:90px;height:90px;font-size:44px;margin:0;background:#1a2547;color:'+(v=='X'?'#ffb52e':'#4af');c.textContent=v;c.onclick=function(){play(i)};bd.appendChild(c);});}
function end(){var m=document.getElementById('msg');if(win('X')){m.textContent='You win! 🎉';done=true;}else if(win('O')){m.textContent='Computer wins!';done=true;}else if(full()){m.textContent='Draw!';done=true;}}
function play(i){if(B[i]||done)return;B[i]='X';end();
 if(!done){var m=find('O');if(m<0)m=find('X');if(m<0&&!B[4])m=4;
  if(m<0){var e=[];B.forEach(function(v,k){if(!v)e.push(k)});m=e[Math.floor(Math.random()*e.length)];}
  B[m]='O';end();}
 render();}
function init(){B=[0,0,0,0,0,0,0,0,0].map(function(){return null});done=false;document.getElementById('msg').textContent='You are X. Your move!';render();}
init();
</script>`,

clicker: GH + `<h2>🎁 Gift Clicker</h2><div class="t"><span id="g">0</span> gifts</div><div>per click: <span id="pc">1</span> | per second: <span id="ps">0</span></div><div><button id="big" style="font-size:70px;padding:20px 34px;margin:16px">🎁</button></div><div><button id="u1"></button><button id="u2"></button></div><script>
var g=0,pc=1,ps=0,c1=10,c2=50;
function r(){document.getElementById('g').textContent=Math.floor(g);document.getElementById('pc').textContent=pc;document.getElementById('ps').textContent=ps;
 document.getElementById('u1').textContent='+1 per click ('+c1+')';document.getElementById('u2').textContent='🧝 Elf: +1 per sec ('+c2+')';}
document.getElementById('big').onclick=function(){g+=pc;r();};
document.getElementById('u1').onclick=function(){if(g>=c1){g-=c1;pc++;c1=Math.ceil(c1*1.5);r();}};
document.getElementById('u2').onclick=function(){if(g>=c2){g-=c2;ps++;c2=Math.ceil(c2*1.4);r();}};
setInterval(function(){g+=ps;r();},1000);r();
</script>`
};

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

  if (reqUrl.pathname.startsWith('/games/')) {
    const page = GAME_PAGES[reqUrl.pathname.slice(7)];
    if (!page) { res.writeHead(404); return res.end('No such game'); }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(page);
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
