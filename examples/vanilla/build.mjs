import {mkdirSync,writeFileSync,cpSync} from 'node:fs';
import {seo} from './library/core/content.mjs';
const nav='<nav><a href="/">Ink Studio</a> ? <a href="/work/">Work</a></nav>';
for(const [path,title,description] of [['/','Ink Studio','An independent letterpress workshop.'],['/work/','Work','Two-colour posters and hand-bound editions.']]){
 mkdirSync('dist'+path,{recursive:true});
 writeFileSync('dist'+path+'index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">'+seo({path,title,description,lang:'en'},[],{origin:'https://print.example'})+'<link rel="stylesheet" href="/assets/css/main.css"><link rel="stylesheet" href="/motion/motion.css"><script src="/motion/boot.js"></script></head><body>'+nav+'<main><h1 data-motion="text-words">'+title+'</h1><p>'+description+'</p></main><script src="/gsap.min.js"></script><script src="/ScrollTrigger.min.js"></script><script src="/SplitText.min.js"></script><script type="module">import {mountMotion} from "/motion/index.js";mountMotion()</script></body></html>');
}
for(const file of ['gsap','ScrollTrigger','SplitText'])cpSync('node_modules/gsap/dist/'+file+'.min.js','dist/'+file+'.min.js');
cpSync('library/motion','dist/motion',{recursive:true});cpSync('assets','dist/assets',{recursive:true});
