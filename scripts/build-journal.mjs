import fs from 'node:fs';
import path from 'node:path';
const dsj=fs.existsSync('src/App.tsx'), brand=dsj?'Digital Securities Journal':'Frontier Stack Journal', base=dsj?'articles':'', rel=dsj?'':'../';
const src='articles', out=dsj?'articles':'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
const data=fs.readdirSync(src).filter(n=>/^[a-z0-9-]+\.md$/.test(n)).map(n=>{
 const raw=fs.readFileSync(path.join(src,n),'utf8'), m=raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
 if(!m)throw Error('Missing metadata: '+n);
 const meta={};for(const line of m[1].split(/\r?\n/)){const i=line.indexOf(':');if(i>0)meta[line.slice(0,i).trim()]=line.slice(i+1).trim()}
 for(const k of ['title','deck','category','date'])if(!meta[k])throw Error('Missing '+k+' in '+n);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(meta.date))throw Error('Invalid date');
 return {...meta,slug:n.slice(0,-3),body:m[2]};
}).sort((a,b)=>b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug));
const shell=(title,body,r,description='')=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="'+esc(description)+'"><title>'+esc(title)+' | '+brand+'</title><link rel="stylesheet" href="'+r+'journal.css"></head><body><header><a href="'+r+'index.html">'+brand+'</a><a href="'+r+'index.html">Research archive</a></header>'+body+'<footer>'+brand+' · Research and analysis</footer></body></html>';
function render(s){return s.trim().split(/\r?\n\s*\r?\n/).map(b=>{if(b.startsWith('## '))return '<h2>'+esc(b.slice(3))+'</h2>';if(b.split(/\r?\n/).every(l=>l.startsWith('- ['))){return '<ul>'+b.split(/\r?\n/).map(l=>{const m=l.match(/^- \[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/);return m?'<li><a href="'+esc(m[2])+'">'+esc(m[1])+'</a></li>':'<li>'+esc(l)+'</li>'}).join('')+'</ul>'}return '<p>'+esc(b)+'</p>'}).join('\n')}
for(const a of data)write(path.join(src,a.slug+'.html'),shell(a.title,'<main class="article"><p class="eyebrow">'+esc(a.category)+' · '+esc(a.date)+'</p><h1>'+esc(a.title)+'</h1><p class="deck">'+esc(a.deck)+'</p>'+render(a.body)+'</main>',rel,a.deck));
const cards=data.map(a=>'<a class="card" data-category="'+esc(a.category)+'" href="'+(dsj?'':'articles/')+a.slug+'.html"><p class="eyebrow">'+esc(a.category)+' · '+esc(a.date)+'</p><h2>'+esc(a.title)+'</h2><p>'+esc(a.deck)+'</p></a>').join('');
write(path.join(out,'index.html'),shell('Research archive','<main><p class="eyebrow">Research edition</p><h1>'+brand+'</h1><p class="deck">'+(dsj?'Research on digital securities and market infrastructure':'Research on AI systems, computation and infrastructure')+'</p><label for="search">Search articles</label><br><input id="search" type="search" placeholder="Search by topic or title"><nav id="filters" aria-label="Topics"></nav><div class="grid" id="archive">'+cards+'</div></main><script src="journal.js" defer></script>',''));
write(path.join(out,'content.json'),JSON.stringify(data.map(({body,...a})=>a),null,2)+'\n');
if(dsj)for(const target of ['docs/articles','public/articles']){fs.mkdirSync(target,{recursive:true});for(const f of fs.readdirSync(src))if(/\.(html|css|js|json)$/.test(f))fs.copyFileSync(path.join(src,f),path.join(target,f));}
console.log('Generated '+data.length+' articles');
