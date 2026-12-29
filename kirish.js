/* StarkVision — Google va Telegram orqali kirish tugmalari (Bilim bellashuvi va Tibbiy yordam uchun umumiy).
   SVkirish(quti, tekshir, til): tekshir(kod) → true (kirildi), false (hali kutilmoqda) yoki xato tashlaydi */
(function () {
  var GID = '745675564240-p1pcnbq4ruvqk98ahrt6dkd2e5nl704c.apps.googleusercontent.com', J = 'https://alisher-jarayon.abdurahimovalishera.workers.dev',
    A = 'https://alisher-contact.abdurahimovalishera.workers.dev', BOT = 'Alishel_bot', soat = 0;
  var T = {
    uz: { tg: 'Telegram orqali kirish', kut: 'Botda «Start» ni bosing va shu sahifaga qayting.', xato: 'Hozir ulanib boʻlmadi. Birozdan keyin urinib koʻring.', eski: 'Vaqt tugadi. Sahifani yangilab, qayta urinib koʻring.' },
    ru: { tg: 'Войти через Telegram', kut: 'Нажмите «Start» в боте и вернитесь на эту страницу.', xato: 'Сейчас не удалось подключиться. Попробуйте позже.', eski: 'Время вышло. Обновите страницу и попробуйте снова.' },
    en: { tg: 'Continue with Telegram', kut: 'Press “Start” in the bot, then return to this page.', xato: 'Could not connect right now. Please try again later.', eski: 'Time ran out. Refresh the page and try again.' }
  };
  function post(u, b) { return fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.xato || 'x'); return d; }); }); }
  window.SVkod = function (kod) { return post(J + '/kod', { code: kod }); };
  window.SVkirish = function (quti, tekshir, til) {
    var t = T[til] || T.uz; clearTimeout(soat); quti.textContent = ''; quti.className = 'svk';
    if (!document.getElementById('svk-css')) { var c = document.createElement('style'); c.id = 'svk-css'; c.textContent = '.svk{display:grid;gap:10px;justify-items:center}.svk .svk-g{min-height:44px;color-scheme:light}.svk .svk-t{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;max-width:320px;min-height:44px;border-radius:999px;background:#229ED9;color:#fff;font-weight:600;font-size:15px;text-decoration:none}.svk .svk-t[aria-disabled=true]{opacity:.55;pointer-events:none}.svk .svk-t svg{width:20px;height:20px}.svk p{margin:0;font-size:14px;text-align:center}.svk p:empty,.svk[hidden],p:has(+.svk[hidden]),.svk[hidden]+p{display:none!important}'; document.head.appendChild(c); }
    var g = document.createElement('div'), a = document.createElement('a'), p = document.createElement('p'); g.className = 'svk-g'; a.className = 'svk-t'; p.setAttribute('role', 'status');
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.6 11.4 20.7 4.2c.9-.3 1.6.2 1.3 1.5l-3 14.2c-.2 1-.9 1.2-1.7.8l-4.6-3.4-2.3 2.2c-.3.3-.5.5-1 .5l.4-4.8L18.4 7.400c.4-.3-.1-.5-.6-.2L7 14l-4.500-1.400c-1-.3-1-1 .1-1.200z"/></svg>'; a.append(t.tg); a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-disabled', 'true');
    quti.append(g, a, p);
    function ayt(e) { p.textContent = e && e.message && !/fetch|JSON|^x$/i.test(e.message) ? e.message : t.xato; }
    function bosh() { if (!g.isConnected && !a.isConnected) quti.hidden = true; } /* ikkalasi ham ochilmasa, boʻsh joy qolmaydi */
    quti.hidden = false;
    /* Google */
    function google() { window.google.accounts.id.initialize({ client_id: GID, callback: function (r) { p.textContent = '…'; post(J + '/google', { credential: r.credential }).then(function (d) { return tekshir(d.code); }).then(function (ok) { if (ok === false) ayt(); }).catch(ayt); } });
      window.google.accounts.id.renderButton(g, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: til, width: Math.min(320, quti.clientWidth || 280) }); }
    if (window.google && window.google.accounts) google(); else { var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = function () { if (g.isConnected) google(); }; s.onerror = function () { g.remove(); bosh(); }; document.head.appendChild(s); }
    /* Telegram: bot orqali bir martalik kod */
    var kod = null, t0 = 0, band = false;
    post(A + '/tglink', {}).then(function (d) { if (!d.code) throw new Error('x'); kod = d.code; a.href = 'https://t.me/' + BOT + '?start=login_' + kod; a.removeAttribute('aria-disabled'); }).catch(function () { a.remove(); bosh(); });
    function qara() { clearTimeout(soat); if (!a.isConnected || band || !kod) return; if (Date.now() - t0 > 600000) { p.textContent = t.eski; return; } band = true;
      tekshir(kod).then(function (ok) { band = false; if (ok === false) soat = setTimeout(qara, 2500); }).catch(function (e) { band = false; if (/fetch/i.test(e.message)) soat = setTimeout(qara, 4000); else ayt(e); }); }
    a.onclick = function () { t0 = Date.now(); p.textContent = t.kut; clearTimeout(soat); soat = setTimeout(qara, 2500); };
    document.addEventListener('visibilitychange', function f() { if (!a.isConnected) return document.removeEventListener('visibilitychange', f); if (!document.hidden && t0) qara(); });
  };
})();
