const simulator = document.querySelector('#simulador');
const result = simulator.querySelector('output');
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function calculateGap() {
  const fields = simulator.elements;
  const cents = (name) => Math.round(fields.namedItem(name).valueAsNumber * 100);
  const gap = Math.max(0, cents('consultorio') + cents('casa') - cents('receita'));
  const afterReserve = Math.max(0, gap - cents('reserva'));
  result.textContent = `Valor a cobrir: ${currency.format(gap / 100)}. Após usar a reserva: ${currency.format(afterReserve / 100)}.`;
}

simulator.addEventListener('submit', (event) => {
  event.preventDefault();
  calculateGap();
});
simulator.addEventListener('input', () => { result.textContent = ''; });
simulator.hidden = false;
calculateGap();
