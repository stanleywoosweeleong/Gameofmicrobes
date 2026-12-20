/* v0.6.6 Share panel: QR code, WhatsApp, copy link, Woo Brothers link.
   The game is paused (no steps, no commands, no key input) while the panel is open. */
let shareOpen=false;
(function(){
 const APP_URL="https://stanleywoosweeleong.github.io/Gameofmicrobes/";
 const SHARE_MSG="Game of Microbes: a retro handheld-style microbiology adventure game. Free to play, works offline.";
 const panel=$("sharePanel"),status=$("shareStatus");
 if(!panel||!$("shareApp"))return;
 const setStatus=(msg,err)=>{status.textContent=msg;status.classList.toggle("err",!!err)};
 const open=()=>{if(shareOpen)return;shareOpen=true;releaseKeys();
  $("shareWa").href="https://wa.me/?text="+encodeURIComponent(tr(SHARE_MSG)+" "+APP_URL);
  let canNative=false;try{canNative=!!navigator.share&&window.top===window}catch(e){}
  $("shareMore").hidden=!canNative;setStatus("");
  if(typeof panel.showModal==="function")panel.showModal();else panel.hidden=false;
  setTimeout(()=>$("shareClose").focus(),30)};
 const close=()=>{if(panel.open&&typeof panel.close==="function")panel.close();else panel.hidden=true;shareOpen=false;releaseKeys()};
 bind("shareApp",open);bind("shareClose",close);
 panel.addEventListener("cancel",e=>{e.preventDefault();close()});
 panel.addEventListener("close",()=>{shareOpen=false});
 panel.addEventListener("click",e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
 bind("shareCopy",()=>{const box=$("shareUrl");
  const fallback=()=>{box.focus();const r=document.createRange();r.selectNodeContents(box);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);let ok=false;try{ok=document.execCommand("copy")}catch(e){}
   setStatus(tr(ok?"Link copied":"Couldn't copy automatically. The link is selected; copy it from there."),!ok)};
  try{navigator.clipboard.writeText(APP_URL).then(()=>setStatus(tr("Link copied")),fallback)}catch(e){fallback()}});
 bind("shareMore",()=>{navigator.share({title:tr("Game of Microbes"),text:tr(SHARE_MSG),url:APP_URL}).catch(()=>{})});
 window.addEventListener("keydown",e=>{if(shareOpen)e.stopImmediatePropagation()},true);
})();
const stepWithoutShare=step;step=function(dt){if(!shareOpen)stepWithoutShare(dt)};
const cmdWithoutShare=cmd;cmd=function(k){if(!shareOpen)cmdWithoutShare(k)};
