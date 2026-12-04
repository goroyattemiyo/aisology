(() => {
'use strict';
// Only collapse static navigation once enhancement handlers have been installed.
// Progressive enhancement only. All routes and article content exist in static HTML.
const qs = (s) => document.querySelector(s);
// Install delegated controls before opting into the collapsed layout, before first paint.
document.addEventListener('click', event => {
  const navButton = event.target.closest('[data-menu-toggle]');
  if (navButton) {
    const expanded = navButton.closest('.bar').classList.toggle('menu-open');
    navButton.setAttribute('aria-expanded', String(expanded));
  }
  const moreCategories = event.target.closest('[data-category-toggle]');
  if (moreCategories) {
    const expanded = moreCategories.closest('[data-categories]').classList.toggle('is-expanded');
    moreCategories.setAttribute('aria-expanded', String(expanded));
    moreCategories.textContent = expanded ? 'カテゴリを閉じる' : '全カテゴリ';
  }
});
document.documentElement.classList.add('js');
function init() {
const form = qs('#filters');
if (form) {
  const params = new URLSearchParams(location.search);
  const fields = ['q', 'category', 'minutes'];
  for (const key of fields) {
    const input = form.elements[key];
    const value = params.get(key) || '';
    if (input.tagName === 'SELECT' && ![...input.options].some(option => option.value === value)) continue;
    input.value = value;
  }
  let kind = ['lesson', 'tips', 'report', 'course'].includes(params.get('kind')) ? params.get('kind') : '';
  function render(write) {
    const q = form.elements.q.value.trim().toLocaleLowerCase();
    const category = form.elements.category.value;
    const minutes = Number(form.elements.minutes.value) || 0;
    let count = 0;
    for (const item of document.querySelectorAll('[data-kind]')) {
      const visible = (!kind || item.dataset.kind === kind)
        && (!category || item.dataset.category === category)
        && (!minutes || Number(item.dataset.minutes) <= minutes)
        && (!q || item.textContent.toLocaleLowerCase().includes(q));
      item.hidden = !visible;
      if (visible) count++;
    }
    qs('#count').textContent = `${count}件`;
    qs('#empty').hidden = count !== 0;
    for (const button of document.querySelectorAll('[data-filter]')) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === kind));
    }
    if (write) {
      const query = new URLSearchParams();
      if (kind) query.set('kind', kind);
      for (const key of fields) if (form.elements[key].value) query.set(key, form.elements[key].value);
      history.replaceState(history.state, '', location.pathname + (query.size ? '?' + query : ''));
    }
  }
  form.addEventListener('submit', event => {event.preventDefault(); render(true);});
  form.addEventListener('input', () => render(true));
  for (const button of document.querySelectorAll('[data-filter]')) {
    button.addEventListener('click', () => {kind = button.dataset.filter; render(true);});
  }
  render(false);
}
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const status = button.nextElementSibling;
    try {
      await navigator.clipboard.writeText(qs('#prompt').textContent);
      status.textContent = 'コピーしました';
    } catch {
      status.textContent = 'コピーできませんでした。文章を選択してコピーしてください。';
    }
  });
}

}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
else init();
})();

// Replay an optional finite decorative motion; no layout or navigation changes.
document.addEventListener('click',event=>{const b=event.target.closest('[data-hero-replay]');if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const img=b.parentElement.querySelector('.hero-master');if(!img)return;img.style.animation='none';void img.offsetWidth;img.style.animation='';});

// Optional 2-cycle idle from the reviewed game atlas. No state storage.
(()=>{const initIdle=()=>{const b=document.querySelector('[data-idle-play]');const s=document.querySelector('[data-idle-stage]');if(!b||!s)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)');let t,seq=0;const stop=()=>{seq++;clearTimeout(t);s.classList.remove('is-playing');b.textContent='コンシュの動きを見る';};const sync=()=>{stop();b.hidden=reduced.matches;};sync();reduced.addEventListener('change',sync);b.addEventListener('click',async()=>{if(reduced.matches)return;if(b.textContent==='停止'){stop();return;}const id=++seq;b.textContent='停止';const sheet=new Image();sheet.src=new URL('idle.webp',s.querySelector('img').src).href;try{await sheet.decode();}catch{if(id===seq)stop();return;}if(id!==seq||reduced.matches||document.hidden)return;s.classList.add('is-playing');t=setTimeout(stop,4800);});document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initIdle,{once:true});else initIdle();})();
