// Paper Trading Simulator Component
import { useState, useEffect } from 'react';
import type { Portfolio, Trade, SpreadStrategy, OptionLeg } from '../types/options';
import { calculateSpreadPnL, calculateNetPremium } from '../utils/pnlCalculator';
import { PnLChart } from './PnLChart';
import { DollarSign, TrendingUp, TrendingDown, Clock, X, Plus } from 'lucide-react';

interface PaperTradingProps {
  strategies: SpreadStrategy[];
  onTradeComplete?: (trade: Trade) => void;
}

const INITIAL_CASH = 10000;
const STORAGE_KEY = 'options-paper-portfolio';

// Simulated stock data
const stockData: Record<string, { price: number; volatility: number }> = {
  AAPL: { price: 175.50, volatility: 0.25 },
  GOOGL: { price: 141.25, volatility: 0.28 },
  MSFT: { price: 378.90, volatility: 0.22 },
  AMZN: { price: 178.35, volatility: 0.30 },
  TSLA: { price: 248.75, volatility: 0.55 },
  SPY: { price: 478.50, volatility: 0.15 },
  QQQ: { price: 405.20, volatility: 0.20 },
  META: { price: 505.60, volatility: 0.35 },
};

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

function simulatePriceChange(basePrice: number, volatility: number): number {
  const dailyVol = volatility / Math.sqrt(252);
  const change = (Math.random() - 0.5) * 2 * dailyVol;
  return Math.round(basePrice * (1 + change) * 100) / 100;
}

export function PaperTrading({ strategies, onTradeComplete }: PaperTradingProps) {
  const [portfolio, setPortfolio] = useState<Portfolio>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      cash: INITIAL_CASH,
      trades: [],
      totalRealizedPnL: 0,
      totalUnrealizedPnL: 0,
    };
  });

  const [selectedStrategy, setSelectedStrategy] = useState<SpreadStrategy | null>(null);
  const [selectedStock, setSelectedStock] = useState<string>('SPY');
  const [showNewTrade, setShowNewTrade] = useState(false);
  const [customStrikeAdjustment, setCustomStrikeAdjustment] = useState(0);

  // Save portfolio to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolio));
  }, [portfolio]);

  // Simulate price updates every few seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPortfolio(prev => {
        const updatedTrades = prev.trades.map(trade => {
          if (trade.status === 'open') {
            const stockInfo = stockData[trade.stockSymbol];
            if (stockInfo) {
              return {
                ...trade,
                currentStockPrice: simulatePriceChange(trade.currentStockPrice, stockInfo.volatility),
              };
            }
          }
          return trade;
        });

        const totalUnrealizedPnL = updatedTrades
          .filter(t => t.status === 'open')
          .reduce((sum, trade) => {
            return sum + calculateSpreadPnL(trade.legs, trade.currentStockPrice);
          }, 0);

        return {
          ...prev,
          trades: updatedTrades,
          totalUnrealizedPnL: Math.round(totalUnrealizedPnL * 100) / 100,
        };
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const currentStockPrice = stockData[selectedStock]?.price || 100;

  const handleOpenTrade = () => {
    if (!selectedStrategy) return;

    // Adjust legs to current stock price
    const adjustedLegs: OptionLeg[] = selectedStrategy.legs.map(leg => ({
      ...leg,
      id: generateId(),
      strikePrice: Math.round(currentStockPrice + customStrikeAdjustment + (leg.strikePrice - 100)),
    }));

    const netPremium = calculateNetPremium(adjustedLegs);
    const requiredCash = Math.abs(Math.min(0, netPremium));

    if (requiredCash > portfolio.cash) {
      alert('Insufficient funds for this trade');
      return;
    }

    const trade: Trade = {
      id: generateId(),
      strategyId: selectedStrategy.id,
      strategyName: selectedStrategy.name,
      stockSymbol: selectedStock,
      stockPriceAtEntry: currentStockPrice,
      currentStockPrice: currentStockPrice,
      legs: adjustedLegs,
      entryDate: new Date().toISOString(),
      expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'open',
    };

    setPortfolio(prev => ({
      ...prev,
      cash: prev.cash + netPremium,
      trades: [trade, ...prev.trades],
    }));

    setShowNewTrade(false);
    setSelectedStrategy(null);
    onTradeComplete?.(trade);
  };

  const handleCloseTrade = (tradeId: string) => {
    setPortfolio(prev => {
      const trade = prev.trades.find(t => t.id === tradeId);
      if (!trade) return prev;

      const pnl = calculateSpreadPnL(trade.legs, trade.currentStockPrice);

      return {
        ...prev,
        cash: prev.cash - calculateNetPremium(trade.legs) + pnl,
        trades: prev.trades.map(t =>
          t.id === tradeId
            ? { ...t, status: 'closed' as const, realizedPnL: pnl }
            : t
        ),
        totalRealizedPnL: prev.totalRealizedPnL + pnl,
      };
    });
  };

  const handleResetPortfolio = () => {
    if (confirm('Are you sure you want to reset your portfolio? All trades will be lost.')) {
      setPortfolio({
        cash: INITIAL_CASH,
        trades: [],
        totalRealizedPnL: 0,
        totalUnrealizedPnL: 0,
      });
    }
  };

  const openTrades = portfolio.trades.filter(t => t.status === 'open');
  const closedTrades = portfolio.trades.filter(t => t.status === 'closed');
  const totalValue = portfolio.cash + portfolio.totalUnrealizedPnL;

  return (
    <div className="space-y-6">
      {/* Portfolio Summary */}
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Paper Trading Portfolio</h2>
          <button
            onClick={handleResetPortfolio}
            className="text-sm text-gray-400 hover:text-red-400 transition-colors"
          >
            Reset Portfolio
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-900/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
              <DollarSign className="w-4 h-4" />
              Total Value
            </div>
            <div className="text-2xl font-bold text-white">
              ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
              <DollarSign className="w-4 h-4" />
              Cash
            </div>
            <div className="text-2xl font-bold text-white">
              ${portfolio.cash.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
              {portfolio.totalUnrealizedPnL >= 0 ? (
                <TrendingUp className="w-4 h-4 text-green-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
              Unrealized P&L
            </div>
            <div className={`text-2xl font-bold ${portfolio.totalUnrealizedPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {portfolio.totalUnrealizedPnL >= 0 ? '+' : ''}
              ${portfolio.totalUnrealizedPnL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
              {portfolio.totalRealizedPnL >= 0 ? (
                <TrendingUp className="w-4 h-4 text-green-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
              Realized P&L
            </div>
            <div className={`text-2xl font-bold ${portfolio.totalRealizedPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {portfolio.totalRealizedPnL >= 0 ? '+' : ''}
              ${portfolio.totalRealizedPnL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* New Trade Button */}
      <button
        onClick={() => setShowNewTrade(true)}
        className="w-full flex items-center justify-center gap-2 p-4 bg-purple-600 hover:bg-purple-700 rounded-xl font-medium text-white transition-colors"
      >
        <Plus className="w-5 h-5" />
        Open New Trade
      </button>

      {/* New Trade Modal */}
      {showNewTrade && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Open New Trade</h3>
              <button
                onClick={() => setShowNewTrade(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Stock Selection */}
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">Select Stock</label>
              <select
                value={selectedStock}
                onChange={(e) => setSelectedStock(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white"
              >
                {Object.entries(stockData).map(([symbol, data]) => (
                  <option key={symbol} value={symbol}>
                    {symbol} - ${data.price}
                  </option>
                ))}
              </select>
            </div>

            {/* Strike Adjustment */}
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">
                Strike Price Adjustment (from ATM): {customStrikeAdjustment >= 0 ? '+' : ''}{customStrikeAdjustment}
              </label>
              <input
                type="range"
                min="-20"
                max="20"
                value={customStrikeAdjustment}
                onChange={(e) => setCustomStrikeAdjustment(Number(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Strategy Selection */}
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">Select Strategy</label>
              <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                {strategies.map((strategy) => (
                  <button
                    key={strategy.id}
                    onClick={() => setSelectedStrategy(strategy)}
                    className={`text-left p-3 rounded-lg border transition-colors ${
                      selectedStrategy?.id === strategy.id
                        ? 'bg-purple-500/20 border-purple-500'
                        : 'bg-gray-700 border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <div className="font-medium text-white">{strategy.name}</div>
                    <div className="text-xs text-gray-400">{strategy.marketOutlook} | {strategy.riskLevel} risk</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Preview */}
            {selectedStrategy && (
              <div className="mb-6">
                <PnLChart
                  legs={selectedStrategy.legs.map(leg => ({
                    ...leg,
                    strikePrice: Math.round(currentStockPrice + customStrikeAdjustment + (leg.strikePrice - 100)),
                  }))}
                  stockPrice={currentStockPrice}
                  title="Trade Preview"
                  height={200}
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowNewTrade(false)}
                className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleOpenTrade}
                disabled={!selectedStrategy}
                className="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-medium text-white transition-colors"
              >
                Open Trade
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Open Positions */}
      {openTrades.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-bold text-white mb-4">Open Positions ({openTrades.length})</h3>
          <div className="space-y-4">
            {openTrades.map((trade) => {
              const currentPnL = calculateSpreadPnL(trade.legs, trade.currentStockPrice);
              const priceChange = trade.currentStockPrice - trade.stockPriceAtEntry;
              const priceChangePercent = (priceChange / trade.stockPriceAtEntry) * 100;

              return (
                <div key={trade.id} className="bg-gray-900/50 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-medium text-white">{trade.strategyName}</div>
                      <div className="text-sm text-gray-400">{trade.stockSymbol}</div>
                    </div>
                    <button
                      onClick={() => handleCloseTrade(trade.id)}
                      className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm transition-colors"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-gray-500">Entry Price</div>
                      <div className="text-white">${trade.stockPriceAtEntry.toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Current Price</div>
                      <div className={`${priceChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        ${trade.currentStockPrice.toFixed(2)}
                        <span className="text-xs ml-1">
                          ({priceChange >= 0 ? '+' : ''}{priceChangePercent.toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500">P&L</div>
                      <div className={`font-semibold ${currentPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {currentPnL >= 0 ? '+' : ''}${currentPnL.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* Legs */}
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <div className="flex flex-wrap gap-2">
                      {trade.legs.map((leg, index) => (
                        <span
                          key={index}
                          className={`text-xs px-2 py-1 rounded ${
                            leg.position === 'long'
                              ? 'bg-blue-500/20 text-blue-400'
                              : 'bg-orange-500/20 text-orange-400'
                          }`}
                        >
                          {leg.position === 'long' ? 'Long' : 'Short'} ${leg.strikePrice} {leg.type}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Trade History */}
      {closedTrades.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-bold text-white mb-4">Trade History ({closedTrades.length})</h3>
          <div className="space-y-2">
            {closedTrades.slice(0, 10).map((trade) => (
              <div key={trade.id} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                <div>
                  <div className="font-medium text-white">{trade.strategyName}</div>
                  <div className="text-xs text-gray-400">{trade.stockSymbol}</div>
                </div>
                <div className={`font-semibold ${(trade.realizedPnL || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {(trade.realizedPnL || 0) >= 0 ? '+' : ''}${(trade.realizedPnL || 0).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {openTrades.length === 0 && closedTrades.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No trades yet. Open your first paper trade to get started!</p>
        </div>
      )}
    </div>
  );
}
