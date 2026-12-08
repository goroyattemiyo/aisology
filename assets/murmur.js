/* Static, approved text only. No timers, requests or AI. */
(() => {
  'use strict';
  for (const root of document.querySelectorAll('[data-murmur-root]')) {
    const nodes = [...root.querySelectorAll('template[data-murmur-item]')];
    const entries = nodes.map(n => n.content.textContent);
    if (!entries.length) continue;
    let index = 0, history = [entries[0]];
    const nexts = [...root.querySelectorAll('[data-murmur-next]')];
    const messages = [...root.querySelectorAll('[data-murmur-message]')];
    const lists = [...root.querySelectorAll('[data-murmur-history]')];
    const announce = root.querySelector('[data-murmur-status]');
    // Clear the already-announced text on mobile collapse; the native summary
    // still exposes the single unabridged text node, without a stale duplicate.
    const mobileDetails = root.querySelector('.murmur-mobile details');
    if (mobileDetails && announce) mobileDetails.addEventListener('toggle', () => {
      if (!mobileDetails.open && matchMedia('(max-width:1199.98px)').matches) announce.textContent = '';
    });
    const render = () => {
      for (const n of messages) n.textContent = entries[index];
      for (const list of lists) list.replaceChildren(...history.map(text => {
        const li=document.createElement('li'); li.className='murmur-bubble';li.textContent=text;return li;
      }));
      if (announce) announce.textContent = entries[index];
    };
    for (const button of nexts) {
      button.hidden = entries.length < 2;
      button.addEventListener('click', () => {index=(index+1)%entries.length;history=[...history,entries[index]].slice(-3);render();});
    }
    const inner=root.querySelector('[data-murmur-panel]'), close=root.querySelector('[data-murmur-close]'), reopen=root.querySelector('[data-murmur-reopen]');
    if(inner&&close&&reopen){
      close.hidden=false;
      close.addEventListener('click',()=>{inner.hidden=true;reopen.hidden=false;reopen.focus();});
      reopen.addEventListener('click',()=>{inner.hidden=false;reopen.hidden=true;close.focus();});
    }
  }
  // Root archive anchors remain useful without JS; JS optionally jumps to the current page.
  const jump=()=>{const id=location.hash.slice(1);if(!/^murmur-[a-z0-9-]+$/.test(id))return;const link=document.getElementById(id);if(link?.matches('a[data-murmur-jump]'))location.replace(link.href);};
  jump();window.addEventListener('hashchange',jump);
})();
