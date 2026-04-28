const BASE_PRICES = {
  RELIANCE:   2845.20, TCS:       3420.75, HDFC:     1650.00,
  INFY:       1520.00, ICICI:     1050.25, BHARTIARTL:1120.00,
  SBIN:        750.45, BAJFINANCE:6800.00, WIPRO:     480.20,
  ITC:         410.50, LT:       3200.00,
};

const live = { ...BASE_PRICES };

function jitter(price) {
  return +(price * (1 + (Math.random() - 0.5) * 0.004)).toFixed(2);
}

export function tickPrices() {
  for (const sym of Object.keys(live)) {
    live[sym] = jitter(live[sym]);
  }
  return { ...live };
}

export function getPrice(symbol) {
  return live[symbol.toUpperCase()] ?? null;
}

export function getAllPrices() {
  return { ...live };
}

export function getSymbols() {
  return Object.keys(live);
}
