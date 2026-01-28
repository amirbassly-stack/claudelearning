// Interactive P&L Chart Component
import { useMemo } from 'react';
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from 'recharts';
import type { OptionLeg, PnLPoint } from '../types/options';
import { generatePnLCurve, calculateBreakevens, calculateMaxProfit, calculateMaxLoss, calculateNetPremium } from '../utils/pnlCalculator';

interface PnLChartProps {
  legs: OptionLeg[];
  stockPrice: number;
  title?: string;
  height?: number;
  showStats?: boolean;
}

export function PnLChart({
  legs,
  stockPrice,
  title = 'Profit/Loss at Expiration',
  height = 300,
  showStats = true,
}: PnLChartProps) {
  const chartData = useMemo(() => {
    return generatePnLCurve(legs, stockPrice);
  }, [legs, stockPrice]);

  const breakevens = useMemo(() => {
    return calculateBreakevens(legs, stockPrice);
  }, [legs, stockPrice]);

  const maxProfit = useMemo(() => {
    return calculateMaxProfit(legs, stockPrice);
  }, [legs, stockPrice]);

  const maxLoss = useMemo(() => {
    return calculateMaxLoss(legs, stockPrice);
  }, [legs, stockPrice]);

  const netPremium = useMemo(() => {
    return calculateNetPremium(legs);
  }, [legs]);

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: PnLPoint }> }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg">
          <p className="text-gray-300 text-sm">
            Stock Price: <span className="font-semibold text-white">${data.stockPrice.toFixed(2)}</span>
          </p>
          <p className={`text-sm font-semibold ${data.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            P&L: {data.profit >= 0 ? '+' : ''}${data.profit.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  // Find min and max for Y axis
  const yMin = Math.min(...chartData.map(d => d.profit)) * 1.1;
  const yMax = Math.max(...chartData.map(d => d.profit)) * 1.1;

  return (
    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
      {title && (
        <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
      )}

      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
          <defs>
            <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
              <stop offset="50%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="lossGradient" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="50%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />

          <XAxis
            dataKey="stockPrice"
            stroke="#9ca3af"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            tickFormatter={(value) => `$${value}`}
            label={{ value: 'Stock Price at Expiration', position: 'bottom', fill: '#9ca3af', fontSize: 12 }}
          />

          <YAxis
            stroke="#9ca3af"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            tickFormatter={(value) => `$${value}`}
            domain={[yMin, yMax]}
          />

          <Tooltip content={<CustomTooltip />} />

          {/* Zero line */}
          <ReferenceLine y={0} stroke="#6b7280" strokeWidth={2} />

          {/* Current stock price line */}
          <ReferenceLine
            x={stockPrice}
            stroke="#60a5fa"
            strokeDasharray="5 5"
            label={{ value: 'Current', fill: '#60a5fa', fontSize: 10, position: 'top' }}
          />

          {/* Breakeven lines */}
          {breakevens.map((be, index) => (
            <ReferenceLine
              key={index}
              x={be}
              stroke="#fbbf24"
              strokeDasharray="3 3"
              label={{ value: `BE: $${be}`, fill: '#fbbf24', fontSize: 10, position: 'top' }}
            />
          ))}

          {/* P&L Area for positive values */}
          <Area
            type="monotone"
            dataKey={(data: PnLPoint) => data.profit > 0 ? data.profit : 0}
            fill="url(#profitGradient)"
            stroke="none"
          />

          {/* P&L Area for negative values */}
          <Area
            type="monotone"
            dataKey={(data: PnLPoint) => data.profit < 0 ? data.profit : 0}
            fill="url(#lossGradient)"
            stroke="none"
          />

          {/* Main P&L line */}
          <Line
            type="monotone"
            dataKey="profit"
            stroke="#8b5cf6"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 6, fill: '#8b5cf6' }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {showStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-700">
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wider">Max Profit</p>
            <p className={`text-lg font-bold ${maxProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {maxProfit >= 0 ? '+' : ''}${maxProfit.toFixed(2)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wider">Max Loss</p>
            <p className={`text-lg font-bold ${maxLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {maxLoss >= 0 ? '+' : ''}${maxLoss.toFixed(2)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wider">Net Premium</p>
            <p className={`text-lg font-bold ${netPremium >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {netPremium >= 0 ? '+' : ''}${netPremium.toFixed(2)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wider">Breakeven(s)</p>
            <p className="text-lg font-bold text-yellow-400">
              {breakevens.length > 0 ? breakevens.map(b => `$${b}`).join(', ') : 'N/A'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
