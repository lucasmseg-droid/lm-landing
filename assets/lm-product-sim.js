(() => {
 const f=document.getElementById('lm-product-sim');if(!f)return;
 const kind=f.dataset.kind,fields=[...f.querySelectorAll('fieldset')],get=k=>f.elements.namedItem(k),v=k=>get(k).value.trim();
 const back=document.getElementById('sim-back'),next=document.getElementById('sim-next'),progress=document.getElementById('sim-progress'),bar=document.getElementById('sim-bar'),status=document.getElementById('sim-status'),wa=document.getElementById('sim-wa'),summary=document.getElementById('sim-summary');let i=0,busy=false,done=false;
 const goal=kind==='vida'?'seguro de vida':'previdência privada';
 const currency=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 function future(){
   const birth=v('birth'), retirement=Number(v('retire')), contribution=Number(v('contribution')), now=new Date(), d=new Date(birth+'T12:00:00');
   let age=now.getFullYear()-d.getFullYear();if(now.getMonth()<d.getMonth()||(now.getMonth()===d.getMonth()&&now.getDate()<d.getDate()))age--;
   get('birth').setCustomValidity(birth&&(!Number.isFinite(age)||age<18||age>110)?'Informe uma data de nascimento válida (18 a 110 anos).':'');
   get('retire').setCustomValidity(retirement&&retirement<=age?'A idade da aposentadoria precisa ser maior que a sua idade atual.':'');
   const target=new Date(d.getFullYear()+retirement,d.getMonth(),d.getDate());
   const months=(target.getFullYear()-now.getFullYear())*12+target.getMonth()-now.getMonth()-(target.getDate()<now.getDate()?1:0);
   summary.textContent=birth&&Number.isFinite(age)&&age>=18&&age<=110&&retirement>age&&retirement<=110&&months>0&&contribution>0&&contribution<=10000000?'Horizonte aproximado: '+Math.floor(months/12)+' anos e '+months%12+' meses. Total de aportes, sem rendimentos: '+currency(months*contribution)+'.':'';
 }
 if(kind==='futuro'){const now=new Date();get('birth').max=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');for(const k of ['birth','retire','contribution'])get(k).addEventListener('input',future);}
 function render(){fields.forEach((s,j)=>{s.hidden=j!==i;s.disabled=j!==i;});back.hidden=i===0;next.textContent=i===1?'Solicitar estudo':'Continuar';progress.textContent='Etapa '+(i+1)+' de 2';bar.style.width=((i+1)*50)+'%';status.textContent='';}
 for(const k of ['name','phone'])get(k).addEventListener('input',()=>get(k).setCustomValidity(''));
 back.addEventListener('click',()=>{if(!busy&&!done&&i>0){i--;render();}});
 f.addEventListener('submit',async ev=>{ev.preventDefault();if(busy||done)return;if(i===0){if(kind==='futuro')future();if(!f.reportValidity())return;i++;render();return;}
 let phone=v('phone').replace(/\D/g,'');if(phone.length===13&&phone.startsWith('55'))phone=phone.slice(2);get('phone').setCustomValidity(/^[1-9][0-9]9[0-9]{8}$/.test(phone)?'':'Informe o DDD e os nove dígitos do celular.');get('name').setCustomValidity(v('name')?'':'Informe seu nome.');if(!f.reportValidity())return;
 const quote=kind==='vida'?{age:Number(v('age')),profession:v('profession'),income:Number(v('income')),dependents:v('dependents'),priority:v('priority')}:{birth:v('birth'),retire:Number(v('retire')),contribution:Number(v('contribution'))};
 const payload={name:v('name'),phone,goal,consent:get('consent').checked,quote};
 busy=true;back.disabled=true;next.disabled=true;next.textContent='Enviando…';
 try{const r=await fetch('/api/site-lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(r.status!==201||!(await r.json()).ok)throw Error('save');done=true;window.lmAnalyticsEvent?.('generate_lead');fields.forEach(s=>{s.hidden=true;s.disabled=true;});back.hidden=true;next.hidden=true;progress.hidden=true;document.querySelector('.sim-track').hidden=true;status.textContent='Solicitação recebida! Vamos analisar seu perfil e entrar em contato.';wa.href='https://wa.me/5519995021177?text='+encodeURIComponent('Olá! Enviei minha solicitação de '+goal+' pelo site e gostaria de conversar.');wa.hidden=false;}catch{status.textContent='Não foi possível enviar agora. Confira a conexão e tente novamente.';back.disabled=false;next.disabled=false;next.textContent='Solicitar estudo';}finally{busy=false;}
 });render();
})();