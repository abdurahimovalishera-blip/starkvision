/* Hujjat: bitta tavsifdan koʻrinish, matn, PDF va Word (.docx).
   Blok: {t:'matn', a:'l|c|r|j', b:qalin, i:xat boshi, s:oʻlcham(pt), o:oldidan joy(pt), ong:true (oʻng ustun)} */
(function () {
  var H = window.HUJJAT = {};
  H.korsat = function (el, B) {
    el.textContent = '';
    B.forEach(function (x) {
      var p = document.createElement('p'); p.textContent = x.t || '\u00A0';
      p.style.cssText = 'margin:' + ((x.o || 0) / 12) + 'em 0 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:' + ((x.s || 14) / 14) + 'em;text-align:' + ({ c: 'center', r: 'right', j: 'justify' }[x.a] || 'left') + (x.b ? ';font-weight:700' : '') + (x.i ? ';text-indent:2.2em' : '') + (x.ong ? ';margin-left:48%' : '');
      el.appendChild(p);
    });
  };
  H.matn = function (B) { return B.map(function (x) { return (x.o > 8 ? '\n' : '') + (x.i ? '    ' : '') + x.t; }).join('\n'); };
  /* A4, 150 dpi: 1 pt = 150/72 px */
  H.pdf = function (B, nom) {
    var K = 150 / 72, W = 1240, Hh = 1754, ch = 150, o = 70 * K / 2, P = [], c, g, y;
    function yangi() { c = document.createElement('canvas'); c.width = W; c.height = Hh; g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#000'; g.textBaseline = 'top'; y = 130; }
    function yop() { var d = atob(c.toDataURL('image/jpeg', 0.9).split(',')[1]), a = new Uint8Array(d.length), i; for (i = 0; i < d.length; i++) a[i] = d.charCodeAt(i); P.push({ pw: 595.3, ph: 841.9, x: 0, y: 0, w: 595.3, h: 841.9, iw: W, ih: Hh, j: a, kul: false }); }
    yangi();
    B.forEach(function (x) {
      var fs = (x.s || 14) * K, lh = fs * 1.4, x0 = x.ong ? W * 0.48 : ch, w = W - x0 - 100, L = [], q = '';
      g.font = (x.b ? 'bold ' : '') + fs + 'px "Times New Roman",Times,serif';
      String(x.t || '').split('\n').forEach(function (qator) {
        q = '';
        qator.split(' ').forEach(function (s) {
          while (g.measureText(s).width > w) { var n = s.length - 1; while (n > 1 && g.measureText(s.slice(0, n)).width > w) n--; if (q) { L.push([q]); q = ''; } L.push([s.slice(0, n)]); s = s.slice(n); }
          var t = q ? q + ' ' + s : s, joy = w - (x.i && !L.length ? 2.2 * fs : 0);
          if (q && g.measureText(t).width > joy) { L.push([q]); q = s; } else q = t;
        });
        L.push([q, true]);
      });
      y += (x.o || 0) * K;
      L.forEach(function (l, i) {
        if (y + lh > Hh - 110) { yop(); yangi(); g.font = (x.b ? 'bold ' : '') + fs + 'px "Times New Roman",Times,serif'; }
        var s = l[0], ind = x.i && !i ? 2.2 * fs : 0, tw = g.measureText(s).width, so = s.split(' ');
        if (x.a === 'c') g.fillText(s, x0 + (w - tw) / 2, y);
        else if (x.a === 'r') g.fillText(s, x0 + w - tw, y);
        else if (x.a === 'j' && !l[1] && so.length > 1) { var bo = (w - ind - so.reduce(function (a, z) { return a + g.measureText(z).width; }, 0)) / (so.length - 1), px = x0 + ind; so.forEach(function (z) { g.fillText(z, px, y); px += g.measureText(z).width + bo; }); }
        else g.fillText(s, x0 + ind, y);
        y += lh;
      });
    });
    yop(); V.save(PDFYOZ(P), nom + '.pdf');
  };
  function x(s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  H.docx = function (B, nom) {
    V.lib('lib/jszip.min.js').then(function () {
      var P = B.map(function (b) {
        var s = (b.s || 14) * 2;
        return '<w:p><w:pPr><w:spacing w:before="' + (b.o || 0) * 20 + '" w:after="0" w:line="300" w:lineRule="auto"/><w:ind w:left="' + (b.ong ? 4500 : 0) + '" w:firstLine="' + (b.i ? 708 : 0) + '"/><w:jc w:val="' + ({ c: 'center', r: 'right', j: 'both' }[b.a] || 'left') + '"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>' + (b.b ? '<w:b/>' : '') + '<w:sz w:val="' + s + '"/></w:rPr>' + String(b.t || '').split('\n').map(function (t) { return '<w:t xml:space="preserve">' + x(t) + '</w:t>'; }).join('<w:br/>') + '</w:r></w:p>';
      }).join('');
      var z = new JSZip();
      z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
      z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
      z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + P + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1417"/></w:sectPr></w:body></w:document>');
      return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    }).then(function (b) { V.save(b, nom + '.docx'); }).catch(function () { V.toast('Word fayl yasalmadi'); });
  };
})();
