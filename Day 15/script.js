const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");

let currentInput = "0";
let storedValue = null;
let operator = null;
let waitingForOperand = false;
let completedCalculation = false;

const operatorSymbols = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

function render() {
  display.textContent = currentInput;
}

function formatResult(value) {
  if (!Number.isFinite(value)) {
    return null;
  }

  return String(Number(value.toPrecision(12)));
}

function clearCalculator() {
  currentInput = "0";
  storedValue = null;
  operator = null;
  waitingForOperand = false;
  completedCalculation = false;
  expression.textContent = "";
  render();
}

function enterDigit(digit) {
  if (currentInput === "Error" || waitingForOperand || completedCalculation) {
    currentInput = digit;
    waitingForOperand = false;
    completedCalculation = false;
    expression.textContent = "";
  } else if (currentInput === "0") {
    currentInput = digit;
  } else if (currentInput.replace("-", "").length < 15) {
    currentInput += digit;
  }

  render();
}

function enterDecimal() {
  if (currentInput === "Error" || waitingForOperand || completedCalculation) {
    currentInput = "0.";
    waitingForOperand = false;
    completedCalculation = false;
    expression.textContent = "";
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }

  render();
}

function calculate(left, right, operation) {
  switch (operation) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return right === 0 ? null : left / right;
    default:
      return null;
  }
}

function chooseOperator(nextOperator) {
  if (currentInput === "Error") {
    return;
  }

  const inputValue = Number(currentInput);

  if (operator && !waitingForOperand) {
    const result = formatResult(calculate(storedValue, inputValue, operator));

    if (result === null) {
      currentInput = "Error";
      storedValue = null;
      operator = null;
      expression.textContent = "Cannot divide by zero";
      render();
      return;
    }

    currentInput = result;
    storedValue = Number(result);
  } else {
    storedValue = inputValue;
  }

  operator = nextOperator;
  waitingForOperand = true;
  completedCalculation = false;
  expression.textContent = `${currentInput} ${operatorSymbols[operator]}`;
  render();
}

function showResult() {
  if (!operator || storedValue === null || currentInput === "Error") {
    return;
  }

  const left = storedValue;
  const right = Number(currentInput);
  const operation = operator;
  const result = formatResult(calculate(left, right, operation));

  if (result === null) {
    currentInput = "Error";
    expression.textContent = "Cannot divide by zero";
  } else {
    expression.textContent = `${left} ${operatorSymbols[operation]} ${right} =`;
    currentInput = result;
  }

  storedValue = null;
  operator = null;
  waitingForOperand = false;
  completedCalculation = true;
  render();
}

function deleteLastDigit() {
  if (currentInput === "Error") {
    clearCalculator();
    return;
  }

  if (completedCalculation) {
    clearCalculator();
    return;
  }

  if (waitingForOperand) {
    operator = null;
    storedValue = null;
    waitingForOperand = false;
    expression.textContent = "";
  } else {
    currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
    if (currentInput === "-") {
      currentInput = "0";
    }
  }

  render();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  if (button.dataset.digit !== undefined) {
    enterDigit(button.dataset.digit);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action === "decimal") {
    enterDecimal();
  } else if (button.dataset.action === "equals") {
    showResult();
  } else if (button.dataset.action === "clear") {
    clearCalculator();
  } else if (button.dataset.action === "delete") {
    deleteLastDigit();
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    enterDigit(event.key);
  } else if (event.key === ".") {
    enterDecimal();
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    chooseOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    showResult();
  } else if (event.key === "Backspace") {
    deleteLastDigit();
  } else if (event.key === "Escape" || event.key.toLowerCase() === "c") {
    clearCalculator();
  }
});

render();
