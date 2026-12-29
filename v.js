/* StarkVision — vositalar uchun umumiy yordamchilar.
   AI — rezyume matnini yaxshilash (Worker'ga GEMINI_KEY qoʻyilgach true qilinadi).
   PROC_API — «Jarayonlar boti» Worker manzili. Boʻsh boʻlsa xato xabari pochta orqali yuboriladi. */
(function () {
  'use strict';
  var V = window.V = { PROC_API: 'https://alisher-jarayon.abdurahimovalishera.workers.dev', AI: false, SITE: 'https://starkvision.uz/', MAIL: 'StarkVisionUz@gmail.com' };
  var framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
  V.$ = function (s, r) { return (r || document).querySelector(s); };
  V.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  V.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  V.get = function (k, d) { try { var v = localStorage.getItem('v_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  V.set = function (k, v) { try { localStorage.setItem('v_' + k, JSON.stringify(v)); } catch (e) {} };
  V.sp = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0'); };
  V.today = function (d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  V.OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  V.HAFTA = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];

  var tt;
  V.toast = function (m) {
    var t = document.getElementById('v-toast');
    if (!t) { t = document.createElement('div'); t.id = 'v-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = m; requestAnimationFrame(function () { t.classList.add('on'); });
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2600);
  };
  V.copy = function (s) {
    function old() {
      var a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove();
      V.toast(ok ? 'Nusxalandi' : 'Nusxa olinmadi, matnni qoʻlda belgilang');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(function () { V.toast('Nusxalandi'); }, old); else old();
  };
  V.dialog = function (html) {
    var d = document.createElement('dialog'); d.className = 'v'; d.innerHTML = html; document.body.appendChild(d);
    d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-x]')) d.close(); });
    d.showModal(); return d;
  };
  V.save = function (blob, name) {
    var u = URL.createObjectURL(blob);
    if (framed) {
      V.dialog('<h2>Fayl tayyor</h2><p>' + V.esc(name) + ', ' + Math.max(1, Math.round(blob.size / 1024)) + ' KB. Sinov nusxasida yuklab olish yopiq, saytda fayl telefoningizga tushadi.</p>' + (/^image/.test(blob.type) ? '<img alt="' + V.esc(name) + '" src="' + u + '">' : '') + '<div class="r"><button data-x class="p">Yopish</button></div>');
      return;
    }
    var a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  };
  V.tg = function (text, url) { return 'https://t.me/share/url?url=' + encodeURIComponent(url || V.SITE) + '&text=' + encodeURIComponent(text || ''); };
  V.share = function (text, url) {
    if (navigator.share && !framed) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    V.dialog('<h2>Ulashish</h2><p>' + V.esc(text) + '</p><div class="r" style="margin-top:14px"><a class="p" target="_blank" rel="noopener" href="' + V.esc(V.tg(text, url)) + '">Telegram</a><button data-c>Nusxa olish</button></div>')
      .querySelector('[data-c]').onclick = function () { V.copy(text + '\n' + (url || '')); };
  };
  V.post = function (path, body) {
    if (!V.PROC_API) return Promise.reject(new Error('off'));
    return fetch(V.PROC_API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  };
  V.report = function (extra) {
    var page = document.title;
    var d = V.dialog('<h2>Xato topdingizmi?</h2><p>Nima notoʻgʻri ekanini yozing, tuzatamiz.</p><textarea id="v-rep" aria-label="Xato haqida" maxlength="1000"></textarea><div class="r"><button data-x>Bekor qilish</button><button class="p" data-s>Yuborish</button></div>');
    var t = d.querySelector('textarea'); if (extra) t.value = extra + '\n\n';
    d.querySelector('[data-s]').onclick = function () {
      var m = t.value.trim(); if (m.length < 4) { t.focus(); return; }
      V.post('/xato', { page: page, text: m }).then(function () { d.close(); V.toast('Rahmat! Xabaringiz yuborildi'); }, function () {
        d.innerHTML = '<h2>Xabarni yuborish</h2><p>Matn pochta dasturida ochiladi. Ochilmasa, nusxa olib shu manzilga yuboring: <b>' + V.MAIL + '</b></p><div class="r" style="margin-top:14px"><button data-c>Nusxa olish</button><a class="p" href="mailto:' + V.MAIL + '?subject=' + encodeURIComponent('Saytdagi xato: ' + page) + '&body=' + encodeURIComponent(m) + '">Pochtani ochish</a></div>';
        d.querySelector('[data-c]').onclick = function () { V.copy(page + ': ' + m); };
      });
    };
  };
  /* Kiritilgan maʼlumotni brauzerda eslab qolish: V.keep('sahifa', ['id1','id2'], qaytaHisobla) */
  V.keep = function (page, ids, cb) {
    var s = V.get('k_' + page, {});
    ids.forEach(function (i) {
      var e = document.getElementById(i); if (!e) return; var c = e.type === 'checkbox';
      if (s[i] != null) { if (c) e.checked = s[i]; else e.value = s[i]; }
      function w() { s[i] = c ? e.checked : e.value; V.set('k_' + page, s); if (cb) cb(); }
      e.addEventListener('input', w); if (e.tagName === 'SELECT') e.addEventListener('change', w);
    });
    if (cb) cb();
  };
  V.lib = function (src) { V._l = V._l || {}; return V._l[src] || (V._l[src] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete V._l[src]; no(new Error('Kutubxona yuklanmadi')); }; document.head.appendChild(s); })); };

  /* Yutuq nishonlari: hisoblagichlar shu brauzerda saqlanadi */
  V.NISHON = [
    ['registon', 'Registon', 'Birinchi vositadan foydalaning', 'vosita', 1], ['kalon', 'Minorai Kalon', '7 xil kunda saytga kiring', 'kun', 7],
    ['ichan', 'Ichan-qalʼa', 'Doʻst bilan duelda bir marta gʻalaba qozoning', 'galaba', 1], ['teleminora', 'Ulugʻbek rasadxonasi', 'Bitta oʻyinda 10 tadan 10 ta toʻgʻri javob bering', 'ontalik', 1],
    ['chorsu', 'Chorsu gumbazi', '5 xil vositani sinab koʻring', 'turli', 5], ['oqsaroy', 'Oqsaroy', 'Doʻst bilan duelda jami 30 ta toʻgʻri javob bering', 'togri', 30],
    ['chimyon', 'Chimyon togʻlari', 'Xarakter testini yakunlang', 'xarakter', 1], ['moynoq', 'Moʻynoq kemasi', 'Rezyume tuzing', 'rezyume', 1],
    ['ark', 'Buxoro arki', '10 ta bellashuv oʻynang', 'bellashuv', 10], ['fayoztepa', 'Fayoztepa', 'Oʻz testingizni tuzing', 'test', 1],
    ['nurota', 'Nurota chashmasi', 'Jami 100 ta savolga toʻgʻri javob bering', 'togri', 100], ['atlas', 'Margʻilon atlasi', '30 xil kunda saytga kiring', 'kun', 30]
  ];
  V.cnt = function (k) { return V.get('c_' + k, 0); };
  V.up = function (k, to) { /* to berilsa — eng katta qiymat sifatida yoziladi */
    var o = V.cnt(k), n = to != null ? Math.max(o, to) : o + 1; V.set('c_' + k, n);
    V.NISHON.forEach(function (b) { if (b[3] === k && o < b[4] && n >= b[4]) { V.set('b_' + b[0], V.today()); setTimeout(function () { V.medal(b); }, 900); } });
  };
  /* Vazifa bajarilganda qalqib chiqadigan jonli medal */
  /* Sodda bir chiziqli belgilar (120×120) */
  var BELGI = {
    registon: 'M16 88H104|M44 88V38H76V88|M51 88V66Q51 54 60 49Q69 54 69 66V88|M28 88V58H44|M76 58H92V88|M28 58Q28 46 36 43Q44 46 44 50|M92 58Q92 46 84 43Q76 46 76 50|M20 88V36M100 88V36',
    kalon: 'M24 88H96|M50 88L54 38H66L70 88|M52 38V29H68V38|M54 29Q54 21 60 19Q66 21 66 29|M60 19V14|M30 88V72H44M30 72Q30 62 37 60Q44 62 44 68|M90 88V72H76M90 72Q90 62 83 60Q76 62 76 68',
    ichan: 'M18 88H102|M40 88L46 36H74L80 88|M44 36H76|M43 56H77M42 72H78|M22 88V58H27V64H33V58H40|M80 58H87V64H93V58H98V88',
    teleminora: 'M30 30Q30 86 90 88|M44 30Q44 74 90 75|M30 30H44|M90 75V88|M31 49L44 46|M36 66L48 60|M48 79L57 69|M67 86L71 74|M63 42a10 10 0 1 0 20 0a10 10 0 1 0 -20 0|M57 49C60 54 89 39 89 35',
    chorsu: 'M18 88H102|M24 88V66H96V88|M28 66C28 42 44 32 60 30C76 32 92 42 92 66|M60 30V22|M60 30Q46 44 46 66M60 30Q74 44 74 66|M52 88V78Q60 70 68 78V88',
    oqsaroy: 'M18 90H102|M28 90V34L40 28L48 40|M92 90V34L80 28L72 40|M48 40V90M72 40V90|M34 90V72Q38 64 42 72V90|M78 90V72Q82 64 86 72V90',
    chimyon: 'M14 88H106|M18 88L48 38L66 66L78 50L102 88|M39 53L45 57L50 52L57 55|M72 58L77 62L84 59|M84 36A8 8 0 1 0 84.1 36',
    moynoq: 'M24 68H98L86 82H36Z|M42 68V54H74V68|M50 54V44H66V54|M82 68V26|M82 30L96 66|M18 92q10-6 21 0t21 0t21 0t21 0',
    ark: 'M16 90H104|M18 90L26 52H46V90|M102 90L94 52H74V90|M46 90V44H74V90|M46 44V36H52V44M57 44V36H63V44M68 44V36H74V44|M52 90V72Q60 60 68 72V90|M26 52V46H32V52M88 52V46H94V52',
    fayoztepa: 'M18 90H102|M24 90V80H96V90|M32 80V72H88V80|M38 72C38 48 48 40 60 40C72 40 82 48 82 72|M54 40V34H66V40|M50 34H70|M55 34Q55 27 60 27Q65 27 65 34',
    nurota: 'M36 66V50H84V66|M42 50C42 34 50 28 60 28C70 28 78 34 78 50|M60 28V20|M54 66V60Q60 53 66 60V66|M20 66H100|M24 82q9-6 18 0t18 0t18 0t18 0|M36 94q8-5 16 0t16 0t16 0',
    atlas: 'M32 26q10 17 0 34t0 34|M51 26q-10 17 0 34t0 34|M69 26q10 17 0 34t0 34|M88 26q-10 17 0 34t0 34'
  };
  V.BELGI = BELGI;
  var navbat = [], band = false;
  V.medal = function (b) { navbat.push(b); if (!band) keyingi(); };
  function keyingi() {
    var b = navbat.shift(); if (!b) { band = false; return; } band = true;
    korsat(b);
  }
  function korsat(b) {
    var tinch = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var o = document.createElement('div'); o.id = 'v-medal'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Yangi nishon');
    o.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-content:center;justify-items:center;text-align:center;padding:20px;background:radial-gradient(circle at 50% 42%,rgba(10,40,78,.96),rgba(1,6,16,.97) 70%);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-family:Onest,system-ui,sans-serif;color:#fff;cursor:pointer;opacity:0';
    o.innerHTML = '<div data-s style="position:relative;width:340px;height:340px;max-width:92vw"><canvas width="680" height="680" style="position:absolute;inset:0;width:100%;height:100%"></canvas>' +
      '<div data-m style="position:absolute;left:50%;top:50%;width:48%;aspect-ratio:1;margin:-24% 0 0 -24%;border-radius:50%;background:linear-gradient(150deg,rgba(150,225,255,.22),rgba(20,110,200,.14) 45%,rgba(0,232,181,.2));border:1.5px solid rgba(180,240,255,.6);box-shadow:inset 0 1px 14px rgba(200,245,255,.28),0 0 30px rgba(34,211,238,.28)">' +
      '<svg viewBox="0 0 120 120" aria-hidden="true" style="display:block;width:100%;height:100%;fill:none;stroke:#F2FEFF;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round">' +
      (BELGI[b[0]] || '').split('|').map(function (d) { return '<path pathLength="1" d="' + d + '"/>'; }).join('') + '</svg></div></div>' +
      '<div data-t><div style="font-size:15px;letter-spacing:.16em;color:#5EF0D0">YANGI NISHON!</div><div style="font:700 30px/1.2 Unbounded,Onest,sans-serif;margin:8px 0">' + b[1] + '</div><div style="color:#B9CBDD;font-size:15px">Vazifa bajarildi: ' + b[2] + '</div></div>';
    document.body.appendChild(o);
    var x = o.querySelector('canvas').getContext('2d'), m = o.querySelector('[data-m]'), matn = o.querySelector('[data-t]'), sahna = o.querySelector('[data-s]'), yol = o.querySelectorAll('[data-m] path');
    var uchqun = []; for (var i = 0; i < 70; i++) uchqun.push([Math.random() * 6.283, Math.random(), .25 + Math.random() * .5, 1 + Math.random() * 2.6]);
    var t0 = performance.now(), tugadi = false;
    function chiz() {
      if (tugadi) return;
      var t = (performance.now() - t0) / 1000, k = tinch ? 1 : Math.min(1, t / .9), q = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
      o.style.opacity = Math.min(1, t / .25);
      sahna.style.transform = 'translateY(' + (1 - q) * 60 + 'vh)';
      matn.style.opacity = tinch ? 1 : Math.max(0, Math.min(1, (t - .6) / .5));
      var a = tinch ? 0 : t;
      yol.forEach(function (p, i) { /* shakl oʻzi chiziladi */
        var h = tinch ? 1 : Math.max(0, Math.min(1, (t - .5 - i * .12) / .8));
        p.style.strokeDasharray = '1 2'; p.style.strokeDashoffset = 1 - h; p.style.opacity = h ? 1 : 0;
      });
      m.style.transform = 'translateY(' + Math.sin(a * 1.8) * 6 + 'px) scale(' + (.6 + .4 * q) + ')';
      x.canvas.style.transform = 'translateY(' + Math.sin(a * 1.8) * 6 + 'px)'; /* chiziqlar medal bilan birga qalqiydi */
      x.clearRect(0, 0, 680, 680); x.globalCompositeOperation = 'lighter';
      var g = x.createLinearGradient(80, 80, 600, 600); g.addColorStop(0, '#1463D8'); g.addColorStop(.5, '#22D3EE'); g.addColorStop(1, '#00E8B5');
      x.strokeStyle = g;
      for (var n = 0; n < 16; n++) { /* suzayotgan ipak tolalar */
        x.beginPath(); x.lineWidth = n % 5 ? 1.4 : 3; x.globalAlpha = (n % 5 ? .42 : .75) * k;
        for (var s = 0; s <= 120; s++) {
          var f = s / 120 * 6.2832, R = (218 + (n - 8) * 2.4 + 11 * Math.sin(3 * f + a * 1.6 + n * .23) + 6 * Math.sin(5 * f - a * 2.3 + n * .41)) * (.6 + .4 * k);
          var px = 340 + R * Math.cos(f + a * .25), py = 340 + R * Math.sin(f + a * .25); s ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
      x.fillStyle = '#BFFCF0';
      uchqun.forEach(function (u) {
        var h = (u[1] + a * u[2]) % 1, R = 195 + h * 115;
        x.globalAlpha = (1 - h) * k; x.beginPath(); x.arc(340 + R * Math.cos(u[0]), 340 + R * Math.sin(u[0]), u[3], 0, 6.2832); x.fill();
      });
      x.globalAlpha = 1;
      requestAnimationFrame(chiz);
    }
    function yop() { if (tugadi) return; tugadi = true; o.remove(); setTimeout(keyingi, 300); }
    o.addEventListener('click', yop); setTimeout(yop, 7000); chiz();
  }
  /* kunlik missiyalar: {kunlar:{sana:{vosita,test}}, yangilandi} — server ulanganda shu obyekt yuboriladi */
  V.kun = function (k) { var m = V.get('missiya', { v: 1, kunlar: {} }), t = V.today(), d = m.kunlar[t] || (m.kunlar[t] = {}); d[k] = (d[k] || 0) + 1; var s = Object.keys(m.kunlar).sort(); while (s.length > 40) delete m.kunlar[s.shift()]; m.yangilandi = Date.now(); V.set('missiya', m); };
  V.used = function (name) { V.kun('vosita'); var u = V.get('used', []); if (u.indexOf(name) < 0) { u.push(name); V.set('used', u); V.up('turli', u.length); } V.up('vosita'); };
  /* saytga kirilgan xil kunlar soni */
  var kl = V.get('kunlar', []); if (kl.indexOf(V.today()) < 0) { kl.push(V.today()); V.set('kunlar', kl.slice(-60)); V.up('kun', kl.length); }

  document.addEventListener('click', function (e) { if (e.target.closest('[data-xato]')) V.report(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !framed) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  /* ---------- Qaytish: sahifa tepasidagi «← Vositalar» koʻrinmay qolsa, pastda doimiy tugma chiqadi ---------- */
  function qaytish() {
    if (document.querySelector('.qayt') || framed && !document.querySelector('.back')) return;
    var b = document.createElement('a'); b.href = 'index.html'; b.textContent = '← Bosh sahifa'; b.hidden = true; b.id = 'v-qayt';
    var st = document.createElement('style'); st.textContent = '#v-qayt{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:40;display:flex;align-items:center;min-height:46px;padding:0 18px;border-radius:23px;background:#0A1322;color:#fff;border:1.5px solid #00E8B5;font:600 16px/1 Onest,system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.35)}#v-qayt[hidden]{display:none}body{padding-bottom:74px}@media print{#v-qayt{display:none}body{padding-bottom:0}}';
    document.head.appendChild(st); document.body.appendChild(b);
    var kut = 0;
    function qara() { kut = 0; b.hidden = Array.prototype.some.call(document.querySelectorAll('a.back[href]'), function (e) { var r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > 6 && r.top < innerHeight; }); }
    function sora() { if (!kut) kut = requestAnimationFrame(qara); }
    addEventListener('scroll', sora, { passive: true }); addEventListener('resize', sora);
    new MutationObserver(sora).observe(document.querySelector('main') || document.body, { childList: true, subtree: true }); qara();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qaytish); else qaytish();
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
