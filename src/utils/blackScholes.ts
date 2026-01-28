// Black-Scholes Option Pricing Model
// Educational implementation for options trading simulator

/**
 * Cumulative standard normal distribution function
 * Approximation using Horner's method
 */
function normalCDF(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return 0.5 * (1.0 + sign * y);
}

/**
 * Standard normal probability density function
 */
function normalPDF(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

interface BlackScholesInputs {
  stockPrice: number;      // Current stock price (S)
  strikePrice: number;     // Strike price (K)
  timeToExpiry: number;    // Time to expiration in years (T)
  riskFreeRate: number;    // Risk-free interest rate (r)
  volatility: number;      // Implied volatility (σ)
}

interface BlackScholesResult {
  callPrice: number;
  putPrice: number;
  d1: number;
  d2: number;
}

/**
 * Calculate option prices using Black-Scholes formula
 */
export function calculateBlackScholes(inputs: BlackScholesInputs): BlackScholesResult {
  const { stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility } = inputs;

  // Handle edge cases
  if (timeToExpiry <= 0) {
    // At expiration, return intrinsic value
    const callIntrinsic = Math.max(0, stockPrice - strikePrice);
    const putIntrinsic = Math.max(0, strikePrice - stockPrice);
    return {
      callPrice: callIntrinsic,
      putPrice: putIntrinsic,
      d1: 0,
      d2: 0,
    };
  }

  const sqrtT = Math.sqrt(timeToExpiry);

  // Calculate d1 and d2
  const d1 = (Math.log(stockPrice / strikePrice) +
              (riskFreeRate + 0.5 * volatility * volatility) * timeToExpiry) /
              (volatility * sqrtT);

  const d2 = d1 - volatility * sqrtT;

  // Calculate call and put prices
  const callPrice = stockPrice * normalCDF(d1) -
                    strikePrice * Math.exp(-riskFreeRate * timeToExpiry) * normalCDF(d2);

  const putPrice = strikePrice * Math.exp(-riskFreeRate * timeToExpiry) * normalCDF(-d2) -
                   stockPrice * normalCDF(-d1);

  return {
    callPrice: Math.max(0, callPrice),
    putPrice: Math.max(0, putPrice),
    d1,
    d2,
  };
}

interface GreeksResult {
  delta: number;
  gamma: number;
  theta: number;  // Per day
  vega: number;   // Per 1% change in volatility
  rho: number;    // Per 1% change in interest rate
}

/**
 * Calculate option Greeks
 */
export function calculateGreeks(
  inputs: BlackScholesInputs,
  optionType: 'call' | 'put'
): GreeksResult {
  const { stockPrice, strikePrice, timeToExpiry, riskFreeRate, volatility } = inputs;

  if (timeToExpiry <= 0) {
    // At expiration
    const inTheMoney = optionType === 'call'
      ? stockPrice > strikePrice
      : stockPrice < strikePrice;

    return {
      delta: inTheMoney ? (optionType === 'call' ? 1 : -1) : 0,
      gamma: 0,
      theta: 0,
      vega: 0,
      rho: 0,
    };
  }

  const sqrtT = Math.sqrt(timeToExpiry);
  const d1 = (Math.log(stockPrice / strikePrice) +
              (riskFreeRate + 0.5 * volatility * volatility) * timeToExpiry) /
              (volatility * sqrtT);
  const d2 = d1 - volatility * sqrtT;

  const expRT = Math.exp(-riskFreeRate * timeToExpiry);
  const nd1 = normalCDF(d1);
  const nd2 = normalCDF(d2);
  const npd1 = normalPDF(d1);

  // Delta
  const delta = optionType === 'call' ? nd1 : nd1 - 1;

  // Gamma (same for calls and puts)
  const gamma = npd1 / (stockPrice * volatility * sqrtT);

  // Theta (per day)
  const thetaAnnual = optionType === 'call'
    ? (-stockPrice * npd1 * volatility / (2 * sqrtT)) -
      (riskFreeRate * strikePrice * expRT * nd2)
    : (-stockPrice * npd1 * volatility / (2 * sqrtT)) +
      (riskFreeRate * strikePrice * expRT * normalCDF(-d2));
  const theta = thetaAnnual / 365;

  // Vega (per 1% change in volatility)
  const vega = (stockPrice * sqrtT * npd1) / 100;

  // Rho (per 1% change in interest rate)
  const rho = optionType === 'call'
    ? (strikePrice * timeToExpiry * expRT * nd2) / 100
    : (-strikePrice * timeToExpiry * expRT * normalCDF(-d2)) / 100;

  return { delta, gamma, theta, vega, rho };
}

/**
 * Calculate implied volatility using Newton-Raphson method
 */
export function calculateImpliedVolatility(
  marketPrice: number,
  stockPrice: number,
  strikePrice: number,
  timeToExpiry: number,
  riskFreeRate: number,
  optionType: 'call' | 'put'
): number {
  let volatility = 0.25; // Initial guess
  const maxIterations = 100;
  const tolerance = 0.0001;

  for (let i = 0; i < maxIterations; i++) {
    const result = calculateBlackScholes({
      stockPrice,
      strikePrice,
      timeToExpiry,
      riskFreeRate,
      volatility,
    });

    const price = optionType === 'call' ? result.callPrice : result.putPrice;
    const diff = price - marketPrice;

    if (Math.abs(diff) < tolerance) {
      return volatility;
    }

    // Calculate vega for Newton-Raphson step
    const sqrtT = Math.sqrt(timeToExpiry);
    const d1 = (Math.log(stockPrice / strikePrice) +
                (riskFreeRate + 0.5 * volatility * volatility) * timeToExpiry) /
                (volatility * sqrtT);
    const vega = stockPrice * sqrtT * normalPDF(d1);

    if (vega < 0.0001) {
      break; // Avoid division by near-zero
    }

    volatility = volatility - diff / vega;
    volatility = Math.max(0.01, Math.min(5, volatility)); // Clamp to reasonable range
  }

  return volatility;
}

/**
 * Convert days to years for Black-Scholes
 */
export function daysToYears(days: number): number {
  return days / 365;
}
