// Built-in games (served from your own site, so nothing can block them)
const GH = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:16px;background:#0b1226;color:#eee;font-family:system-ui,sans-serif;text-align:center}canvas{background:#0f1a36;border:2px solid #3a3f5c;border-radius:10px;max-width:100%}button{padding:10px 18px;border:0;border-radius:10px;background:#ffb52e;color:#222;font-weight:700;cursor:pointer;font-size:15px;margin:4px}.t{font-size:20px;margin:8px 0}</style>';

export const GAME_PAGES = {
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
