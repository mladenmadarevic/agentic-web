export function enhanceVideo(video){
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const sync=()=>{if(media.matches||document.hidden)video.pause();else if(video.muted&&video.dataset.loop==='true')video.play().catch(()=>{video.controls=true})};
 media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
 return ()=>{media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);video.pause()};
}
