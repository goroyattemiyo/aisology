(()=>{
  'use strict';
  const h=document.querySelector('#g76-hero'), toggle=document.querySelector('#g76-motion-off');
  if(!h||!toggle)return;
  const base=new URL('.',document.currentScript.src), assets=["layer-falls.webp", "layer-reflection.webp", "layer-star.png", "layer-petal.png", "light-moon-dim.webp", "light-moon-bright.webp", "light-lab-dim.webp", "light-lab-bright.webp", "light-antenna-dim.webp", "light-antenna-bright.webp", "light-desk-dim.webp", "light-desk-bright.webp", "star-dim-00.webp", "star-dim-01.webp", "star-dim-02.webp", "star-dim-03.webp", "star-dim-04.webp", "star-dim-05.webp", "star-dim-06.webp", "star-dim-07.webp", "star-dim-08.webp", "star-dim-09.webp", "layer-flowers-280.webp"];
  const r=matchMedia('(prefers-reduced-motion: reduce)'), connection=navigator.connection;
  const key='aisology-hero-motion-off';
  let seq=0,loaded=false,pending=null,held=[],off=false,inView=true,active=false,failed=false,pageReady=document.readyState==='complete',pageActive=true;
  try{off=localStorage.getItem(key)==='1'}catch{}
  function still(){++seq;active=false;h.classList.remove('playing','intro');}
  function ready(){
    if(loaded)return Promise.resolve();
    if(pending)return pending;
    const images=assets.map(name=>{const img=new Image();img.fetchPriority='low';return {img,url:new URL(name,base).href};});
    let deadline;
    pending=new Promise((resolve,reject)=>{
      deadline=setTimeout(()=>reject(new Error('素材の取得がタイムアウトしました')),60000);
      Promise.all(images.map(({img,url})=>new Promise((ok,fail)=>{
        img.onload=()=>{if(img.decode)img.decode().then(ok,fail);else ok();};img.onerror=()=>fail(new Error('素材を取得できません'));img.src=url;
      }))).then(resolve,reject);
    }).then(()=>{loaded=true;held=images;}).catch(error=>{for(const {img} of images){img.onload=img.onerror=null;img.removeAttribute('src');}throw error;}).finally(()=>{clearTimeout(deadline);pending=null;});
    return pending;
  }
  function permitted(){return pageReady&&pageActive&&!off&&!r.matches&&!document.hidden&&inView&&!connection?.saveData&&!['slow-2g','2g','3g'].includes(connection?.effectiveType)&&!(connection?.downlink>0&&connection.downlink<3);}
  function sync(){
    toggle.checked=off||r.matches;toggle.disabled=r.matches;
    if(!permitted()){still();return;}
    if(active||failed)return;
    active=true;const token=++seq;
    ready().then(()=>{
      if(token!==seq||!permitted())return;
      h.classList.add('assets-ready');
      requestAnimationFrame(()=>{if(token===seq&&permitted())h.classList.add('playing');});
    }).catch(()=>{if(token===seq){failed=true;still();}});
  }
  toggle.addEventListener('change',()=>{off=toggle.checked;try{localStorage.setItem(key,off?'1':'0')}catch{}failed=false;sync();});
  r.addEventListener('change',sync);
  connection?.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);
  addEventListener('pagehide',()=>{pageActive=false;still();});
  addEventListener('pageshow',()=>{pageActive=true;sync();});
  if('IntersectionObserver'in window){
    inView=false;
    new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();}).observe(h);
  }
  sync();
  if(!pageReady)addEventListener('load',()=>{pageReady=true;sync();},{once:true});
})();
