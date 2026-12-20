const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1],els=new Map(),events={};
const canvas=new Proxy({measureText:t=>({width:t.length*4})},{get(o,k){return k in o?o[k]:(()=>{})},set(o,k,v){o[k]=v;return true}});
function element(id){if(!els.has(id))els.set(id,{textContent:'',innerHTML:'',hidden:false,style:{},dataset:{},getContext:()=>canvas,addEventListener(){},setAttribute(){},classList:{add(){},remove(){}}});return els.get(id)}
const buttons=['up','down','left','right','a','b','start','select'].map(k=>Object.assign(element('btn-'+k),{dataset:{key:k}}));
const context={console,window:null,document:{getElementById:element,querySelectorAll:s=>s==='[data-key]'?buttons:[],querySelector:()=>null,addEventListener(){}},localStorage:{m:{"gameofmicrobes-lang-v1":"en"},getItem(k){return this.m[k]||null},setItem(k,v){this.m[k]=v}},requestAnimationFrame(){},confirm:()=>true};context.window=context;context.addEventListener=(k,v)=>events[k]=v;vm.createContext(context);vm.runInContext(js,context);const r=s=>vm.runInContext(s,context);

r('startPractice(3);resume();bio="bacillus";pressed.add("a")')
let frames=0;
for(;frames<10000&&r('screenMode')==='world';frames++){
 r(`(()=>{let alive=enemies.filter(e=>e.hp>0).sort((a,b)=>dist(player,a)-dist(player,b));for(let key of ["up","down","left","right"])pressed.delete(key);if(alive.length){let e=alive[0],d=dist(player,e);if(d>64){if(Math.abs(e.x-player.x)>10)pressed.add(e.x>player.x?"right":"left");if(Math.abs(e.y-player.y)>10)pressed.add(e.y>player.y?"down":"up")}else if(d<22){if(Math.abs(e.x-player.x)>8)pressed.add(e.x>player.x?"left":"right");if(Math.abs(e.y-player.y)>8)pressed.add(e.y>player.y?"up":"down")}}step(.04);t+=.04;})()`);
}
console.log('continuous-action test',frames,r('state.arenaWave'),r('state.retries'),r('screenMode'),r('energy'));
assert.equal(r('screenMode'),'complete')
