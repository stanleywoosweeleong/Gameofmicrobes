// v0.6.8: sound on by default, audio unlocked by the first tap or key press, mute remembered.
const fs=require('fs'),vm=require('vm'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
assert(html.includes('aria-pressed="true" data-t-title="Toggle sound" title="Toggle sound">♫ Sound on</button>'),'button starts as Sound on');
function launch(saved){
 const els=new Map(),docEvents={},stats={contexts:0,resumes:0};
 const canvas=new Proxy({measureText:t=>({width:t.length*4})},{get(o,k){return k in o?o[k]:(()=>{})},set(o,k,v){o[k]=v;return true}});
 const element=id=>{if(!els.has(id))els.set(id,{id,textContent:'',innerHTML:'',hidden:false,style:{},dataset:{},attrs:{},getContext:()=>canvas,handlers:{},addEventListener(type,fn){this.handlers[type]=fn},setAttribute(k,v){this.attrs[k]=v},classList:{add(){},remove(){}}});return els.get(id)};
 const param=()=>({value:0,setValueAtTime(v){this.value=v},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){this.value=v}});
 const node=()=>({connect(){},disconnect(){},start(){},stop(){},frequency:param(),gain:param(),Q:param(),setPeriodicWave(){}});
 class AudioContext{constructor(){stats.contexts++;this.state='suspended';this.currentTime=0;this.sampleRate=44100;this.destination=node()}
  createGain(){return node()}createOscillator(){stats.osc=(stats.osc||0)+1;return node()}createBufferSource(){return node()}createBiquadFilter(){return node()}
  createDynamicsCompressor(){return {...node(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()}}
  createPeriodicWave(){return {}}createBuffer(_,n){return {getChannelData(){return new Float32Array(n)}}}
  resume(){stats.resumes++;this.state='running';return Promise.resolve()}}
 const store={m:{"gameofmicrobes-lang-v1":"en",...saved},getItem(k){return k in this.m?this.m[k]:null},setItem(k,v){this.m[k]=String(v)}};
 const ctx={console,AudioContext,Float32Array,window:null,document:{hidden:false,getElementById:element,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(type,fn,cap){(docEvents[type]??=[]).push(fn)}},localStorage:store,requestAnimationFrame(){},confirm:()=>true,addEventListener(){}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(js,ctx);
 const fire=type=>(docEvents[type]||[]).forEach(fn=>fn({type}));
 return {r:s=>vm.runInContext(s,ctx),btn:element('sound'),store,stats,fire};
}
// 1. New player: sound on, no audio before a gesture, first tap starts audio and music.
let g=launch({});
assert.equal(g.r('sound'),true);assert.equal(g.btn.textContent,'♫ Sound on');assert.equal(g.btn.attrs['aria-pressed'],'true');
assert.equal(g.stats.contexts,0,'no AudioContext before a tap');g.r('chipMusicStep()');assert.equal(g.r('chipIndex'),-1);
g.fire('pointerdown');assert.equal(g.stats.contexts,1);assert.equal(g.r('ac.state'),'running');
g.r('chipMusicStep()');assert.equal(g.r('chipIndex'),0,'title music starts after first tap');assert(g.stats.osc>0);
g.fire('touchend');g.fire('click');assert.equal(g.stats.contexts,1,'only one AudioContext');
// 2. iPhone interruption: suspended after a call, wakes on return or next tap.
g.r('ac.state="interrupted"');g.fire('visibilitychange');assert.equal(g.r('ac.state'),'running');
g.r('ac.state="suspended"');g.fire('touchend');assert.equal(g.r('ac.state'),'running');
// 3. Player mutes: remembered.
g.btn.onclick();assert.equal(g.r('sound'),false);assert.equal(g.btn.textContent,'♫ Sound off');assert.equal(g.store.m['gameofmicrobes-sound-v1'],'off');
// 4. Relaunch after mute: stays off, a tap does not start audio.
let h=launch(g.store.m);assert.equal(h.r('sound'),false);assert.equal(h.btn.textContent,'♫ Sound off');assert.equal(h.btn.attrs['aria-pressed'],'false');
h.fire('pointerdown');h.fire('keydown');assert.equal(h.stats.contexts,0,'muted player gets no audio on tap');
h.btn.onclick();assert.equal(h.r('sound'),true);assert.equal(h.store.m['gameofmicrobes-sound-v1'],'on');assert.equal(h.r('ac.state'),'running');
// 5. Keyboard-only first gesture also unlocks.
let k=launch({});k.fire('keydown');assert.equal(k.stats.contexts,1);assert.equal(k.r('ac.state'),'running');
// 6. Browser without Web Audio: label falls back to Sound off without crashing.
let n=launch({});n.r('window.AudioContext=undefined');n.fire('pointerdown');assert.equal(n.r('sound'),false);assert.equal(n.btn.textContent,'♫ Sound off');
console.log('PASS: sound on by default, first tap or key unlocks audio and title music, iPhone wake kept, mute remembered across launches, unmute remembered.');
