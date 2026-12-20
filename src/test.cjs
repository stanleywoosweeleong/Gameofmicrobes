const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1],els=new Map(),events={};
const canvas=new Proxy({measureText:t=>({width:t.length*4})},{get(o,k){return k in o?o[k]:(()=>{})},set(o,k,v){o[k]=v;return true}});
function element(id){if(!els.has(id))els.set(id,{textContent:'',innerHTML:'',hidden:false,style:{},dataset:{},getContext:()=>canvas,handlers:{},addEventListener(type,fn){this.handlers[type]=fn},setAttribute(){},classList:{add(){},remove(){}}});return els.get(id)}
const buttons=['up','down','left','right','a','b','start','select'].map(k=>Object.assign(element('btn-'+k),{dataset:{key:k}}));
const context={console,window:null,document:{getElementById:element,querySelectorAll:s=>s==='[data-key]'?buttons:[],querySelector:()=>null,addEventListener(){}},localStorage:{m:{"gameofmicrobes-lang-v1":process.env.GOM_TEST_LANG||"en"},getItem(k){return this.m[k]||null},setItem(k,v){this.m[k]=v}},requestAnimationFrame(){},confirm:()=>true};context.window=context;context.addEventListener=(k,v)=>events[k]=v;vm.createContext(context);vm.runInContext(js,context);const r=s=>vm.runInContext(s,context);
assert.equal(r('screenMode'),'intro');r('cmd("a")');assert.equal(r('screenMode'),'world');
// Rapid multitouch and Safari synthetic click: only one logical action edge; all releases clear held state.
r('let inputCalls=0;let originalCmd=cmd;cmd=k=>{inputCalls++};down("a","finger1");down("a","finger2");up("finger1")');
assert.equal(r('inputCalls'),1);assert.equal(r('pressed.has("a")'),true);r('up("finger2")');assert.equal(r('pressed.has("a")'),false);
const aButton=element('btn-a');let prevented=0;const evt={pointerId:24,button:0,cancelable:true,preventDefault(){prevented++}};
for(let i=0;i<20;i++){aButton.handlers.pointerdown(evt);aButton.handlers.pointerup(evt);aButton.handlers.click({...evt,detail:0})}
assert.equal(r('inputCalls'),21);assert.equal(r('held.size'),0);assert.equal(r('pressed.size'),0);assert(prevented>=40);
aButton.handlers.pointerdown(evt);aButton.handlers.pointercancel(evt);assert.equal(r('pressed.size'),0);
r('cmd=originalCmd');
// Visual viewport is authoritative over the layout viewport and help freezes simulation.
const cssVars={};context.document.documentElement={style:{setProperty(k,v){cssVars[k]=v}}};context.innerHeight=430;context.visualViewport={height:353.8};
element('playArea').clientHeight=310;element('playArea').style.setProperty=(k,v)=>cssVars[k]=v;
r('measureGameViewport();measureGameStage()');assert.equal(cssVars['--visible-h'],'353px');assert.equal(cssVars['--stage-h'],'310px');
r('setHelp(true)');let beforeHelp=r('state.elapsed');r('step(.1)');assert.equal(r('state.elapsed'),beforeHelp);r('cmd("b")');assert.equal(r('helpOpen'),false);

function reach(targets){let reachable=r(`(()=>{let start={x:Math.round(player.x),y:Math.round(player.y)},q=[[start.x,start.y]],seen=new Set([start.x+","+start.y]);for(let i=0;i<q.length;i++){let [x,y]=q[i];for(let [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){let nx=x+dx,ny=y+dy,k=nx+","+ny;if(!seen.has(k)&&!solid(nx,ny)){seen.add(k);q.push([nx,ny])}}}return (${targets}).map(s=>q.some(([x,y])=>Math.hypot(s.x-x,s.y-y)<24))})()`);assert(reachable.every(Boolean),JSON.stringify(reachable))}
reach('[...labSpots,bench]');assert.equal(r('navItems().length'),4);r('openNav()');assert.equal(r('screenMode'),'nav');assert(element('overlay').innerHTML.includes(r('tr("Microscope ({n}/3 analysed)",{n:0})')));r('cmd("b")');assert.equal(r('screenMode'),'world');r('down("right","t");step(.1);up("t")');assert(r('player.x')>50);
for(let i=0;i<3;i++)r('player.x=labSpots['+i+'].x;player.y=labSpots['+i+'].y;interact()');
assert.equal(r('state.collected.length'),3);r('player.x=bench.x;player.y=bench.y;interact()');assert.equal(r('screenMode'),'focus');r('focusValue=0;capture()');assert.equal(r('state.analysed.length'),0);
for(let i=0;i<3;i++){r('focusValue=focusTarget;capture()');assert.equal(r('state.analysed.length'),i+1);r('cmd("a")')}
assert.equal(r('screenMode'),'complete');assert.equal(r('state.xp'),420);r('cmd("a");cmd("a")');assert.equal(r('state.chapter'),1);reach('[...soilSpots,dock]');r('draw()');
r('player.x=grazerPos(grazers[0]).x;player.y=grazerPos(grazers[0]).y;step(.01)');assert(r('energy')<100);r('energy=0;step(.01)');assert.equal(r('state.retries'),1);assert.equal(r('energy'),100);
for(let i=0;i<3;i++)r('player.x=soilSpots['+i+'].x;player.y=soilSpots['+i+'].y;interact()');
assert.equal(r('state.scanned.length'),3);
assert.equal(r('navItems().filter(s=>s.done).length'),3);
assert.equal(r('navItems().filter(s=>s.ready&&!s.done).length'),2);
r('openNav()');assert.equal(r('screenMode'),'nav');assert(element('overlay').innerHTML.includes(r('tr("Insect remains")')));assert(element('overlay').innerHTML.includes(r('tr("Plant residue")')));assert.equal(r('navTarget().label'),r('tr("Insect remains")'));
assert(r('(()=>{let route=navRoute(navTarget());return route.length>0&&route.every((p,i)=>!solid(p.x,p.y)&&clearSegment(i?route[i-1]:player,p))&&dist(route.at(-1),navTarget())<15})()'));
r('cmd("b")');assert.equal(r('screenMode'),'world');
for(let i=3;i<5;i++)r('player.x=soilSpots['+i+'].x;player.y=soilSpots['+i+'].y;interact()');
assert.equal(r('navTarget().label'),r('tr("Recharge dock")'));
assert.equal(r('state.scanned.length'),5);r('player.x=dock.x;player.y=dock.y;interact()');assert.equal(r('screenMode'),'complete');assert.equal(r('state.scores[1].medal'),'SILVER');r('cmd("a");cmd("a")');assert.equal(r('state.chapter'),2);reach('[...minerals,...rootSites,rootOrigin]');r('draw()');assert.equal(r('navTarget().action'),r('tr("Acquire")'));r('energy=10');assert.equal(r('navTarget().action'),r('tr("Recharge")'));r('energy=100');
r('player.x=rootSites[0].x;player.y=rootSites[0].y;interact()');assert.equal(r('state.exchanges.length'),0);
for(let i=0;i<3;i++){r('player.x=minerals['+i+'].x;player.y=minerals['+i+'].y;interact()');assert.equal(r('state.phosphorus'),2);r('player.x=rootSites['+i+'].x;player.y=rootSites['+i+'].y;interact()');assert.equal(r('state.phosphorus'),0);assert.equal(r('state.exchanges.length'),i+1)}

assert.equal(r('screenMode'),'complete');r('cmd("a");cmd("a")');assert.equal(r('state.chapter'),3);assert.equal(r('enemies.length'),3);r('draw()');
// Verify actual movement, dash, ability switch, range/cooldown, combo, recoveries.
r('waveWait=0;player.x=184;player.y=160;down("right","d");step(.1);up("d")');assert(r('player.x')>184);
r('down("b","b");down("right","d");step(.08);up("d");up("b")');assert(r('dashCd')>0);
r('cmd("select")');assert.equal(r('bio'),'bacillus');r('attackCd=0;player.x=192;player.y=120;enemies[0].x=200;enemies[0].y=120;arenaAttack()');assert.equal(r('enemies[0].hp'),23);r('arenaAttack()');assert.equal(r('enemies[0].hp'),23);
r('cmd("select");attackCd=0;arenaAttack()');assert(r('enemies[0].hp')<=0);assert(r('drops.length')>0);
r('energy=0;step(.01)');assert.equal(r('state.retries'),1);assert.equal(r('energy'),100);
for(let wave=0;wave<3;wave++){r('waveWait=0;bio="tricho";player.x=192;player.y=120;enemies.forEach(e=>{e.x=192;e.y=120});attackCd=0;arenaAttack();attackCd=0;arenaAttack();attackCd=0;arenaAttack()');assert.equal(r('state.arenaWave'),wave+1);r('waveWait=.01;step(.02)')}
assert.equal(r('screenMode'),'complete');assert(r('state.bestCombo')>=3);r('cmd("a");cmd("a")');assert.equal(r('state.chapter'),4);reach('[...stormDrains,...stormTrees,stormHQ,...shelters]');r('draw()');assert.equal(r('navTarget().action'),r('tr("Open")'));
r('player.x=stormTrees[0].x;player.y=stormTrees[0].y;interact()');assert.equal(r('state.surveyed.length'),0);
for(let i=0;i<3;i++)r('player.x=stormDrains['+i+'].x;player.y=stormDrains['+i+'].y;interact()');assert.equal(r('state.drains.length'),3);assert.equal(r('pressure()'),64);
r('player.x=220;player.y=180;stormPulses=[{x:220,y:180,vx:0,vy:0,life:2,r:16}];invuln=0;step(.01)');assert.equal(r('energy'),87);
for(let i=0;i<3;i++){r('player.x=stormTrees['+i+'].x;player.y=stormTrees['+i+'].y;interact();interact()');assert.equal(r('state.isolated.length'),i+1)}
assert.equal(r('pressure()'),4);r('player.x=stormHQ.x;player.y=stormHQ.y;interact()');assert.equal(r('screenMode'),'complete');r('cmd("a")');assert.equal(r('state.complete'),true);assert.equal(r('screenMode'),'summary');assert.equal(r('state.found.length'),7);assert.equal(r('load().complete'),true);
const oldXP=r('state.xp');r('startPractice(3)');assert.equal(r('practiceMode'),true);assert.equal(r('load().xp'),oldXP);r('leavePractice()');assert.equal(r('state.xp'),oldXP);assert.equal(r('state.complete'),true);
r('journal("summary","atlas")');assert(element('overlay').innerHTML.includes(r('tr("Ganoderma-like fungus")')));r('record(2,"summary")');assert(element('overlay').innerHTML.includes('<svg'));r('cmd("b");cmd("b")');assert.equal(r('screenMode'),'summary');r('resetGame()');assert.equal(r('state.chapter'),0);assert.equal(r('state.xp'),0);
if(r('LANG')!=='en'){let miss=r('[...I18N_MISS].join(" | ")');assert.equal(miss,'','untranslated: '+miss)}
console.log('PASS ['+r('LANG')+']: entire five-chapter campaign, focus, nutrient exchange, movement, dash, both abilities, enemy damage, cooldown, waves, combo, rescue, storm pressure, drain gating, all orchard sites reachable, runoff, isolation, end, journal, arcade isolation, save, reset. Mocked DOM/canvas.')
