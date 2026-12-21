import assert from 'node:assert/strict';
import {candidate} from '../library/export/snapshot.mjs';
const config={origin:'https://demo.example',languages:{en:'English'},locales:['en']};
const flags={published:true,public:true,draft:false,approved:true};
const file={...flags,path:'assets/a.jpg',bytes:Buffer.from('fixture')};
const good='<meta name="ROBOTS" content="noindex,nofollow">';
function run(head,body='',assets=[]){
 return candidate([{...flags,id:'one',title:'Title',description:'D',path:'/',lang:'en',html:'<!doctype html><html><head>'+head+'</head><body>'+body+'</body></html>'}],assets,config);
}
run(good,'<img src="/assets/a.jpg?v=2">',[file]);
for(const h of ['<!-- '+good+' -->','<script>"noindex"</script>','<!-- noindex --><meta name="robots" content="index,follow">',good+'<meta name="robots" content="index">',good+'<meta name="googlebot" content="index">','<meta name="robots" content="noindex,index">','<template>'+good+'</template>'])assert.throws(()=>run(h));
for(const body of ['<img src="/missing.jpg">','<img src="https://demo.example/assets/b.jpg">','<img srcset="/assets/a.jpg 1x, /assets/b.jpg 2x">','<video poster="assets/b.jpg"></video>','<script src="/assets/b.js"></script>','<link rel="stylesheet" href="assets/b.css">','<div style="background:url(/assets/b.jpg)"></div>'])assert.throws(()=>run(good,body,[file]));
assert.throws(()=>run('',good));
console.log('PASS parsed robots, conflicts and resource manifest negatives');
