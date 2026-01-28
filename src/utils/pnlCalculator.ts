// P&L Calculator for Options Spreads
import type { Option, OptionLeg, PnLPoint } from '../types/options';

/**
 * Calculate the profit/loss at expiration for a single option
 */
export function calculateOptionPnL(
  option: Option,
  stockPriceAtExpiry: number
): number {
  const { type, position, strikePrice, premium, quantity } = option;

  let intrinsicValue = 0;

  if (type === 'call') {
    intrinsicValue = Math.max(0, stockPriceAtExpiry - strikePrice);
  } else {
    intrinsicValue = Math.max(0, strikePrice - stockPriceAtExpiry);
  }

  // For long positions: profit = intrinsic value - premium paid
  // For short positions: profit = premium received - intrinsic value
  const pnlPerContract = position === 'long'
    ? intrinsicValue - premium
    : premium - intrinsicValue;

  return pnlPerContract * quantity * 100; // Each contract = 100 shares
}

/**
 * Calculate total P&L for a spread strategy at a given stock price
 */
export function calculateSpreadPnL(
  legs: OptionLeg[],
  stockPriceAtExpiry: number
): number {
  return legs.reduce((total, leg) => {
    return total + calculateOptionPnL(leg, stockPriceAtExpiry);
  }, 0);
}

/**
 * Generate P&L curve data points for charting
 */
export function generatePnLCurve(
  legs: OptionLeg[],
  currentStockPrice: number,
  priceRange: number = 0.5 // 50% range above and below
): PnLPoint[] {
  const points: PnLPoint[] = [];
  const minPrice = currentStockPrice * (1 - priceRange);
  const maxPrice = currentStockPrice * (1 + priceRange);
  const step = (maxPrice - minPrice) / 100;

  for (let price = minPrice; price <= maxPrice; price += step) {
    const profit = calculateSpreadPnL(legs, price);
    points.push({
      stockPrice: Math.round(price * 100) / 100,
      profit: Math.round(profit * 100) / 100,
    });
  }

  // Find and mark breakeven points
  markBreakevenPoints(points);

  return points;
}

/**
 * Mark breakeven points in the P&L curve
 */
function markBreakevenPoints(points: PnLPoint[]): void {
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];

    // Check if P&L crosses zero between these points
    if ((prev.profit <= 0 && curr.profit >= 0) ||
        (prev.profit >= 0 && curr.profit <= 0)) {
      // Linear interpolation to find approximate breakeven
      const ratio = Math.abs(prev.profit) / (Math.abs(prev.profit) + Math.abs(curr.profit));

      // Mark the closer point as breakeven
      if (ratio < 0.5) {
        prev.isBreakeven = true;
      } else {
        curr.isBreakeven = true;
      }
    }
  }
}

/**
 * Calculate the breakeven price(s) for a spread
 */
export function calculateBreakevens(
  legs: OptionLeg[],
  currentStockPrice: number
): number[] {
  const breakevens: number[] = [];
  const points = generatePnLCurve(legs, currentStockPrice, 0.8);

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];

    if ((prev.profit <= 0 && curr.profit >= 0) ||
        (prev.profit >= 0 && curr.profit <= 0)) {
      const ratio = Math.abs(prev.profit) / (Math.abs(prev.profit) + Math.abs(curr.profit));
      const breakevenPrice = prev.stockPrice + ratio * (curr.stockPrice - prev.stockPrice);
      breakevens.push(Math.round(breakevenPrice * 100) / 100);
    }
  }

  return breakevens;
}

/**
 * Calculate maximum profit potential for a spread
 */
export function calculateMaxProfit(
  legs: OptionLeg[],
  currentStockPrice: number
): number {
  const points = generatePnLCurve(legs, currentStockPrice, 1);
  return Math.max(...points.map(p => p.profit));
}

/**
 * Calculate maximum loss potential for a spread
 */
export function calculateMaxLoss(
  legs: OptionLeg[],
  currentStockPrice: number
): number {
  const points = generatePnLCurve(legs, currentStockPrice, 1);
  return Math.min(...points.map(p => p.profit));
}

/**
 * Calculate the total premium paid/received for a spread
 */
export function calculateNetPremium(legs: OptionLeg[]): number {
  return legs.reduce((total, leg) => {
    const premiumAmount = leg.premium * leg.quantity * 100;
    // Long positions pay premium, short positions receive premium
    return total + (leg.position === 'long' ? -premiumAmount : premiumAmount);
  }, 0);
}

/**
 * Calculate risk-reward ratio for a spread
 */
export function calculateRiskRewardRatio(
  legs: OptionLeg[],
  currentStockPrice: number
): number {
  const maxProfit = calculateMaxProfit(legs, currentStockPrice);
  const maxLoss = Math.abs(calculateMaxLoss(legs, currentStockPrice));

  if (maxLoss === 0) return Infinity;
  return maxProfit / maxLoss;
}

/**
 * Calculate probability of profit (simplified estimation)
 * This is a rough approximation based on the width of the profit zone
 */
export function estimateProbabilityOfProfit(
  legs: OptionLeg[],
  currentStockPrice: number,
  _volatility: number = 0.3 // Assumed 30% annual volatility (reserved for future use)
): number {
  const points = generatePnLCurve(legs, currentStockPrice, 0.5);
  const profitablePoints = points.filter(p => p.profit > 0).length;

  // This is a simplified estimation - real probability would use
  // probability distribution based on volatility
  return Math.round((profitablePoints / points.length) * 100);
}
