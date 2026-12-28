import {readFileSync,writeFileSync} from 'node:fs';
const read=k=>readFileSync(new URL(k,import.meta.url),'utf8');
const data=JSON.parse(read('./locales.json'));
const runtime=read('./lookup.js.txt').trim();
const site='https://ziontechgroup.com';
const base=site+'/knowledge-base-copilot/';
const network=site+'/zion-app-network/';
const repo='https://github.com/Zion-support/knowledge-base-copilot';
const route=l=>l.route?'index-'+l.route+'.html':'';
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css='body{font:16px/1.55 system-ui,sans-serif;margin:auto;max-width:720px;padding:clamp(18px,4vw,32px);background:#0d1117;color:#e6edf3;overflow-wrap:anywhere}h1,a{color:#8dc7ff}a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #a4d7ff;outline-offset:3px}nav{display:flex;flex-wrap:wrap;gap:8px 16px}nav [aria-current]{font-weight:700}label{display:block;margin-top:14px}textarea,input{box-sizing:border-box;width:100%;padding:.5rem;margin:.2rem 0}button{background:#1f6feb;color:#fff;border:0;padding:.6rem 1rem;border-radius:8px;margin-top:10px}#out{margin-top:1rem;background:#161b22;padding:1rem;border-radius:8px;white-space:pre-wrap}';
for(const [lang,l] of Object.entries(data)){
 const [title,heading,intro,article,placeholder,question,questionPlaceholder,go,result,index,gap,contact,nav,dir,hub]=l.copy.map(esc);
 const seo=Object.entries(data).map(([k,v])=>'<link rel="alternate" hreflang="'+k+'" href="'+base+route(v)+'">');
 const links=Object.entries(data).map(([k,v])=>'<a hreflang="'+k+'" lang="'+k+'" href="./'+route(v)+'"'+(k===lang?' aria-current="page"':'')+'>'+esc(v.language)+'</a>');
 const hubUrl=lang==='en'?site+'/apps/':network+'home-'+l.directory+'.html';
 const hubLang=lang==='en'?'':' hreflang="'+lang+'"';
 const gapUrl=site+'/knowledge-gap-finder/'+(lang==='en'?'':l.directory+'/');
 const exerciseLinks=Object.entries(data).filter(([k])=>k!==lang).map(([k,v])=>'<a hreflang="'+k+'" lang="'+k+'" href="./'+route(v)+'#snippet-check">'+esc(v.language)+'</a>');
 const html=['<!doctype html>','<html lang="'+lang+'">','<head>','<meta charset="utf-8">','<meta name="viewport" content="width=device-width, initial-scale=1">','<title>'+title+' | Zion Tech Group</title>','<meta name="description" content="'+intro+'">','<link rel="canonical" href="'+base+route(l)+'">',...seo,'<link rel="alternate" hreflang="x-default" href="'+base+'">','<style>'+css+'</style>','</head>','<body>',
  '<header><h1>'+title+'</h1><p>'+intro+'</p><nav aria-label="'+nav+'">'+links.join('')+'</nav></header>',
  '<main><section aria-labelledby="snippet-check"><h2 id="snippet-check" tabindex="-1">'+heading+'</h2><p id="local-hint">'+esc(l.hint)+'</p><p id="match-method">'+esc(l.methodNote)+'</p><label for="kb">'+article+'</label><textarea id="kb" rows="4" aria-describedby="local-hint" placeholder="'+placeholder+'"></textarea>',
  '<label for="q">'+question+'</label><input id="q" type="text" autocomplete="off" aria-describedby="match-method" placeholder="'+questionPlaceholder+'">',
  '<button id="ask" type="button" aria-describedby="match-method">'+go+'</button><div id="out" role="status" aria-live="polite" data-result="'+result+'" data-index="'+index+'" data-empty="'+gap+'" data-contact="'+contact+'"></div></section>',
  '<p><a id="directory-return" href="'+network+'directory-'+l.directory+'.html" hreflang="'+lang+'">'+dir+'</a></p>',
  '<p id="exercise-language-label" aria-hidden="true">'+esc(l.exerciseLanguage)+'</p><nav aria-label="'+esc(l.exerciseLanguage)+'">'+exerciseLinks.join('')+'</nav>',
  '</main><footer><p><a href="'+hubUrl+'"'+hubLang+'>← '+hub+'</a> · <a href="'+repo+'">GitHub</a> · <a href="'+site+'/rag-forge/">RAG Forge</a></p><p id="gap-handoff"><a id="gap-planning-link" href="'+gapUrl+'" lang="'+lang+'" hreflang="'+lang+'">'+esc(l.gapHandoff.label)+'</a>. '+esc(l.gapHandoff.description)+'</p></footer>',
  '<script>'+runtime+'</script>','</body>','</html>',''].join('\n');
 const out=new URL('../'+(route(l)||'index.html'),import.meta.url);
 if(process.argv.includes('--check')){if(readFileSync(out,'utf8')!==html)throw Error('Refresh '+out.pathname);}else writeFileSync(out,html);
}
