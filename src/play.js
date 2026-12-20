"use strict";
const $=id=>document.getElementById(id), cv=$("world"), ctx=cv.getContext("2d");
ctx.imageSmoothingEnabled=false;
const W=384,H=240, MW=608,MH=384;
/* v0.7.0: Chinese labels need more pixels than the 384×240 screen has, so in Chinese the canvas is
   drawn at twice the resolution. The game still works in 384×240 units; English and Malay are unchanged. */
function canvasScale(){let k=LANG==="zh"?2:1;if(cv.width!==W*k){cv.width=W*k;cv.height=H*k}if(typeof ctx.setTransform==="function")ctx.setTransform(k,0,0,k,0,0);ctx.imageSmoothingEnabled=false}
canvasScale();
const chapterInfo=[
 {title:"The Microbiology Laboratory",subtitle:"Chapter 1 • The first discovery",story:"Professor Lin has prepared three mystery slides. Find the specimen trays and master the microscope before you enter the hidden world.",task:"Collect 3 slides, then focus and analyse them at the microscope.",reward:"Micro-explorer unlocked",kit:"Field kit",ref:""},
 {title:"Journey into the Soil",subtitle:"Chapter 2 • A world beneath your feet",story:"Take the micro-explorer through soil pores. Navigate particles and moving grazers, gather organic-matter signals and return to your recharge dock.",task:"Scan five decomposition sites, keep the explorer powered and return to the dock.",reward:"Root-tracking module",kit:"Micro-explorer",ref:"https://extension.colostate.edu/resource/the-living-soil/"},
 {title:"The Underground Partnership",subtitle:"Chapter 3 • Network of life",story:"Control a model fungal hyphal tip. Extend the network from a colonised root, collect phosphate and exchange it for plant carbon at three root cells.",task:"Grow towards phosphorus deposits, collect two P units per root and complete all three exchanges.",reward:"Microbiome researcher rank",kit:"Hyphal growth model",ref:"https://invam.ku.edu/"}
];
const labSpots=[{id:1,x:130,y:82,name:"Rod sample",kind:"lab"},{id:3,x:452,y:98,name:"Fungal sample",kind:"lab"},{id:2,x:485,y:285,name:"Root section",kind:"lab"}];
const bench={x:298,y:174,name:"MICROSCOPE"},dock={x:58,y:202,name:"RECHARGE DOCK"};
const soilSpots=[{id:0,x:132,y:82,name:"Leaf litter",caseId:4,learn:"Leaf litter: decomposers recycle nutrients."},{id:1,x:300,y:68,name:"Woody residue",caseId:6,learn:"Wood: some fungi break down complex plant material."},{id:2,x:484,y:97,name:"Decomposing root",caseId:0,learn:"Roots host microbes; not all are pathogens."},{id:3,x:514,y:294,name:"Insect remains",caseId:5,learn:"Insects also contribute organic matter to soil."},{id:4,x:208,y:302,name:"Plant residue",caseId:null,learn:"Organic residues support the soil food web."}];
const minerals=[{id:0,x:118,y:79},{id:1,x:290,y:72},{id:2,x:478,y:66},{id:3,x:505,y:274},{id:4,x:300,y:310},{id:5,x:120,y:287}];
const rootSites=[{id:0,x:186,y:164},{id:1,x:405,y:145},{id:2,x:444,y:292}];
const rootOrigin={x:50,y:198};
const maps=[
 [{x:35,y:36,w:61,h:87},{x:170,y:36,w:105,h:55},{x:338,y:44,w:76,h:62},{x:511,y:44,w:65,h:112},{x:57,y:243,w:112,h:55},{x:257,y:264,w:104,h:57}],
 [{x:184,y:32,w:68,h:105},{x:332,y:137,w:94,h:82},{x:85,y:245,w:57,h:93},{x:448,y:184,w:64,h:44},{x:252,y:220,w:54,h:49}],
 [{x:230,y:120,w:64,h:66},{x:465,y:120,w:71,h:73},{x:134,y:231,w:69,h:53},{x:332,y:234,w:45,h:64}]
];
const grazers=[{x:218,y:176,rx:65,ry:30,phase:0},{x:480,y:142,rx:44,ry:32,phase:2.4},{x:380,y:310,rx:45,ry:22,phase:4.4}];
const px=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
const txt=(v,x,y,c="#ebecd1",sz=8,align="left")=>{ctx.fillStyle=c;ctx.font=canvasFont(sz);ctx.textAlign=align;ctx.fillText(trq(v),Math.round(x),Math.round(y))};
const line=(points,c,w=2)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(x,y)=>((Math.imul(x+71,374761393)^Math.imul(y+91,668265263))>>>0)%1000;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let practiceMode=false, campaignSnapshot=null;
const initial=()=>({chapter:0,xp:0,found:[],collected:[],analysed:[],scanned:[],exchanges:[],phosphorus:0,harvested:[],finished:[],scores:[],retries:0,elapsed:0,complete:false,arenaWave:0,bestCombo:0,drains:[],isolated:[],surveyed:[]});
function load(){try{let v=JSON.parse(localStorage.getItem("microbescope-campaign-v2"));if(v&&Number.isInteger(v.chapter)&&v.chapter>=0&&v.chapter<=4&&['found','collected','analysed','scanned','exchanges','harvested','finished','scores','drains','isolated','surveyed'].every(k=>Array.isArray(v[k]))&&Number.isFinite(v.xp)&&Number.isFinite(v.phosphorus))return {...initial(),...v}}catch{}return initial()}
let state=load(),player={x:54,y:181,dir:"down",walk:0},energy=100,screenMode="intro",last=0,t=0,invuln=0,toastText="",toastTime=0,lastRoot=rootOrigin,trail=[],focusIndex=0,focusValue=0,focusTarget=0.53,focusDir=1,focusMisses=0,sound=chipSavedSound(),ac=null,pressed=new Set(),held=new Map(),returnMode="world",journalTab="mission",padTouches=new Map();
const save=()=>{if(practiceMode)return;try{localStorage.setItem("microbescope-campaign-v2",JSON.stringify(state))}catch{}};
function addXP(n){state.xp+=n;save();syncHUD()}
function discover(id){if(id!=null&&!state.found.includes(id))state.found.push(id)}
function tone(kind="click"){chipEffect(kind)}
chipLabel();
$("sound").onclick=()=>{chipSetSound(!sound);if(sound)tone("click")};
function atStart(){let start=state.chapter===0?{x:50,y:180}:state.chapter===1?{x:58,y:202}:rootOrigin;player={...start,dir:"down",walk:0};energy=100;invuln=0;lastRoot=rootOrigin;trail=state.chapter===2?[[start.x,start.y]]:[];toastTime=0}
function goal(){if(state.chapter===0)return state.analysed.length===3?tr("Return to the microscope"):tr("Slides {a}/3 · analysed {b}/3",{a:state.collected.length,b:state.analysed.length});if(state.chapter===1)return tr("Soil scans {n}/5",{n:state.scanned.length});return tr("Root exchanges {n}/3",{n:state.exchanges.length})}
let lastStatus="";
function syncHUD(){$("count").textContent=(state.chapter+1)+"/5";$("xp").textContent=String(state.xp).padStart(3,"0");let bar='<span>'+goal()+'</span>';if(state.chapter!==0)bar+='<span>'+tr(state.chapter===1?"POWER":"CARBON")+' <span class="meter"><i style="width:'+Math.max(0,Math.round(energy))+'%"></i></span></span>';if(state.chapter===2)bar+='<span class="resource-icon">P '+state.phosphorus+'/4</span>';if(bar!==lastStatus){$("statusline").innerHTML=bar;lastStatus=bar}}
function solid(x,y){if(x<14||y<40||x>MW-14||y>MH-14)return true;return maps[state.chapter].some(b=>x>b.x-5&&x<b.x+b.w+5&&y>b.y-5&&y<b.y+b.h+5)}
function closest(list,r=28){let s=null,d=r;for(const p of list){let dd=dist(player,p);if(dd<d){d=dd;s=p}}return s}
function notify(msg,duration=2.5){toastText=trq(msg);toastTime=duration}
function currentAction(){if(state.chapter===0){let s=closest(labSpots);if(s)return state.collected.includes(s.id)?"Slide already collected":tr("A · Collect {x}",{x:tr(s.name)});if(dist(player,bench)<34)return state.collected.length===3?"A · Analyse samples": "Collect all 3 trays first";return "Find the three glowing sample trays"}if(state.chapter===1){if(dist(player,dock)<33)return state.scanned.length===5?"A · Return to lab":"A · Recharge explorer";let s=closest(soilSpots);return s?(state.scanned.includes(s.id)?"Site recorded":tr("A · Scan {x}",{x:tr(s.name)})):"Avoid grazers · B boosts · dock recharges"}if(dist(player,rootOrigin)<30)return "A · Replenish carbon at connected root";let root=closest(rootSites,31);if(root)return state.exchanges.includes(root.id)?"A · Replenish at linked root":state.phosphorus>=2?"A · Exchange 2 P for carbon":"Need 2 P to establish exchange";let m=closest(minerals,29);return m?(state.harvested.includes(m.id)?"Phosphate site depleted":state.phosphorus>=4?"P storage full":"A · Acquire 2 P units"):"Grow the hyphal tip · gather P · visit roots"}
function grazerPos(g){return {x:g.x+Math.sin(t*.75+g.phase)*g.rx,y:g.y+Math.cos(t*.91+g.phase)*g.ry}}
/* v0.6.7: move with corner assist. Pressing straight into the edge of an obstacle
   slides the player a few pixels sideways round the corner instead of stopping dead. */
function slideMove(nx,ny){
 let mx=false,my=false;
 if(nx&&!solid(player.x+nx,player.y)){player.x+=nx;mx=true}
 if(ny&&!solid(player.x,player.y+ny)){player.y+=ny;my=true}
 const assist=(along,blockedX)=>{let stepLen=Math.abs(along);for(let o=1;o<=8;o++)for(let s of [-1,1]){let ok=true;for(let k=1;k<=o&&ok;k++)ok=blockedX?!solid(player.x,player.y+s*k):!solid(player.x+s*k,player.y);
   if(ok&&(blockedX?!solid(player.x+along,player.y+s*o):!solid(player.x+s*o,player.y+along))){if(blockedX)player.y+=s*Math.min(stepLen,o);else player.x+=s*Math.min(stepLen,o);return}}};
 if(nx&&!ny&&!mx)assist(nx,true);else if(ny&&!nx&&!my)assist(ny,false);
}
function step(dt){if(screenMode==="focus"){focusValue+=focusDir*dt*.72;if(focusValue>=1){focusValue=1;focusDir=-1}if(focusValue<=0){focusValue=0;focusDir=1}let p=$("focusPointer");if(p)p.style.left=(focusValue*100)+"%";let sv=document.querySelector(".focusui svg");if(sv)sv.style.filter="blur("+Math.round(Math.abs(focusValue-focusTarget)*8)+"px)";return}if(screenMode!=="world")return;state.elapsed+=dt;toastTime=Math.max(0,toastTime-dt);invuln=Math.max(0,invuln-dt);
 let dx=Number(pressed.has("right"))-Number(pressed.has("left")),dy=Number(pressed.has("down"))-Number(pressed.has("up")),moving=!!(dx||dy);
 if(moving){let b=pressed.has("b"),speed=state.chapter===0?(b?127:78):state.chapter===1?(b?142:91):(b?105:63);let mag=Math.hypot(dx,dy);dx=dx/mag*speed*dt;dy=dy/mag*speed*dt;let ox=player.x,oy=player.y;
  slideMove(dx,dy);
  let moved=Math.hypot(player.x-ox,player.y-oy);player.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");player.walk+=dt*(b?16:10);
  if(state.chapter===1)energy-=moved*(b?.11:.05);if(state.chapter===2){energy-=moved*(b?.145:.095);let p=trail.at(-1);if(!p||Math.hypot(player.x-p[0],player.y-p[1])>5)trail.push([player.x,player.y]);if(trail.length>3800)trail.shift()}
 }else player.walk=0;
 if(state.chapter===1&&invuln===0&&grazers.some(g=>dist(player,grazerPos(g))<20)){energy-=22;invuln=2;notify("Grazer encounter! −22 power",2.4);tone("hit")}
 if(state.chapter===2&&energy<22&&toastTime<=0)notify("Carbon low · visit a connected root",2);
 if(state.chapter!==0&&energy<=0){state.retries++;save();if(state.chapter===1){player={...dock,dir:"down",walk:0};notify("Rescue tow · scans retained",3)}else{player={...lastRoot,dir:"down",walk:0};trail=[[lastRoot.x,lastRoot.y]];notify("Growth reset at linked root · P retained",3)}energy=100;invuln=2;tone("hit")}
 let prompt=toastTime>0?toastText:trq(currentAction());if($("prompt").textContent!==prompt)$("prompt").textContent=prompt;syncHUD();
}
function drawTiles(cx,cy){let ch=state.chapter;let bg=ch===0?"#777f6e":ch===1?"#674b3b":"#554335";px(0,0,W,H,bg);let x0=Math.floor(cx/16),y0=Math.floor(cy/16);
 for(let y=y0;y<Math.min(Math.ceil(MH/16),y0+17);y++)for(let x=x0;x<Math.min(Math.ceil(MW/16),x0+26);x++){
  let n=hash(x,y),X=x*16,Y=y*16;
  if(ch===0){px(X,Y,16,16,(x+y)%2?"#8e9c89":"#98a693");px(X,Y,16,1,"#758775");px(X,Y,1,16,"#788979");if(n%13===0)px(X+4,Y+8,4,1,"#b4bfaa")}
  else if(ch===1){px(X,Y,16,16,n%5===0?"#745542":n%3===0?"#6c4e3e":"#654838");if(n%2===0){px(X+3,Y+5,2,2,"#aa8261");px(X+11,Y+12,3,2,"#977254")}if(n%7===0){px(X+9,Y+2,4,3,"#4b3c33");px(X+7,Y+5,3,2,"#4b3c33")}}
  else{px(X,Y,16,16,n%4===0?"#6a5140":"#5b4739");if(n%3===0)px(X+5,Y+5,2,2,"#ae815c");if(n%7===0)px(X+11,Y+14,3,1,"#8c7053");}
 }
}
function label(v,x,y,color="#e8efd2"){v=trq(v);ctx.font=canvasFont(7);let tw=ctx.measureText(v).width,big=LANG==="zh";px(x-tw/2-3,y-(big?11:8),tw+6,big?14:10,"#13291f");txt(v,x,y,color,7,"center")}
function marker(x,y,color,done=false){let b=done?0:Math.round(Math.sin(t*3+x)*2);px(x-12,y+5,24,4,"#243f2d");px(x-8,y-7,16,13,done?"#5c7565":"#4f665b");px(x-6,y-9,12,11,done?"#83a58c":"#d2ead3");px(x-4,y-7,8,7,done?"#46644e":color);let yy=y-19+b;if(!done){ctx.save();ctx.globalAlpha=.17+.12*Math.sin(t*3+x);px(x-10,yy-10,20,20,color);ctx.restore();px(x-6,yy-3,12,6,color);px(x-3,yy-6,6,12,color);px(x-1,yy-3,2,4,"#48563b");px(x-1,yy+2,2,2,"#48563b")}else{px(x-5,yy-5,10,10,"#436d50");px(x-3,yy,3,2,"#eff6d2");px(x,yy-3,2,5,"#eff6d2")}}
function cabinet(b,i){let {x,y,w,h}=b;px(x+3,y+6,w,h,"#465a4b");px(x,y,w,h,"#63786a");px(x+2,y+2,w-4,h-7,"#c3cbb2");px(x+3,y+5,w-6,5,"#e1e4d0");px(x+3,y+h-12,w-6,9,"#7b8e7c");for(let j=9;j<w-8;j+=23){px(x+j,y+13,15,20,"#91a28b");px(x+j+2,y+15,11,13,"#526c60");px(x+j+2,y+15,11,2,"#d2dfc2");px(x+j+5,y+29,5,2,"#e6e8cc");if(i%2===0){px(x+j+3,y+40,6,14,"#567a6e");px(x+j+2,y+38,8,3,"#e1ead6");px(x+j+4,y+44,4,6,"#91c3b1")}}}
function microscope(x,y){px(x-24,y-14,48,29,"#344f44");px(x-24,y-16,48,24,"#c6cfbd");px(x-18,y-24,36,8,"#526954");px(x-6,y-35,8,25,"#e0e4d0");px(x-2,y-38,13,7,"#d6dec9");px(x+7,y-39,7,8,"#3c4f43");px(x+4,y-29,5,10,"#64796b");px(x-5,y-20,18,4,"#334b3e");px(x-4,y-16,16,3,"#91c5a6");px(x-9,y-11,22,4,"#5d7664");label("MICROSCOPE",x,y+26)}
function hero(x,y,d,w){let f=w?Math.floor(w)%2:0;px(x-7,y+4,14,4,"#415b44");px(x-5,y-2,4,8+f,"#26392e");px(x+1,y-2,4,9-f,"#26392e");px(x-6,y+5+f,5,2,"#f1daa9");px(x+1,y+6-f,5,2,"#f1daa9");px(x-6,y-13,12,13,"#dce6d0");px(x-4,y-9,8,8,"#6c9684");px(x-8,y-11,3,8,"#e7eed7");px(x+5,y-11,3,8,"#e7eed7");px(x-6,y-21,12,9,"#dfb98b");px(x-7,y-24,14,5,"#f2ebcd");px(x-9,y-20,18,3,"#b7c4a3");if(d==="up")px(x-5,y-17,10,5,"#7c967d");else{px(x+(d==="right"?2:-4),y-16,2,2,"#243a2e");if(d==="down")px(x+2,y-16,2,2,"#243a2e")}}
function drawLab(){maps[0].forEach(cabinet);px(80,143,440,3,"#c5d5ad");px(80,143,45,3,"#eddb91");px(533,166,40,53,"#3a5549");px(536,169,34,47,"#8db19c");px(540,177,25,2,"#c7e5bb");txt("LAB",553,194,"#e4efc9",9,"center");
 for(let s of labSpots){marker(s.x,s.y,"#e0d69b",state.collected.includes(s.id));label(s.name,s.x,s.y-30)}microscope(bench.x,bench.y);px(28,153,30,6,"#aec8a4");txt("ENTRY",43,147,"#2d4a3c",7,"center");hero(player.x,player.y,player.dir,player.walk)}
function particle(b,i){let {x,y,w,h}=b;px(x+7,y+h-4,w-3,8,"#3d3028");px(x+3,y+8,w-6,h-11,"#594435");px(x+8,y,w-16,h,"#705746");px(x,y+18,w,h-34,"#735948");px(x+10,y+6,w-20,7,"#97806a");px(x+5,y+16,6,h-35,"#89725d");for(let j=0;j<6;j++){let X=x+9+(j*19)%(w-17),Y=y+18+(j*13)%(h-21);px(X,Y,8,3,j%2?"#5c463a":"#8d715b")}}
function organic(s){let x=s.x,y=s.y;px(x-13,y-5,25,13,"#433b29");px(x-11,y-8,22,14,"#89743d");px(x-9,y-10,16,13,"#b49b56");line([[x-9,y+5],[x+9,y-6]],"#514b2c",2);line([[x-3,y+1],[x-5,y-5]],"#e1c67e",1);line([[x+3,y-3],[x+7,y+2]],"#e1c67e",1);marker(x,y-3,"#f1d17e",state.scanned.includes(s.id));label(s.name,x,y-35)}
function grazer(g){let p=grazerPos(g),x=p.x,y=p.y;px(x-13,y-6,26,12,"#586e76");px(x-9,y-10,18,20,"#8ea8aa");px(x-14,y-4,28,8,"#91b9b5");px(x-10,y-7,20,14,"#b7d0bd");px(x-5,y-4,9,8,"#719e9b");px(x-3,y-2,5,4,"#5a777e");for(let k=0;k<8;k++){let X=x-12+k*3;px(X,y-10+(k%2),1,4,"#d0e6d5");px(X,y+7-(k%2),1,4,"#d0e6d5")}label("GRAZER",x,y-17,"#e5dfba")}
function pod(x,y,dir){let glow=invuln>0&&Math.floor(t*10)%2===0;if(glow)return;ctx.save();ctx.translate(Math.round(x),Math.round(y));let rot={up:-Math.PI/2,down:Math.PI/2,left:Math.PI,right:0}[dir];ctx.rotate(rot);px(-11,-6,22,12,"#233b34");px(-8,-8,16,16,"#7e9f85");px(-11,-5,21,10,"#dbeccc");px(1,-5,7,10,"#609e9e");px(3,-3,4,6,"#aee6d6");px(-12,-3,4,6,"#cba46c");if(player.walk){px(-18,-2,6+Math.floor(Math.sin(t*15)*3),4,"#e7cb82")}ctx.restore()}
function drawSoil(){maps[1].forEach(particle);for(let k=0;k<24;k++){let x=18+(k*73)%570,y=45+(k*43)%319;if(maps[1].some(b=>x>b.x-5&&x<b.x+b.w+5&&y>b.y&&y<b.y+b.h))continue;px(x,y,10,3,"#8d8660");px(x+2,y-1,4,5,"#b5ae7a")}
 line([[0,210],[50,202],[85,190],[130,166]],"#b58d65",12);px(dock.x-17,dock.y-13,34,25,"#26473d");px(dock.x-14,dock.y-10,28,19,"#87b2a2");px(dock.x-8,dock.y-6,16,10,"#325849");txt("+",dock.x,dock.y+2,"#d5f6b6",12,"center");label("RECHARGE",dock.x,dock.y+25);
 soilSpots.forEach(organic);grazers.forEach(grazer);pod(player.x,player.y,player.dir)}
function rootLine(points){line(points,"#4b382a",25);line(points,"#bb9062",20);line(points,"#e3ba86",11);line(points,"#d4a879",4)}
function cellRoot(r,active){let x=r.x,y=r.y;px(x-17,y-13,34,27,"#8e6847");px(x-15,y-11,30,23,"#e3c398");px(x-12,y-8,24,17,active?"#99b68a":"#caa979");px(x-2,y-6,6,5,active?"#5a8c5c":"#ad8b67");if(active){line([[x,y+10],[x,y-4],[x-6,y-9]],"#457b64",2);line([[x,y-1],[x+8,y-6]],"#457b64",2);line([[x-3,y-5],[x-9,y-3]],"#457b64",1);line([[x+3,y-3],[x+9,y+2]],"#457b64",1)}marker(x,y-2,active?"#91bb80":"#d7c290",active);label(active?"CONNECTED":tr("ROOT CELL {n}",{n:r.id+1}),x,y-35)}
function drawRoot(){maps[2].forEach(particle);rootLine([[0,200],[50,198],[110,196],[186,164],[210,196],[316,194],[405,145],[460,216],[444,292],[530,316],[608,350]]);for(let x=43;x<600;x+=54){let y=195+Math.round(12*Math.sin(x/46));line([[x,y],[x-7,y+22],[x-21,y+33]],"#c19a70",4);line([[x,y],[x+13,y-19]],"#c19a70",3)}
 for(let s of minerals){let done=state.harvested.includes(s.id);px(s.x-10,s.y-6,20,12,"#56483c");px(s.x-8,s.y-8,16,14,done?"#76674f":"#8a9e9d");px(s.x-5,s.y-6,9,10,done?"#938367":"#bfd1d1");if(!done)txt("P",s.x,s.y+3,"#34494b",10,"center");marker(s.x,s.y-2,"#c3e0de",done);label(done?"DEPLETED":"PHOSPHATE",s.x,s.y-33)}
 if(trail.length>1){line(trail,"#7b9a67",4);line(trail,"#d9d7aa",2)}for(let r of rootSites)cellRoot(r,state.exchanges.includes(r.id));px(rootOrigin.x-12,rootOrigin.y-9,24,18,"#8bab78");txt("C",rootOrigin.x,rootOrigin.y+3,"#385e45",10,"center");label("CARBON ROOT",rootOrigin.x,rootOrigin.y-19);let x=player.x,y=player.y;px(x-5,y-5,11,11,"#5e8b68");px(x-3,y-3,7,7,"#d7ecb5");px(x-1,y-3,4,4,"#f2f4d2")}
function draw(){let cx=clamp(player.x-W/2,0,MW-W),cy=clamp(player.y-H/2,0,MH-H);ctx.save();ctx.translate(-Math.floor(cx),-Math.floor(cy));drawTiles(cx,cy);if(state.chapter===0)drawLab();else if(state.chapter===1)drawSoil();else drawRoot();ctx.restore()}
function musicStep(){chipMusicStep()}
function frame(now){let dt=Math.min(.05,(now-(last||now))/1000);last=now;t+=dt;step(dt);musicStep(dt);draw();requestAnimationFrame(frame)}
function picture(c){let d=c.art();return '<svg class="il" data-stain="'+c.mode+'" data-gram="'+(d.gram||"")+'" viewBox="0 0 340 284" role="img" aria-label="'+esc(tr(c.shape))+'"><defs><clipPath id="specclip"><circle cx="170" cy="140" r="124"/></clipPath></defs><circle cx="170" cy="140" r="129" fill="#93a98d"/><g clip-path="url(#specclip)"><circle class="fieldbg" cx="170" cy="140" r="124"/>'+d.field+'</g></svg>'}
function releaseKeys(){pressed.clear();held.clear();padTouches.clear();document.querySelectorAll(".pressed").forEach(b=>b.classList.remove("pressed"))}
function show(html,mode){screenMode=mode;releaseKeys();$("overlay").innerHTML=html;$("overlay").hidden=false;$("overlay").scrollTop=0}
function resume(){screenMode="world";$("overlay").hidden=true;$("overlay").innerHTML="";releaseKeys();syncHUD();save()}
function bind(id,fn){let el=$(id);if(el)el.onclick=fn}
function rank(){return state.complete?"Microbiome researcher":state.chapter===2?"Rhizosphere specialist":state.chapter===1?"Junior microbiologist":"Field trainee"}
function intro(){let c=chapterInfo[state.chapter];show('<div class="mission-intro mission-brief"><header class="brief-header"><div class="chapter">'+esc(tr(c.subtitle))+'</div><h2>'+esc(tr(c.title))+'</h2></header><div class="brief-scroll" tabindex="0" aria-label="'+esc(tr("Mission briefing, scroll for story and equipment"))+'"><p class="brief-task"><b>'+esc(tr("Mission:"))+'</b> '+esc(tr(c.task))+'</p><p>'+esc(tr(c.story))+'</p><div class="brief-grid"><div><b>'+esc(tr("INVENTORY"))+'</b><small>'+esc(tr(c.kit))+'</small></div><div><b>'+esc(tr("RANK"))+'</b><small>'+esc(tr(rank()))+'</small></div><div><b>'+esc(tr("REWARD"))+'</b><small>'+esc(tr(c.reward))+'</small></div></div></div><div class="buttonbar brief-actions"><button id="begin">'+esc(tr("A · BEGIN MISSION"))+'</button><button id="openJournal">'+esc(tr("SELECT · JOURNAL"))+'</button></div></div>',"intro");bind("begin",()=>{resume();fitMobileGame()});bind("openJournal",()=>journal("intro"))}
function objectiveList(){if(state.chapter===0)return [["Find all 3 sample trays",state.collected.length===3,state.collected.length+"/3"],["Analyse the three slides",state.analysed.length===3,state.analysed.length+"/3"],["Finish lab training",state.finished.includes(0),""]];if(state.chapter===1)return [["Explore organic matter sites",state.scanned.length===5,state.scanned.length+"/5"],["Return to recharge dock",state.finished.includes(1),""],["Unlock root-tracking equipment",state.finished.includes(1),""]];return [["Acquire mineral phosphorus",state.harvested.length>0,tr("{n} deposits",{n:state.harvested.length})],["Connect 3 root exchange sites",state.exchanges.length===3,state.exchanges.length+"/3"],["Complete the living network",state.finished.includes(2),""]]}
function journal(from="world",tab="mission"){returnMode=from;journalTab=tab;let tabs='<div class="journaltabs"><button id="missionTab" '+(tab==="mission"?'class="active"':'')+'>'+esc(tr("MISSIONS"))+'</button><button id="atlasTab" '+(tab==="atlas"?'class="active"':'')+'>'+esc(tr("ATLAS {n}/7",{n:state.found.length}))+'</button><button id="kitTab" '+(tab==="kit"?'class="active"':'')+'>'+esc(tr("EQUIPMENT"))+'</button></div>',content="";
 if(tab==="mission")content='<h2>'+esc(tr(chapterInfo[state.chapter].title))+'</h2><ul class="mission-list">'+objectiveList().map(o=>'<li class="'+(o[1]?"done":"")+'">'+(o[1]?"✓ ":"□ ")+esc(trq(o[0]))+' '+esc(trq(o[2]))+'</li>').join("")+'</ul><p class="text-muted">'+esc(tr("Chapter {c} of 5 · {r} rescues · {m}m {s}s in current chapter",{c:state.chapter+1,r:state.retries,m:Math.floor(state.elapsed/60),s:Math.floor(state.elapsed%60)}))+'</p>';
 if(tab==="atlas")content='<h2>'+esc(tr("Scientific atlas"))+'</h2><div class="atlas-list">'+cases.map((c,i)=>'<button data-entry="'+i+'" '+(state.found.includes(i)?"":"disabled")+'>'+esc(state.found.includes(i)?"✓ "+tr(c.name):tr("— Undiscovered specimen"))+'</button>').join("")+'</div><p class="text-muted">'+esc(tr("Illustrative teaching specimens; morphology alone cannot establish species identity."))+'</p>';
 if(tab==="kit")content='<h2>'+esc(tr("Equipment & rank"))+'</h2><p class="rank">'+esc(tr(rank()))+' · '+esc(tr("{n} XP",{n:state.xp}))+'</p><ul class="mission-list"><li class="done">✓ '+esc(tr("Field sampler & microscope"))+'</li><li class="'+(state.chapter>=1?"done":"")+'">'+(state.chapter>=1?"✓":"🔒")+' '+esc(tr("Micro-explorer capsule"))+'</li><li class="'+(state.chapter>=2?"done":"")+'">'+(state.chapter>=2?"✓":"🔒")+' '+esc(tr("Root-tracking module"))+'</li><li class="'+(state.complete?"done":"")+'">'+(state.complete?"✓":"🔒")+' '+esc(tr("Microbiome master medal"))+'</li></ul>';
 show('<div class="heading">'+esc(tr("FIELD JOURNAL"))+'</div>'+tabs+content+'<button id="journalClose" class="close">'+esc(tr("B · BACK"))+'</button>',"journal");bind("missionTab",()=>journal(from,"mission"));bind("atlasTab",()=>journal(from,"atlas"));bind("kitTab",()=>journal(from,"kit"));bind("journalClose",closeJournal);document.querySelectorAll("[data-entry]").forEach(b=>b.onclick=()=>record(Number(b.dataset.entry),from))}
function closeJournal(){let from=returnMode;if(from==="intro")intro();else if(from==="summary")campaignEnd();else if(from==="complete")completeChapter(false);else resume()}
let recordIndex=0;
function record(i,from="world"){recordIndex=i;let c=cases[i],refs=c.refs.map(k=>'<a target="_blank" rel="noopener noreferrer" href="'+sources[k][1]+'">'+esc(sources[k][0])+' ↗</a>').join("<br>");returnMode=from;show('<div class="heading">'+esc(tr(c.type))+' · '+esc(tr("SCIENTIFIC ATLAS"))+'</div><h2>'+esc(tr(c.name))+'</h2><div class="record">'+picture(c)+'<div><p>'+esc(tr(c.shape))+'</p><p>'+esc(tr(c.explain))+'</p><p class="heading">'+esc(tr("SOURCE"))+'</p>'+refs+'</div></div><button class="close" id="recordBack">'+esc(tr("B · JOURNAL"))+'</button>',"record");bind("recordBack",()=>journal(from,"atlas"))}
function startFocus(){focusIndex=labSpots.findIndex(s=>!state.analysed.includes(s.id));if(focusIndex<0){finishChapter();return}focusValue=0;focusDir=1;focusTarget=[.50,.65,.36][focusIndex];focusMisses=0;renderFocus()}
function renderFocus(){let s=labSpots[focusIndex],c=cases[s.id];let width=focusMisses>=3?.38:.25;show('<div class="heading">'+esc(tr("MICROSCOPE"))+' · '+(state.analysed.length+1)+'/3</div><h2>'+esc(tr("Bring the specimen into focus"))+'</h2><div class="focusui">'+picture(c)+'<div><p>'+tr("Press {A} when the pointer enters the green zone.",{A:"<b>A</b>"})+'</p><div class="focus-meter"><div class="focus-target" style="left:'+((focusTarget-width/2)*100)+'%;width:'+(width*100)+'%"></div><i id="focusPointer" class="focus-pointer" style="left:'+(focusValue*100)+'%"></i></div><p id="focusHint" class="text-muted">'+esc(tr(focusMisses?"Try again · no XP lost":"A sharp image reveals morphological structures."))+'</p><button id="capture">'+esc(tr("A · CAPTURE"))+'</button></div></div><button id="focusBack" class="close">'+esc(tr("B · Return to lab"))+'</button>',"focus");bind("capture",capture);bind("focusBack",resume)}
function capture(){let width=focusMisses>=3?.38:.25;if(Math.abs(focusValue-focusTarget)>width/2){focusMisses++;tone("hit");if(focusMisses===3)renderFocus();else $("focusHint").textContent=tr("Almost! Wait until the pointer is in the green zone.");return}
 let s=labSpots[focusIndex],c=cases[s.id];state.analysed.push(s.id);discover(s.id);addXP(75);tone("pickup");analysisCase=c;showAnalysis()
}
let analysisCase=null;
function showAnalysis(){let c=analysisCase;show('<div class="heading">'+esc(tr("ANALYSIS COMPLETE · +75 XP"))+'</div><h2>'+esc(tr(c.name))+'</h2><div class="record">'+picture(c)+'<div><p>'+esc(tr(c.shape))+'</p><p>'+esc(tr(c.explain))+'</p><p class="text-muted">'+esc(tr("Recorded in scientific atlas. Morphology is not a species-level diagnosis."))+'</p></div></div><button id="nextSlide" class="close">'+esc(tr(state.analysed.length===3?"A · Complete training":"A · Next specimen"))+'</button>',"analysis");bind("nextSlide",()=>state.analysed.length===3?finishChapter():startFocus())}
function interact(){
 if(state.chapter===0){let s=closest(labSpots);if(s&&!state.collected.includes(s.id)){state.collected.push(s.id);addXP(15);tone("pickup");notify("Slide collected · +15 XP");return}if(dist(player,bench)<34&&state.collected.length===3){startFocus();return}notify(currentAction());return}
 if(state.chapter===1){if(dist(player,dock)<33){energy=100;tone("pickup");if(state.scanned.length===5){finishChapter();return}notify("Explorer fully recharged");return}
  let s=closest(soilSpots);if(s&&!state.scanned.includes(s.id)){state.scanned.push(s.id);discover(s.caseId);addXP(80);tone("pickup");notify(tr("{x} +80 XP",{x:tr(s.learn)}),4);if(state.scanned.length===5)notify("All sites scanned! Return to recharge dock",4);return}notify(currentAction());return}
 if(dist(player,rootOrigin)<30){energy=100;lastRoot=rootOrigin;tone("pickup");notify("Carbon renewed by connected host root");return}
 let root=closest(rootSites,31);if(root){if(state.exchanges.includes(root.id)){energy=100;lastRoot=root;notify("Carbon restored at connected root");tone("pickup");return}if(state.phosphorus<2){notify("Acquire 2 phosphorus units first");return}state.phosphorus-=2;state.exchanges.push(root.id);lastRoot=root;energy=100;addXP(180);tone("win");notify("Exchange established! P delivered · carbon restored",4);if(state.exchanges.length===3){finishChapter();return}return}
 let m=closest(minerals,29);if(m&&!state.harvested.includes(m.id)&&state.phosphorus<=2){state.harvested.push(m.id);state.phosphorus+=2;addXP(50);tone("pickup");notify("Acquired 2 phosphorus units · +50 XP");return}notify(currentAction())
}
function finishChapter(){let ch=state.chapter;if(!state.finished.includes(ch)){state.finished.push(ch);let medal=state.retries===0?"GOLD":state.retries<=2?"SILVER":"BRONZE";state.scores[ch]={medal,seconds:Math.round(state.elapsed),rescues:state.retries};addXP([150,200,300,400,500][ch]);tone("win")}completeChapter()}
function completeChapter(){let c=chapterInfo[state.chapter],result=state.scores[state.chapter]||{medal:"GOLD",seconds:0,rescues:0};show('<div class="mission-intro"><div class="chapter">'+esc(tr("MISSION COMPLETE"))+'</div><h2>'+esc(tr(c.title))+'</h2><div class="medal">'+esc(tr("★ {medal} MEDAL · {xp} XP",{medal:tr(result.medal),xp:state.xp}))+'</div><p>'+esc(tr(state.chapter===0?"You have mastered the scientific microscope and unlocked the micro-explorer.":state.chapter===1?"You explored the soil food web and returned your samples. Organic matter supports decomposition and nutrient cycling.":"Your fungal network linked all three root sites. In real AMF, arbuscules form inside root cortical cells and facilitate exchange of nutrients for plant carbon."))+'</p><p><b>'+esc(tr("Reward:"))+'</b> '+esc(tr(c.reward))+'</p>'+(c.ref?'<a href="'+c.ref+'" target="_blank" rel="noopener noreferrer" style="font-size:10px;color:#cbe7a6">'+esc(tr("Read scientific reference ↗"))+'</a>':'')+'<button id="advance">'+esc(tr(state.chapter===4?"A · FINISH EXPEDITION":"A · NEXT CHAPTER"))+'</button></div>',"complete");bind("advance",advance)}
function advance(){if(state.chapter===4){state.complete=true;save();campaignEnd();return}state.chapter++;state.elapsed=0;state.retries=0;save();atStart();syncHUD();intro()}
function campaignEnd(){let score=state.scores.reduce((a,s)=>a+(s?.seconds||0),0);show('<div class="mission-intro"><div class="chapter">'+esc(tr("CAMPAIGN COMPLETE"))+'</div><h2>'+esc(tr("Microbiome master"))+'</h2><p class="medal">'+esc(tr("★ {xp} XP · {n}/7 atlas entries",{xp:state.xp,n:state.found.length}))+'</p><div class="brief-grid">'+chapterInfo.map((c,i)=>'<div><b>'+esc(tr("CHAPTER {n}",{n:i+1}))+'</b><small>'+esc(tr(state.scores[i]?.medal||"COMPLETE"))+'</small></div>').join("")+'</div><p>'+esc(tr("All five missions completed in {m}m {s}s. Your scientific atlas is available for review.",{m:Math.floor(score/60),s:score%60}))+'</p><div class="buttonbar"><button id="finalJournal">'+esc(tr("SELECT · JOURNAL"))+'</button><button id="replay">'+esc(tr("NEW EXPEDITION"))+'</button></div></div>',"summary");bind("finalJournal",()=>journal("summary","atlas"));bind("replay",resetGame)}
function resetGame(){if(!confirm(tr("Start a new expedition and erase campaign progress?")))return;state=initial();save();atStart();syncHUD();intro()}
function pause(){show('<div class="pause"><h2>'+esc(tr("PAUSED"))+'</h2><p>'+esc(tr("Mission progress and discoveries autosave on this device. Position and power reset when reopening."))+'</p><button id="resume">'+esc(tr("START · RESUME"))+'</button><button id="reset">'+esc(tr("Reset expedition"))+'</button></div>',"pause");bind("resume",resume);bind("reset",resetGame)}
function goBack(){switch(screenMode){case"journal":closeJournal();break;case"record":journal(returnMode,"atlas");break;case"focus":resume();break;case"analysis":resume();break;case"pause":resume();break;}}
function cmd(k){if(k==="a"){if(screenMode==="world")interact();else if(screenMode==="intro")resume();else if(screenMode==="focus")capture();else if(screenMode==="analysis")state.analysed.length===3?finishChapter():startFocus();else if(screenMode==="complete")advance();else if(screenMode==="pause")resume()}
 else if(k==="b"&&screenMode!=="world")goBack();else if(k==="select"){if(screenMode==="journal")closeJournal();else if(screenMode==="record")journal(returnMode,"atlas");else if(["world","intro","summary","complete"].includes(screenMode))journal(screenMode)}
 else if(k==="start"){if(screenMode==="world")pause();else if(screenMode==="pause")resume();else if(screenMode==="intro")resume()}}
const controls=Array.from(document.querySelectorAll("[data-key]"));
// One logical key edge, even when several fingers touch the same button.
function down(k,token){if(held.has(token))return;let wasPressed=pressed.has(k);held.set(token,k);pressed.add(k);controls.filter(b=>b.dataset.key===k).forEach(b=>b.classList.add("pressed"));if(!wasPressed&&["a","b","select","start"].includes(k))cmd(k)}
function up(token){if(!held.has(token))return;let k=held.get(token);held.delete(token);if(![...held.values()].includes(k)){pressed.delete(k);controls.filter(b=>b.dataset.key===k).forEach(b=>b.classList.remove("pressed"))}}
const suppressNative=e=>{if(e.cancelable)e.preventDefault()};
let pointerLast=new WeakMap();
for(let b of controls){
 let dir=!!b.classList?.contains?.("dir");
 if(!dir)b.addEventListener("pointerdown",e=>{if(e.button!==undefined&&e.button!==0)return;suppressNative(e);pointerLast.set(b,Date.now());try{b.setPointerCapture(e.pointerId)}catch{}down(b.dataset.key,"p"+e.pointerId)});
 if(!dir)for(let evt of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(evt,e=>{suppressNative(e);up("p"+e.pointerId)});
 // Safari can synthesize a second click; only genuine keyboard/assistive activations fall back to clicks.
 b.addEventListener("click",e=>{suppressNative(e);if(e.detail===0&&Date.now()-(pointerLast.get(b)||0)>650){down(b.dataset.key,"access"+b.dataset.key);up("access"+b.dataset.key)}});
 b.addEventListener("touchstart",suppressNative,{passive:false});b.addEventListener("contextmenu",suppressNative);
}
/* v0.6.7: the D-pad follows a sliding thumb. One finger on the pad sets the direction from its
   position relative to the pad centre (8 ways, so diagonals work); rolling the thumb changes it. */
const dpad=document.querySelector(".dpad");
function padKeys(e){let r=dpad.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2),dead=Math.min(r.width,r.height)*.12;
 if(Math.hypot(x,y)<dead)return {x:null,y:null};let s=(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8;
 return {x:[0,1,7].includes(s)?"right":[3,4,5].includes(s)?"left":null,y:[1,2,3].includes(s)?"down":[5,6,7].includes(s)?"up":null}}
function padSet(id,keys){let cur=padTouches.get(id)||{x:null,y:null};for(let axis of ["x","y"]){let token="p"+id+axis;if(cur[axis]===keys[axis]&&(!keys[axis]||held.has(token)))continue;up(token);if(keys[axis])down(keys[axis],token)}padTouches.set(id,keys)}
function padEnd(id){up("p"+id+"x");up("p"+id+"y");padTouches.delete(id)}
if(dpad){
 dpad.addEventListener("pointerdown",e=>{if(e.button!==undefined&&e.button!==0)return;suppressNative(e);controls.filter(b=>b.classList?.contains?.("dir")).forEach(b=>pointerLast.set(b,Date.now()));try{dpad.setPointerCapture(e.pointerId)}catch{}padSet(e.pointerId,padKeys(e))});
 dpad.addEventListener("pointermove",e=>{if(padTouches.has(e.pointerId))padSet(e.pointerId,padKeys(e))});
 for(let evt of ["pointerup","pointercancel","lostpointercapture"])dpad.addEventListener(evt,e=>{suppressNative(e);padEnd(e.pointerId)});
 dpad.addEventListener("touchstart",suppressNative,{passive:false});
}
for(let evt of ["pointerup","pointercancel"])window.addEventListener(evt,e=>{up("p"+e.pointerId);padEnd(e.pointerId)});
const playArea=$("playArea");
for(let evt of ["selectstart","contextmenu","dragstart","dblclick"])playArea?.addEventListener(evt,suppressNative);
const gameHelp=$("gameHelp"),screenHelp=$("screenHelp");
let helpOpen=false;
function setHelp(open){helpOpen=open;gameHelp?.classList?.[open?"add":"remove"]("help-open");screenHelp?.setAttribute?.("aria-expanded",String(open));if(open)releaseKeys()}
bind("screenHelp",()=>setHelp(screenHelp?.getAttribute?.("aria-expanded")!=="true"));
bind("closeHelp",()=>setHelp(false));
// Use the live visual viewport, not just the CSS layout viewport. On iOS the
// Safari/in-app chrome can change the former without changing orientation.
function measureGameViewport(){
 if(typeof document.documentElement?.style?.setProperty!=="function")return;
 let vv=window.visualViewport;
 let h=Math.floor(vv?.height||window.innerHeight||document.documentElement.clientHeight);
 if(h>0)document.documentElement.style.setProperty("--visible-h",h+"px");
}
function measureGameStage(){
 if(typeof playArea?.style?.setProperty!=="function")return;
 let h=playArea.clientHeight;if(h>0)playArea.style.setProperty("--stage-h",h+"px");
}
function fitGame(){setHelp(false);measureGameViewport();measureGameStage();if(typeof matchMedia==="function"&&matchMedia("(orientation: landscape) and (max-height:540px)").matches)return;playArea?.scrollIntoView?.({block:"center",inline:"nearest",behavior:"auto"})}
bind("focusGame",fitGame);
function fitMobileGame(){measureGameViewport();measureGameStage();if(typeof matchMedia==="function"&&matchMedia("(pointer: coarse)").matches)fitGame()}
window.addEventListener("resize",measureGameViewport);
window.visualViewport?.addEventListener("resize",measureGameViewport);
if(typeof ResizeObserver==="function"&&playArea){let stageObserver=new ResizeObserver(measureGameStage);stageObserver.observe(playArea)}
const keyMap={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right",z:"a",x:"b",j:"select",Enter:"start",Escape:"b"};
window.addEventListener("keydown",e=>{if(mixerOpen)return;if(e.target?.tagName==="BUTTON"&&(e.key===" "||e.key==="Enter"))return;let k=keyMap[e.key]||keyMap[e.key.toLowerCase()];if(!k)return;e.preventDefault();if(!e.repeat)down(k,"k"+e.code)});
window.addEventListener("keyup",e=>up("k"+e.code));window.addEventListener("blur",releaseKeys);document.addEventListener("visibilitychange",()=>{if(document.hidden){releaseKeys();save();if(screenMode==="world")pause()}});window.addEventListener("pagehide",save);window.addEventListener("orientationchange",()=>{releaseKeys();setTimeout(fitMobileGame,220)});
/* Arcade expansion — two additional chapters. All resource, time and damage units are fictional. */
chapterInfo.push(
 {title:"Microbial Warfare",subtitle:"Chapter 4 • Petri dish arena",story:"A simulated fungal colony is spreading across the agar. Switch between Trichoderma and Bacillus models, dodge growing hyphal fronts and survive three waves.",task:"A attacks (hold to repeat), B dashes, SELECT switches between two microbial abilities. Clear all 3 waves.",reward:"Storm response kit",kit:"Biocontrol avatars",ref:"https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2022.932839/full"},
 {title:"The Monsoon Crisis",subtitle:"Chapter 5 • Durian orchard boss",story:"A storm has raised the risk of water-associated Phytophthora spread. Navigate runoff, open three symbolic drainage channels and survey and isolate three affected sites.",task:"A opens drains and surveys/isolates sites. B dashes. Return to the field station after the pressure meter falls.",reward:"Microbiome master medal",kit:"Storm response kit",ref:"https://www.aciar.gov.au/sites/default/files/legacy/node/598/mn114-part3.pdf"}
);
maps.push([], [{x:174,y:92,w:65,h:52},{x:333,y:210,w:61,h:52},{x:449,y:98,w:62,h:50},{x:75,y:280,w:65,h:46}]);
const arenaBounds={x1:18,y1:47,x2:366,y2:220};
const arenaWaves=[3,4,5];
const stormDrains=[{id:0,x:105,y:92,name:"DRAIN WEST"},{id:1,x:294,y:330,name:"DRAIN SOUTH"},{id:2,x:520,y:208,name:"DRAIN EAST"}];
const stormTrees=[{id:0,x:273,y:90,name:"TREE A"},{id:1,x:404,y:92,name:"TREE B"},{id:2,x:495,y:305,name:"TREE C"}];
const stormHQ={x:55,y:205};
const shelters=[stormHQ,{x:555,y:64}];
let bio="tricho",enemies=[],arenaClock=0,attackCd=0,dashCd=0,dashTime=0,combo=0,comboTimer=0,effects=[],drops=[],waveWait=0,waveActive=false,lastArena=0,stormClock=0,stormPulses=[],stormSpawn=0,stormFlash=0,stormStatus="";
const baseAtStart=atStart,baseGoal=goal,baseHUD=syncHUD,baseSolid=solid,baseAction=currentAction,baseStep=step,baseDraw=draw,baseInteract=interact,baseRank=rank,baseIntro=intro,baseObjectives=objectiveList,baseFinish=finishChapter,baseComplete=completeChapter,baseAdvance=advance,baseEnd=campaignEnd,basePause=pause,baseCmd=cmd,baseJournal=journal,baseReset=resetGame;
const pressure=()=>Math.max(0,100-state.drains.length*12-state.isolated.length*20);
function newWave(){let wave=state.arenaWave;enemies=[];drops=[];effects=[];waveWait=1.1;waveActive=true;let loc=[[48,73],[330,73],[52,202],[334,202],[190,64],[190,207]];
 for(let i=0;i<arenaWaves[wave];i++){let p=loc[(i+wave*2)%loc.length];enemies.push({x:p[0],y:p[1],hp:46+wave*13+(practiceMode&&arcadeHard?20:0),max:46+wave*13+(practiceMode&&arcadeHard?20:0),phase:i*1.7+wave,flash:0,kind:i%3===2?"spore":"hypha",windup:1.6+i*.22,stun:0})}
 notify(tr("WAVE {n} · Prepare!",{n:wave+1}),1.4);tone("pickup");
}
function resetArena(){bio="tricho";arenaClock=0;attackCd=0;dashCd=0;dashTime=0;combo=0;comboTimer=0;effects=[];drops=[];waveWait=0;waveActive=false;player={x:192,y:155,dir:"down",walk:0};energy=100;invuln=0;if(state.arenaWave<3)newWave();else waveWait=.3}
function resetStorm(){stormClock=0;stormPulses=[];stormSpawn=1.2;stormFlash=0;dashCd=0;dashTime=0;attackCd=0;effects=[];player={...stormHQ,dir:"down",walk:0};energy=100;invuln=0}
atStart=function(){if(state.chapter<3){baseAtStart();return}toastTime=0;if(state.chapter===3)resetArena();else resetStorm()}
goal=function(){if(state.chapter<3)return baseGoal();return state.chapter===3?tr("Wave {a}/3 · {b} left",{a:Math.min(state.arenaWave+1,3),b:enemies.filter(e=>e.hp>0).length}):tr("Drains {a}/3 · Sites {b}/3",{a:state.drains.length,b:state.isolated.length})}
function meter(n){return '<span class="meter"><i style="width:'+clamp(Math.round(n),0,100)+'%"></i></span>'}
syncHUD=function(){if(state.chapter<3){baseHUD();return}$("count").textContent=(state.chapter+1)+"/5";$("xp").textContent=String(state.xp).padStart(3,"0");let bar='<span>'+goal()+'</span><span>'+tr("HP")+' '+meter(energy)+'</span>';
 if(state.chapter===3)bar+='<span>'+tr(bio==="tricho"?"COIL":"PULSE")+' '+(attackCd>0?meter(100*(1-attackCd/(bio==="tricho"?.45:.74))):tr("READY"))+'</span>';else bar+='<span>'+tr("PRESSURE")+' '+meter(pressure())+'</span>';
 if(bar!==lastStatus){$("statusline").innerHTML=bar;lastStatus=bar}}
solid=function(x,y){if(state.chapter===3)return x<arenaBounds.x1||x>arenaBounds.x2||y<arenaBounds.y1||y>arenaBounds.y2;return baseSolid(x,y)}
rank=function(){return state.complete?"Microbiome master":state.chapter===4?"Field response leader":state.chapter===3?"Biocontrol specialist":baseRank()}
currentAction=function(){if(state.chapter<3)return baseAction();if(state.chapter===3)return bio==="tricho"?"A · COIL (close range) | SELECT · switch":"A · METABOLITE PULSE (area) | SELECT · switch";
 if(dist(player,stormHQ)<35)return state.isolated.length===3&&state.drains.length===3?"A · End crisis at field station":"A · Recover power at field station";
 let d=closest(stormDrains,32);if(d)return state.drains.includes(d.id)?"Drain open · risk reduced":"A · Open drainage channel";
 let s=closest(stormTrees,33);if(s)return state.isolated.includes(s.id)?"Survey and isolation recorded":state.drains.length<3?"Open all 3 drains first":state.surveyed.includes(s.id)?"A · Isolate site (simulation)":"A · Survey symptoms";
 if(shelters.some(s=>dist(player,s)<28))return "A · Recover power";
 return stormClock%11<7?"RAIN BAND · avoid moving runoff":"RAIN EASING · move between sites"}
function sparks(x,y,c,n=9){for(let i=0;i<n;i++){let a=i*6.283/n;effects.push({type:"spark",x,y,vx:Math.cos(a)*(30+i*3),vy:Math.sin(a)*(30+i*3),life:.3+i*.022,max:.55,color:c})}}
function ringEffect(x,y,r,c){effects.push({type:"ring",x,y,r,life:.32,max:.32,color:c})}
function floating(x,y,v,c){effects.push({type:"text",x,y,text:v,life:.85,max:.85,color:c})}
function tickFx(dt){for(let f of effects){f.life-=dt;if(f.type==="spark"){f.x+=f.vx*dt;f.y+=f.vy*dt}if(f.type==="text")f.y-=18*dt}effects=effects.filter(f=>f.life>0)}
function drawFx(){for(let f of effects){ctx.save();ctx.globalAlpha=clamp(f.life/f.max,0,1);if(f.type==="spark")px(f.x,f.y,2,2,f.color);else if(f.type==="text")txt(f.text,f.x,f.y,f.color,9,"center");else{ctx.strokeStyle=f.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(1-f.life/f.max)*.75+f.r*.25,0,Math.PI*2);ctx.stroke()}ctx.restore()}}
function arenaAttack(){if(screenMode!=="world"||attackCd>0||waveWait>0)return;let coil=bio==="tricho",r=coil?44:82,damage=coil?38:23;attackCd=coil?.45:.74;
 ringEffect(player.x,player.y,r,coil?"#9df4a5":"#8ae9e4");tone("attack");let hits=0;
 for(let e of enemies){if(e.hp<=0||dist(player,e)>r)continue;hits++;e.hp-=damage;e.flash=.20;e.stun=.18;let a=Math.atan2(e.y-player.y,e.x-player.x);e.x=clamp(e.x+Math.cos(a)*(coil?11:19),arenaBounds.x1,arenaBounds.x2);e.y=clamp(e.y+Math.sin(a)*(coil?11:19),arenaBounds.y1,arenaBounds.y2);sparks(e.x,e.y,coil?"#c0ed91":"#8be9ec",6);floating(e.x,e.y-10,"−"+damage,"#f8e8ae");
  if(e.hp<=0){combo=comboTimer>0?combo+1:1;comboTimer=3.6;state.bestCombo=Math.max(state.bestCombo,combo);floating(e.x,e.y-17,combo>1?tr("{n}× COMBO",{n:combo}):"CLEAR!","#ccefa0");drops.push({x:e.x,y:e.y,life:12});tone("pickup")}
 }
 if(!hits)notify(coil?"Move closer to a hyphal front":"Move within the pulse radius",.8)
 if(enemies.every(e=>e.hp<=0)&&waveActive){waveActive=false;state.arenaWave++;addXP(160+state.arenaWave*40);tone("win");energy=Math.min(100,energy+25);waveWait=2.2;notify(tr("WAVE CLEARED! +25 HP · {next}",{next:tr(state.arenaWave<3?"Next wave incoming":"Arena complete")}),2.3);save()}
}
function moveArcade(dt,baseSpeed){let dx=Number(pressed.has("right"))-Number(pressed.has("left")),dy=Number(pressed.has("down"))-Number(pressed.has("up"));if(pressed.has("b")&&dashCd<=0&&(dx||dy)){dashCd=1.55;dashTime=.20;invuln=Math.max(invuln,.28);ringEffect(player.x,player.y,22,"#dfefd5");tone("dash")}
 if(!dx&&!dy){player.walk=0;return}let mag=Math.hypot(dx,dy),speed=dashTime>0?baseSpeed*2.65:baseSpeed;let nx=dx/mag*speed*dt,ny=dy/mag*speed*dt;slideMove(nx,ny);player.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");player.walk+=dt*(dashTime>0?18:9)}
function hurt(amount,message){if(invuln>0)return;if(practiceMode&&arcadeHard)amount+=5;energy=Math.max(0,energy-amount);invuln=1.1;floating(player.x,player.y-10,"−"+amount,"#f1a18b");sparks(player.x,player.y,"#f2ab8d",7);notify(message,1.4);tone("hit")}
function stepArena(dt){arenaClock+=dt;attackCd=Math.max(0,attackCd-dt);comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0)combo=0;
 moveArcade(dt,bio==="tricho"?89:103);if(waveWait>0){waveWait=Math.max(0,waveWait-dt);if(waveWait===0&&!waveActive){if(state.arenaWave>=3){finishChapter();return}newWave()}return}
 if(pressed.has("a"))arenaAttack();
 for(let e of enemies){if(e.hp<=0)continue;e.flash=Math.max(0,e.flash-dt);e.stun=Math.max(0,e.stun-dt);if(e.stun>0)continue;
  let d=dist(player,e),speed=((e.kind==="spore"?27:19)+state.arenaWave*4)*(practiceMode&&arcadeHard?1.45:1);
  if(d>9){let dx=(player.x-e.x)/d,dy=(player.y-e.y)/d;e.x=clamp(e.x+dx*speed*dt,arenaBounds.x1,arenaBounds.x2);e.y=clamp(e.y+dy*speed*dt,arenaBounds.y1,arenaBounds.y2)}
  e.windup-=dt;if(e.windup<=0){e.windup=2.1+e.phase*.11;if(d<32){ringEffect(e.x,e.y,29,"#ed9278");hurt(e.kind==="spore"?18:13,"Fungal growth front! Dash away")}}
  if(d<13)hurt(9,"Collision · hold B to dodge")
 }
 for(let d of drops){d.life-=dt;if(d.life>0&&dist(player,d)<17){energy=Math.min(100,energy+12);d.life=0;floating(player.x,player.y-12,"+12 HP","#bdf1a1");tone("pickup")}}drops=drops.filter(d=>d.life>0);
 if(energy<=0){state.retries++;combo=0;save();resetArena();notify("Recovered at wave checkpoint · try again!",2.5)}
}
function spawnRunoff(){let open=state.drains.length,wet=stormClock%11<7;if(!wet&&open===3)return;let side=Math.floor(stormClock*1.7)%3, y=76+((hash(Math.floor(stormClock*3),13)%255)),x=side===0?30:side===1?MW-30:180+hash(Math.floor(stormClock),3)%240;let vx=side===0?80:side===1?-80:0,vy=side===2?62:12;
 stormPulses.push({x,y:side===2?47:y,vx,vy,life:6.3,r:12+Math.max(0,3-open)*3});if(stormPulses.length>24)stormPulses.shift()}
function stepStorm(dt){stormClock+=dt;moveArcade(dt,95);stormSpawn-=dt;if(stormSpawn<=0){spawnRunoff();stormSpawn=(state.drains.length===3?1.35:.63+state.drains.length*.22)*(practiceMode&&arcadeHard?.72:1)}
 for(let p of stormPulses){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(dist(player,p)<p.r+6)hurt(13,"Runoff hazard · dodge or use shelter")}
 stormPulses=stormPulses.filter(p=>p.life>0&&p.x>-30&&p.x<MW+30&&p.y<MH+30);
 if(energy<=0){state.retries++;save();resetStorm();notify("Retreated to station · completed tasks retained",3)}
}
step=function(dt){if(state.chapter<3){baseStep(dt);return}if(screenMode!=="world")return;state.elapsed+=dt;toastTime=Math.max(0,toastTime-dt);invuln=Math.max(0,invuln-dt);dashCd=Math.max(0,dashCd-dt);dashTime=Math.max(0,dashTime-dt);tickFx(dt);if(state.chapter===3)stepArena(dt);else stepStorm(dt);let p=toastTime>0?toastText:trq(currentAction());if($("prompt").textContent!==p)$("prompt").textContent=p;syncHUD()}
interact=function(){if(state.chapter<3){baseInteract();return}if(state.chapter===3){arenaAttack();return}
 if(dist(player,stormHQ)<35){if(state.drains.length===3&&state.isolated.length===3){finishChapter();return}energy=100;tone("pickup");notify("Field station · power restored");return}
 let d=closest(stormDrains,32);if(d&&!state.drains.includes(d.id)){state.drains.push(d.id);addXP(100);ringEffect(d.x,d.y,29,"#9de5c8");sparks(d.x,d.y,"#a4e9cd");tone("pickup");notify("Drain opened · pressure reduced",2.8);return}
 let s=closest(stormTrees,33);if(s){if(state.drains.length<3){notify("Open all three drainage channels first");return}if(state.isolated.includes(s.id)){notify("Site already surveyed and isolated");return}if(!state.surveyed.includes(s.id)){state.surveyed.push(s.id);discover(0);addXP(55);tone("pickup");notify("Symptoms recorded · A again to isolate",3);return}state.isolated.push(s.id);addXP(145);ringEffect(s.x,s.y,34,"#d3e9a0");sparks(s.x,s.y,"#c8eda0");tone("win");notify(state.isolated.length===3?"All sites secured! Return to field station":"Isolation logged · pressure reduced",3.5);return}
 if(shelters.some(s=>dist(player,s)<28)){energy=100;tone("pickup");notify("Shelter · power restored");return}notify(currentAction())
}
function microbialSprite(x,y,type,dir="right",flash=false){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate({up:-Math.PI/2,down:Math.PI/2,left:Math.PI,right:0}[dir]||0);let co=type==="tricho";
 if(co){line([[-15,5],[-8,0],[0,0],[10,-5],[15,-5]],"#335b40",6);line([[-15,5],[-8,0],[0,0],[10,-5],[15,-5]],flash?"#eaffd7":"#8fd6a1",3);line([[0,0],[4,8],[11,10]],"#80b889",3);line([[-5,0],[-2,-9],[7,-13]],"#80b889",3);px(11,-8,5,5,"#c6e8a0");px(9,8,4,4,"#d1eab7");px(5,-15,4,4,"#c6e8a0")}
 else{px(-10,-5,20,10,"#36635c");px(-7,-7,14,14,"#5c9e91");px(-10,-4,20,8,flash?"#ecfcdf":"#a0d8ba");px(-6,-4,12,8,"#77bdb3");px(1,-3,6,6,"#dcecb6");line([[-9,0],[-15,2],[-20,-2]],"#a3c9b5",1);line([[-8,3],[-16,6],[-21,4]],"#a3c9b5",1)}ctx.restore()}
function enemySprite(e){let x=e.x,y=e.y,flash=e.flash>0;let c=flash?"#fff1d4":e.kind==="spore"?"#dba787":"#cb826c";let a=Math.atan2(player.y-y,player.x-x);ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(a);
 if(e.kind==="spore"){px(-10,-4,20,7,"#744c4d");px(-7,-7,14,11,c);px(-2,-6,2,10,"#9a625d");px(3,-5,2,8,"#9a625d");px(9,-3,4,4,"#e5b7a0");px(-10,-1,3,4,"#e5b7a0")}
 else{line([[-18,-5],[-10,0],[-4,0],[5,2],[12,0]],"#794e4a",7);line([[-18,-5],[-10,0],[-4,0],[5,2],[12,0]],c,4);line([[-7,0],[-2,-7],[4,-10]],c,3);line([[2,2],[7,9]],c,3);px(8,-2,5,4,"#edc6a3");px(-2,-8,2,4,"#85514e");px(-9,-3,2,4,"#85514e")}
 ctx.restore();px(x-12,y-16,24,3,"#49352e");px(x-12,y-16,Math.max(0,e.hp/e.max*24),3,"#e6a080");
 if(e.windup<.50){ctx.save();ctx.globalAlpha=.35;ctx.strokeStyle="#f4b58a";ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,29,0,Math.PI*2);ctx.stroke();ctx.restore()}}
function drawArena(){px(0,0,W,H,"#20342e");ctx.save();ctx.fillStyle="#3f5c4c";ctx.beginPath();ctx.ellipse(192,135,184,98,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#8fa58b";ctx.lineWidth=3;ctx.stroke();ctx.fillStyle="#657961";ctx.beginPath();ctx.ellipse(192,135,176,91,0,0,Math.PI*2);ctx.fill();ctx.clip();for(let i=0;i<90;i++){let x=12+(i*47)%360,y=42+(i*37)%187;px(x,y,2+i%4,2,i%5===0?"#9cae82":"#71856d");if(i%11===0)px(x+2,y-2,3,3,"#c6c5a0")}
 // background branching hyphae and agar streaks 
 for(let i=0;i<7;i++){let x=32+i*54,y=56+(i%3)*63;line([[x,y],[x+13,y+14],[x+23,y+11],[x+35,y+25]],"#778e71",1);line([[x+13,y+14],[x+8,y+22]],"#778e71",1)}
 // subtle nutrient colony rings
 for(let i=0;i<9;i++){let x=34+(i*73)%310,y=65+(i*35)%142;ctx.strokeStyle="#8ca27a";ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,8+i%3*3,0,Math.PI*2);ctx.stroke();for(let j=0;j<8;j++){let a=j*.785+i,rr=2+j%4*2;px(x+Math.cos(a)*rr,y+Math.sin(a)*rr,2,2,i%2?"#9faf8d":"#b1b994")}}
 ctx.restore();for(let d of drops){px(d.x-4,d.y-4,8,8,"#4c785b");px(d.x-2,d.y-5,4,10,"#c0e9a0");px(d.x-5,d.y-2,10,4,"#c0e9a0")}
 for(let e of enemies)if(e.hp>0)enemySprite(e);
 if(!(invuln>0&&Math.floor(t*12)%2===0))microbialSprite(player.x,player.y,bio,player.dir);
 drawFx();txt("PETRI ARENA",10,48,"#d6e7bc",8);txt(bio==="tricho"?"TRICHODERMA · COIL":"BACILLUS · PULSE",W-9,48,"#d6e7bc",8,"right");if(combo>1)txt(tr("{n}× COMBO",{n:combo}),W-10,LANG==="zh"?65:61,"#fff2bd",10,"right");
 if(waveWait>0){let mid=waveActive?tr("WAVE {n}",{n:Math.min(state.arenaWave+1,3)}):"WAVE CLEARED";px(111,112,162,27,"#253e33");txt(mid,192,130,"#e2f1b8",13,"center")}
 if(dashCd>0){px(12,H-32,40,3,"#466b54");px(12,H-32,40*(1-dashCd/1.55),3,"#b9dea2")}else txt("DASH READY",10,LANG==="zh"?H-31:H-29,"#d7eac1",7);
}
function orchardTree(x,y,infected=false,isolated=false){px(x-20,y+14,40,8,"#305343");px(x-4,y-5,9,24,"#73523f");px(x-3,y+3,3,13,"#b18b5f");px(x-18,y-21,37,29,infected&&!isolated?"#627755":"#356a47");px(x-14,y-27,28,31,infected&&!isolated?"#84915a":"#51834f");px(x-23,y-14,46,18,infected&&!isolated?"#798354":"#5b9459");px(x-10,y-24,21,13,infected&&!isolated?"#a2a16e":"#93b969");px(x+9,y-11,8,5,"#71944f");for(let j=0;j<3;j++){px(x-10+j*11,y+3-j%2*6,6,7,"#b3b36c");px(x-8+j*11,y+3-j%2*6,3,3,"#e0ce8b")}if(infected&&!isolated){px(x-8,y+10,15,5,"#8c4f3b");px(x-5,y+14,9,4,"#ce8971")}if(isolated){px(x-17,y+16,35,2,"#cce6be");px(x-17,y+18,2,7,"#dbe9c4");px(x+16,y+18,2,7,"#dbe9c4")}}
function stormGround(cx,cy){let x0=Math.max(0,Math.floor(cx/16)),y0=Math.max(0,Math.floor(cy/16));for(let y=y0;y<Math.min(MH/16,y0+17);y++)for(let x=x0;x<Math.min(MW/16,x0+26);x++){let n=hash(x,y),X=x*16,Y=y*16;px(X,Y,16,16,n%3===0?"#416748":n%5===0?"#466e4f":"#507653");if(n%4===0){px(X+3,Y+8,2,3,"#81a173");px(X+10,Y+3,3,1,"#345f46")}if(n%13===0)px(X+5,Y+5,3,2,"#b0be91")}
 line([[40,202],[120,202],[120,151],[287,151],[287,330],[520,330],[520,208],[555,64]],"#87816a",15);line([[40,202],[120,202],[120,151],[287,151],[287,330],[520,330],[520,208],[555,64]],"#ada287",10);
 // Waterlogged channels shrink as drains are opened; no numerical physical claim.
 for(let d of stormDrains){let open=state.drains.includes(d.id),x=d.x,y=d.y;ctx.save();ctx.globalAlpha=.82;ctx.fillStyle=open?"#517d6f":"#497e8d";ctx.beginPath();ctx.ellipse(x,y+14,open?21:48,open?8:20,0,0,Math.PI*2);ctx.fill();ctx.restore();px(x-13,y-6,26,13,"#405c55");for(let k=0;k<5;k++)px(x-11+k*5,y-5,2,11,open?"#c2d9af":"#a6b7ad");marker(x,y-6,"#9de2ce",open);label(d.name,x,y-35)}
 maps[4].forEach(b=>{for(let i=0;i<3;i++)orchardTree(b.x+12+i*20,b.y+28+(i%2)*12)});
 stormTrees.forEach(s=>{let ok=state.isolated.includes(s.id);orchardTree(s.x,s.y,true,ok);marker(s.x,s.y+12,ok?"#b3d4a2":"#e0b27b",ok);label(s.name,s.x,s.y-36);if(state.surveyed.includes(s.id)&&!ok)txt("SURVEYED",s.x,s.y+30,"#ecd9a0",7,"center")})
 // field station and shelter
 for(let s of shelters){px(s.x-20,s.y-13,40,28,"#486052");px(s.x-23,s.y-15,46,11,"#b4b6a0");px(s.x-18,s.y-5,36,17,"#d2d0b6");px(s.x-5,s.y+1,10,11,"#466556");txt("+",s.x,s.y-6,"#325746",10,"center");label(s===stormHQ?"FIELD STATION":"SHELTER",s.x,s.y-27)}
 for(let p of stormPulses){ctx.save();ctx.globalAlpha=.72;ctx.fillStyle="#4e8fa1";ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.64,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#95c6ce";ctx.lineWidth=1;ctx.stroke();ctx.restore();px(p.x-6,p.y-2,12,2,"#bcdee0");px(p.x-3,p.y+3,8,1,"#7daeb7")}
 if(!(invuln>0&&Math.floor(t*12)%2===0))hero(player.x,player.y,player.dir,player.walk);drawFx();
}
function drawStorm(){let cx=clamp(player.x-W/2,0,MW-W),cy=clamp(player.y-H/2,0,MH-H);px(0,0,W,H,"#345a48");ctx.save();ctx.translate(-Math.floor(cx),-Math.floor(cy));stormGround(cx,cy);ctx.restore();
 if(stormClock%11<7){ctx.save();ctx.globalAlpha=.23;px(0,0,W,H,"#284b67");ctx.globalAlpha=.55;for(let i=0;i<46;i++){let x=(i*47+stormClock*29)%W,y=(i*29+stormClock*135)%H;line([[x,y],[x-3,y+8]],"#b3cdd1",1)}ctx.restore();txt("HEAVY RAIN",10,49,"#c9dce3",8)}else txt("RAIN EASING",10,49,"#e0e7c6",8);

}
draw=function(){if(state.chapter<3){baseDraw();return}if(state.chapter===3)drawArena();else drawStorm()}
objectiveList=function(){if(state.chapter<3)return baseObjectives();if(state.chapter===3)return [["Clear the three microbial waves",state.arenaWave===3,state.arenaWave+"/3"],["Use SELECT to switch biological abilities",false,""],["Collect nutrient drops to recover HP",false,tr("Best combo {n}×",{n:state.bestCombo})]];return [["Open drainage channels",state.drains.length===3,state.drains.length+"/3"],["Survey affected trees",state.surveyed.length===3,state.surveyed.length+"/3"],["Secure affected sites",state.isolated.length===3,state.isolated.length+"/3"],["Return to field station",state.finished.includes(4),""]]}
function arcadeMenu(){let records=bestArcade(),best=ch=>{let v=records[ch+"-"+Number(arcadeHard)];return v?tr("{medal} · {s}s",{medal:tr(v.medal),s:v.seconds}):tr("No record yet")};show('<div class="mission-intro"><div class="chapter">'+esc(tr("QUICK PLAY · NO CAMPAIGN PROGRESS LOST"))+'</div><h2>'+esc(tr("Arcade challenges"))+'</h2><p>'+esc(tr("Set your difficulty and jump straight into the action."))+'</p><div class="brief-grid"><div><b>'+esc(tr("ARENA"))+'</b><small>'+esc(best(3))+'</small></div><div><b>'+esc(tr("MONSOON"))+'</b><small>'+esc(best(4))+'</small></div><div><b>'+esc(tr("DIFFICULTY"))+'</b><small>'+esc(tr(arcadeHard?"EXPERT":"NORMAL"))+'</small></div></div><div class="buttonbar"><button id="arenaQuick">'+esc(tr("MICROBIAL ARENA"))+'</button><button id="stormQuick">'+esc(tr("MONSOON CRISIS"))+'</button><button id="difficulty">'+esc(tr(arcadeHard?"EXPERT · CHANGE":"NORMAL · CHANGE"))+'</button><button id="arcadeBack">'+esc(tr("B · BACK"))+'</button></div></div>',"arcadeMenu");bind("arenaQuick",()=>startPractice(3));bind("stormQuick",()=>startPractice(4));bind("difficulty",()=>{arcadeHard=!arcadeHard;arcadeMenu()});bind("arcadeBack",exitArcadeMenu)}
let arcadeFrom="intro",arcadeHard=false;
function bestArcade(){try{return JSON.parse(localStorage.getItem("microbescope-arcade-records-v1"))||{}}catch{return {}}}
function saveArcadeRecord(){if(!practiceMode)return;let key=state.chapter+"-"+Number(arcadeHard),records=bestArcade(),score=state.scores[state.chapter];if(!score)return;let old=records[key];if(!old||score.rescues<old.rescues||(score.rescues===old.rescues&&score.seconds<old.seconds)){records[key]=score;try{localStorage.setItem("microbescope-arcade-records-v1",JSON.stringify(records))}catch{}}}
function exitArcadeMenu(){if(practiceMode)leavePractice();else if(arcadeFrom==="pause")pause();else if(arcadeFrom==="summary")campaignEnd();else if(arcadeFrom==="world")resume();else if(arcadeFrom==="complete")completeChapter();else intro()}
function startPractice(ch){if(!practiceMode){campaignSnapshot=JSON.parse(JSON.stringify(state));practiceMode=true}state=initial();state.chapter=ch;state.found=[0,1,2,3,4,5,6];atStart();syncHUD();intro()}
function leavePractice(){if(practiceMode){state=campaignSnapshot||initial();campaignSnapshot=null;practiceMode=false;bind("arcadeLaunch",()=>{if(practiceMode){arcadeMenu();return}arcadeFrom=["world","pause","summary","complete"].includes(screenMode)?screenMode:"intro";arcadeMenu()});
atStart();syncHUD();if(state.complete)campaignEnd();else if(state.finished.includes(state.chapter))completeChapter();else intro()}else intro()}
function addAfterButton(id,txt,fn){let el=$(id);if(el){let b=document.createElement("button");b.textContent=tr(txt);b.className="quick-play";b.onclick=fn;el.parentElement.appendChild(b)}}
intro=function(){baseIntro();let el=$("openJournal");if(practiceMode&&el&&el.parentElement&&typeof document.createElement==="function")addAfterButton("openJournal","RETURN TO CAMPAIGN",leavePractice)}
pause=function(){basePause();let reset=$("reset");if(reset&&reset.parentElement&&typeof document.createElement==="function"){addAfterButton("reset","FIELD JOURNAL",()=>journal("world"));addAfterButton("reset",practiceMode?"RETURN TO CAMPAIGN":"ARCADE · QUICK PLAY",()=>{if(practiceMode)leavePractice();else{arcadeFrom="pause";arcadeMenu()}})}}
completeChapter=function(){saveArcadeRecord();if(state.chapter<3){baseComplete();return}let c=chapterInfo[state.chapter],result=state.scores[state.chapter]||{medal:"GOLD",seconds:0,rescues:0};
 show('<div class="mission-intro"><div class="chapter">'+esc(tr(practiceMode?"ARCADE CLEAR":"MISSION COMPLETE"))+'</div><h2>'+esc(tr(c.title))+'</h2><div class="medal">★ '+esc(tr(result.medal))+' · '+esc(tr("{n} XP",{n:state.xp}))+(state.chapter===3?" · "+esc(tr("{n}× combo",{n:state.bestCombo})):"")+'</div><p>'+esc(tr(state.chapter===3?"Some Trichoderma strains antagonize fungi via contact and mycoparasitism. Some Bacillus strains produce inhibitory metabolites. Arcade damage and pulse effects are fictional.":"Drainage and preventing movement of contaminated material can reduce disease risk. Completing this game is not proof of field control or an eradication claim."))+'</p><p><b>'+esc(tr("Reward:"))+'</b> '+esc(tr(c.reward))+'</p><a href="'+c.ref+'" target="_blank" rel="noopener noreferrer" style="font-size:10px;color:#cbe7a6">'+esc(tr("Scientific background ↗"))+'</a>'+(state.chapter===3?'<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4353342/" target="_blank" rel="noopener noreferrer" style="font-size:10px;color:#cbe7a6">'+esc(tr("Bacillus strain evidence ↗"))+'</a>':'')+'<button id="advance">'+esc(tr(practiceMode?"A · ARCADE MENU":state.chapter===4?"A · FINISH CAMPAIGN":"A · NEXT CHAPTER"))+'</button></div>',"complete");bind("advance",advance);
}
advance=function(){if(practiceMode){arcadeMenu();return}baseAdvance()}
campaignEnd=function(){baseEnd();let el=$("replay");if(el&&el.parentElement&&typeof document.createElement==="function")addAfterButton("replay","ARCADE · QUICK PLAY",()=>{arcadeFrom="summary";arcadeMenu()})}
resetGame=function(){if(practiceMode){leavePractice();return}baseReset()}
cmd=function(k){if(screenMode==="arcadeMenu"&&k==="b"){exitArcadeMenu();return}
 if(screenMode==="world"&&state.chapter===3&&k==="select"){bio=bio==="tricho"?"bacillus":"tricho";attackCd=Math.max(attackCd,.25);ringEffect(player.x,player.y,24,"#e1efb9");notify(bio==="tricho"?"Trichoderma · close-range coiling":"Bacillus · wide metabolite pulse",2);tone("pickup");syncHUD();return}
 baseCmd(k)}

bind("arcadeLaunch",()=>{if(practiceMode){arcadeMenu();return}arcadeFrom=["world","pause","summary","complete"].includes(screenMode)?screenMode:"intro";arcadeMenu()});
atStart();syncHUD();if(state.complete)campaignEnd();else if(state.finished.includes(state.chapter))completeChapter();else intro();draw();requestAnimationFrame(frame);
