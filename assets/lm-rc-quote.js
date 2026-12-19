(() => {
  const f=document.getElementById('rc-quote');if(!f)return;
  const e=f.elements,steps=[...f.querySelectorAll('fieldset')],back=document.getElementById('rc-back'),next=document.getElementById('rc-next'),status=document.getElementById('rc-status'),wa=document.getElementById('rc-wa'),progress=document.getElementById('rc-progress'),bar=document.getElementById('rc-bar');
  const get=k=>e.namedItem(k), v=k=>get(k).value.trim();let i=0,busy=false,done=false;
  function conditional(){
    const company=v('type')==='CNPJ';
    document.getElementById('rc-company').hidden=!company;
    get('providers').disabled=!company||i!==0;get('providers').required=company;
    document.getElementById('rc-activity-label').textContent=company?'Atividade da empresa ou especialidade da clínica':'Profissão ou especialidade';
    get('activity').placeholder=company?'Ex.: clínica odontológica, clínica médica':'Ex.: dentista, médico, advogado';
    document.getElementById('rc-history-label').textContent=company?'A empresa, clínica ou algum prestador já foi processado em razão da atividade profissional?':'Você já foi processado(a) em razão da sua atividade profissional?';
    document.getElementById('rc-revenue-label').textContent=company?'Qual é o faturamento bruto anual aproximado da empresa ou clínica (R$)?':'Qual é o faturamento bruto anual aproximado da sua atividade (R$)?';
  }
  function render(){
    steps.forEach((s,j)=>{s.hidden=j!==i;s.disabled=j!==i;});
    conditional();back.hidden=i===0;next.textContent=i===steps.length-1?'Solicitar simulação':'Continuar';progress.textContent='Etapa '+(i+1)+' de '+steps.length;bar.style.width=((i+1)/steps.length*100)+'%';status.textContent='';
  }
  get('type').addEventListener('change',conditional);
  ['activity','name','phone'].forEach(k=>get(k).addEventListener('input',()=>get(k).setCustomValidity('')));
  back.addEventListener('click',()=>{if(!busy&&!done&&i>0){i--;render();}});
  f.addEventListener('submit',async ev=>{
    ev.preventDefault();if(busy||done)return;
    if(i===0){get('activity').setCustomValidity(v('activity')?'':'Informe sua profissão ou atividade.');if(!f.reportValidity())return;}
    if(i<steps.length-1){i++;render();return;}
    let phone=v('phone').replace(/\D/g,'');if(phone.length===13&&phone.startsWith('55'))phone=phone.slice(2);
    get('phone').setCustomValidity(/^[1-9][0-9]9[0-9]{8}$/.test(phone)?'':'Informe o DDD e os nove dígitos do celular.');
    get('name').setCustomValidity(v('name')?'':'Informe seu nome.');if(!f.reportValidity())return;
    const company=v('type')==='CNPJ';
    const payload={name:v('name'),phone,goal:'responsabilidade civil profissional (RC)',profession:v('activity'),consent:get('consent').checked,quote:{type:v('type'),activity:v('activity'),claimHistory:v('claimHistory'),annualRevenue:Number(v('annualRevenue')),...(company?{providers:Number(v('providers'))}:{})}};
    busy=true;next.disabled=true;back.disabled=true;next.textContent='Enviando…';status.textContent='';
    try{
      const r=await fetch('/api/site-lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      if(r.status!==201||!(await r.json()).ok)throw Error('save');
      done=true;window.lmAnalyticsEvent?.('generate_lead');steps.forEach(s=>{s.hidden=true;s.disabled=true;});back.hidden=true;next.hidden=true;progress.hidden=true;document.querySelector('#rc-quote .rc-track').hidden=true;
      status.textContent='Solicitação recebida! Vamos analisar seu perfil e entrar em contato.';
      wa.href='https://wa.me/5519995021177?text='+encodeURIComponent('Olá! Enviei minha solicitação de Seguro de Responsabilidade Civil Profissional pelo site e gostaria de conversar.');wa.hidden=false;
    }catch{status.textContent='Não foi possível enviar agora. Confira a conexão e tente novamente.';next.disabled=false;back.disabled=false;next.textContent='Solicitar simulação';}finally{busy=false;}
  });
  render();
})();