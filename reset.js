/* The reset button, shared by the landing page and the game.
   Shows only when this browser has saved progress. Asks first, then clears this game's
   own data and starts again from the landing page. Other data on the site is left alone. */
(function(){
const KEYS=['pp9.profile','palace.v1'],START='v14.html';
const saved=()=>{try{return KEYS.some(k=>localStorage.getItem(k)!==null);}catch(e){return false;}};
const css=document.createElement('style');
css.textContent=`
.reset{position:absolute;left:4px;top:2px;z-index:4;background:none;border:0;padding:0;font:400 13px/1.5 "Inter",system-ui,sans-serif;color:#5a5e68;cursor:pointer}
.reset::after{content:"";position:absolute;inset:-12px -14px}
.stage .reset{left:20px;top:calc(18px + env(safe-area-inset-top,0px))}
.reset:focus-visible,.ask button:focus-visible{outline:2px solid #131E4A;outline-offset:4px}
.ask{border:0;border-radius:18px;padding:26px 24px 20px;width:min(340px,calc(100vw - 32px));background:#fff;color:#111318;font-family:"Inter",system-ui,sans-serif;text-align:center}
.ask::backdrop{background:rgba(19,30,74,.45)}
.ask h2{margin:0;font-weight:500;font-size:22px;line-height:1.25;letter-spacing:-.015em}
.ask p{margin:10px 0 0;font-size:16px;line-height:1.4;color:#5a5e68}
.ask div{display:flex;justify-content:center;gap:34px;margin-top:14px}
.ask button{background:none;border:0;border-bottom:2px solid #c4c6cc;border-radius:0;padding:12px 2px 6px;min-height:44px;font:500 17px "Inter",system-ui,sans-serif;color:#111318;cursor:pointer}
.ask .yes{border-bottom-color:#e4572e}
@media (min-width:900px){.reset{font-size:15px}}`;
document.head.append(css);

const btn=document.createElement('button');btn.type='button';btn.className='reset';btn.textContent='Reset';btn.hidden=!saved();
const ask=document.createElement('dialog');ask.className='ask';ask.setAttribute('aria-labelledby','ask-h');ask.setAttribute('aria-describedby','ask-p');
ask.innerHTML='<h2 id="ask-h">Are you sure?</h2><p id="ask-p">This clears your name, the things you love, your level and your past games. It cannot be undone.</p><div><button type="button" class="no" autofocus>Cancel</button><button type="button" class="yes">Reset</button></div>';
document.querySelector('.top,.stage').append(btn);document.body.append(ask);

btn.addEventListener('click',()=>ask.showModal());
ask.querySelector('.no').addEventListener('click',()=>ask.close());
ask.addEventListener('click',e=>{if(e.target!==ask)return;const r=ask.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)ask.close();});
/* The landing page moves on any wheel, swipe or key, so keep the page still behind the question. */
const SCROLL=['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'];
['wheel','touchstart','touchmove','touchend','keydown'].forEach(ev=>ask.addEventListener(ev,e=>{e.stopPropagation();
  if(ev==='wheel'||ev==='touchmove'||(ev==='keydown'&&SCROLL.includes(e.key)))e.preventDefault();},{passive:false}));
ask.querySelector('.yes').addEventListener('click',()=>{
  window.PPCleared=true; /* a round still running must not save itself back */
  try{KEYS.forEach(k=>localStorage.removeItem(k));}catch(e){}
  ask.close();btn.hidden=true;
  if(document.querySelector('.stage')){scrollTo({top:0,behavior:'instant'});btn.blur();}else location.replace(START);
});
/* Coming back with the browser's Back button can restore an old page with old progress in memory. */
addEventListener('pageshow',e=>{if(!e.persisted)return;if(document.querySelector('.stage'))btn.hidden=!saved();else location.reload();});
window.PPReset={refresh(){btn.hidden=!saved();}};
})();
