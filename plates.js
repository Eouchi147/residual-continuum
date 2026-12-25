/* Hangs the engraved plates (images/plates, made by tools/plates.py) in the rooms.
   Every drawing is decoration: the page reads the same without this file. */
(function(){
'use strict';
var V='1', doc=document, html=doc.documentElement;
function $$(s,r){ return [].slice.call((r||doc).querySelectorAll(s)); }
function light(){ return html.getAttribute('data-theme')==='light'; }
function src(n){ return '/images/plates/'+n+(light()?'-l':'')+'.svg?v='+V; }
function img(n,eager){
  var i=new Image(); i.alt=''; i.decoding='async'; if(!eager) i.loading='lazy';
  i.width=900; i.height=780; i.setAttribute('data-pt',n);
  i.onload=function(){ i.classList.add('is-in'); };
  i.src=src(n); return i;
}
function hang(host,n,kind,cls,eager){
  if(!host||host.querySelector(':scope>.pt')) return;
  var s=doc.createElement('span'); s.className='pt pt--'+kind; s.setAttribute('aria-hidden','true'); s.appendChild(img(n,eager));
  host.classList.add(cls); host.insertBefore(s,host.firstChild);
}
/* room: [file, what it shows] */
var ROOMS={
  start:['start','Eleven steps, one doorway'],
  timeline:['timeline','Tree rings: wide in good years, narrow in bad ones'],
  earth:['earth','An ammonite, a shell that grew by the same curve all its life'],
  articles:['articles','A fitted wall, with one stone still missing'],
  marvels:['marvels','The Great Pyramid in section, looking west, to scale'],
  people:['people','Footprints crossing wet volcanic ash'],
  library:['library','A torn roll. The strokes stand for writing'],
  faiths:['faiths','Twelve lamps, one for each tradition here'],
  reads:['reads','T-shaped pillars, after Göbekli Tepe'],
  map:['world','A wind rose and its rhumb lines'],
  play:['play','The Royal Game of Ur: twenty squares, five rosettes'],
  method:['method','A stone weighed against a feather'],
  threads:['threads','A knotted cord record: ten threads, one cord'],
  glossary:['glossary','A clay tablet. The wedges are a pattern, not a text'],
  voices:['voices','Five sources, one pattern of ripples'],
  power:['power','A lock, with the light on the other side'],
  stand:['stand','The Earth, tilted 23.4 degrees, on its way round'],
  mythread:['mythread','A seven-course labyrinth and the thread that solves it'],
  signs:['signs','Hand stencils: pigment blown around the fingers'],
  dig:['dig','A trench face: every layer down is older'],
  why:['why','A stone handaxe, struck flake by flake'],
  data:['data','Bronze wheels with 223, 127, 38 and 32 teeth, counts from the Antikythera mechanism'],
  explore:['explore','A run of doorways'],
  corrections:['corrections','A broken bowl, mended in gold']
};
var FREE={atlas:'atlas',passages:'passages',persistence:'persistence',dispatches:'dispatches',support:'support'};
var PC={corrections:'rose'};
/* run over the whole page at load, and over each room that arrives later (the page fires rc:room with the room) */
function place(root){
Object.keys(ROOMS).forEach(function(p,k){
  var ph=root.querySelector('#page-'+p+'>.ph'); if(!ph||ph.querySelector('.pt-cap')) return;
  if(!ph.classList.contains('ph--cine')){ ph.classList.add('ph--cine'); ph.style.setProperty('--pc','var(--'+(PC[p]||'ochre')+')'); }
  hang(ph,ROOMS[p][0],'hero','has-pt');
  $$('.ph-bg',ph).forEach(function(b){ b.__asked=true; });   /* the header photo gives way to the plate: do not fetch it */
  if(/^(timeline|articles|signs|dig|voices|stand|people|map)$/.test(p)) ph.setAttribute('data-pt-off','');
  if(p==='method'||p==='play') ph.setAttribute('data-pt-fit','');
  var c=doc.createElement('p'); c.className='pt-cap'; c.setAttribute('aria-hidden','true');
  c.innerHTML='<b>Plate '+(k<9?'0':'')+(k+1)+'</b>'; c.appendChild(doc.createTextNode(ROOMS[p][1])); ph.appendChild(c);
});
Object.keys(FREE).forEach(function(p){ var pg=doc.getElementById('page-'+p); if(pg&&!pg.hasAttribute('data-room')&&(root===doc||root===pg)) hang(pg,FREE[p],'free','has-ptf'); });

/* cards */
var CATS={signs:'signs',older:'dig',cataclysm:'comet',sky:'stand',chambers:'marvels',control:'power',gov:'persistence',lost:'passages',earth:'earth',megaliths:'articles',sacred:'library',legends:'mythread'};
var BYNAME=[[/sky watch/i,'stand'],[/chamber/i,'marvels'],[/controls/i,'power'],[/governments/i,'films'],[/lost ice/i,'passages'],[/mysteries of/i,'earth'],[/megalith/i,'reads'],[/sacred/i,'library'],[/legends/i,'play'],[/signs/i,'signs'],[/skills/i,'why'],[/floods/i,'comet']];
$$('.cat4s .cat4',root).forEach(function(c){
  var t=(c.querySelector('b')||c).textContent, m=BYNAME.filter(function(r){ return r[0].test(t); })[0];
  hang(c,m?m[1]:(CATS[c.getAttribute('data-cat')]||'articles'),'c','has-ptc');
});
$$('.adv-card[onclick^="go("]',root).forEach(function(c){
  var p=(c.getAttribute('onclick').match(/go\('(\w+)'/)||[])[1], n=ROOMS[p]?ROOMS[p][0]:FREE[p]; if(n) hang(c,n,'c','has-ptc');
});
$$('.gd-big',root).forEach(function(c){ hang(c,c.classList.contains('gd-mission')?'core':'start','c','has-ptc'); });

/* the guide: a plate for each step, on alternating sides */
var STEPS=['people','signs','passages','comet','reads','library','timeline','data','power','stand','articles'];
$$('#page-start .gd-ch',root).forEach(function(s,i){ if(!STEPS[i]) return; hang(s,STEPS[i],'s','has-pts'); if(i%2) s.classList.add('has-pts--l'); });

/* the ten threads: a smaller plate in the empty corner of each */
var THREADS=['people','passages','comet','reads','library','timeline','data','earth','glossary','power'];
$$('#page-threads .gd-thread',root).forEach(function(s,i){ if(THREADS[i]) hang(s,THREADS[i],'t','has-ptt'); });

/* uneven grids: rows of three and two, no two rows alike */
var R3=[[5,4,3],[3,4,5],[4,5,3],[3,5,4]], R2=[[7,5],[5,7]], T2=[[4,2],[2,4],[3,3]];
function uneven(g){
  var c=[].slice.call(g.children).filter(function(x){ return !x.hidden; }), n=c.length, i=0, k=0, rows=[];
  if(n<3) return;
  var two=n%3===0?0:(n%3===2?1:2), three=(n-two*2)/3; if(three<0) return;
  while(three||two){ if(three&&(k%2===0||!two)){ rows.push(R3[(k)%4]); three--; } else { rows.push(R2[k%2]); two--; } k++; }
  rows.forEach(function(r){ r.forEach(function(w){ c[i++].style.setProperty('--s12',w); }); });
  i=0; k=0; var odd=n%2; while(i<n){ if(odd&&n-i===3){ c[i++].style.setProperty('--s6',2); c[i++].style.setProperty('--s6',2); c[i++].style.setProperty('--s6',2); } else { T2[k%2].forEach(function(w){ if(c[i]) c[i++].style.setProperty('--s6',w); }); k++; } }
  g.classList.add('as-grid');
}
$$('.doors,.dir,.ways.nws,.cat4s,.advs',root).forEach(uneven);
['daily','daily-teaser'].forEach(function(id){ var e=root.querySelector('#'+id); if(e) new MutationObserver(daily).observe(e,{childList:true}); });
}

/* home: headings step right on every other section, goals step down, the skyline */
var home=doc.getElementById('page-home');
if(home){
  $$(':scope>.sec',home).forEach(function(s,i){ if(i===2||i===4) s.classList.add('is-r'); });
  $$('.goals--c>.goal',home).forEach(function(g,i){ g.style.setProperty('--i',i); });
  var dir=home.querySelector('.dir');
  if(dir){
    /* place along the drawing in per cent, height as shown, name, height in metres */
    var L=[[5,'5.5 m','T-pillar',5.5],[10,'10 m','Paro',10],[19.3,'39.5 m','Petra',39.5],[28.8,'43.3 m','Pantheon',43.3],[40.1,'100 m','Pharos',113],[54.5,'65 m','Pyramid of the Sun',56],[80.1,'146.6 m','Great Pyramid',146.6]];
    var s=doc.createElement('section'); s.className='sky'; s.setAttribute('aria-label','Monuments at one scale');
    s.innerHTML='<div class="sky-tx"><span class="kicker">One scale</span><b>You are the <em>small one</em></b><small>Nine monuments on the same ground line. The first gold mark on the left is a person.</small></div><div class="sky-sc" tabindex="0" role="group" aria-label="Drawing of monuments at one scale"><div class="sky-dr"></div></div>';
    var d=s.querySelector('.sky-dr'), m=img('skyline'); m.width=1600; m.height=470;
    m.alt='Side views at one scale: a person, a T-pillar of 5.5 metres, a Stonehenge trilithon of 7.3, the moai Paro of 10, the Great Enclosure wall of 11, the Petra Treasury of 39.5, the Pantheon of 43.3, the Pharos of about 100, the Pyramid of the Sun of 65 and the Great Pyramid of 146.6 metres.';
    d.appendChild(m);
    L.forEach(function(x){ var i=doc.createElement('i'); i.setAttribute('aria-hidden','true'); i.style.left=x[0]+'%'; i.style.bottom=((34+x[3]*2.62)/470*100+1.2).toFixed(1)+'%'; i.innerHTML='<b>'+x[1]+'</b>'+x[2]; d.appendChild(i); });
    dir.parentNode.insertBefore(s,dir.nextSibling);
  }
}

/* a daily discovery that came without a photograph gets the plate nearest its subject */
var TOPICS=[[/ship|sea|submerg|drown|coast|flood|underwater|mediterran/i,'passages'],[/dna|genet|human|hominin|denisov|neander|footprint|migrat|people/i,'people'],[/scroll|papyr|ink|writing|manuscript|inscription/i,'library'],
  [/tablet|cuneiform|script/i,'glossary'],[/hand|cave art|rock art|engrav|pigment|art\b/i,'signs'],[/tool|axe|flint|obsidian/i,'why'],[/fossil|cell|animal|mammoth|climate|deep time/i,'earth'],[/astronom|sky|star|solstice|comet/i,'stand'],
  [/wall|fort|defen|engineer|drain|city|settlement|dwelling|house/i,'articles'],[/temple|megalith|monument|pillar|stone circle|slab/i,'reads'],[/pyramid|egypt|tomb|burial/i,'marvels'],[/pot|bowl|craft|ceramic|clay/i,'corrections'],[/trade|route|network/i,'threads']];
function daily(){
  $$('#daily .dy-noimg,#daily-teaser .dy-noimg').forEach(function(c){
    var k=(c.querySelector('.dy-k')||c).textContent.split('·')[0], t=(c.querySelector('.dy-t')||c).textContent, d=(c.querySelector('.dy-dek')||c).textContent, m=null;
    [t,k,d].forEach(function(s){ if(!m) m=TOPICS.filter(function(r){ return r[0].test(s); })[0]; });
    hang(c,m?m[1]:'dispatches','c','has-ptc');
  });
}
place(doc); daily();
doc.addEventListener('rc:room',function(e){ var r=e.detail; place(r); daily(); onView(String(r.id).replace('page-','')); });

/* the next stop: the card is built by the journey script, so wait for it */
function next(page){
  var c=doc.querySelector('#page-'+page+' .u-next-card'); if(!c) return;
  var o=c.getAttribute('data-go')||(String(c.getAttribute('onclick')||'').match(/go\('(\w+)'/)||[])[1]; 
  var n=ROOMS[o]?ROOMS[o][0]:FREE[o]; if(n) hang(c,n,'c','has-ptc');
}
function onView(p){ setTimeout(function(){ next(p); },60); }
doc.addEventListener('rc:view',function(e){ onView(e.detail); });
onView(window.RC&&RC.view?RC.view():'home');

/* theme change: swap to the matching set */
new MutationObserver(function(){ $$('img[data-pt]').forEach(function(i){ var u=src(i.getAttribute('data-pt')); if(i.getAttribute('src')!==u) i.src=u; }); })
  .observe(html,{attributes:true,attributeFilter:['data-theme']});
})();
