// Strategies Page Component
import { useState, useMemo } from 'react';
import { spreadStrategies } from '../data/spreadStrategies';
import type { SpreadStrategy, SpreadCategory, MarketOutlook, RiskLevel } from '../types/options';
import { StrategyCard } from '../components/StrategyCard';
import { PnLChart } from '../components/PnLChart';
import { Filter, ArrowLeft, TrendingUp, TrendingDown, Minus, Zap, Info } from 'lucide-react';

const categoryLabels: Record<SpreadCategory, string> = {
  vertical: 'Vertical Spreads',
  horizontal: 'Calendar Spreads',
  diagonal: 'Diagonal Spreads',
  iron: 'Iron Strategies',
  butterfly: 'Butterfly Spreads',
  ratio: 'Ratio Spreads',
};

const outlookLabels: Record<MarketOutlook, { label: string; icon: typeof TrendingUp; color: string }> = {
  bullish: { label: 'Bullish', icon: TrendingUp, color: 'text-green-400' },
  bearish: { label: 'Bearish', icon: TrendingDown, color: 'text-red-400' },
  neutral: { label: 'Neutral', icon: Minus, color: 'text-gray-400' },
  volatile: { label: 'Volatile', icon: Zap, color: 'text-purple-400' },
};

export function StrategiesPage() {
  const [selectedStrategy, setSelectedStrategy] = useState<SpreadStrategy | null>(null);
  const [filterCategory, setFilterCategory] = useState<SpreadCategory | 'all'>('all');
  const [filterOutlook, setFilterOutlook] = useState<MarketOutlook | 'all'>('all');
  const [filterRisk, setFilterRisk] = useState<RiskLevel | 'all'>('all');
  const [stockPrice, setStockPrice] = useState(100);

  const filteredStrategies = useMemo(() => {
    return spreadStrategies.filter(strategy => {
      if (filterCategory !== 'all' && strategy.category !== filterCategory) return false;
      if (filterOutlook !== 'all' && strategy.marketOutlook !== filterOutlook) return false;
      if (filterRisk !== 'all' && strategy.riskLevel !== filterRisk) return false;
      return true;
    });
  }, [filterCategory, filterOutlook, filterRisk]);

  // Strategy Detail View
  if (selectedStrategy) {
    return (
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => setSelectedStrategy(null)}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Strategies
        </button>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Strategy Info */}
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-gray-500 uppercase tracking-wider">
                  {categoryLabels[selectedStrategy.category]}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-white mb-4">{selectedStrategy.name}</h1>
              <p className="text-gray-300 leading-relaxed">{selectedStrategy.description}</p>

              {/* Market Outlook & Risk */}
              <div className="flex flex-wrap gap-3 mt-6">
                {(() => {
                  const outlook = outlookLabels[selectedStrategy.marketOutlook];
                  const Icon = outlook.icon;
                  return (
                    <div className={`flex items-center gap-2 ${outlook.color}`}>
                      <Icon className="w-5 h-5" />
                      <span>{outlook.label} Outlook</span>
                    </div>
                  );
                })()}
                <span className={`px-3 py-1 rounded-full text-sm ${
                  selectedStrategy.riskLevel === 'low' ? 'bg-green-500/20 text-green-400' :
                  selectedStrategy.riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {selectedStrategy.riskLevel.charAt(0).toUpperCase() + selectedStrategy.riskLevel.slice(1)} Risk
                </span>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4">Key Characteristics</h3>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500 mb-1">Maximum Profit</div>
                  <div className="text-green-400">{selectedStrategy.maxProfit}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Maximum Loss</div>
                  <div className="text-red-400">{selectedStrategy.maxLoss}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Breakeven</div>
                  <div className="text-yellow-400">{selectedStrategy.breakeven}</div>
                </div>
              </div>
            </div>

            {/* Strategy Legs */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4">Strategy Structure</h3>
              <div className="space-y-3">
                {selectedStrategy.legs.map((leg, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-4 rounded-lg ${
                      leg.position === 'long'
                        ? 'bg-blue-500/10 border border-blue-500/30'
                        : 'bg-orange-500/10 border border-orange-500/30'
                    }`}
                  >
                    <div>
                      <span className={`font-semibold ${leg.position === 'long' ? 'text-blue-400' : 'text-orange-400'}`}>
                        {leg.position === 'long' ? 'BUY' : 'SELL'}
                      </span>
                      <span className="text-white ml-2">
                        {leg.quantity} x ${leg.strikePrice} {leg.type.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-gray-400 text-sm">
                      @ ${leg.premium.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* P&L Chart */}
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Interactive P&L Diagram</h3>
              </div>

              <div className="mb-4">
                <label className="block text-sm text-gray-400 mb-2">
                  Adjust Stock Price: ${stockPrice}
                </label>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={stockPrice}
                  onChange={(e) => setStockPrice(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <PnLChart
                legs={selectedStrategy.legs}
                stockPrice={stockPrice}
                title=""
                height={350}
              />
            </div>

            {/* Tips */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-400" />
                When to Use This Strategy
              </h3>
              <ul className="space-y-2 text-gray-300">
                {selectedStrategy.marketOutlook === 'bullish' && (
                  <>
                    <li>• You expect the underlying to rise moderately</li>
                    <li>• You want to reduce cost compared to buying calls outright</li>
                    <li>• You're comfortable with capped profit potential</li>
                  </>
                )}
                {selectedStrategy.marketOutlook === 'bearish' && (
                  <>
                    <li>• You expect the underlying to decline moderately</li>
                    <li>• You want defined risk with bearish exposure</li>
                    <li>• You want to profit from downward movement</li>
                  </>
                )}
                {selectedStrategy.marketOutlook === 'neutral' && (
                  <>
                    <li>• You expect the stock to stay within a range</li>
                    <li>• Implied volatility is elevated (good for premium selling)</li>
                    <li>• You want to profit from time decay</li>
                  </>
                )}
                {selectedStrategy.marketOutlook === 'volatile' && (
                  <>
                    <li>• You expect a big move but unsure of direction</li>
                    <li>• Major news or earnings announcement pending</li>
                    <li>• Implied volatility is relatively low</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Strategy List View
  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Options Strategies</h1>
        <p className="text-gray-400">
          Explore {spreadStrategies.length} different options spread strategies with interactive P&L diagrams.
        </p>
      </div>

      {/* Market Outlook Quick Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {(Object.entries(outlookLabels) as [MarketOutlook, typeof outlookLabels[MarketOutlook]][]).map(([key, value]) => {
          const Icon = value.icon;
          const isActive = filterOutlook === key;
          return (
            <button
              key={key}
              onClick={() => setFilterOutlook(isActive ? 'all' : key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                isActive
                  ? 'bg-purple-500/20 border-purple-500 text-purple-400'
                  : 'border-gray-700 text-gray-400 hover:border-gray-600 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {value.label}
            </button>
          );
        })}
      </div>

      {/* Detailed Filters */}
      <div className="flex flex-wrap gap-4 mb-8">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as SpreadCategory | 'all')}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="all">All Categories</option>
            {(Object.entries(categoryLabels) as [SpreadCategory, string][]).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <select
          value={filterRisk}
          onChange={(e) => setFilterRisk(e.target.value as RiskLevel | 'all')}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
        >
          <option value="all">All Risk Levels</option>
          <option value="low">Low Risk</option>
          <option value="medium">Medium Risk</option>
          <option value="high">High Risk</option>
        </select>

        {(filterCategory !== 'all' || filterOutlook !== 'all' || filterRisk !== 'all') && (
          <button
            onClick={() => {
              setFilterCategory('all');
              setFilterOutlook('all');
              setFilterRisk('all');
            }}
            className="text-sm text-gray-400 hover:text-white"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-400 mb-4">
        Showing {filteredStrategies.length} of {spreadStrategies.length} strategies
      </div>

      {/* Strategy Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {filteredStrategies.map(strategy => (
          <StrategyCard
            key={strategy.id}
            strategy={strategy}
            onClick={() => setSelectedStrategy(strategy)}
          />
        ))}
      </div>

      {filteredStrategies.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No strategies match your filters.</p>
          <button
            onClick={() => {
              setFilterCategory('all');
              setFilterOutlook('all');
              setFilterRisk('all');
            }}
            className="mt-2 text-purple-400 hover:text-purple-300"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
