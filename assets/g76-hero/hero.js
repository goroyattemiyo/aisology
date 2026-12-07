(()=>{
  'use strict';
  const h=document.querySelector('#g76-hero'),p=document.querySelector('#g76-play'),s=document.querySelector('#g76-stop'),out=document.querySelector('#g76-status');
  if(!h||!p||!s||!out)return;
  const base=new URL('.',document.currentScript.src), assets=["layer-falls.webp", "layer-reflection.webp", "layer-star.png", "layer-petal.png", "light-moon-dim.webp", "light-moon-bright.webp", "light-lab-dim.webp", "light-lab-bright.webp", "light-antenna-dim.webp", "light-antenna-bright.webp", "light-desk-dim.webp", "light-desk-bright.webp", "star-dim-00.webp", "star-dim-01.webp", "star-dim-02.webp", "star-dim-03.webp", "star-dim-04.webp", "star-dim-05.webp", "star-dim-06.webp", "star-dim-07.webp", "star-dim-08.webp", "star-dim-09.webp", "layer-flowers-280.webp"];
  const r=matchMedia('(prefers-reduced-motion: reduce)'),key='aisology-g74-illustrated-v07-seen';
  const connection=navigator.connection;
  let timer,seq=0,seen=true,loaded=false,pending=null,held=[];
  try{seen=localStorage.getItem(key)==='1';localStorage.setItem(key,'1')}catch{}
  function still(msg){++seq;clearTimeout(timer);h.classList.remove('playing','intro');out.textContent=msg;p.disabled=r.matches;s.disabled=true;}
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
  function canAuto(){return !r.matches&&!document.hidden&&!connection?.saveData&&!['slow-2g','2g','3g'].includes(connection?.effectiveType)&&!(connection?.downlink>0&&connection.downlink<3)&&performance.now()<2200;}
  async function start(intro){
    still('静止表示');if(r.matches||document.hidden)return;
    const token=++seq;p.disabled=true;s.disabled=false;out.textContent='動きの素材を読み込み中';
    try{await ready();}catch{if(token===seq)still('素材を読み込めませんでした。再生で再試行できます。');return;}
    if(token!==seq||r.matches||document.hidden)return;
    if(intro&&performance.now()>4800){still('静止表示：動きは手動で再生できます');return;}
    h.classList.add('assets-ready');
    requestAnimationFrame(()=>{if(token!==seq||r.matches||document.hidden)return;h.classList.add('playing');if(intro)h.classList.add('intro');out.textContent=intro?'初回の情景演出':'情景を再生中';p.disabled=false;s.disabled=false;timer=setTimeout(()=>still('静止表示'),intro?4800:12000);});
  }
  p.addEventListener('click',()=>start(false));s.addEventListener('click',()=>still('静止表示'));
  r.addEventListener('change',()=>still(r.matches?'端末設定による静止表示':'静止表示'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)still('静止表示')});
  addEventListener('pagehide',()=>still('静止表示'));addEventListener('pageshow',e=>{if(e.persisted)still('静止表示')});
  still(r.matches?'端末設定による静止表示':'静止表示');
  if(!seen&&!r.matches){const token=seq;const afterLoad=()=>{setTimeout(()=>{if(token===seq&&canAuto())start(true);},350);};if(document.readyState==='complete')afterLoad();else addEventListener('load',afterLoad,{once:true});}
})();
