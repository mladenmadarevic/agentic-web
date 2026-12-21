const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function url(path){if(!/^\/[a-zA-Z0-9_/-]+\.(?:webp|avif|png|jpg|mp4|webm)$/.test(path)||path.startsWith('//'))throw Error('Local assets only');return path}
export function picture({src,alt,width,height,variants=[],sizes='100vw',hero=false}){
 if(typeof alt!=='string'||![width,height,...variants.map(v=>v.width)].every(v=>Number.isSafeInteger(v)&&v>0))throw Error('Invalid image');
 const set=variants.map(v=>url(v.src)+' '+v.width+'w').join(', ');
 return '<img src="'+url(src)+'" width="'+width+'" height="'+height+'" alt="'+esc(alt)+'" '+(set?'srcset="'+set+'" sizes="'+esc(sizes)+'" ':'')+(hero?'fetchpriority="high"':'loading="lazy"')+'>';
}
export function silentLoop(src,poster,label){
 return '<video muted loop playsinline controls data-loop="true" preload="none" aria-label="'+esc(label)+'" src="'+url(src)+'" poster="'+url(poster)+'"></video>';
}
