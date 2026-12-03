'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggles = [...document.querySelectorAll('[data-motion-toggle]')];
  function motionImage(b) {return b.previousElementSibling?.querySelector('[data-animated-src]') || b.parentElement.querySelector('[data-animated-src]');}
  function stopMotion(b) {const im=motionImage(b);if(!im||!im.dataset.still||b.getAttribute('aria-pressed')!=='true')return;im.src=im.dataset.still;b.setAttribute('aria-pressed','false');b.textContent='動きを見る';}
  for (const b of toggles) {
    const im=motionImage(b);if(!im)continue;im.dataset.still=im.getAttribute('src');b.hidden=false;
    b.addEventListener('click',()=>{if(b.getAttribute('aria-pressed')==='true'){stopMotion(b);return;}if(reduced.matches)return;for(const other of toggles)stopMotion(other);im.src=im.dataset.animatedSrc;b.setAttribute('aria-pressed','true');b.textContent='停止';});
    b.disabled=reduced.matches;
  }
  reduced.addEventListener('change',()=>{for(const b of toggles){stopMotion(b);b.disabled=reduced.matches;}if(reduced.matches)stopPlay();});
  const viewer=$('gallery-viewer');let timer=null;
  function stopPlay(){if(timer!==null){clearInterval(timer);timer=null;}if($('gallery-play'))$('gallery-play').textContent='自動再生';}
  if(!viewer)return;
  const all=[...document.querySelectorAll('[data-gallery-item]')], select=$('gallery-group'), stage=$('gallery-stage'), im=$('gallery-main'), cap=$('gallery-caption'), loader=$('gallery-loader');
  let items=all,index=0,token=0,pending=null,deadline=null,tx=null;
  function hideLoader(){clearTimeout(pending);clearTimeout(deadline);pending=null;deadline=null;if(loader){loader.hidden=true;loader.querySelector('img').removeAttribute('src');}}
  function render(){
    if(!items.length)return;
    const i=items[index],link=i.querySelector('[data-gallery-link]');const seq=++token;hideLoader();
    cap.textContent=`${i.dataset.title} · ${i.dataset.group} (${index+1}/${items.length})`;
    const next=new Image();
    function finish(ok){if(seq!==token)return;++token;hideLoader();if(ok){im.src=link.getAttribute('href');im.alt=i.dataset.title;}else{cap.textContent='作品画像の読み込みに失敗しました。別の作品を選択してください。';}}
    next.onload=()=>finish(true);next.onerror=()=>finish(false);
    if(loader)pending=setTimeout(()=>{if(seq!==token)return;const pic=loader.querySelector('img');pic.src=reduced.matches?pic.dataset.stillSrc:pic.dataset.motionSrc;loader.hidden=false;},300);
    deadline=setTimeout(()=>finish(false),12000);
    next.src=link.getAttribute('href');
  }
  function move(delta){index=(index+delta+items.length)%items.length;render();}
  select.addEventListener('change',()=>{stopPlay();items=all.filter(i=>!select.value||i.dataset.group===select.value);for(const i of all)i.hidden=!items.includes(i);index=0;render();});
  $('gallery-prev').addEventListener('click',()=>{stopPlay();move(-1);});$('gallery-next').addEventListener('click',()=>{stopPlay();move(1);});
  $('gallery-play').disabled=reduced.matches;
  reduced.addEventListener('change',()=>{$('gallery-play').disabled=reduced.matches;if(loader&&!loader.hidden){const pic=loader.querySelector('img');pic.src=reduced.matches?pic.dataset.stillSrc:pic.dataset.motionSrc;}});
  $('gallery-play').addEventListener('click',()=>{if(timer!==null){stopPlay();return;}if(reduced.matches)return;timer=setInterval(()=>move(1),4000);$('gallery-play').textContent='停止';});
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stopPlay();move(e.key==='ArrowLeft'?-1:1);}});
  stage.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;},{passive:true});stage.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>40){stopPlay();move(dx<0?1:-1);}},{passive:true});stage.addEventListener('touchcancel',()=>{tx=null;});
  for(const i of all)i.querySelector('[data-gallery-link]').addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();stopPlay();index=items.indexOf(i);render();stage.focus();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPlay();for(const b of toggles)stopMotion(b);}});
  window.addEventListener('pagehide',()=>{++token;hideLoader();stopPlay();});
  // The first image is already in the static, lazy-loading markup. No extra preload on page entry.
  viewer.hidden=false;const first=items[0];if(first)cap.textContent=`${first.dataset.title} · ${first.dataset.group} (1/${items.length})`;
})();
