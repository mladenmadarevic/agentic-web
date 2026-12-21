export function validate(rows,config){
 const ids=new Set(),paths=new Set();
 for(const r of rows){
  if(!r.id||typeof r.id!=='string'||!r.title?.trim()||!r.description?.trim()||!Object.hasOwn(config.languages,r.lang)||!/^\/(?:[a-z0-9-]+\/)*$/.test(r.path)||ids.has(r.id)||paths.has(r.path))throw Error('Invalid or duplicate page');
  ids.add(r.id);paths.add(r.path);
 }
 for(const r of rows)for(const id of r.links||[])if(!ids.has(id))throw Error('Missing relationship');
}
export function eligible(r){return r.published===true&&r.approved===true&&r.public===true&&r.draft===false}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function policy(config){
 const {origin,environment,releaseApproved,releasedOrigin}=config;
 if(new URL(origin).origin!==origin||!origin.startsWith('https://'))throw Error('Trusted origin required');
 const live=environment==='production'&&releaseApproved===true&&releasedOrigin===origin;
 return {live,publicCrawl:live||environment==='demo'};
}
export function seo(r,rows,config){
 const {origin}=config,{live}=policy(config);
 const index=live&&eligible(r)&&r.index===true,url=origin+r.path;
 const tags=[['name','description',r.description],['name','robots',index?'index, follow':'noindex, nofollow'],['property','og:title',r.title],['property','og:url',url],['property','og:description',r.description],['property','og:type',r.article?'article':'website']];
 const schema={'@context':'https://schema.org','@type':r.article?'Article':'WebPage',name:r.title,url,inLanguage:r.lang};
 return '<title>'+escape(r.title)+'</title>'+tags.map(([k,a,v])=>'<meta '+k+'="'+a+'" content="'+escape(v)+'">').join('')+'<link rel="canonical" href="'+escape(url)+'">'+(index&&r.group?rows.filter(x=>x.group===r.group&&eligible(x)&&x.index===true).map(x=>'<link rel="alternate" hreflang="'+escape(x.lang)+'" href="'+escape(origin+x.path)+'">').join(''):'')+'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>';
}
export function discovery(rows,config){
 const {origin,blocked=[],redirects={}}=config,{live,publicCrawl}=policy(config);
 const urls=rows.filter(x=>eligible(x)&&x.index===true&&live);
 for(const [a,b] of Object.entries(redirects))if(!/^\/(?:[a-z0-9-]+\/)*$/.test(a)||rows.some(r=>r.path===a)||!urls.some(r=>r.path===b)||Object.hasOwn(redirects,b))throw Error('Unsafe redirect');
 if(blocked.some(x=>!/^[\w-]+$/.test(x)))throw Error('Invalid crawler');
 return {robots:'User-agent: *\n'+(publicCrawl?'Allow: /':'Disallow: /')+blocked.map(x=>'\n\nUser-agent: '+x+'\nDisallow: /').join(''),sitemap:urls.length?'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(x=>'<url><loc>'+escape(origin+x.path)+'</loc></url>').join('')+'</urlset>':null,redirects};
}
