const currentEl = document.getElementById('current');
const historyEl = document.getElementById('history');

const MAX_DIGITS = 15;
const KEY_TO_OPERATOR = { '+': '+', '-': '−', '*': '×', '/': '÷' };

let current = '0';
let previous = null;
let operator = null;
let overwrite = false;

function compute(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? null : a / b;
  }
}

function format(value) {
  return String(parseFloat(value.toPrecision(12)));
}

function render() {
  currentEl.textContent = current;
  historyEl.textContent = operator ? `${previous} ${operator}` : '';
}

function inputDigit(d) {
  if (current === 'Error' || overwrite) {
    current = d;
    overwrite = false;
  } else if (current.replace(/[-.]/g, '').length < MAX_DIGITS) {
    current = current === '0' ? d : current + d;
  }
  render();
}

function inputDecimal() {
  if (current === 'Error' || overwrite) {
    current = '0.';
    overwrite = false;
  } else if (!current.includes('.')) {
    current += '.';
  }
  render();
}

function chooseOperator(op) {
  if (current === 'Error') return;
  if (operator && !overwrite) {
    if (!calculate()) return;
  }
  previous = current;
  operator = op;
  overwrite = true;
  render();
}

function calculate() {
  if (!operator || current === 'Error') return false;
  const result = compute(parseFloat(previous), parseFloat(current), operator);
  operator = null;
  previous = null;
  overwrite = true;
  if (result === null) {
    current = 'Error';
    render();
    return false;
  }
  current = format(result);
  return true;
}

function equals() {
  if (!operator) return;
  const expr = `${previous} ${operator} ${current} =`;
  if (calculate()) {
    render();
    historyEl.textContent = expr;
  }
}

function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  overwrite = false;
  render();
}

function backspace() {
  if (current === 'Error' || overwrite) return;
  current = current.length > 1 ? current.slice(0, -1) : '0';
  if (current === '-') current = '0';
  render();
}

document.querySelector('.keys').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { digit, operator: op, action } = btn.dataset;
  if (digit !== undefined) inputDigit(digit);
  else if (op !== undefined) chooseOperator(op);
  else if (action === 'decimal') inputDecimal();
  else if (action === 'equals') equals();
  else if (action === 'clear') clearAll();
  else if (action === 'backspace') backspace();
});

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^\d$/.test(e.key)) inputDigit(e.key);
  else if (e.key === '.') inputDecimal();
  else if (KEY_TO_OPERATOR[e.key]) {
    e.preventDefault();
    chooseOperator(KEY_TO_OPERATOR[e.key]);
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    equals();
  } else if (e.key === 'Backspace') backspace();
  else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') clearAll();
});

render();
