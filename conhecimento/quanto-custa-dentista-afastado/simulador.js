const simulator = document.querySelector('#simulador');
const result = simulator.querySelector('output');
const scenarioRows = simulator.querySelector('#resultado-cenarios');
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const scenarios = [
  { days: 90, months: 3 },
  { days: 180, months: 6 },
  { days: 365, months: 12 },
];

function calculateGap() {
  const fields = simulator.elements;
  const cents = (name) => Math.round(fields.namedItem(name).valueAsNumber * 100);
  const monthlyGap = Math.max(0, cents('consultorio') + cents('casa') - cents('receita'));
  const reserve = cents('reserva');

  const rows = scenarios.map(({ days, months }) => {
    const gap = monthlyGap * months;
    const afterReserve = Math.max(0, gap - reserve);
    const row = document.createElement('tr');
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = `${days} dias`;
    row.append(heading);
    for (const amount of [gap, afterReserve]) {
      row.insertCell().textContent = currency.format(amount / 100);
    }
    return row;
  });

  scenarioRows.replaceChildren(...rows);
  result.textContent = 'Resultado atualizado para 90, 180 e 365 dias.';
}

simulator.addEventListener('submit', (event) => {
  event.preventDefault();
  calculateGap();
});
simulator.addEventListener('input', () => {
  result.textContent = '';
  scenarioRows.replaceChildren();
});
simulator.hidden = false;
calculateGap();
