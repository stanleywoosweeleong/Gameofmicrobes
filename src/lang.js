/* v0.7.0 Language picker and switcher.
   First launch (no valid saved language): a full-screen picker with the game's title and
   中文 / English / Malay. The choice is saved and used on every later launch.
   The top-bar button shows the current language (中文 / EN / BM); tapping it opens the same picker.
   The game is paused (no steps, no commands, no key input) while the picker is open. */
let langOpen=false,langMustPick=LANG_FIRST;
function applyStaticLang(){
 let root=document.documentElement;if(root)root.lang=GOM_LANGS[LANG];
 if(document.body?.classList){for(let l in GOM_LANGS)document.body.classList.remove("lang-"+l);document.body.classList.add("lang-"+LANG)}
 try{document.title=tr("Game of Microbes")}catch{}
 for(let el of document.querySelectorAll("[data-t]"))el.textContent=tr(el.dataset.t);
 for(let el of document.querySelectorAll("[data-t-aria]"))el.setAttribute("aria-label",tr(el.dataset.tAria));
 for(let el of document.querySelectorAll("[data-t-title]"))el.setAttribute("title",tr(el.dataset.tTitle));
 for(let el of document.querySelectorAll("[data-t-alt]"))el.setAttribute("alt",tr(el.dataset.tAlt));
 let b=$("langBtn");if(b)b.textContent=GOM_LANG_LABEL[LANG];
}
// Rebuild whatever card is on the game screen, in the new language.
function rerenderScreen(){
 switch(screenMode){
  case"intro":intro();break;
  case"journal":journal(returnMode,journalTab);break;
  case"record":record(recordIndex,returnMode);break;
  case"focus":renderFocus();break;
  case"analysis":showAnalysis();break;
  case"complete":completeChapter();break;
  case"summary":campaignEnd();break;
  case"pause":pause();break;
  case"arcadeMenu":arcadeMenu();break;
  case"nav":openNav();break;
 }
}
function applyLang(){
 applyStaticLang();canvasScale();chipLabel();chipTrackOptions();
 let pl=$("previewLabel");if(pl&&!(mixerOpen&&chipPreview>=0))pl.textContent=tr("Choose a track to listen.");
 lastStatus="";syncHUD();toastTime=0;
 if(screenMode!=="world")rerenderScreen();
 else{let p=$("prompt");if(p)p.textContent=trq(currentAction())}
 if(typeof draw==="function")draw();
}
function setLang(l){
 if(!GOM_LANGS[l])return false;
 let changed=l!==LANG;LANG=l;
 try{localStorage.setItem(GOM_LANG_KEY,LANG)}catch{}   // saved even when it equals the default
 langMustPick=false;
 if(changed)applyLang();
 return true;
}
function showLangPick(on){
 let pick=$("langpick");if(!pick)return;
 langOpen=on;pick.hidden=!on;releaseKeys();
 document.body?.classList?.toggle?.("picking",on);
 for(let n of [document.querySelector("main"),$("audioPanel"),$("sharePanel")])if(n)n.inert=on;
 if(on){try{pick.focus()}catch{}}
}
(function(){
 let pick=$("langpick");if(!pick)return;
 pick.onclick=e=>{let l=e.target?.closest?.("[data-lang]")?.getAttribute("data-lang");if(setLang(l)){showLangPick(false);if(typeof window.scrollTo==="function")window.scrollTo(0,0)}};
 bind("langBtn",()=>{if(!langOpen&&!shareOpen&&!mixerOpen)showLangPick(true)});
 window.addEventListener("keydown",e=>{if(!langOpen)return;e.stopImmediatePropagation();if(e.key==="Escape"&&!langMustPick){e.preventDefault();showLangPick(false)}},true);
})();
const stepWithoutLang=step;step=function(dt){if(!langOpen)stepWithoutLang(dt)};
const cmdWithoutLang=cmd;cmd=function(k){if(!langOpen)cmdWithoutLang(k)};
applyLang();
if(LANG_FIRST)showLangPick(true);
