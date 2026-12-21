import {seo,validate,discovery} from '../library/core/content.mjs';
import {picture} from '../library/core/responsive.mjs';
import assert from 'node:assert/strict';
const config={origin:'https://demo.example',environment:'production',releaseApproved:true,releasedOrigin:'https://demo.example',languages:{en:'English',hr:'Hrvatski'}};
const a={id:'a',path:'/',lang:'en',title:'A < B',group:'home',description:'D',approved:true,draft:false,index:true,public:true,published:true};
const b={...a,id:'b',path:'/hr/',lang:'hr',draft:true};
validate([a,b],config);
assert.throws(()=>validate([a,a],config));
assert.throws(()=>validate([{...a,links:['other']}],config));
assert(!seo(a,[a,b],config).includes('hreflang="hr"'));
assert(seo(a,[a,{...b,draft:false}],config).includes('hreflang="hr"'));
assert(!discovery([a,b],config).sitemap.includes('/hr/'));
assert.throws(()=>discovery([a,b],{...config,redirects:{'/':'/hr/'}}));
assert(picture({src:'/sample.jpg',width:200,height:100,alt:'"'}).includes('&quot;'));
console.log('Content, metadata, alternate, sitemap, redirect and media fixtures passed');

assert.throws(()=>discovery([a,{...b,draft:false}],{...config,redirects:{'/':'/hr/'}}));
const demo={...config,environment:'demo'};
assert.match(discovery([a],demo).robots,/Allow: \//);
assert.equal(discovery([a],demo).sitemap,null);
assert.match(seo(a,[a],demo),/noindex/);
for(const overrides of [{environment:'staging'},{releaseApproved:'true'},{releasedOrigin:'https://wrong.example'},{environment:undefined,live:true}]){
 const locked={...config,...overrides};
 assert.match(discovery([a],locked).robots,/Disallow/);
 assert.equal(discovery([a],locked).sitemap,null);
 assert.match(seo(a,[a],locked),/noindex/);
}
assert.match(discovery([a],config).sitemap,/demo.example/);
