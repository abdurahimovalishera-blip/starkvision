/* PDF birlashtirish, boʻlish, siqish. Lokal lib/, boʻlmasa CDN. */
(function () {
  var $ = V.$, BIR = [], bol = null, siq = null;
  var CDN = 'https://cdn.jsdelivr.net/npm/';
  function kut(a, b) { return V.lib(a).catch(function () { return V.lib(b); }); }
  function plib() { return kut('lib/pdf-lib.min.js', CDN + 'pdf-lib@1.17.1/dist/pdf-lib.min.js'); }
  function pjs() { return kut('lib/pdf.min.js', CDN + 'pdfjs-dist@3.11.174/legacy/build/pdf.min.js').then(function () { pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; }); }
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(2).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function blob(b) { return new Blob([b], { type: 'application/pdf' }); }
  function xato(e) { console.error(e); V.toast(/encrypt/i.test(e && (e.name + e.message)) ? 'PDF parol bilan himoyalangan' : 'PDF ochilmadi. Boshqa fayl bilan sinang'); }
  async function och(f) { await plib(); return PDFLib.PDFDocument.load(await f.arrayBuffer()); }
  async function ish(btn, fn) { var t = btn.textContent; btn.disabled = true; btn.textContent = 'Ishlanmoqda…'; try { await fn(); V.used('pdf'); } catch (e) { xato(e); } btn.disabled = false; btn.textContent = t; }
  V.$$('.tb button').forEach(function (b) { b.onclick = function () { V.$$('.tb button').forEach(function (x) { x.setAttribute('aria-selected', x === b); }); ['yas', 'bir', 'bol', 'siq'].forEach(function (k) { $('#t-' + k).hidden = k !== b.dataset.t; }); }; });
  var h0 = document.querySelector('.tb button[data-t="' + location.hash.slice(1).replace(/[^a-z]/g, '') + '"]'); if (h0) h0.click();
  V.$$('[data-ch]').forEach(function (b) { b.onclick = function () { $('#' + b.dataset.ch).click(); }; });
  function royxat() {
    var l = $('#bl'); l.textContent = '';
    BIR.forEach(function (f, i) {
      var li = document.createElement('li'), d = document.createElement('span'), s = document.createElement('span'), n = document.createElement('b'), h = document.createElement('small'), a = document.createElement('span');
      d.className = 'dx'; d.textContent = 'PDF'; n.textContent = f.name; h.textContent = kb(f.size); s.append(n, h); a.className = 'a';
      [['↑', -1, 'Yuqoriga'], ['↓', 1, 'Pastga'], ['✕', 0, 'Oʻchirish']].forEach(function (k) {
        var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = k[0]; bt.setAttribute('aria-label', k[2]);
        bt.disabled = (k[1] === -1 && !i) || (k[1] === 1 && i === BIR.length - 1);
        bt.onclick = function () { if (!k[1]) BIR.splice(i, 1); else { var t = BIR[i + k[1]]; BIR[i + k[1]] = BIR[i]; BIR[i] = t; } royxat(); }; a.append(bt);
      });
      li.append(d, s, a); l.append(li);
    });
    $('#bgo').disabled = BIR.length < 2;
  }
  $('#bf').onchange = function (e) { BIR = BIR.concat(Array.from(e.target.files)); e.target.value = ''; royxat(); };
  $('#bgo').onclick = function () {
    ish(this, async function () {
      await plib(); var y = await PDFLib.PDFDocument.create();
      for (var f of BIR) { var d = await och(f); (await y.copyPages(d, d.getPageIndices())).forEach(function (p) { y.addPage(p); }); }
      V.save(blob(await y.save()), 'birlashtirilgan.pdf');
    });
  };
  $('#of').onchange = async function (e) {
    var f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { var d = await och(f); bol = { f: f, d: d, n: d.getPageCount() }; $('#on').textContent = f.name + ' · ' + bol.n + ' sahifa'; $('#or').value = '1-' + bol.n; $('#ogo').disabled = false; } catch (x) { xato(x); }
  };
  function oraliq(s, n) {
    var r = [];
    for (var q of s.split(',')) {
      q = q.trim(); if (!q) continue; var m = q.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/); if (!m) return null;
      var a = +m[1], b = +(m[2] || m[1]); if (a < 1 || b > n || a > b) return null; for (var i = a; i <= b; i++) r.push(i - 1);
    }
    return r.length ? r : null;
  }
  $('#ogo').onclick = function () {
    var r = oraliq($('#or').value, bol.n); if (!r) { V.toast('Oraliqni tekshiring. Masalan: 1-3, 5 (jami ' + bol.n + ' sahifa)'); return; }
    ish(this, async function () { var y = await PDFLib.PDFDocument.create(); (await y.copyPages(bol.d, r)).forEach(function (p) { y.addPage(p); }); V.save(blob(await y.save()), bol.f.name.replace(/\.pdf$/i, '') + '-qism.pdf'); });
  };
  $('#sf').onchange = function (e) { siq = e.target.files[0] || siq; e.target.value = ''; if (siq) { $('#sn').textContent = siq.name + ' · ' + kb(siq.size); $('#sgo').disabled = false; } };
  $('#sgo').onclick = function () {
    ish(this, async function () {
      await plib(); await pjs();
      var q = $('#sq').value.split(',').map(Number), d = await pdfjsLib.getDocument({ data: await siq.arrayBuffer() }).promise, y = await PDFLib.PDFDocument.create();
      for (var i = 1; i <= d.numPages; i++) {
        $('#sr').textContent = i + ' / ' + d.numPages + '-sahifa';
        var p = await d.getPage(i), v1 = p.getViewport({ scale: 1 }), k = Math.min(q[0], 2400 / Math.max(v1.width, v1.height)), v = p.getViewport({ scale: k }), c = document.createElement('canvas');
        c.width = Math.round(v.width); c.height = Math.round(v.height);
        await p.render({ canvasContext: c.getContext('2d'), viewport: v, background: '#fff' }).promise;
        var j = await (await new Promise(function (o) { c.toBlob(o, 'image/jpeg', q[1]); })).arrayBuffer();
        var img = await y.embedJpg(j), pg = y.addPage([v1.width, v1.height]); pg.drawImage(img, { x: 0, y: 0, width: v1.width, height: v1.height });
        c.width = c.height = 0;
      }
      var out = await y.save();
      if (out.length >= siq.size) { $('#sr').textContent = 'Bu fayl bu usulda kichraymaydi (' + kb(siq.size) + ' → ' + kb(out.length) + '). Asl faylni qoldiring.'; return; }
      $('#sr').textContent = kb(siq.size) + ' → ' + kb(out.length);
      V.save(blob(out), siq.name.replace(/\.pdf$/i, '') + '-kichik.pdf');
    });
  };
})();
