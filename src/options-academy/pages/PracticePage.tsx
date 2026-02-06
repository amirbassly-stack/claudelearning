// Practice Page Component (Paper Trading)
import { PaperTrading } from '../components/PaperTrading';
import { spreadStrategies } from '../data/spreadStrategies';
import { AlertTriangle } from 'lucide-react';

interface PracticePageProps {
  onTradeComplete?: () => void;
}

export function PracticePage({ onTradeComplete }: PracticePageProps) {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">Paper Trading Simulator</h1>
        <p className="text-gray-400">
          Practice trading options spreads with virtual money. Learn without risking real capital.
        </p>
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-6 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-gray-300">
          <span className="font-semibold text-yellow-400">Paper Trading Mode:</span> All trades are simulated with virtual money.
          Stock prices update in real-time with simulated market movements. This is for educational purposes only
          and does not represent actual market conditions or real trading.
        </div>
      </div>

      {/* Paper Trading Component */}
      <PaperTrading
        strategies={spreadStrategies}
        onTradeComplete={onTradeComplete}
      />

      {/* Educational Tips */}
      <div className="mt-8 bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h2 className="text-lg font-semibold text-white mb-4">Paper Trading Tips</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-purple-400 font-medium mb-2">Getting Started</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>1. Choose a strategy that matches your market outlook</li>
              <li>2. Select a stock and adjust strike prices if needed</li>
              <li>3. Review the P&L diagram before opening the trade</li>
              <li>4. Monitor your position and close when appropriate</li>
            </ul>
          </div>
          <div>
            <h3 className="text-purple-400 font-medium mb-2">Best Practices</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>• Start with simple strategies like vertical spreads</li>
              <li>• Don't risk more than 2-5% of your account per trade</li>
              <li>• Take profits at 50-75% of max profit</li>
              <li>• Cut losses early if your thesis is invalidated</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
