
(() => {
  const f = document.getElementById('demoform');
  const steps = [...f.querySelectorAll('.wizard-question')];
  const next = f.querySelector('#wizard-next'), back = f.querySelector('#wizard-back');
  const count = f.querySelector('#wizard-count'), bar = f.querySelector('#wizard-bar');
  const note = f.querySelector('#formnote'), done = f.querySelector('#nextstep');
  const wa = f.querySelector('#wizard-whatsapp');
  const goal = f.elements.namedItem('goal'), given = f.elements.namedItem('name');
  const phone = f.elements.namedItem('phone');
  const profession = f.elements.namedItem('profession');
  const age = f.elements.namedItem('age');
  const income = f.elements.namedItem('income');
  let i = 0, submitted = false, sending = false;
  const money = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
  const messageFor = (data) => ['Olá! Gostaria de solicitar uma análise.', 'Produto: ' + data.goal, 'Nome: ' + data.name, 'Profissão/especialidade: ' + profession.value.trim(), 'Idade: ' + age.value + ' anos', 'Renda mensal: ' + money.format(Number(income.value)), 'WhatsApp: ' + data.phone, 'E-mail: ' + data.email].join('\n');
  function render(moveFocus = false) {
    steps.forEach((q, j) => {
      q.hidden = i !== j;
      q.querySelectorAll('input,select').forEach(el => { el.disabled = i !== j; });
    });
    count.textContent = (i + 1) + ' / ' + steps.length;
    bar.style.width = (i + 1) / steps.length * 100 + '%';
    back.hidden = i === 0;
    next.disabled = false;
    next.textContent = i === steps.length - 1 ? 'CONTINUAR NO WHATSAPP' : 'Continuar →';
    if(moveFocus) steps[i].querySelector('select, input').focus();
  }
  given.addEventListener('input', () => given.setCustomValidity(''));
  profession.addEventListener('input', () => profession.setCustomValidity(''));
  phone.addEventListener('input', () => phone.setCustomValidity(''));
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (submitted || sending) return;
    if (i === 1) {
      given.setCustomValidity(given.value.trim() ? '' : 'Informe seu primeiro nome.');
      profession.setCustomValidity(profession.value.trim() ? '' : 'Informe sua profissão ou especialidade.');
      if (!f.reportValidity()) return;
    }
    if (i === 2) {
      const digits = phone.value.replace(/[^0-9]/g, '');
      const ok = (/^[1-9][0-9]9[0-9]{8}$/).test(digits);
      phone.setCustomValidity(ok ? '' : 'Informe o DDD e os nove dígitos, sem o código +55.');
      if (!f.reportValidity()) return;
    }
    if (i < steps.length - 1) { i++; render(true); return; }
    sending = true;
    next.disabled = true;
    back.disabled = true;
    next.textContent = 'Enviando…';
    const name = given.value.trim();
    const interest = goal.value;
    const data = {name, goal:interest, phone:phone.value.replace(/[^0-9]/g,''), consent:true, email:f.elements.namedItem('email').value.trim(), newsletter:f.elements.namedItem('newsletter').checked, permissionVersion:'site-contato-v2'};
    try {
      const result = await fetch('/api/site-lead', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify(data)
      });
      if (result.status !== 201 || (await result.json()).ok !== true) throw Error('save');
      window.lmAnalyticsEvent?.('generate_lead');
    } catch {
      f.querySelector('#lead-done').textContent = 'Continue seu pedido pelo WhatsApp';
    }
    const message = messageFor(data);
    wa.href = 'https://wa.me/5519995021177?text=' + encodeURIComponent(message);
    submitted = true;
    f.querySelector('.wizard-fields').hidden = true;
    f.querySelector('.wizard-nav').hidden = true;
    f.querySelector('.wizard-track').hidden = true;
    next.hidden = true;
    note.hidden = true;
    done.hidden = false;
    f.querySelector('#lead-done').focus();
    window.lmAnalyticsEvent?.('whatsapp_redirect');
    window.location.assign(wa.href);
  });
  back.addEventListener('click', () => { if (i > 0) { i--; render(true); } });
  if (f.dataset.product) goal.value = f.dataset.product;
  render();
})();
