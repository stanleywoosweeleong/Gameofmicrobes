/* v0.7.0 Languages: Chinese (Simplified), English and Malay.
   English text is the key. I18N (src/i18n-text.js) maps each English text to [Chinese, Malay].
   {name} marks a value filled in when the text is shown, e.g. tr("Soil scans {n}/5",{n:3}). */
const GOM_LANG_KEY="gameofmicrobes-lang-v1";
const GOM_LANGS={zh:"zh-Hans",en:"en",ms:"ms"};
const GOM_LANG_LABEL={zh:"中文",en:"EN",ms:"BM"};
let LANG=(()=>{try{return localStorage.getItem(GOM_LANG_KEY)}catch{return null}})();
const LANG_FIRST=!GOM_LANGS[LANG];   // nothing valid saved: ask on this launch
if(LANG_FIRST)LANG="zh";             // what shows behind the language picker
const I18N_MISS=new Set();           // texts with no translation (checked by the tests)
function trLook(s,quiet){if(LANG==="en")return s;let d=I18N[s],v=d&&d[LANG==="zh"?0:1];if(v)return v;if(!quiet&&/[A-Za-z]{2}/.test(s))I18N_MISS.add(s);return s}
function trFill(out,v){return v?out.replace(/\{(\w+)\}/g,(m,k)=>k in v?String(v[k]):m):out}
function tr(s,v){if(s==null)return s;return trFill(trLook(String(s),false),v)}
// Quiet version for text that may already be translated (canvas labels, prompt line, toasts).
function trq(s,v){if(s==null)return s;return trFill(trLook(String(s),true),v)}
const CJK_FONT="'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Noto Sans SC','Source Han Sans SC','Microsoft YaHei','WenQuanYi Zen Hei',sans-serif";
// Canvas labels: the pixel monospace has no Chinese letters, so Chinese uses a CJK font, 3px larger.
function canvasFont(sz){return LANG==="zh"?"bold "+(sz+3)+"px "+CJK_FONT:"bold "+sz+"px monospace"}
