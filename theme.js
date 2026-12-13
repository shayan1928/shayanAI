(() => {
 const root=document.documentElement, button=document.querySelector('[data-theme-toggle]');
 const label=()=>{if(!button)return;const light=root.dataset.theme==='light';button.setAttribute('aria-pressed',String(light));button.setAttribute('aria-label',light?button.dataset.labelDark:button.dataset.labelLight);button.title=light?button.dataset.labelDark:button.dataset.labelLight};
 label();button?.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('shayan-theme',root.dataset.theme)}catch{}label()});
})();
