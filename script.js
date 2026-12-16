(() => {
  const outputEl = document.getElementById("output");
  const expressionEl = document.getElementById("expression");
  const keypadEl = document.querySelector(".keypad");
  const operatorButtons = Array.from(document.querySelectorAll("[data-operator]"));

  const OPERATOR_SYMBOLS = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
  };

  const state = {
    current: "0",
    previous: null,
    operator: null,
    overwrite: false,
    lastOperator: null,
    lastOperand: null,
    completedExpression: "",
    hasError: false,
  };

  function formatNumber(raw) {
    if (raw === "Error") return "Error";
    if (raw === "-" || raw === "-0") return raw;
    if (raw.includes("e") || raw.includes("E")) return raw;

    const hasTrailingDot = raw.endsWith(".");
    const [intPart, decPart] = raw.split(".");
    const num = Number(intPart);
    if (!Number.isFinite(num)) return "Error";

    const formattedInt = num.toLocaleString("en-US", { maximumFractionDigits: 0 });
    if (hasTrailingDot) return `${formattedInt}.`;
    if (decPart !== undefined) return `${formattedInt}.${decPart}`;
    return formattedInt;
  }

  function normalizeResult(value) {
    if (!Number.isFinite(value)) return "Error";
    // Avoid floating-point artifacts like 0.1 + 0.2 = 0.30000000000000004
    const rounded = Number.parseFloat(value.toPrecision(12));
    return String(Object.is(rounded, -0) ? 0 : rounded);
  }

  function compute(a, b, operator) {
    switch (operator) {
      case "+":
        return normalizeResult(a + b);
      case "-":
        return normalizeResult(a - b);
      case "*":
        return normalizeResult(a * b);
      case "/":
        return b === 0 ? "Error" : normalizeResult(a / b);
      default:
        return String(b);
    }
  }

  function updateDisplay() {
    const formattedCurrent = formatNumber(state.current);
    outputEl.textContent = formattedCurrent;

    outputEl.classList.remove("is-compact", "is-small");
    if (formattedCurrent.length > 13) {
      outputEl.classList.add("is-small");
    } else if (formattedCurrent.length > 9) {
      outputEl.classList.add("is-compact");
    }

    if (state.hasError) {
      expressionEl.textContent = "";
    } else if (state.previous !== null && state.operator) {
      const symbol = OPERATOR_SYMBOLS[state.operator] || state.operator;
      expressionEl.textContent = `${formatNumber(state.previous)} ${symbol}`;
    } else {
      expressionEl.textContent = state.completedExpression;
    }

    operatorButtons.forEach((btn) => {
      const isActive =
        !state.hasError &&
        state.operator === btn.dataset.operator &&
        state.overwrite;
      btn.classList.toggle("is-active", isActive);
    });
  }

  function resetAll() {
    state.current = "0";
    state.previous = null;
    state.operator = null;
    state.overwrite = false;
    state.lastOperator = null;
    state.lastOperand = null;
    state.completedExpression = "";
    state.hasError = false;
  }

  function inputDigit(digit) {
    if (state.hasError) {
      resetAll();
    }
    state.completedExpression = "";

    if (state.overwrite) {
      state.current = digit;
      state.overwrite = false;
      return;
    }

    if (state.current === "0") {
      state.current = digit;
    } else if (state.current === "-0") {
      state.current = `-${digit}`;
    } else if (state.current.replace(/[-.]/g, "").length < 15) {
      state.current += digit;
    }
  }

  function inputDecimal() {
    if (state.hasError) {
      resetAll();
    }
    state.completedExpression = "";

    if (state.overwrite) {
      state.current = "0.";
      state.overwrite = false;
      return;
    }

    if (!state.current.includes(".")) {
      state.current += ".";
    }
  }

  function toggleSign() {
    if (state.hasError) return;
    if (state.current === "0") return;
    state.current = state.current.startsWith("-")
      ? state.current.slice(1)
      : `-${state.current}`;
  }

  function applyPercent() {
    if (state.hasError) return;
    const value = Number(state.current);
    if (!Number.isFinite(value)) return;
    state.current = normalizeResult(value / 100);
    state.overwrite = false;
  }

  function backspace() {
    if (state.hasError) {
      resetAll();
      return;
    }

    if (state.overwrite) {
      state.current = "0";
      state.overwrite = false;
      return;
    }

    if (state.current.length <= 1 || (state.current.length === 2 && state.current.startsWith("-"))) {
      state.current = "0";
    } else {
      state.current = state.current.slice(0, -1);
    }
  }

  function chooseOperator(nextOperator) {
    if (state.hasError) {
      resetAll();
      return;
    }

    if (state.operator && !state.overwrite) {
      const result = compute(Number(state.previous), Number(state.current), state.operator);
      if (result === "Error") {
        state.current = "Error";
        state.hasError = true;
        state.previous = null;
        state.operator = null;
        return;
      }
      state.current = result;
      state.previous = result;
    } else {
      state.previous = state.current;
    }

    state.operator = nextOperator;
    state.overwrite = true;
    state.lastOperator = null;
    state.lastOperand = null;
    state.completedExpression = "";
  }

  function evaluate() {
    if (state.hasError) {
      resetAll();
      return;
    }

    if (state.operator && state.previous !== null) {
      const a = Number(state.previous);
      const b = Number(state.current);
      const result = compute(a, b, state.operator);

      if (result === "Error") {
        state.current = "Error";
        state.hasError = true;
        state.previous = null;
        state.operator = null;
        state.completedExpression = "";
        return;
      }

      const symbol = OPERATOR_SYMBOLS[state.operator] || state.operator;
      state.completedExpression = `${formatNumber(state.previous)} ${symbol} ${formatNumber(state.current)} =`;

      state.lastOperator = state.operator;
      state.lastOperand = state.current;
      state.current = result;
      state.previous = null;
      state.operator = null;
      state.overwrite = true;
      return;
    }

    if (state.lastOperator && state.lastOperand !== null) {
      const a = Number(state.current);
      const b = Number(state.lastOperand);
      const result = compute(a, b, state.lastOperator);

      if (result === "Error") {
        state.current = "Error";
        state.hasError = true;
        state.completedExpression = "";
        return;
      }

      const symbol = OPERATOR_SYMBOLS[state.lastOperator] || state.lastOperator;
      state.completedExpression = `${formatNumber(state.current)} ${symbol} ${formatNumber(state.lastOperand)} =`;
      state.current = result;
      state.overwrite = true;
    }
  }

  function handleAction(action) {
    switch (action) {
      case "clear":
        resetAll();
        break;
      case "backspace":
        backspace();
        break;
      case "percent":
        applyPercent();
        break;
      case "negate":
        toggleSign();
        break;
      case "decimal":
        inputDecimal();
        break;
      case "equals":
        evaluate();
        break;
      default:
        break;
    }
  }

  keypadEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;

    if (btn.dataset.digit !== undefined) {
      inputDigit(btn.dataset.digit);
      updateDisplay();
      return;
    }

    if (btn.dataset.operator !== undefined) {
      chooseOperator(btn.dataset.operator);
      updateDisplay();
      return;
    }

    if (btn.dataset.action !== undefined) {
      handleAction(btn.dataset.action);
      updateDisplay();
    }
  });

  function flashButton(selector) {
    const btn = document.querySelector(selector);
    if (!btn) return;
    btn.classList.add("is-pressed");
    window.setTimeout(() => btn.classList.remove("is-pressed"), 100);
  }

  document.addEventListener("keydown", (event) => {
    const { key } = event;

    if (key >= "0" && key <= "9") {
      flashButton(`[data-digit="${key}"]`);
      inputDigit(key);
      updateDisplay();
      return;
    }

    if (key === ".") {
      flashButton('[data-action="decimal"]');
      inputDecimal();
      updateDisplay();
      return;
    }

    if (["+", "-", "*", "/"].includes(key)) {
      event.preventDefault();
      flashButton(`[data-operator="${key}"]`);
      chooseOperator(key);
      updateDisplay();
      return;
    }

    if (key === "Enter" || key === "=") {
      event.preventDefault();
      flashButton('[data-action="equals"]');
      evaluate();
      updateDisplay();
      return;
    }

    if (key === "Backspace") {
      event.preventDefault();
      flashButton('[data-action="backspace"]');
      backspace();
      updateDisplay();
      return;
    }

    if (key === "%") {
      flashButton('[data-action="percent"]');
      applyPercent();
      updateDisplay();
      return;
    }

    if (key === "Escape" || key === "Delete") {
      flashButton('[data-action="clear"]');
      resetAll();
      updateDisplay();
    }
  });

  updateDisplay();
})();
