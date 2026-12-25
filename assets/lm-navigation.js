(()=>{"use strict";const header=document.querySelector(".lm-global-header");if(!header)return;const menu=header.querySelector(".lm-global-toggle"),groups=[...header.querySelectorAll(".lm-global-group")],mobile=matchMedia("(max-width: 1100px)");function closeGroups(except){for(const group of groups)if(group!==except)group.open=false}function sync(){menu.open=!mobile.matches;closeGroups()}sync();if(mobile.addEventListener)mobile.addEventListener("change",sync);else mobile.addListener(sync);for(const group of groups)group.addEventListener("toggle",()=>{if(group.open)closeGroups(group)});document.addEventListener("click",e=>{if(!header.contains(e.target)){closeGroups();if(mobile.matches)menu.open=false}});header.addEventListener("click",e=>{const link=e.target.closest("a");if(link){closeGroups();if(mobile.matches)menu.open=false}});header.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const open=groups.find(g=>g.open);if(open){open.open=false;open.querySelector("summary").focus();e.preventDefault()}else if(mobile.matches&&menu.open){menu.open=false;menu.querySelector("summary").focus();e.preventDefault()}});})();

/* LM | Profundidade e movimento */

(() => {
  if (document.getElementById('lm-home-reveal')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !window.IntersectionObserver || !Element.prototype.animate) return;
  const running = new Map();
  const observer = new IntersectionObserver(entries => {
    let delay = 0;
    for (const {target, isIntersecting, boundingClientRect} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target.closest("form,dialog") || target.querySelector("form,input,select,textarea") || boundingClientRect.top < 0 || target.matches(':focus-within, :target') ||
          target.querySelector(':target') || reduced.matches) continue;
      const mobile = innerWidth <= 850;
      const animation = target.animate([
        {opacity:0, transform:mobile?'translateY(22px) scale(.98)':'translateY(48px) scale(.97)',
         filter:mobile?'blur(4px)':'blur(14px)'},
        {opacity:1,transform:'none',filter:'none'}
      ], {duration:mobile?580:800,delay,fill:'backwards',easing:'cubic-bezier(.2,.74,.23,1)'});
      delay = Math.min(delay+85,255);
      running.set(target,animation);
      animation.onfinish = animation.oncancel = () => running.delete(target);
    }
  },{rootMargin:'0px 0px 60px 0px'});
  document.querySelectorAll('main>aside,.lm-orbit-heading,main#pilares>.intro,main#pilares .section-copy,main#pilares .photo,.clinicgrid>article,body.lm-editorial main article>img,body.lm-editorial main article>.intro,body.lm-editorial main article>h2,body.lm-editorial main article>section>h2,.lm-article-nav,.lm-path-heading,.lm-path-card,.lm-income-image,.lm-income-copy,#sobre .wrap>*,#revisao-de-apolice,.lm-author-card,body>.wrap>h2,.lm-parceiras>h2,.lm-parceiras-list li,.faq details')
    .forEach(el => observer.observe(el));
  document.addEventListener('focusin',event => {
    for (const [el,animation] of running) if (el.contains(event.target)) animation.cancel();
  });
  const stop = () => {
    observer.disconnect();
    for (const animation of running.values()) animation.cancel();
  };
  reduced.addEventListener?.('change', stop);
  window.addEventListener('beforeprint',stop);
})();
