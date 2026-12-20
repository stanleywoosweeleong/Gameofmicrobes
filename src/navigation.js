/* Field navigation: status-aware map, objective checklist and obstacle-aware guidance. */
/* v0.7.0: labels and actions are translated here, so every map, list and hint shows the chosen language. */
const navItem=(p,label,done=false,ready=true,action="Interact")=>({...p,label:trq(label),done,ready,action:trq(action)});
function navItems(){
 if(state.chapter===0)return [...labSpots.map(s=>navItem(s,s.name,state.collected.includes(s.id),true,"Collect")),navItem(bench,tr("Microscope ({n}/3 analysed)",{n:state.analysed.length}),state.analysed.length===3,state.collected.length===3,"Analyse")];
 if(state.chapter===1)return [...soilSpots.map(s=>navItem(s,s.name,state.scanned.includes(s.id),true,"Scan")),navItem(dock,"Recharge dock",state.finished.includes(1),state.scanned.length===5,"Return")];
 if(state.chapter===2)return [...minerals.map((s,i)=>navItem(s,tr("Phosphate {n}",{n:i+1}),state.harvested.includes(s.id),state.phosphorus<2,"Acquire")), ...rootSites.map((s,i)=>navItem(s,tr("Root cell {n}",{n:i+1}),state.exchanges.includes(s.id),state.phosphorus>=2,"Exchange")),navItem(rootOrigin,"Carbon root",false,false,"Recharge")];
 if(state.chapter===4)return [...stormDrains.map(s=>navItem(s,s.name,state.drains.includes(s.id),true,"Open")), ...stormTrees.map(s=>navItem(s,s.name,state.isolated.includes(s.id),state.drains.length===3,state.surveyed.includes(s.id)?"Isolate":"Survey")),navItem(stormHQ,"Field station",state.finished.includes(4),state.isolated.length===3&&state.drains.length===3,"Return")];
 return [];
}
function navTarget(items=navItems()){
 if(state.chapter===2&&energy<24){let linked=[rootOrigin,...rootSites.filter(s=>state.exchanges.includes(s.id))].sort((a,b)=>dist(a,player)-dist(b,player))[0];return navItem(linked,linked===rootOrigin?"Carbon root":"Linked root",false,true,"Recharge")}
 if(state.chapter===1&&energy<22)return navItem(dock,"Recharge dock",false,true,"Recharge");
 if(state.chapter===4&&energy<22)return navItem([...shelters].sort((a,b)=>dist(a,player)-dist(b,player))[0],"Shelter",false,true,"Recharge");
 return items.filter(s=>!s.done&&s.ready).sort((a,b)=>dist(player,a)-dist(player,b))[0]||null;
}
const sameSite=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
let navAssist=true,navReturn="world",navCache=null;
const navGrid=6,navCols=Math.ceil(MW/navGrid),navRows=Math.ceil(MH/navGrid);
const navPoint=i=>({x:(i%navCols)*navGrid+3,y:Math.floor(i/navCols)*navGrid+3});
function navField(target){
 let key=state.chapter+":"+target.x+":"+target.y;if(navCache?.key===key)return navCache;
 let n=navCols*navRows,pass=new Uint8Array(n),steps=new Int16Array(n);steps.fill(-1);let queue=[];
 for(let i=0;i<n;i++){let p=navPoint(i);if(!solid(p.x,p.y)){pass[i]=1;if(dist(p,target)<15){steps[i]=0;queue.push(i)}}}
 for(let j=0;j<queue.length;j++){let i=queue[j];for(let k of [i%navCols?i-1:-1,i%navCols<navCols-1?i+1:-1,i-navCols,i+navCols]){
  if(k<0||k>=n||!pass[k]||steps[k]>=0)continue;let a=navPoint(i),b=navPoint(k);if(solid((a.x+b.x)/2,(a.y+b.y)/2))continue;steps[k]=steps[i]+1;queue.push(k);
 }}
 return navCache={key,steps};
}
function clearSegment(a,b){let length=dist(a,b),n=Math.max(1,Math.ceil(length/2));for(let j=0;j<=n;j++){let f=j/n;if(solid(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f))return false}return true}
function navRoute(target){
 if(!target||dist(player,target)<20)return [];
 let {steps}=navField(target),col=Math.floor(player.x/navGrid),row=Math.floor(player.y/navGrid),start=-1,best=Infinity;
 for(let y=Math.max(0,row-2);y<=Math.min(navRows-1,row+2);y++)for(let x=Math.max(0,col-2);x<=Math.min(navCols-1,col+2);x++){let i=y*navCols+x,p=navPoint(i),d=dist(player,p);if(steps[i]>=0&&d<best&&clearSegment(player,p)){best=d;start=i}}
 if(start<0)return [];
 let path=[navPoint(start)];for(let i=start;steps[i]>0;){let p=[i%navCols?i-1:-1,i%navCols<navCols-1?i+1:-1,i-navCols,i+navCols].find(k=>k>=0&&k<steps.length&&steps[k]===steps[i]-1&&clearSegment(navPoint(i),navPoint(k)));if(p===undefined)break;i=p;path.push(navPoint(i))}
 return path;
}
function drawNav(){
 if(state.chapter===3||screenMode!=="world")return;
 let items=navItems(),target=navTarget(items),cx=clamp(player.x-W/2,0,MW-W),cy=clamp(player.y-H/2,0,MH-H),route=navAssist?navRoute(target):[];
 if(route.length){for(let i=2;i<Math.min(19,route.length);i+=2){let p=route[i],x=p.x-cx,y=p.y-cy;if(x>8&&x<W-8&&y>46&&y<H-30){px(x-2,y-2,5,5,"#23392a");px(x-1,y-1,3,3,"#ffe38a")}}}
 if(target&&navAssist){let gx=target.x-cx,gy=target.y-cy;if(gx<10||gx>W-10||gy<45||gy>H-30){let X=clamp(gx,13,W-13),Y=clamp(gy,50,H-35);px(X-8,Y-8,16,16,"#20392d");txt(gx<10?"◀":gx>W-10?"▶":gy<45?"▲":"▼",X,Y+4,"#ffe28a",12,"center")}}
 let x=W-78,y=56,w=70,h=44;
 let zh=LANG==="zh";px(x-3,y-(zh?15:12),w+6,h+(zh?18:15),"#162c24");txt(navAssist?"MAP · GUIDE":"MAP · FREE",x+2,y-4,"#dce9bc",7);px(x,y,w,h,"#425b43");
 for(let b of maps[state.chapter])px(x+b.x/MW*w,y+b.y/MH*h,Math.max(1,b.w/MW*w),Math.max(1,b.h/MH*h),"#263e32");
 let mp=p=>({x:x+Math.round(p.x/MW*w),y:y+Math.round(p.y/MH*h)});
 for(let s of items){let p=mp(s);if(s.done){px(p.x-2,p.y,2,2,"#a4dc89");px(p.x,p.y-2,2,4,"#a4dc89")}else{let active=sameSite(s,target),c=s.ready?"#ffe38a":"#82958c";if(active)px(p.x-4,p.y-4,9,9,Math.sin(t*5)>0?"#f4e6aa":"#756c42");px(p.x-2,p.y-2,5,5,"#20392e");px(p.x-1,p.y-1,3,3,c)}}
 let p=mp(player);px(p.x-3,p.y-3,7,7,"#14291f");px(p.x-2,p.y-2,5,5,"#fff");
}
const worldDraw=draw;
draw=function(){worldDraw();drawNav()};
function navMapHTML(items,target){
 let pos=p=>'left:'+p.x/MW*100+'%;top:'+p.y/MH*100+'%';
 let blocks=maps[state.chapter].map(b=>'<i class="nav-block" style="'+pos(b)+';width:'+b.w/MW*100+'%;height:'+b.h/MH*100+'%"></i>').join("");
 let markers=items.map((s,i)=>'<span class="nav-pin '+(s.done?'done':sameSite(s,target)?'target':s.ready?'pending':'locked')+'" style="'+pos(s)+'" title="'+esc(s.label)+'">'+(s.done?'✓':i+1)+'</span>').join("");
 let route=navAssist?navRoute(target):[];
 return '<div class="nav-map" aria-label="'+esc(tr("Mission map, marker numbers correspond to checklist"))+'">'+blocks+route.filter((_,i)=>i%3===0).map(p=>'<i class="nav-dot" style="'+pos(p)+'"></i>').join("")+markers+'<span class="nav-player" style="'+pos(player)+'" title="'+esc(tr("Your position"))+'">◆</span></div>';
}
function openNav(){
 if(!["world","intro","pause","nav"].includes(screenMode))return;
 if(screenMode!=="nav")navReturn=screenMode;
 let items=navItems(),target=navTarget(items);
 let help=state.chapter===3?tr("Hold A to attack. SELECT switches abilities: Coil close up, Pulse farther away. Move away from enemies and collect green nutrient drops."):target?tr("{action} {label} · {hint}",{action:target.action,label:target.label,hint:tr(dist(player,target)<28?"Press A here.":"Follow the yellow trail and press A at the marker.")}):tr("All objectives recorded.");
 show('<div class="nav-head"><h2>'+esc(tr("Field map & hints"))+'</h2><button id="navClose">'+esc(tr("B · BACK"))+'</button></div><p class="nav-next">'+esc(help)+'</p>'+(items.length?'<div class="nav-layout">'+navMapHTML(items,target)+'<div class="nav-list"><p class="nav-legend">'+esc(tr("◆ You · ✓ Done · Yellow: ready · Grey: later"))+'</p><ul class="mission-list">'+items.map((s,i)=>'<li class="'+(s.done?'done':sameSite(s,target)?'nav-current':'')+'">'+(s.done?'✓':i+1+'.')+' '+esc(s.label)+(s.done?'':sameSite(s,target)?' → '+esc(tr('NEXT')):s.ready?'':' · '+esc(tr('later')))+'</li>').join("")+'</ul></div></div><button id="navToggle">'+esc(tr(navAssist?'Guide ON · Hide trail':'Guide OFF · Show trail'))+'</button>':'<ul class="mission-list"><li>'+esc(tr('Waves complete: {n}/3',{n:state.arenaWave}))+'</li><li>'+esc(tr('Best combo: {n}×',{n:state.bestCombo}))+'</li></ul>'),"nav");
 bind("navClose",closeNav);bind("navToggle",()=>{navAssist=!navAssist;openNav()});
}
function closeNav(){if(navReturn==="intro")intro();else if(navReturn==="pause")pause();else resume()}
bind("navButton",()=>screenMode==="nav"?closeNav():openNav());
const navCmd=cmd;
cmd=function(k){if(screenMode==="nav"){if(["a","b","start","select"].includes(k))closeNav();return}navCmd(k)};
window.addEventListener("keydown",e=>{if(!mixerOpen&&e.key.toLowerCase()==="m"&&!e.repeat){e.preventDefault();if(screenMode==="nav")closeNav();else openNav()}});
const coarseObjectives=objectiveList;
objectiveList=function(){let list=coarseObjectives();if(state.chapter===0)return [...list,...labSpots.map(s=>[tr("Collect {x}",{x:tr(s.name)}),state.collected.includes(s.id),""])];if(state.chapter===1)return [...list,...soilSpots.map(s=>[tr("Scan {x}",{x:tr(s.name)}),state.scanned.includes(s.id),""])];if(state.chapter===2)return [...list,...rootSites.map((s,i)=>[tr("Root cell {n}",{n:i+1}),state.exchanges.includes(s.id),""])];if(state.chapter===4)return [...list,...stormDrains.map(s=>[s.name,state.drains.includes(s.id),""]),...stormTrees.map(s=>[s.name,state.isolated.includes(s.id),state.surveyed.includes(s.id)&&!state.isolated.includes(s.id)?"surveyed":""])];return list};

const stepWithoutHelp=step;step=function(dt){if(!helpOpen)stepWithoutHelp(dt)};
const cmdWithoutHelp=cmd;cmd=function(k){if(helpOpen){if(k==="b"||k==="start")setHelp(false);return}cmdWithoutHelp(k)};
requestAnimationFrame(fitMobileGame);

const stepWithHelp=step;step=function(dt){if(!mixerOpen)stepWithHelp(dt)};
const commandWithHelp=cmd;cmd=function(k){if(!mixerOpen)commandWithHelp(k)};
chipMixerInit();
