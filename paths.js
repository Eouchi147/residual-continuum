/* Ways out of the guide (styles in paths.css). Adds, without touching the page's own code:
   a Share button on every story, its film, where to follow, and links to every story as a page.
   What it knows about films and accounts comes from /api/page?k=ways (see api/_social.js). */
(function(){
'use strict';
var d=document, KIND={'case':'case',marvel:'wonder',person:'person',age:'age',le:'earth',book:'witness',faith:'faith'};
function $(s,r){ return (r||d).querySelector(s); }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function pathOf(id){ var m=/^([a-z]+)-(.+)$/.exec(id||''); return m&&KIND[m[1]]?'/'+KIND[m[1]]+'/'+m[2]:''; }
var ways=null, asked=null;
function load(){ return asked||(asked=fetch('/api/page?k=ways').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){ return ways=j; }).catch(function(){ asked=null; return null; })); }
var SHARE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 7.500L12 3.500l4 4M6 11.500v7.500h12v-7.500"/></svg>';
var PLAY='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z" fill="currentColor"/></svg>';

function say(t){ var b=$('#pw-say'); if(!b){ b=d.createElement('div'); b.id='pw-say'; b.className='pw-say'; b.setAttribute('role','status'); d.body.appendChild(b); void b.offsetWidth; } b.textContent=t; b.classList.add('is-on'); clearTimeout(b.__t); b.__t=setTimeout(function(){ b.classList.remove('is-on'); },2200); }
function copy(t){ function old(){ var a=d.createElement('textarea'); a.value=t; a.setAttribute('readonly',''); a.style.cssText='position:fixed;opacity:0'; d.body.appendChild(a); a.select(); var ok=false; try{ ok=d.execCommand('copy'); }catch(e){} a.remove(); say(ok?'Link copied':t); }
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function(){ say('Link copied'); },old); else old(); }
function share(id){ var h=$('#'+id+'-st')||$('#'+id+' .xp-t'), t=h?h.textContent.replace(/\s+/g,' ').trim():'Residual Continuum', u=location.origin+pathOf(id);
  if(navigator.share) navigator.share({title:t,text:t,url:u}).catch(function(e){ if(e&&e.name!=='AbortError') copy(u); }); else copy(u); }

/* the button in the story's bar */
var cur='';
(function(){ var pv=$('#sheet-prev'); if(!pv) return; var b=d.createElement('button'); b.type='button'; b.className='sheet-b'; b.id='sheet-out'; b.setAttribute('aria-label','Share this story'); b.innerHTML=SHARE; b.onclick=function(){ if(cur) share(cur); }; pv.parentNode.insertBefore(b,pv); })();

function nets(){ return ways&&ways.nets?ways.nets.map(function(n){ return '<a class="pw-n" href="'+esc(n.url)+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+n.icon+'</svg>'+esc(n.label)+'</a>'; }).join(''):''; }
function dress(id){
  var body=d.getElementById(id+'-b'), inner=body&&($('.xp-inner',body)||body); if(!inner) return;
  var f=ways&&ways.films?ways.films[id]:null, hd=$('.sh-hd',inner);
  if(f&&hd&&!$('.pw-film,.pw-play',inner)){
    var kind=f.k==='long'?'Watch the film':'Watch the short film', el=d.createElement(f.v?'button':'a');
    if(f.v) el.type='button'; else el.href='/film/'+f.i;
    el.className='pw-film'; el.innerHTML='<i>'+PLAY+'</i><span><b>'+kind+(f.l?' · '+esc(f.l):'')+'</b><small>'+esc(f.t)+'</small></span>';
    if(f.v) el.onclick=function(){ var p=d.createElement('div'); p.className='pw-play'+(f.k==='long'?'':' pw-play--s'); var i=d.createElement('iframe'); i.title=f.t; i.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; i.allowFullscreen=true; i.referrerPolicy='strict-origin-when-cross-origin'; i.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(f.v)+'?autoplay=1&rel=0&playsinline=1'; p.appendChild(i); el.parentNode.replaceChild(p,el); i.focus(); };
    hd.insertAdjacentElement('afterend',el);
  }
  if(!$('.pw-end',inner)){
    var e=d.createElement('section'); e.className='pw-end'; e.setAttribute('aria-label','Share and follow');
    e.innerHTML='<b>Know someone who would '+(/^(case|le)-/.test(id)&&!/sacred/i.test(($('.sh-k',inner)||{}).textContent||'')?'argue with':'love')+' this?</b><p>Send them the story, with every source attached, or follow for the next one.</p><div class="pw-row"><button type="button" class="pw-n pw-n--go">'+SHARE+'Share this story</button>'+nets()+'</div>';
    $('button',e).onclick=function(){ share(id); };
    var c=$('.rc-cite',inner); if(c) c.parentNode.insertBefore(e,c); else inner.appendChild(e);
  }
}
/* a closed story takes its player with it, so nothing keeps talking in the background */
function hush(){ [].forEach.call(d.querySelectorAll('.pw-play'),function(p){ if(!p.closest('#sheet')||p.closest('#sheet').hidden||!p.closest('#'+cur+'-b')) p.remove(); }); }
function opened(id){ if(!id) return; cur=id; hush(); var b=$('#sheet-out'); if(b) b.hidden=!pathOf(cur); if(!pathOf(cur)) return;
  (ways?Promise.resolve():load()).then(function(){ dress(id); }); }
d.addEventListener('rc:sheet',function(ev){ opened(ev.detail&&ev.detail.id); });
/* a direct link opens its story before this file has loaded */
(function(){ var sh=$('#sheet.is-open'), b=sh&&$('.xp-body',sh); if(b) opened(b.id.replace(/-b$/,'')); })();
(function(){ var sh=$('#sheet'); if(sh&&window.MutationObserver) new MutationObserver(function(){ if(!sh.classList.contains('is-open')){ cur=''; hush(); } }).observe(sh,{attributes:true,attributeFilter:['class']}); })();

/* follow, and every story as a page: one block that moves to the foot of the room being read */
var foot=null, idx=$('#pw-idx');
function place(){
  var pg=$('.page.active'), f=pg&&$('.footer',pg); if(!f) return;
  if(!foot&&ways&&ways.nets&&ways.nets.length){ foot=d.createElement('section'); foot.className='pw-foot'; foot.setAttribute('aria-label','Follow'); foot.innerHTML='<b>A new find every day</b><p>'+esc(ways.line)+'</p><div class="pw-row">'+nets()+'</div>'; }
  if(foot&&foot.nextSibling!==f) f.parentNode.insertBefore(foot,f);
  if(idx&&idx.previousSibling!==f) f.parentNode.insertBefore(idx,f.nextSibling);
}
function later(){ setTimeout(place,60); }
d.addEventListener('rc:view',later); d.addEventListener('rc:room',later); place();
/* asked for only once the reader is on their way down the page */
var seen=false; function first(){ if(seen) return; seen=true; window.removeEventListener('scroll',first); load().then(place); }
window.addEventListener('scroll',first,{passive:true});
})();
