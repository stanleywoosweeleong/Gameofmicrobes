/* Original MicrobeScope music. Four-voice handheld-style synth:
   two variable-duty pulse channels, triangle bass, percussion/noise.
   Melodies and arrangements composed for this game (no sampled music). */
const chipTracks=[
 {name:"Field Link",bpm:126,style:"title",chords:[[55,59,62],[52,55,59],[48,52,55],[50,54,57],[55,59,62],[47,50,54],[48,52,55],[50,54,57]],melody:[
 [79,0,74,76,79,81,83,0],[83,81,79,76,74,0,76,0],[72,76,79,0,81,79,76,72],[74,78,81,0,78,76,74,0],
 [79,83,86,83,81,79,74,0],[78,81,83,78,76,74,71,0],[76,79,84,79,76,74,72,76],[78,81,86,81,78,76,74,0]]},
 {name:"Mystery Slides",bpm:118,style:"lab",chords:[[48,52,55],[45,48,52],[53,57,60],[55,59,62],[48,52,55],[52,55,59],[53,57,60],[55,59,62]],melody:[
 [72,76,79,0,76,74,72,0],[69,72,76,79,76,72,69,0],[77,76,72,69,72,76,77,0],[74,79,83,81,79,74,71,0],
 [79,84,83,79,76,79,74,72],[76,79,83,86,83,79,76,0],[77,81,84,81,79,77,76,72],[74,79,81,83,79,74,71,0]]},
 {name:"Under the Soil",bpm:112,style:"soil",chords:[[50,53,57],[46,50,53],[53,57,60],[48,52,55],[50,53,57],[43,46,50],[46,50,53],[45,49,52]],melody:[
 [74,0,77,76,74,69,72,0],[70,74,77,0,74,72,70,0],[69,72,77,79,77,72,69,0],[72,76,79,76,74,72,67,0],
 [74,77,81,79,77,76,74,0],[70,74,79,77,74,70,67,0],[77,74,70,74,77,81,77,0],[76,81,85,81,79,76,73,0]]},
 {name:"Living Network",bpm:104,style:"root",chords:[[53,57,60],[48,52,55],[50,53,57],[46,50,53],[53,57,60],[45,48,52],[46,50,53],[48,52,55]],melody:[
 [77,0,81,0,84,81,79,77],[76,79,84,0,79,76,72,0],[74,77,81,84,81,77,74,0],[70,74,77,0,81,77,74,0],
 [81,84,89,0,88,84,81,77],[76,79,84,88,84,79,76,0],[77,81,82,86,82,81,77,74],[76,79,84,79,76,74,72,0]]},
 {name:"Petri Showdown",bpm:158,style:"battle",chords:[[52,55,59],[48,52,55],[50,54,57],[47,51,54],[52,55,59],[48,52,55],[50,54,57],[47,51,54]],melody:[
 [76,76,79,83,81,79,76,74],[72,76,79,84,83,79,76,72],[74,74,78,81,86,81,78,74],[75,78,83,87,86,83,78,75],
 [88,88,86,83,79,83,81,79],[84,83,79,76,79,84,86,84],[86,81,78,81,86,90,88,86],[87,83,78,75,78,83,87,0]]},
 {name:"Monsoon Alert",bpm:146,style:"storm",chords:[[48,51,55],[44,48,51],[41,44,48],[43,47,50],[48,51,55],[44,48,51],[41,44,48],[43,47,50]],melody:[
 [72,75,79,0,84,79,75,72],[68,72,75,80,79,75,72,68],[77,77,80,84,80,77,72,0],[74,79,83,86,83,79,74,71],
 [84,87,91,87,84,79,75,72],[80,84,87,84,80,75,72,68],[84,80,77,72,77,80,84,77],[86,83,79,74,77,74,71,0]]}
];
const midiHz=n=>440*Math.pow(2,(n-69)/12);
let chipMaster=null,chipMusic=null,chipFx=null,chipWave25=null,chipWave12=null,chipNoise=null,chipNodes=new Set();
let chipIndex=-1,chipTick=0,chipNext=0,chipPreview=-1,mixerOpen=false;
let chipMusicLevel=.82,chipFxLevel=.9;
try{let p=JSON.parse(localStorage.getItem("microbescope-audio-v1"));if(p){if(Number.isFinite(p.music))chipMusicLevel=Math.max(0,Math.min(1,p.music));if(Number.isFinite(p.fx))chipFxLevel=Math.max(0,Math.min(1,p.fx))}}catch{}
function chipSave(){try{localStorage.setItem("microbescope-audio-v1",JSON.stringify({music:chipMusicLevel,fx:chipFxLevel}))}catch{}}
function chipPulse(duty){let real=new Float32Array(33),imag=new Float32Array(33);for(let k=1;k<33;k++){real[k]=2*Math.sin(2*Math.PI*k*duty)/(Math.PI*k);imag[k]=2*(1-Math.cos(2*Math.PI*k*duty))/(Math.PI*k)}return ac.createPeriodicWave(real,imag)}
function chipUnlock(){
 try{
  if(!ac){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;ac=new Audio();chipMaster=ac.createGain();chipMusic=ac.createGain();chipFx=ac.createGain();
   let limiter=ac.createDynamicsCompressor();limiter.threshold.value=-15;limiter.knee.value=9;limiter.ratio.value=5;limiter.attack.value=.004;limiter.release.value=.13;
   chipMusic.connect(chipMaster);chipFx.connect(chipMaster);chipMaster.connect(limiter);limiter.connect(ac.destination);
   chipMaster.gain.value=sound?.82:0;chipMusic.gain.value=chipMusicLevel;chipFx.gain.value=chipFxLevel;
   chipWave25=chipPulse(.25);chipWave12=chipPulse(.125);chipNoise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.28),ac.sampleRate);let a=chipNoise.getChannelData(0),seed=12345;for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=seed/2147483648-1}
  }
  if(ac.state!=="running")ac.resume().catch(()=>{});return true
 }catch{return false}
}
function chipLevel(node,value){if(node&&ac){node.gain.cancelScheduledValues(ac.currentTime);node.gain.setTargetAtTime(value,ac.currentTime,.025)}}
/* v0.6.8: sound is on by default. A player who turns it off keeps that choice on later launches. */
const CHIP_SOUND_KEY="gameofmicrobes-sound-v1";
function chipSavedSound(){try{return localStorage.getItem(CHIP_SOUND_KEY)!=="off"}catch{return true}}
function chipRemember(on){try{localStorage.setItem(CHIP_SOUND_KEY,on?"on":"off")}catch{}}
function chipLabel(){let b=$("sound");if(!b)return;b.textContent=tr(sound?"♫ Sound on":"♫ Sound off");b.setAttribute("aria-pressed",String(sound))}
function chipSetSound(on){sound=on;chipRemember(on);if(on&&!chipUnlock()){sound=false;}chipLabel();chipLevel(chipMaster,sound?.82:0);if(!sound)chipStopMusic()}
function chipTrackNode(node,gain,bus,stop){node.connect(gain);gain.connect(bus);let entry={node,gain,bus};chipNodes.add(entry);node.onended=()=>{chipNodes.delete(entry);try{node.disconnect();gain.disconnect()}catch{}};node.stop(stop)}
function chipOsc(note,at,duration,amp,wave,bus,endNote=null){
 if(!ac||!bus||amp<=0||!note)return;
 let o=ac.createOscillator(),g=ac.createGain(),end=at+duration;
 if(wave==="pulse25")o.setPeriodicWave(chipWave25);else if(wave==="pulse12")o.setPeriodicWave(chipWave12);else o.type=wave;
 o.frequency.setValueAtTime(midiHz(note),at);if(endNote!==null)o.frequency.exponentialRampToValueAtTime(midiHz(endNote),end);
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(amp,at+.004);g.gain.setValueAtTime(amp*.74,Math.max(at+.005,end-.025));g.gain.exponentialRampToValueAtTime(.0001,end);
 o.start(at);chipTrackNode(o,g,bus,end+.005);
}
function chipDrum(kind,at,amp,bus){
 if(kind==="kick"){chipOsc(48,at,.115,amp,"sine",bus,29);return}
 let o=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter(),dur=kind==="snare"?.10:.035;
 o.buffer=chipNoise;f.type=kind==="snare"?"bandpass":"highpass";f.frequency.value=kind==="snare"?1600:6200;f.Q.value=.7;
 o.connect(f);f.connect(g);g.connect(bus);g.gain.setValueAtTime(amp,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);let entry={node:o,gain:g,bus};chipNodes.add(entry);o.onended=()=>{chipNodes.delete(entry);try{o.disconnect();g.disconnect();f.disconnect()}catch{}};
 o.start(at);o.stop(at+dur);
}
function chipStopMusic(){if(ac)for(let e of [...chipNodes])if(e.bus===chipMusic){try{e.gain.gain.cancelScheduledValues(ac.currentTime);e.gain.gain.setValueAtTime(0,ac.currentTime);e.node.stop(ac.currentTime+.005)}catch{}chipNodes.delete(e)}chipIndex=-1;chipTick=0;chipNext=0}
function chipChoose(){if(mixerOpen&&chipPreview>=0)return chipPreview;if(mixerOpen||helpOpen||!["intro","world","focus","analysis","complete","summary","arcadeMenu"].includes(screenMode))return -1;if(screenMode==="intro"||screenMode==="summary"||screenMode==="arcadeMenu")return 0;return state.chapter+1}
function chipPattern(track,tick){
 let i=tick%128,b=Math.floor(i/16),s=i%16,c=track.chords[b],motif=track.melody[b],fast=["battle","storm"].includes(track.style),soft=track.style==="root",v=Math.floor(tick/128)%2;
 // Alternating arrangements on each pass: pulse two opens into a denser arpeggio.
 let notes=[],drums=[];
 if(s%2===0&&motif[s/2])notes.push({note:motif[s/2],dur:soft?1.8:fast?1.45:1.65,amp:fast?.16:.145,wave:"pulse25"});
 if(v&&s===15&&motif[7]&&b%2===0)notes.push({note:motif[7]+2,dur:.75,amp:.085,wave:"pulse25"});
 if(fast||v||s%2===0){let pattern=soft?[0,1,2,1,0,2,1,2]:[0,2,1,2,0,1,2,1];notes.push({note:c[pattern[s%8]]+12+(v&&s%4===3?12:0),dur:soft?1.65:.72,amp:soft?.047:.057,wave:"pulse12"})}
 if(s%4===0||(fast&&s%4===2)){let bass= s===8?c[2]-12:c[0]-12;notes.push({note:bass,dur:fast?1.6:3.0,amp:.145,wave:"triangle"})}
 if(s===0||s===8||(fast&&(s===6||s===14)))drums.push(["kick",.16]);
 if(s===4||s===12)drums.push(["snare",soft?.06:.10]);
 if((fast&&s%2===0)||s%4===2)drums.push(["hat",soft?.018:.035]);
 return {notes,drums};
}
function chipMusicStep(){
 if(!sound||!ac||ac.state!=="running")return;
 const index=chipChoose();if(index<0){if(chipIndex>=0)chipStopMusic();return}
 if(chipIndex!==index){chipStopMusic();chipIndex=index;chipNext=ac.currentTime+.035}
 const track=chipTracks[index],sixteenth=60/track.bpm/4,now=ac.currentTime;
 if(chipNext<now-.05)chipNext=now+.02;
 for(let safety=0;chipNext<now+.13&&safety<10;safety++){
  let p=chipPattern(track,chipTick);for(let n of p.notes)chipOsc(n.note,chipNext,n.dur*sixteenth,n.amp,n.wave,chipMusic);
  for(let [kind,amp] of p.drums)chipDrum(kind,chipNext,amp,chipMusic);
  chipNext+=sixteenth;chipTick=(chipTick+1)%256
 }
}
/* v0.6.7: iPhones suspend audio after a call or app switch; wake it on return or on the next touch,
   so "Sound on" never stays silent.
   v0.6.8: browsers only allow audio after a tap or key press, so with sound on by default the first
   tap or key press anywhere (Begin Mission, a game button, the D-pad) starts the audio and music. */
function chipWake(){if(!sound)return;if(!ac){if(!chipUnlock()){sound=false;chipLabel()}return}if(ac.state!=="running")ac.resume().catch(()=>{})}
if(typeof document!=="undefined"&&typeof document.addEventListener==="function"){document.addEventListener("visibilitychange",()=>{if(!document.hidden&&ac)chipWake()});for(let type of ["pointerdown","touchend","mousedown","click","keydown"])document.addEventListener(type,chipWake,true)}
function chipEffect(kind){
 if(!sound||!ac||ac.state!=="running"||!chipFx)return;
 let t=ac.currentTime+.012,seq=(notes,delta,len,amp=.22,wave="pulse25")=>notes.forEach((n,i)=>chipOsc(n,t+i*delta,len,amp,wave,chipFx));
 if(kind==="pickup"){seq([76,79,84],.055,.10,.205);chipOsc(48,t,.09,.09,"triangle",chipFx)}
 else if(kind==="win"){seq([72,76,79,84,83,84,88],.085,.15,.22);seq([48,55,60],.21,.18,.14,"triangle");chipDrum("kick",t,.13,chipFx)}
 else if(kind==="hit"){chipOsc(57,t,.15,.25,"pulse25",chipFx,37);chipDrum("snare",t,.10,chipFx)}
 else if(kind==="attack"){chipOsc(81,t,.085,.17,"pulse12",chipFx,52);chipDrum("hat",t,.09,chipFx)}
 else if(kind==="dash"){chipOsc(50,t,.12,.17,"pulse12",chipFx,88);chipDrum("hat",t,.045,chipFx)}
 else seq([72],.04,.045,.11,"pulse25")
}
/* v0.7.0: track names follow the chosen language; rebuilt when the language changes. */
function chipTrackOptions(){const track=$("trackPreview");if(!track)return;let v=track.value;track.innerHTML=chipTracks.map((s,i)=>'<option value="'+i+'">'+esc(tr(s.name))+' · '+s.bpm+' BPM</option>').join("");if(v!==undefined&&v!=="")track.value=v}
function chipMixerInit(){
 const panel=$("audioPanel"), music=$("musicVolume"),fx=$("effectsVolume"),track=$("trackPreview");
 if(!panel||!music||!fx||!track)return;
 music.value=Math.round(chipMusicLevel*100);fx.value=Math.round(chipFxLevel*100);
 chipTrackOptions();
 const setReadout=()=>{$("musicValue").textContent=music.value+"%";$("effectsValue").textContent=fx.value+"%"};setReadout();
 music.oninput=()=>{chipMusicLevel=Number(music.value)/100;chipLevel(chipMusic,chipMusicLevel);setReadout();chipSave()};
 fx.oninput=()=>{chipFxLevel=Number(fx.value)/100;chipLevel(chipFx,chipFxLevel);setReadout();chipSave()};
 bind("musicMixer",()=>{mixerOpen=true;releaseKeys();chipPreview=-1;track.value=String(state.chapter+1);if(typeof panel.showModal==="function")panel.showModal();else panel.hidden=false;});
 bind("previewTrack",()=>{chipSetSound(true);if(!sound){$("previewLabel").textContent=tr("Audio unavailable in this browser.");return}chipPreview=Number(track.value);chipStopMusic();$("previewLabel").textContent=tr("Previewing: {x}",{x:tr(chipTracks[chipPreview].name)})});
 bind("previewEffect",()=>{chipSetSound(true);chipEffect("pickup")});
 const close=()=>{mixerOpen=false;chipPreview=-1;chipStopMusic();$("previewLabel").textContent=tr("Choose a track to listen.");if(panel.open&&typeof panel.close==="function")panel.close();else panel.hidden=true;releaseKeys()};
 bind("audioClose",close);panel.addEventListener("cancel",e=>{e.preventDefault();close()});
 track.onchange=()=>{if(chipPreview>=0){chipPreview=Number(track.value);chipStopMusic();$("previewLabel").textContent=tr("Previewing: {x}",{x:tr(chipTracks[chipPreview].name)})}};
}
