// Strategy Card Component
import type { SpreadStrategy } from '../types/options';
import { TrendingUp, TrendingDown, Minus, Zap, AlertTriangle, Shield } from 'lucide-react';

interface StrategyCardProps {
  strategy: SpreadStrategy;
  onClick?: () => void;
  compact?: boolean;
}

const outlookIcons = {
  bullish: TrendingUp,
  bearish: TrendingDown,
  neutral: Minus,
  volatile: Zap,
};

const outlookColors = {
  bullish: 'text-green-400',
  bearish: 'text-red-400',
  neutral: 'text-gray-400',
  volatile: 'text-purple-400',
};

const riskColors = {
  low: 'bg-green-500/20 text-green-400 border-green-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  high: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const riskIcons = {
  low: Shield,
  medium: AlertTriangle,
  high: AlertTriangle,
};

const categoryLabels = {
  vertical: 'Vertical Spread',
  horizontal: 'Calendar Spread',
  diagonal: 'Diagonal Spread',
  iron: 'Iron Strategy',
  butterfly: 'Butterfly',
  ratio: 'Ratio Spread',
};

export function StrategyCard({ strategy, onClick, compact = false }: StrategyCardProps) {
  const OutlookIcon = outlookIcons[strategy.marketOutlook];
  const RiskIcon = riskIcons[strategy.riskLevel];

  if (compact) {
    return (
      <button
        onClick={onClick}
        className="w-full text-left bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg p-4 transition-all"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-white">{strategy.name}</h3>
            <p className="text-sm text-gray-400">{categoryLabels[strategy.category]}</p>
          </div>
          <div className="flex items-center gap-2">
            <OutlookIcon className={`w-5 h-5 ${outlookColors[strategy.marketOutlook]}`} />
            <span className={`text-xs px-2 py-1 rounded-full border ${riskColors[strategy.riskLevel]}`}>
              {strategy.riskLevel}
            </span>
          </div>
        </div>
      </button>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`bg-gray-800 border border-gray-700 rounded-xl p-6 ${onClick ? 'cursor-pointer hover:border-gray-600 hover:bg-gray-750 transition-all' : ''}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-xs text-gray-500 uppercase tracking-wider">
            {categoryLabels[strategy.category]}
          </span>
          <h3 className="text-xl font-bold text-white mt-1">{strategy.name}</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 ${outlookColors[strategy.marketOutlook]}`}>
            <OutlookIcon className="w-5 h-5" />
            <span className="text-sm capitalize">{strategy.marketOutlook}</span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-300 text-sm mb-4 line-clamp-2">{strategy.description}</p>

      {/* Risk Badge */}
      <div className="flex items-center gap-2 mb-4">
        <span className={`inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full border ${riskColors[strategy.riskLevel]}`}>
          <RiskIcon className="w-3 h-3" />
          {strategy.riskLevel.charAt(0).toUpperCase() + strategy.riskLevel.slice(1)} Risk
        </span>
        <span className="text-xs text-gray-500">
          {strategy.legs.length} leg{strategy.legs.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-gray-900/50 rounded-lg p-3">
          <p className="text-gray-500 text-xs mb-1">Max Profit</p>
          <p className="text-green-400 font-medium truncate" title={strategy.maxProfit}>
            {strategy.maxProfit}
          </p>
        </div>
        <div className="bg-gray-900/50 rounded-lg p-3">
          <p className="text-gray-500 text-xs mb-1">Max Loss</p>
          <p className="text-red-400 font-medium truncate" title={strategy.maxLoss}>
            {strategy.maxLoss}
          </p>
        </div>
      </div>

      {/* Legs Preview */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <p className="text-xs text-gray-500 mb-2">Structure</p>
        <div className="flex flex-wrap gap-2">
          {strategy.legs.map((leg, index) => (
            <span
              key={index}
              className={`text-xs px-2 py-1 rounded ${
                leg.position === 'long'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-orange-500/20 text-orange-400'
              }`}
            >
              {leg.position === 'long' ? 'Buy' : 'Sell'} {leg.quantity} ${leg.strikePrice} {leg.type}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
