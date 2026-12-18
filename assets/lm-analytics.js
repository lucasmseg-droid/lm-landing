(() => {
  'use strict';
  if (window.lmAnalyticsEvent) return;
  const id = 'G-DEPQZP2TEV', key = 'lm-analytics-consent-v1';
  let choice = null, started = false;
  try { choice = localStorage.getItem(key); } catch {}
  const safePage = location.origin + location.pathname;
  let safeRef = '';
  try { if (document.referrer) safeRef = new URL(document.referrer).origin + '/'; } catch {}
  function send(name) {
    if (choice !== 'yes' || !started || !['generate_lead','whatsapp_click'].includes(name)) return;
    window.gtag('event', name, {send_to:id, page_location:safePage});
  }
  window.lmAnalyticsEvent = send;
  function start() {
    if (started || choice !== 'yes') return;
    started = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('set',{page_location:safePage,page_referrer:safeRef,allow_google_signals:false,allow_ad_personalization_signals:false});
    window.gtag('js',new Date());
    window.gtag('config',id,{send_page_view:false,page_location:safePage,page_referrer:safeRef,allow_google_signals:false,allow_ad_personalization_signals:false});
    window.gtag('event','page_view',{send_to:id,page_location:safePage,page_referrer:safeRef});
    const tag=document.createElement('script');
    tag.async=true;tag.referrerPolicy='no-referrer';tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(tag);
  }
  function save(value) {
    choice=value;
    try {localStorage.setItem(key,value);} catch {}
    if(value==='yes'){if(started){window['ga-disable-'+id]=false;window.gtag('consent','update',{analytics_storage:'granted'});}else start();}
    else {
      window['ga-disable-'+id]=true;
      if(started) window.gtag('consent','update',{analytics_storage:'denied'});
      for(const part of document.cookie.split(';')) {
        const name=part.split('=')[0].trim();
        if(name==='_ga'||name.startsWith('_ga_')){
          document.cookie=name+'=; Max-Age=0; path=/';
          document.cookie=name+'=; Max-Age=0; path=/; domain='+location.hostname;
          document.cookie=name+'=; Max-Age=0; path=/; domain=lmgestaoderiscos.com.br';
        }
      }
    }
    show(false);
  }
  let panel;
  function show(visible){if(panel) panel.hidden=!visible;}
  function button(label,action){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.style.cssText='font:600 13px/1.4 Arial,sans-serif;padding:9px 14px;border-radius:5px;border:1px solid #16558c;cursor:pointer;background:#fff;color:#061d33';
    b.addEventListener('click',action);return b;
  }
  function setup() {
    panel=document.createElement('aside');
    panel.setAttribute('aria-label','Preferências de cookies de análise');
    panel.style.cssText='position:fixed;left:12px;bottom:12px;z-index:9999;width:min(400px,calc(100% - 24px));box-sizing:border-box;padding:16px;border:1px solid #c8d6e3;border-radius:9px;background:#fff;box-shadow:0 4px 22px #0002;color:#061d33;font:14px/1.5 Arial,sans-serif;';
    const msg=document.createElement('p');msg.style.cssText='margin:0 0 10px;color:#061d33;font:14px/1.5 Arial,sans-serif';
    msg.textContent='Usamos cookies opcionais para medir visitas e melhorar o site. Você pode aceitar ou recusar sem afetar seu atendimento. ';
    const link=document.createElement('a');link.href='/privacidade.html';link.textContent='Privacidade';link.style.color='#16558c';msg.append(link);
    const buttons=document.createElement('div');buttons.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
    const reject=button('Recusar análise',()=>save('no')),accept=button('Aceitar análise',()=>save('yes'));accept.style.background='#16558c';accept.style.color='#fff';
    buttons.append(reject,accept);panel.append(msg,buttons);document.body.append(panel);show(choice!== 'yes' && choice!== 'no');
    const prefs=button('Preferências de cookies',()=>show(true));
    prefs.style.cssText='font:13px Arial,sans-serif;color:#16558c;background:white;border:1px solid #b8c7d4;border-radius:4px;padding:7px 12px;margin:8px;cursor:pointer';
    const dest=document.querySelector('footer')||document.body;dest.append(prefs);
    document.addEventListener('click',e=>{
      const a=e.target instanceof Element?e.target.closest('a[href]'):null;
      if(!a)return;
      try{const u=new URL(a.href);if(['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(u.hostname))send('whatsapp_click');}catch{}
    },true);
    if(choice==='yes')start();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();