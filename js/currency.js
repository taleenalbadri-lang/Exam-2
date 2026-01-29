const currencyAmount = document.getElementById("currency-amount");
const currencyFrom = document.getElementById("currency-from");
const currencyTo = document.getElementById("currency-to");
const swapCurrenciesBtn = document.getElementById("swap-currencies-btn");
const convertBtn = document.getElementById("convert-btn");
const currencyResult = document.getElementById("currency-result");
const popularCurrenciesGrid = document.getElementById("popular-currencies");

const commonCurrencies = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "EGP", name: "Egyptian Pound" },
  { code: "AED", name: "UAE Dirham" },
  { code: "SAR", name: "Saudi Riyal" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "INR", name: "Indian Rupee" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "CHF", name: "Swiss Franc" },
  { code: "CNY", name: "Chinese Yuan" },
  { code: "KRW", name: "South Korean Won" },
  { code: "BRL", name: "Brazilian Real" },
  { code: "MXN", name: "Mexican Peso" },
  { code: "ZAR", name: "South African Rand" },
  { code: "RUB", name: "Russian Ruble" },
  { code: "TRY", name: "Turkish Lira" },
  { code: "THB", name: "Thai Baht" },
  { code: "SGD", name: "Singapore Dollar" },
];

const popularCurrencies = [
  { code: "EUR", name: "Euro", flag: "eu" },
  { code: "GBP", name: "British Pound", flag: "gb" },
  { code: "EGP", name: "Egyptian Pound", flag: "eg" },
  { code: "AED", name: "UAE Dirham", flag: "ae" },
  { code: "SAR", name: "Saudi Riyal", flag: "sa" },
  { code: "JPY", name: "Japanese Yen", flag: "jp" },
  { code: "CAD", name: "Canadian Dollar", flag: "ca" },
  { code: "INR", name: "Indian Rupee", flag: "in" },
];

let exchangeRates = {};
let lastUpdate = null;

export function initCurrencyView() {
  populateCurrencySelects();
  setupEventListeners();
  updatePopularCurrencies();
}

export function clearCurrencyView() {
  if (currencyAmount) currencyAmount.value = "100";
  if (currencyFrom) currencyFrom.value = "USD";
  if (currencyTo) currencyTo.value = "EGP";
  if (currencyResult) currencyResult.style.display = "none";
}

function populateCurrencySelects() {
  const fromOptions = commonCurrencies
    .map(
      (curr) =>
        `<option value="${curr.code}" ${curr.code === "USD" ? "selected" : ""}>${curr.code} - ${curr.name}</option>`,
    )
    .join("");

  const toOptions = commonCurrencies
    .map(
      (curr) =>
        `<option value="${curr.code}" ${curr.code === "EGP" ? "selected" : ""}>${curr.code} - ${curr.name}</option>`,
    )
    .join("");

  if (currencyFrom) currencyFrom.innerHTML = fromOptions;
  if (currencyTo) currencyTo.innerHTML = toOptions;
}

function setupEventListeners() {
  if (convertBtn) {
    convertBtn.addEventListener("click", handleConvert);
  }

  if (swapCurrenciesBtn) {
    swapCurrenciesBtn.addEventListener("click", handleSwap);
  }

  if (currencyAmount) {
    currencyAmount.addEventListener("input", () => {
      if (currencyResult.style.display !== "none") {
        performConversion();
      }
    });
  }

  if (currencyFrom) {
    currencyFrom.addEventListener("change", () => {
      if (currencyResult.style.display !== "none") {
        performConversion();
      }
    });
  }

  if (currencyTo) {
    currencyTo.addEventListener("change", () => {
      if (currencyResult.style.display !== "none") {
        performConversion();
      }
    });
  }
}

async function handleConvert() {
  const amount = parseFloat(currencyAmount.value);
  const from = currencyFrom.value;
  const to = currencyTo.value;

  convertBtn.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> Converting...';
  convertBtn.disabled = true;

  try {
    await performConversion();
  } catch (error) {
    console.error("Conversion error:", error);
    showToast("Failed to convert currency. Please try again.", "error");
  } finally {
    convertBtn.innerHTML = '<i class="fa-solid fa-calculator"></i> Convert';
    convertBtn.disabled = false;
  }
}

async function performConversion() {
  const amount = parseFloat(currencyAmount.value);
  const from = currencyFrom.value;
  const to = currencyTo.value;

  if (isNaN(amount) || amount <= 0) {
    return;
  }

  try {
    if (
      !exchangeRates[from] ||
      !lastUpdate ||
      Date.now() - lastUpdate > 3600000
    ) {
      await fetchExchangeRates(from);
    }

    const rate = exchangeRates[from][to];
    if (!rate) {
      throw new Error("Exchange rate not available");
    }

    const convertedAmount = amount * rate;

    updateConversionResult(amount, from, convertedAmount, to, rate);
  } catch (error) {
    console.error("Conversion error:", error);
    throw error;
  }
}

async function fetchExchangeRates(baseCurrency) {
  try {
    const response = await fetch(
      `https://api.exchangerate-api.com/v4/latest/${baseCurrency}`,
    );
    const data = await response.json();

    exchangeRates[baseCurrency] = data.rates;
    lastUpdate = Date.now();
  } catch (error) {
    console.error("Failed to fetch exchange rates:", error);
    throw error;
  }
}

function updateConversionResult(amount, from, convertedAmount, to, rate) {
  const resultHTML = `
    <div class="conversion-display">
      <div class="conversion-from">
        <span class="amount">${amount.toLocaleString()}</span>
        <span class="currency-code">${from}</span>
      </div>
      <div class="conversion-equals"><i class="fa-solid fa-equals"></i></div>
      <div class="conversion-to">
        <span class="amount">${convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <span class="currency-code">${to}</span>
      </div>
    </div>
    <div class="exchange-rate-info">
      <p>1 ${from} = ${rate.toFixed(4)} ${to}</p>
      <small>Last updated: ${new Date().toLocaleString()}</small>
    </div>
  `;

  if (currencyResult) {
    currencyResult.innerHTML = resultHTML;
    currencyResult.style.display = "block";
  }
}

function handleSwap() {
  const tempFrom = currencyFrom.value;
  const tempTo = currencyTo.value;

  currencyFrom.value = tempTo;
  currencyTo.value = tempFrom;

  if (currencyResult.style.display !== "none") {
    performConversion();
  }
}

async function updatePopularCurrencies() {
  if (!popularCurrenciesGrid) return;

  try {
    if (
      !exchangeRates["USD"] ||
      !lastUpdate ||
      Date.now() - lastUpdate > 3600000
    ) {
      await fetchExchangeRates("USD");
    }

    const usdRates = exchangeRates["USD"];

    const popularCards = popularCurrencies
      .map((curr) => {
        const rate = usdRates[curr.code];
        return `
        <div class="popular-currency-card">
          <img src="https://flagcdn.com/w40/${curr.flag}.png" alt="${curr.name}" class="flag">
          <div class="info">
            <div class="code">${curr.code}</div>
            <div class="name">${curr.name}</div>
          </div>
          <div class="rate">${rate ? rate.toFixed(4) : "N/A"}</div>
        </div>
      `;
      })
      .join("");

    popularCurrenciesGrid.innerHTML = popularCards;
  } catch (error) {
    console.error("Failed to update popular currencies:", error);
  }
}

function showToast(message, type = "info") {
  if (typeof Swal !== "undefined") {
    Swal.fire({
      text: message,
      icon: type,
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
    });
  } else {
    console.log(`${type.toUpperCase()}: ${message}`);
  }
}

initCurrencyView();
