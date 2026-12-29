/* StarkVision — jonli fon va qaytish tugmasi. Kutubxonasiz.
   Fon past oʻlchamda, kompyuterda sekundiga 24, telefonda 20, kuchsiz telefonda 12 kadr chiziladi; sahifa yashirinsa toʻxtaydi, qurilma sekin boʻlsa qotib turgan rasmga oʻtadi. */
(function () {
  'use strict';
  var D = document.documentElement, oq = function () { return D.getAttribute('data-theme') === 'light'; };
  /* ---------- 1. Qaytish ---------- */
  var home = document.body.dataset.page === 'home' || location.pathname === '/' || /\/index\.html$/.test(location.pathname);
  var T = { uz: 'Orqaga', ru: 'Назад', en: 'Back' };
  function orqaga() {
    if (window.QAYT && window.QAYT()) return;
    var r = document.referrer; try { r = r && new URL(r).origin === location.origin; } catch (e) { r = false; }
    if (r && history.length > 1) history.back(); else location.href = 'index.html';
  }
  var bar = document.querySelector('header .bar') || document.querySelector('header .wrap') || document.querySelector('header');
  if (!home && bar && !bar.querySelector('.qayt')) {
    var q = document.createElement('button'); q.type = 'button'; q.className = 'qayt';
    q.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span></span>';
    var nom = function () { var s = T[D.lang] || T.uz; q.lastChild.textContent = s; q.setAttribute('aria-label', s); };
    nom(); new MutationObserver(nom).observe(D, { attributes: true, attributeFilter: ['lang'] });
    q.onclick = orqaga; bar.insertBefore(q, bar.firstChild);
  }
  /* ---------- 2. Manzara: yulduz, togʻ, neon panjara (bir marta chiziladi) ---------- */
  var m = document.createElement('canvas'), f = document.createElement('canvas'); m.id = 'manz'; f.id = 'fon'; m.setAttribute('aria-hidden', 'true'); f.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(m, document.body.firstChild); document.body.insertBefore(f, m);
  var W = 0, H = 0, N = navigator, tel = matchMedia('(pointer:coarse)').matches;
  /* kuchsiz telefon: xotira yoki protsessor kam — past oʻlcham va sekundiga 12 kadr; juda kuchsizida fon qimirlamaydi */
  var kuchsiz = tel && ((N.deviceMemory || 8) <= 4 || (N.hardwareConcurrency || 8) <= 4), judaKuchsiz = tel && ((N.deviceMemory || 8) <= 2 || (N.hardwareConcurrency || 8) <= 2), QADAM = kuchsiz ? 83 : tel ? 50 : 40;
  function tasod(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function manzara() {
    var k = Math.min(kuchsiz ? 1 : 1.5, window.devicePixelRatio || 1), L = oq(), c = m.getContext('2d'), R = tasod(77), i, x;
    W = m.clientWidth; H = m.clientHeight; if (!W || !H) return;
    m.width = W * k; m.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
    if (!L) for (i = 0; i < 90; i++) { c.globalAlpha = .25 + R() * .7; c.fillStyle = '#DDF6FF'; x = R() < .12 ? 1.5 : .8; c.beginPath(); c.arc(R() * W, R() * H * .55, x, 0, 6.3); c.fill(); }
    c.globalAlpha = 1; var h0 = H * .74;
    function tog(b, a, fill, line) {
      var P = [], n = Math.ceil(W / 13) + 1, o = R() * 9;
      for (var j = 0; j <= n; j++) { var u = j * 13; P.push([u, b - a * (.5 + .32 * Math.sin(u * .0052 + o) + .2 * Math.sin(u * .013 + o * 2)) - R() * a * .11]); }
      c.beginPath(); c.moveTo(0, h0); P.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(W, h0); c.closePath(); c.fillStyle = fill; c.fill();
      if (line) { c.beginPath(); P.forEach(function (p, j) { j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.strokeStyle = line; c.lineWidth = 1.2; c.stroke(); }
    }
    tog(h0 - H * .05, H * .17, L ? '#B5D0E4' : '#0A1D38', L ? '#FFFFFF' : 'rgba(0,232,181,.35)');
    tog(h0, H * .13, L ? '#9DBDD6' : '#050F22', null);
    /* Suv: WebGL chizadi (yogʻdu aks etadi). WebGL boʻlmasa, oddiy toʻlqin chiziqlari. */
    if (!tayyor) {
      var g = c.createLinearGradient(0, h0, 0, H); g.addColorStop(0, L ? '#C9E0EF' : '#04162B'); g.addColorStop(1, L ? '#E4F1F8' : '#02050D'); c.fillStyle = g; c.fillRect(0, h0, W, H - h0);
      c.strokeStyle = L ? 'rgba(20,110,140,.22)' : 'rgba(56,225,255,.16)'; c.lineWidth = 1;
      for (i = 1; i < 26; i++) { x = h0 + (H - h0) * Math.pow(i / 26, 1.6); var bx = R() * W, ln = 18 + i * 5; c.beginPath(); c.moveTo(bx, x); c.quadraticCurveTo(bx + ln / 2, x - 3, bx + ln, x); c.stroke(); }
    }
    c.fillStyle = L ? '#0F9BB4' : '#00E8B5'; c.globalAlpha = L ? .35 : .3; c.fillRect(0, h0 - 1, W, 1.6); c.globalAlpha = 1;
  }
  /* ---------- 3. Shimol yogʻdusi (WebGL, past oʻlcham) ---------- */
  var g = null; try { g = f.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); } catch (e) {}
  var ut, ur, ul, tayyor = false;
  var FS = 'precision highp float;uniform vec2 r;uniform float t,L;float h(float n){return fract(sin(n*12.9898)*43758.5453);}' +
    'void main(){vec2 u=gl_FragCoord.xy/r;float q=r.x/r.y;float D=.26-u.y,S=step(0.,D),W=0.;if(S>0.){float P=D*430./(1.+D*7.)+1.6*sin(u.x*q*11.+D*30.);W=.62*sin(P)*cos(t*.9)+.38*sin(P*1.31+2.)*cos(t*.62+1.3);u.x+=W*(.004+D*.05);u.y=.26+D*2.5+W*.012;}float x=u.x*clamp(q,.75,2.);vec3 c=mix(vec3(.012,.07,.15),vec3(.008,.016,.04),smoothstep(.3,.95,u.y));vec3 o=mix(vec3(.93,.97,.99),vec3(.70,.85,.95),smoothstep(.3,1.,u.y));' +
    'for(int i=0;i<3;i++){float n=float(i),p=x*(1.25+n*.42)+n*2.7;float y=.60+n*.1+.075*sin(p*1.7+t*.13+n)+.045*sin(p*3.9-t*.19)+.016*sin(p*9.+t*.27);float d=u.y-y;' +
    'float e=.74+.26*sin(p*24.+2.6*sin(p*5.+t*.33));float a=smoothstep(-.04,.025,d)*exp(-max(d,0.)*(4.6-n*.6))*e*(.6+.4*sin(p*1.1-t*.1+n*1.9));' +
    'vec3 k=mix(vec3(.0,.93,.70),vec3(.60,.27,1.),clamp(d*4.6+.35*sin(p*1.3+n*2.),0.,1.));c+=k*a*(.40-n*.07);o=mix(o,mix(k,vec3(1.),.22),a*.6);}' +
    'for(int j=0;j<11;j++){float n=float(j)+1.;vec2 s=vec2(h(n)+.035*sin(t*.23+n*2.),fract(h(n+20.)+t*.006*(.4+h(n+40.)))*.66);vec2 d=(u-s)*vec2(q,1.);float b=exp(-dot(d,d)*(2600.+5200.*h(n+7.)))*(.45+.55*sin(t*.9+n*1.7));vec3 k=h(n+3.)<.5?vec3(0.,.95,.75):h(n+3.)<.82?vec3(.2,.8,1.):vec3(.85,.35,1.);c+=k*max(b,0.)*.35;o=mix(o,k*.8,max(b,0.)*.35);}' +
    'if(S>0.){float b=.5+.5*sin(u.x*q*46.+D*170.),g=smoothstep(.3,.95,W)*smoothstep(.45,1.,b);c=c*(.62+.14*W)*(1.-D*.9)+vec3(.0,.022,.05)+vec3(.12,.75,.78)*g*(.09+D*.4);o=mix(o,vec3(.55,.76,.89),.45+.15*W)+g*.18;}gl_FragColor=vec4(mix(c,o,L),1.);}';
  function sozla() {
    if (!g) { f.style.display = 'none'; return; }
    function sh(t, s) { var x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }
    var p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { g = null; f.style.display = 'none'; return; }
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    var a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    ut = g.getUniformLocation(p, 't'); ur = g.getUniformLocation(p, 'r'); ul = g.getUniformLocation(p, 'L'); tayyor = true;
  }
  function olcham() { if (!tayyor) return; var k = Math.min(1, (kuchsiz ? 220 : 390) / Math.max(W, 1), (kuchsiz ? 420 : 720) / Math.max(H, 1)); f.width = Math.max(2, W * k | 0); f.height = Math.max(2, H * k | 0); g.viewport(0, 0, f.width, f.height); }
  function chiz(s) { if (!tayyor) return; g.uniform1f(ut, s % 3000 + 40); g.uniform2f(ur, f.width, f.height); g.uniform1f(ul, oq() ? 1 : 0); g.drawArrays(g.TRIANGLES, 0, 3); }
  var sokin = matchMedia('(prefers-reduced-motion: reduce)').matches || judaKuchsiz || !!(navigator.connection && navigator.connection.saveData);
  var id = 0, old = 0, ich = 0, son = 0, jami = 0;
  function kadr(v) {
    id = 0; if (document.hidden || sokin) return;
    if (old) { var d = v - old; if (son < 90 && d < 400) { son++; jami += d; if (son === 90 && jami / 90 > 30) { sokin = true; D.dataset.fon = 'sokin'; return; } } }
    old = v; if (v - ich >= QADAM) { ich = v; chiz(v / 1000); }
    if (son < 90) id = requestAnimationFrame(kadr); else id = setTimeout(function () { id = requestAnimationFrame(kadr); }, QADAM - 6); /* tezlik oʻlchangach, bekorga kadr soʻralmaydi */
  }
  function yur() { old = 0; if (!id && !sokin && tayyor) id = requestAnimationFrame(kadr); }
  function hammasi() { manzara(); olcham(); chiz(performance.now() / 1000); }
  sozla(); hammasi();
  var eni = innerWidth, tr = 0; addEventListener('resize', function () { if (innerWidth === eni && Math.abs(m.clientHeight - H) < 2) return; eni = innerWidth; clearTimeout(tr); tr = setTimeout(hammasi, 120); });
  new MutationObserver(hammasi).observe(D, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', yur);
  /* Ekranda koʻrinmayotgan harakatlar toʻxtab turadi */
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { e.forEach(function (x) { x.target.classList.toggle('tin', !x.isIntersecting); }); }); Array.prototype.forEach.call(document.querySelectorAll('.uch,#links,#statsBox,.stage'), function (x) { io.observe(x); }); }
  f.addEventListener('webglcontextlost', function (e) { e.preventDefault(); tayyor = false; f.style.display = 'none'; });
  if (document.readyState === 'complete') yur(); else addEventListener('load', function () { setTimeout(yur, 200); });
})();
/* Sahifa ostida almashib turadigan hikmatlar (xalq maqollari) */
(function(){
  var AL_SOZ={uz:['Bilim — tuganmas xazina.','Harakatda — barakat.','Oʻqigan oʻzar, oʻqimagan toʻzar.','Yetti oʻlchab, bir kes.','Sabrning tagi — sariq oltin.','Ilm olishning erta-kechi yoʻq.'],
    ru:['Ученье — свет, а неученье — тьма.','Семь раз отмерь, один отрежь.','Повторенье — мать ученья.','Терпенье и труд всё перетрут.'],
    en:['Knowledge is power.','Practice makes perfect.','Measure twice, cut once.','It is never too late to learn.']};
  var p=document.getElementById('soz');if(!p)return;var i=Math.floor(Date.now()/864e5);
  function yoz(){var a=AL_SOZ[document.documentElement.lang]||AL_SOZ.uz;p.textContent=a[i%a.length];}
  yoz();new MutationObserver(yoz).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  setInterval(function(){if(document.hidden)return;p.classList.add('ket');setTimeout(function(){i++;yoz();p.classList.remove('ket');},600);},6000);
})();
/* Natijalar shu qurilmada saqlanadi, internetsiz ham */
window.natija=function(bolim,nom,togri,jami){
  try{var a=JSON.parse(localStorage.getItem('natijalar')||'[]');a.unshift({b:bolim,n:String(nom||''),t:togri,j:jami,v:Date.now()});localStorage.setItem('natijalar',JSON.stringify(a.slice(0,300)));}catch(e){}
};

/* Boʻlimlar yengil paydo boʻladi: har sahifada faqat birinchi kirishda, qaytganda darhol koʻrinadi */
(function(){
  var K='kordi:'+location.pathname.replace(/index\.html$/,'');
  try{if(sessionStorage.getItem(K))return;sessionStorage.setItem(K,'1');}catch(e){return;}
  if(!document.body.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelectorAll('.blg>.bl,.tcard,.modes>.mode,.cats>.cat,.tile').forEach(function(el,n){if(n<8)el.animate([{opacity:0},{opacity:1}],{duration:260,delay:n*35,easing:'ease-out',fill:'backwards'});});
})();

/* Texnik xato haqida egasining Telegram botiga xabar: faqat xato matni va sahifa nomi ketadi */
(function(){if(window.__xb||!/(^|\.)starkvision\.uz$/.test(location.hostname))return;window.__xb=1;var n=0,T=/^(Script error|ResizeObserver|AbortError|TypeError: (Failed to fetch|Load failed|NetworkError|cancelled))/;
function y(m){m=String(m||'').replace(/"[^"]*"/g,'"…"');if(!m||T.test(m)||navigator.onLine===false||n++>2)return;fetch('https://alisher-jarayon.abdurahimovalishera.workers.dev/texnik',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({m:m.slice(0,300),p:location.pathname})}).catch(function(){});}
addEventListener('error',function(e){var t=e.target;if(t&&t!==window&&(t.src||t.href)){var u=String(t.src||t.href);if(u.indexOf(location.origin)===0)y('Fayl ochilmadi: '+u.slice(location.origin.length));}else if(!e.filename||e.filename.indexOf(location.origin)===0)y(e.message+' ('+String(e.filename||'').split('/').pop()+':'+e.lineno+')');},true);
addEventListener('unhandledrejection',function(e){var r=e.reason;y(r&&r.name?r.name+': '+r.message:r);});})();

/* Sayt Telegram botdan (/toxtat) vaqtincha toʻxtatilgan boʻlsa, sahifa ustini yopadi. Javob kelmasa sayt ochiq qoladi */
(function(){if(window.__xt||!/(^|\.)starkvision\.uz$/.test(location.hostname)||/boshqaruv/.test(location.pathname))return;window.__xt=1;
fetch('https://alisher-jarayon.abdurahimovalishera.workers.dev/sayt').then(function(r){return r.json();}).then(function(d){if(!d.toxtagan)return;var B=document.body,b=document.createElement('div');b.id='toxtagan';b.setAttribute('role','alert');b.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center;background:#07172b;color:#eaf4ff;font:16px/1.5 Onest,system-ui,sans-serif';
[['StarkVision','font-weight:700;color:#38e1ff'],['Sayt vaqtincha toʻxtatilgan','font-size:26px;font-weight:700;line-height:1.25'],['Tez orada qayta ochiladi.',''],['Сайт временно приостановлен · The site is temporarily paused','font-size:14px;color:#a9c4da'],['StarkVisionUz@gmail.com','font-size:14px;color:#a9c4da']].forEach(function(x){var p=document.createElement('div');p.textContent=x[0];p.style.cssText=x[1];b.appendChild(p);});
[].forEach.call(B.children,function(x){x.inert=true;});document.documentElement.style.overflow='hidden';B.appendChild(b);}).catch(function(){});})();

/* Tashrif: rozilik boʻlmasa faqat sahifa ochilgani sanaladi; rozilik boʻlsa tasodifiy mehmon raqami bilan. Tibbiy yordamda raqam hech qachon yuborilmaydi */
(function(){if(window.__xv||!/(^|\.)starkvision\.uz$/.test(location.hostname)||/boshqaruv/.test(location.pathname)||navigator.webdriver&&!window.__sinov)return;window.__xv=1;var k='',r='';
try{if(localStorage.getItem('consent')==='all'&&localStorage.getItem('roz2')==='1'){k=localStorage.getItem('mehmon');if(!/^[0-9a-f]{8}$/.test(k||'')){k=[].map.call(crypto.getRandomValues(new Uint8Array(4)),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');localStorage.setItem('mehmon',k);}}else localStorage.removeItem('mehmon');}catch(e){k='';}
try{var u=new URL(document.referrer);if(u.hostname!==location.hostname)r=u.hostname;}catch(e){}
if(/soglik/.test(location.pathname))k=r='';
fetch('https://alisher-jarayon.abdurahimovalishera.workers.dev/tashrif',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({p:location.pathname,k:k,r:k?r:''})}).catch(function(){});})();
