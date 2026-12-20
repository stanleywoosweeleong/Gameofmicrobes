const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/soundtrack.js','utf8');
const stats={osc:0,noise:0,stop:0,waves:0};
const param=()=>({value:0,setValueAtTime(v){assert(Number.isFinite(v));this.value=v},linearRampToValueAtTime(v){assert(Number.isFinite(v))},exponentialRampToValueAtTime(v){assert(v>0)},cancelScheduledValues(){},setTargetAtTime(v){assert(v>=0);this.value=v}});
const node=()=>({connect(){},disconnect(){},start(t){assert(Number.isFinite(t))},stop(t){assert(Number.isFinite(t));stats.stop++},frequency:param(),gain:param(),Q:param(),setPeriodicWave(){stats.waves++}});
class AudioContext{
 constructor(){this.state='running';this.currentTime=0;this.sampleRate=44100;this.destination=node()}
 createGain(){return node()}createOscillator(){stats.osc++;return node()}createBufferSource(){stats.noise++;return node()}createBiquadFilter(){return node()}
 createDynamicsCompressor(){return {...node(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()}}
 createPeriodicWave(a,b){assert.equal(a.length,b.length);return {a,b}}
 createBuffer(_,n){return {getChannelData(){return new Float32Array(n)}}}resume(){return Promise.resolve()}
}
const el={textContent:'',setAttribute(){}};
const ctx={console,AudioContext,Float32Array,localStorage:{getItem(){return null},setItem(){}},$(){return el}};
ctx.tr=s=>s;ctx.esc=s=>String(s);ctx.window=ctx;vm.createContext(ctx);
vm.runInContext('let sound=false,ac=null,screenMode="intro",helpOpen=false,state={chapter:0};'+source,ctx);
const r=s=>vm.runInContext(s,ctx);
assert.equal(r('chipTracks.length'),6);
assert.equal(r('new Set(chipTracks.map(t=>JSON.stringify(t.melody))).size'),6);
assert(r('chipTracks.every(t=>t.melody.length===8&&t.chords.length===8&&t.melody.every(b=>b.length===8)&&t.bpm>=100)'));
assert(r('chipTracks.every(t=>Array.from({length:256},(_,i)=>chipPattern(t,i)).every(p=>p.notes.every(n=>Number.isFinite(n.note)&&n.note>0&&n.dur>0&&n.amp>0)))'));
r('chipSetSound(true);chipMusicStep()');assert.equal(r('chipIndex'),0);assert(stats.osc>0&&stats.waves>0);
for(let chapter=0;chapter<5;chapter++){
 r('screenMode="world";state.chapter='+chapter+';ac.currentTime+=1;chipMusicStep()');assert.equal(r('chipIndex'),chapter+1);
 for(let i=0;i<16;i++)r('ac.currentTime+=.13;chipMusicStep()');
}
assert(stats.noise>0);
r('mixerOpen=true;chipPreview=2;chipMusicStep()');assert.equal(r('chipIndex'),2);
r('mixerOpen=false;helpOpen=true;chipMusicStep()');assert.equal(r('chipIndex'),-1);
for(let k of ['pickup','win','hit','attack','dash','click'])r('chipEffect('+JSON.stringify(k)+')');
r('chipSetSound(false)');assert.equal(r('chipMaster.gain.value'),0);assert.equal(r('chipIndex'),-1);
console.log('PASS: six unique 8-bar chiptunes, two pulse voices, bass/noise scheduling, chapter transitions, preview, pause, sound effects and mute. Mock WebAudio graph:',stats);
