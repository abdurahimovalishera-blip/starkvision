/* Telefon menyusi: tepada ☰ */
(()=>{const src=document.querySelector('header nav');if(!src)return;
const css=document.createElement('style');css.textContent=`
@media(max-width:720px){html body header nav,html body header .bar nav{display:none!important}}@media(min-width:721px){.mn{display:none!important}}
.mn{position:fixed;z-index:60;background:rgba(10,21,40,.88);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(150,240,225,.25);color:#e6f1fa;font:14px system-ui,sans-serif}
.mn a,.mn button{color:#e6f1fa;text-decoration:none;background:none;border:0;font:inherit;cursor:pointer;white-space:nowrap}
.mn-q{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;padding:5px;border-radius:999px;left:10px;right:10px}.mn-q::-webkit-scrollbar{display:none}
.mn-q a{padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.07)}
.mn-t{position:sticky;top:6px;margin:6px 10px 0}.mn-b{bottom:calc(8px + env(safe-area-inset-bottom))}
.mn-i{left:0;right:0;bottom:0;display:flex;justify-content:space-around;padding:6px 2px calc(6px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0}
.mn-i>*{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px!important;flex:1}.mn-i svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.mn-h{position:static;flex:0 0 40px;width:40px;height:40px;border-radius:50%;font-size:20px!important;margin-left:6px;padding:0}@media(max-width:480px){html body header .bar{flex-wrap:nowrap!important;gap:5px!important;padding-left:10px!important;padding-right:10px!important}header .bar>*{flex-shrink:0}header .logo>span:not(.logo-t){display:none}header .logo .logo-t{width:42px!important;height:30px!important}header .bar .thm,.mn-h{width:34px!important;height:34px!important;flex:0 0 34px!important;padding:0}header .langs{margin:0!important;padding:2px!important}header .langs button{padding:5px 6px!important;min-width:0!important}header .acct{margin-left:auto!important;padding:7px 10px!important;min-width:0!important}header .acct i{display:none}.mn-h{margin-left:0}}
.mn-p{right:10px;left:10px;border-radius:20px;padding:10px;display:grid;grid-template-columns:1fr 1fr;gap:6px}.mn-p a{padding:13px;border-radius:12px;background:rgba(255,255,255,.08);text-align:center}
@media(max-width:720px){body.mn-past{padding-bottom:70px}}`;document.head.append(css);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const IK={'index.html#donate':'M12 20l-7-7a4.5 4.5 0 016.5-6l.5.5.5-.5a4.5 4.5 0 016.5 6z','index.html#contact':'M4 6h16v12H4zM4 7l8 6 8-6','vositalar.html':'M14 7l3-3 3 3-3 3M17 4v6M4 20l8-8M5 5l5 5','bilim.html':'M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 20h8','soglik.html':'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z','avtotest.html':'M4 15l2-6h12l2 6v4H4zM7 19v2M17 19v2M7 15h.01M17 15h.01','yana':'M5 12h.01M12 12h.01M19 12h.01'};
let bor=[],ochiq=null;
const link=a=>{const l=el('a','',a.textContent);l.href=a.getAttribute('href');return l};
const ikon=(k,nom,href)=>{const e=el(href?'a':'button');if(href)e.href=href;e.innerHTML='<svg viewBox="0 0 24 24"><path d="'+IK[k]+'"/></svg>';e.append(el('span','',nom));return e};
const yop=()=>{if(ochiq){ochiq.remove();ochiq=null}};
function panel(list,poz,kim){const bir=ochiq&&ochiq.kim===kim;yop();if(bir)return;ochiq=el('div','mn mn-p');ochiq.kim=kim;Object.assign(ochiq.style,poz);list.forEach(a=>{const l=link(a);l.onclick=yop;ochiq.append(l)});document.body.append(ochiq)}
function chiz(){bor.forEach(e=>e.remove());bor=[];yop();
 const A=[...src.querySelectorAll('a')];
 const t=el('button','mn mn-h','☰');t.setAttribute('aria-label','Menyu');const k=src.parentNode;k.append(t);
 t.onclick=()=>panel(A,{top:(t.getBoundingClientRect().bottom+8)+'px'},'tepa');bor.push(t)}
chiz();document.addEventListener('click',e=>{if(!e.target.closest('.mn'))yop()});new MutationObserver(chiz).observe(src,{subtree:true,childList:true,characterData:true})})();
