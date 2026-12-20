const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1],els=new Map(),events={};
const {createCanvas}=require('@napi-rs/canvas');const bitmap=createCanvas(384,240);const canvas=bitmap.getContext('2d');
function element(id){if(!els.has(id))els.set(id,{textContent:'',innerHTML:'',hidden:false,style:{},dataset:{},getContext:()=>canvas,addEventListener(){},setAttribute(){},classList:{add(){},remove(){}}});return els.get(id)}
const buttons=['up','down','left','right','a','b','start','select'].map(k=>Object.assign(element('btn-'+k),{dataset:{key:k}}));
const context={console,window:null,document:{getElementById:element,querySelectorAll:s=>s==='[data-key]'?buttons:[],querySelector:()=>null,addEventListener(){}},localStorage:{m:{},getItem(k){return this.m[k]||null},setItem(k,v){this.m[k]=v}},requestAnimationFrame(){},confirm:()=>true};context.window=context;context.addEventListener=(k,v)=>events[k]=v;vm.createContext(context);vm.runInContext(js,context);const r=s=>vm.runInContext(s,context);

r('startPractice(3);resume();waveWait=0;draw()');fs.writeFileSync('arena-new.png',bitmap.toBuffer('image/png'));
r('player.x=192;player.y=120;enemies.forEach((e,i)=>{e.x=150+i*33;e.y=100+i*15});bio="bacillus";arenaAttack();tickFx(.10);draw()');fs.writeFileSync('arena-attack.png',bitmap.toBuffer('image/png'));
r('startPractice(4);resume();player.x=270;player.y=180;stormClock=2;spawnRunoff();spawnRunoff();draw()');fs.writeFileSync('storm-new.png',bitmap.toBuffer('image/png'));
console.log('Rendered arena, attack effects and storm using real Canvas2D')
