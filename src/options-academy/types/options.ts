// Core types for options trading education app

export type OptionType = 'call' | 'put';
export type PositionType = 'long' | 'short';

export interface Option {
  id: string;
  type: OptionType;
  position: PositionType;
  strikePrice: number;
  premium: number;
  quantity: number;
  expirationDays: number;
}

export interface OptionLeg extends Option {
  greeks?: Greeks;
}

export interface Greeks {
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  rho: number;
}

export interface SpreadStrategy {
  id: string;
  name: string;
  description: string;
  category: SpreadCategory;
  marketOutlook: MarketOutlook;
  riskLevel: RiskLevel;
  maxProfit: string;
  maxLoss: string;
  breakeven: string;
  legs: OptionLeg[];
  example?: SpreadExample;
}

export type SpreadCategory =
  | 'vertical'
  | 'horizontal'
  | 'diagonal'
  | 'iron'
  | 'butterfly'
  | 'ratio';

export type MarketOutlook =
  | 'bullish'
  | 'bearish'
  | 'neutral'
  | 'volatile';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface SpreadExample {
  stockSymbol: string;
  stockPrice: number;
  legs: OptionLeg[];
  expirationDate: string;
}

export interface PnLPoint {
  stockPrice: number;
  profit: number;
  isBreakeven?: boolean;
}

export interface Trade {
  id: string;
  strategyId: string;
  strategyName: string;
  stockSymbol: string;
  stockPriceAtEntry: number;
  currentStockPrice: number;
  legs: OptionLeg[];
  entryDate: string;
  expirationDate: string;
  status: TradeStatus;
  realizedPnL?: number;
}

export type TradeStatus = 'open' | 'closed' | 'expired';

export interface Portfolio {
  cash: number;
  trades: Trade[];
  totalRealizedPnL: number;
  totalUnrealizedPnL: number;
}

export interface Lesson {
  id: string;
  title: string;
  category: LessonCategory;
  difficulty: Difficulty;
  content: string;
  keyTakeaways: string[];
  relatedStrategies?: string[];
}

export type LessonCategory =
  | 'basics'
  | 'strategies'
  | 'risk-management'
  | 'advanced';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: LessonCategory;
  difficulty: Difficulty;
}

export interface QuizResult {
  quizId: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: QuizQuestion[];
  completedAt: string;
}

export interface UserProgress {
  completedLessons: string[];
  quizResults: QuizResult[];
  paperTradingStats: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    totalPnL: number;
  };
}
