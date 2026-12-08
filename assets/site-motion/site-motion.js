'use strict';
/* Decorative-only enhancement. No listeners cancel navigation or delay content. */
(()=>{
 const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)'), key='aisology-site-motion-v01:', timers=new Map(), frames=new Map();
 let observer=null, off=false;
 try{off=sessionStorage.getItem(key+'off')==='1'}catch{}
 const permitted=()=>!off&&!reduce.matches&&!document.hidden;
 const cancel=el=>{cancelAnimationFrame(frames.get(el));frames.delete(el);clearTimeout(timers.get(el));timers.delete(el);el.classList.remove('sm-run')};
 const stopAll=()=>{for(const el of new Set([...timers.keys(),...frames.keys()]))cancel(el)};
 function sync(){root.classList.toggle('sm-enabled',!off&&!reduce.matches);if(!permitted())stopAll();for(const b of document.querySelectorAll('[data-sm-toggle]')){b.disabled=reduce.matches;b.textContent=reduce.matches?'静止（端末設定）':off?'演出を有効にする':'演出を停止する';b.setAttribute('aria-pressed',String(!off&&!reduce.matches))}for(const b of document.querySelectorAll('[data-sm-play]'))b.disabled=off||reduce.matches;const status=document.querySelector('[data-sm-status]');if(status)status.textContent=reduce.matches?'端末の「動きを減らす」設定を適用中。':off?'演出OFF。内容・操作はそのまま。':'演出ON。自動演出は各区画でセッション初回のみ。';}
 function play(el){if(!el||!permitted()||el.classList.contains('sm-static'))return false;cancel(el); // replay on explicit action; no forced layout read
 frames.set(el,requestAnimationFrame(()=>{frames.delete(el);if(!permitted()||!el.isConnected)return;el.classList.add('sm-run');clearTimeout(timers.get(el));timers.set(el,setTimeout(()=>cancel(el),el.closest('.sm-stage')?450:el.classList.contains('sm-weak')?310:900))}));return true;}
 function first(el){if(!permitted())return;try{const k=key+el.dataset.smEffect;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch{return}play(el)}
 if('IntersectionObserver'in window){observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);first(e.target)}},{threshold:.3});for(const el of document.querySelectorAll('[data-sm-trigger="view"]'))observer.observe(el)}
 // Observe existing gallery state after it changes. No duplicate image switching logic.
 const cap=document.querySelector('#g7-caption'),frame=document.querySelector('[data-sm-effect="traveler-selection"]');
 if(cap&&frame){let last=cap.textContent;new MutationObserver(()=>{const now=cap.textContent;if(now!==last){last=now;play(frame)}}).observe(cap,{childList:true,characterData:true,subtree:true})}
 const labImage=document.querySelector('[data-sm-lab-image]');if(labImage){for(const b of document.querySelectorAll('[data-sm-lab-choice]')){b.disabled=false;b.addEventListener('click',()=>{labImage.src=b.dataset.src;labImage.alt=b.dataset.alt;document.querySelector('#g7-caption').textContent=b.dataset.alt;for(const c of document.querySelectorAll('[data-sm-lab-choice]'))c.setAttribute('aria-pressed',String(c===b));})}}
 for(const b of document.querySelectorAll('[data-sm-play]')){b.addEventListener('click',()=>play(document.querySelector('[data-sm-effect="'+b.dataset.smPlay+'"]')))}
 for(const b of document.querySelectorAll('[data-sm-toggle]')){b.disabled=false;b.addEventListener('click',()=>{off=!off;try{sessionStorage.setItem(key+'off',off?'1':'0')}catch{}sync()})}
 reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()});addEventListener('pagehide',stopAll);addEventListener('pageshow',e=>{if(e.persisted){stopAll();try{off=sessionStorage.getItem(key+'off')==='1'}catch{}sync()}});sync();
})();
