/* Splits the site for delivery. Vercel runs this at every deploy (vercel.json, buildCommand); nothing here edits a file
   in the repository, and index.html stays the one place where every room is written.

   What it makes, in dist/ (or the folder given as the first argument):
     everything the site already served, copied as it is
     index.html          the page without its rooms: Home, the styles, and the scripts every room shares
     r/<room>.html       one file for each other room: its markup, plus the scripts marked data-room="<room>"
     r/s/<id>.html       one file for each story (the templates of t/*.html, one by one)
     r/search.json       the words the search box looks through
     r/land.png          the globe's land map, which index.html carries as text
   The page's own scripts do the rest: see "rooms on demand" in index.html.

   If anything about index.html looks different from what this file expects, it says why and ships index.html whole.
   The site then loads as slowly as it did before, and nothing is missing. Node 18 or later, no packages.

   Try it:  node tools/split.mjs /tmp/site  and serve /tmp/site with any static server. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.resolve(ROOT,process.argv[2]||'dist');
const KEEP='home';                                    /* the room that travels with the page */
const PARTS={play:['quiz','guess'],data:['cc']};      /* pieces of rc-data that only one room reads */

const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const hash=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,10);
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const need=(ok,why)=>{ if(!ok) throw new Error(why); };
const kb=n=>(n/1024).toFixed(0)+' KB';
const warnings=[];

/* ---------------------------------------------------------------- reading markup
   index.html is generated and regular, so a small reader is enough: tags, text, and which element is inside which. */
const VOID=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const TOKEN=/<!--[\s\S]*?-->|<(script|style)\b([^>]*)>[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|[^<]+|</g;
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0',rsquo:'\u2019',lsquo:'\u2018',rdquo:'\u201d',ldquo:'\u201c',hellip:'\u2026',middot:'\u00b7',times:'\u00d7',deg:'\u00b0',ndash:'\u2013',mdash:'\u2014',frac12:'\u00bd',eacute:'\u00e9'};
const plain=s=>s.replace(/&(#x?[0-9a-f]+|[a-z][a-z0-9]*);/gi,(m,e)=>{
  if(e[0]==='#') return String.fromCodePoint(/^#x/i.test(e)?parseInt(e.slice(2),16):+e.slice(1));
  need(e in ENT,'unknown entity '+m); return ENT[e]; });
const attr=(a,n)=>{ const m=new RegExp('(?:^|\\s)'+n+'(?:\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s"\'>]+)))?(?=\\s|/?$)').exec(a); return m?(m[1]??m[2]??m[3]??''):null; };
const words=(a,n)=>(attr(a,n)||'').split(/\s+/);

/* calls open(el) at each start tag and close(el) at each end; el is {tag,attrs,classes,text,parent} */
function walk(html,open,close){
  let top=null;
  const shut=()=>{ close(top); if(top.parent) top.parent.text+=top.text; top=top.parent; };
  for(const m of html.matchAll(TOKEN)){
    const t=m[0];
    if(m[4]){
      const tag=m[4].toLowerCase();
      if(m[3]){ let e=top; while(e&&e.tag!==tag) e=e.parent; if(e){ while(top!==e) shut(); shut(); } continue; }
      const el={tag,attrs:m[5],classes:words(m[5],'class'),text:'',parent:top}; open(el);
      if(!VOID.has(tag)&&!/\/\s*$/.test(m[5])) top=el; else close(el);
    } else if(!m[1]&&!t.startsWith('<!--')&&top) top.text+=plain(t);
  }
  while(top) shut();
}

/* ---------------------------------------------------------------- the split */
function split(){
  let html=read('index.html');
  const files={};

  /* the rooms: each opens at the start of a line and runs to the next one, the last to the announcer */
  const main=html.indexOf('<div id="main" role="main">'), end=html.indexOf('\n<div id="page-announcer"',main);
  need(main>0&&end>main,'could not find the block that holds the rooms');
  const starts=[...html.matchAll(/^<div id="page-([a-z0-9]+)" class="(page[a-z ]*)">/gm)].filter(m=>m.index>main&&m.index<end);
  need(starts.length>1,'found '+starts.length+' rooms');
  const rooms=starts.map((m,i)=>{
    const block=html.slice(m.index,i+1<starts.length?starts[i+1].index:end+1), body=block.replace(/\s+$/,'');
    need(body.endsWith('</div>'),'room '+m[1]+' does not end with its closing tag');
    const inner=body.slice(m[0].length,-6);
    let depth=0; for(const t of inner.matchAll(TOKEN)) if(t[4]&&t[4].toLowerCase()==='div'){ depth+=t[3]?-1:1; need(depth>=0,'room '+m[1]+' closes too early'); }
    need(depth===0,'room '+m[1]+' has '+depth+' unclosed div(s)');
    return {id:m[1],cls:m[2],from:m.index,to:m.index+block.length,inner,scripts:[],part:''};
  });
  need(rooms.some(r=>r.id===KEEP),'no room called '+KEEP);
  need(new Set(rooms.map(r=>r.id)).size===rooms.length,'two rooms share a name');
  need(rooms.every((r,i)=>!i||rooms[i-1].to===r.from),'something sits between the rooms');
  const away=rooms.filter(r=>r.id!==KEEP), room=id=>rooms.find(r=>r.id===id);

  /* what is in each room: cards, long reads, headings, and the photograph behind the title */
  const cards={}, bg={}, index=[], ids={};
  const map=JSON.parse(inside(html,'tpl-map')), data=JSON.parse(inside(html,'rc-data'));
  need(map.m&&data.views,'tpl-map or rc-data has a new shape');
  for(const r of rooms){
    const own=ids[r.id]=new Set(), mine=[], reads=[], same={};
    walk(r.inner,el=>{
      const id=attr(el.attrs,'id'); if(id) own.add(id);
      if(el.classes.includes('xp')){ el.card=id; if(attr(el.attrs,'data-sheet')!==null) mine.push(id); }
      if(el.classes.includes('lr-read')) reads.push(id);
      if(el.classes.includes('ph-bg')&&!bg[r.id]&&attr(el.attrs,'data-bg')) bg[r.id]=plain(attr(el.attrs,'data-bg'));
      /* keep the place of every heading in reading order; its words are known when it closes */
      el.head=/^h[123]$/.test(el.tag)||el.classes.includes('xp-t')||el.classes.includes('fg-title');
      if(el.classes.includes('xp-t')) for(let p=el.parent;p;p=p.parent) p.holds=true;
      if(el.head&&!el.classes.includes('sh-t')) index.push(el);
      el.room=r.id;
    },()=>{});
    if(mine.length) cards[r.id]=mine; if(reads.length) cards[r.id]=reads;
    for(const el of index){ if(el.room!==r.id||el.holds) continue;
      const t=el.text.replace(/\s+/g,' ').trim(); el.words=t; el.n=same[t]=(same[t]??-1)+1; }
  }
  const search=index.filter(el=>!el.holds&&data.views[el.room]&&el.words.length>2&&el.words.length<111).map(el=>{
    let c=el; while(c&&!c.card) c=c.parent;
    return [el.room,el.words,el.classes.includes('xp-t')?2:1,(c&&c.card)||'',el.n]; });
  const every=new Set(Object.values(ids).flatMap(s=>[...s]));
  for(const h of map.h||[]) if(every.has(h[0])) search.push([h[1],h[2],0,h[0],0]);

  /* the stories, one file each */
  const story={};
  for(const c of new Set(Object.values(map.m)))
    for(const m of read('t/'+c+'.html').matchAll(/<script type="text\/x-tpl" id="([\w-]+)-tpl">([\s\S]*?)<\/script>/g)) story[m[1]]=m[2];
  for(const t in map.m) need(story[t.replace(/-tpl$/,'')],'no story for '+t);
  for(const v in cards) if(v!=='reads') for(const id of cards[v]) need(story[id],'the card '+id+' has no story');
  for(const id in story) files['r/s/'+id+'.html']=story[id];

  /* a link inside a room to a place in another room would find nothing until that room arrives */
  for(const r of rooms) for(const m of r.inner.matchAll(/\shref="#([^"\/]+)"/g)){ const to=m[1];
    if(/^i\d+$/.test(to)||to.startsWith('bib-')||ids[r.id].has(to)||room(to)) continue;
    const at=rooms.find(x=>ids[x.id].has(to)); if(at&&at.id!==KEEP) warnings.push('#'+to+' in '+r.id+' points into '+at.id+': link to #'+at.id+' instead'); }

  /* scripts that only one room uses */
  html=html.replace(/<script data-room="([a-z0-9]+)">([\s\S]*?)<\/script>\n?/g,(m,id,js)=>{ const r=room(id);
    need(r,'a script asks for the room '+id+', which does not exist'); if(id===KEEP) return m; r.scripts.push(js); return ''; });
  for(const id in PARTS){ const o={}, r=room(id); if(!r||id===KEEP) continue; for(const k of PARTS[id]) if(k in data){ o[k]=data[k]; delete data[k]; }
    if(Object.keys(o).length) r.part='<script type="application/json" class="rc-part">'+json(o)+'</script>'; }
  html=replaceInside(html,'rc-data',json(data));

  /* the globe's land map */
  html=html.replace(/ data-land="([A-Za-z0-9+\/=]+)"/,(m,b)=>{ const png=Buffer.from(b,'base64'); need(png.subarray(1,4).toString()==='PNG','the land map is not a PNG');
    files['r/land.png']=png; return ' data-land-src="r/land.png?v='+hash(png)+'"'; });

  /* write the rooms, then the page that is left */
  const v={};
  for(const r of away){ const f=r.inner+'\n'+r.part+r.scripts.map(js=>'<script>'+js+'</script>').join('\n'); v[r.id]=hash(f); files['r/'+r.id+'.html']=f; }
  const q=json(search), s=hash(Object.keys(story).sort().map(k=>k+story[k]).join('')); files['r/search.json']=q;
  for(const r of away){ const open='<div id="page-'+r.id+'" class="'+r.cls+'">', at=html.indexOf('\n'+open)+1; need(at>0,'lost room '+r.id);
    html=html.slice(0,at)+open.slice(0,-1)+' data-room="1">'+html.slice(at+open.length+r.inner.length); }
  const list='<script type="application/json" id="rooms">'+json({q:'r/search.json?v='+hash(q),bg,cards})+'</script>\n';
  html=html.replace(/<script type="application\/json" id="tpl-map">[\s\S]*?<\/script>\n?/,'');
  html=html.replace('<script type="application/json" id="rc-data">',()=>list+'<script type="application/json" id="rc-data">');
  html=html.replace(/(<meta name="viewport"[^>]*>\n)/,m=>m+HEAD(json({s,v})));

  /* the page that is left must be the page we had, minus what moved */
  need(html.includes('window.RC_ROOMS=')&&html.includes('id="rooms"'),'the page has no place for the list of rooms');
  need(!/<script[^>]*id="tpl-map"/.test(html),'the story map is still in the page');
  for(const r of away) need(html.includes('<div id="page-'+r.id+'" class="'+r.cls+'" data-room="1"></div>'),'room '+r.id+' was not emptied');
  need(html.includes(room(KEEP).inner.replace(/ data-land="[^"]*"/,m=>/ data-land-src="[^"]*"/.exec(html)[0])),'Home changed');
  files['index.html']=html;
  return {files,rooms:away.length,stories:Object.keys(story).length,before:Buffer.byteLength(read('index.html')),after:Buffer.byteLength(html)};
}
function inside(html,id){ const m=new RegExp('<script[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</script>').exec(html); need(m,'no '+id+' in the page'); return m[1]; }
function replaceInside(html,id,body){ return html.replace(new RegExp('(<script[^>]*id="'+id+'"[^>]*>)[\\s\\S]*?(</script>)'),(m,a,b)=>a+body+b); }
/* In the head, before anything else: where the rooms are, and a head start for a shared link (#room or #room/story). */
const HEAD=list=>`<script>/* rooms on demand, written by tools/split.mjs */
window.RC_ROOMS=${list};window.RC_EARLY={};
(function(R,E){try{var h=location.hash.slice(1).split("/");function get(u){E[u]=fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()});E[u].catch(function(){})}
if(R.v[h[0]]){get("r/"+h[0]+".html?v="+R.v[h[0]]);if(h[1]&&h[0]!=="reads"&&/^[\\w-]+$/.test(h[1]))get("r/s/"+h[1]+".html?v="+R.s)}}catch(e){}})(window.RC_ROOMS,window.RC_EARLY)</script>
`;

/* ---------------------------------------------------------------- the folder that is served */
const hidden=['.git','.github','.vercel','.vercelignore','.gitignore','.claude','node_modules','dist','api','tools','vercel.json']
  .concat(fs.existsSync(path.join(ROOT,'.vercelignore'))?read('.vercelignore').split('\n').map(l=>l.trim().replace(/^\/|\/$/g,'')).filter(l=>l&&l[0]!=='#'):[]);
fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
/* one entry at a time, because dist/ sits inside the folder being copied */
const served=from=>{ const rel=path.relative(ROOT,from).split(path.sep).join('/'); return from!==OUT&&!hidden.some(h=>rel===h||rel.startsWith(h+'/')); };
for(const f of fs.readdirSync(ROOT)) if(served(path.join(ROOT,f))) fs.cpSync(path.join(ROOT,f),path.join(OUT,f),{recursive:true,filter:served});
try{
  const r=split();
  for(const f in r.files){ const to=path.join(OUT,f); fs.mkdirSync(path.dirname(to),{recursive:true}); fs.writeFileSync(to,r.files[f]); }
  console.log('split: '+r.rooms+' rooms and '+r.stories+' stories moved out, index.html '+kb(r.before)+' to '+kb(r.after));
  warnings.forEach(w=>console.warn('split: warning: '+w));
}catch(e){
  console.warn('split: SKIPPED, index.html ships whole: '+e.message);
}
