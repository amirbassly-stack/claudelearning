// Quiz Questions for Options Trading Education
import type { QuizQuestion } from '../types/options';

export const quizQuestions: QuizQuestion[] = [
  // === BASICS ===
  {
    id: 'q1',
    question: 'What does a CALL option give the holder the right to do?',
    options: [
      'Sell the underlying asset at the strike price',
      'Buy the underlying asset at the strike price',
      'Hold the underlying asset until expiration',
      'Exchange the underlying asset for cash',
    ],
    correctAnswer: 1,
    explanation: 'A call option gives the holder the RIGHT (but not obligation) to BUY the underlying asset at the strike price before or at expiration.',
    category: 'basics',
    difficulty: 'beginner',
  },
  {
    id: 'q2',
    question: 'If a stock is trading at $105 and you own a $100 call option, the option is:',
    options: [
      'Out of the money',
      'At the money',
      'In the money',
      'Worthless',
    ],
    correctAnswer: 2,
    explanation: 'A call option is In The Money (ITM) when the stock price is ABOVE the strike price. Since $105 > $100, this call is ITM with $5 of intrinsic value.',
    category: 'basics',
    difficulty: 'beginner',
  },
  {
    id: 'q3',
    question: 'What happens to option premium as expiration approaches (all else equal)?',
    options: [
      'It increases',
      'It decreases',
      'It stays the same',
      'It becomes unpredictable',
    ],
    correctAnswer: 1,
    explanation: 'Option premium decreases as expiration approaches due to time decay (theta). The time value portion of premium erodes over time, accelerating as expiration nears.',
    category: 'basics',
    difficulty: 'beginner',
  },
  {
    id: 'q4',
    question: 'Each standard options contract represents how many shares of stock?',
    options: [
      '10 shares',
      '50 shares',
      '100 shares',
      '1000 shares',
    ],
    correctAnswer: 2,
    explanation: 'Standard equity options contracts represent 100 shares of the underlying stock. This is why option prices are typically quoted per share but you pay 100x that amount.',
    category: 'basics',
    difficulty: 'beginner',
  },
  {
    id: 'q5',
    question: 'Which Greek measures how much an option price changes for a $1 move in the underlying?',
    options: [
      'Gamma',
      'Theta',
      'Vega',
      'Delta',
    ],
    correctAnswer: 3,
    explanation: 'Delta measures the rate of change of option price relative to a $1 change in the underlying asset. A delta of 0.50 means the option gains/loses $0.50 for every $1 move in the stock.',
    category: 'basics',
    difficulty: 'intermediate',
  },
  {
    id: 'q6',
    question: 'What does high implied volatility (IV) indicate about option prices?',
    options: [
      'Options are cheaper than usual',
      'Options are more expensive than usual',
      'Options have no time value',
      'The stock will definitely move a lot',
    ],
    correctAnswer: 1,
    explanation: 'High implied volatility means option premiums are elevated. IV reflects market expectation of future volatility and directly impacts option prices - higher IV = higher premiums.',
    category: 'basics',
    difficulty: 'intermediate',
  },

  // === STRATEGIES ===
  {
    id: 'q7',
    question: 'A Bull Call Spread involves:',
    options: [
      'Buying a call and selling a put at the same strike',
      'Buying a lower strike call and selling a higher strike call',
      'Buying a higher strike call and selling a lower strike call',
      'Buying two calls at different expirations',
    ],
    correctAnswer: 1,
    explanation: 'A Bull Call Spread is constructed by buying a call at a lower strike and selling a call at a higher strike, both with the same expiration. This reduces cost and caps both profit and loss.',
    category: 'strategies',
    difficulty: 'beginner',
  },
  {
    id: 'q8',
    question: 'What is the maximum profit on a Bull Call Spread?',
    options: [
      'Unlimited',
      'The net premium paid',
      'The difference between strikes minus net premium paid',
      'The difference between strikes plus net premium paid',
    ],
    correctAnswer: 2,
    explanation: 'Max profit = (Higher Strike - Lower Strike - Net Premium Paid) × 100. The short call caps your upside at the higher strike price.',
    category: 'strategies',
    difficulty: 'intermediate',
  },
  {
    id: 'q9',
    question: 'An Iron Condor is best used when you expect the market to:',
    options: [
      'Move sharply higher',
      'Move sharply lower',
      'Stay within a range',
      'Be extremely volatile',
    ],
    correctAnswer: 2,
    explanation: 'Iron Condors profit when the underlying stays between the two short strikes. They are ideal for range-bound, low volatility environments where you expect little movement.',
    category: 'strategies',
    difficulty: 'intermediate',
  },
  {
    id: 'q10',
    question: 'What is a "credit spread"?',
    options: [
      'A spread where you borrow money to trade',
      'A spread where you pay premium to enter',
      'A spread where you receive premium to enter',
      'A spread with no cost or premium',
    ],
    correctAnswer: 2,
    explanation: 'A credit spread is one where you receive a net premium (credit) to enter the trade. Examples include bull put spreads and bear call spreads. Your max profit is the credit received.',
    category: 'strategies',
    difficulty: 'beginner',
  },
  {
    id: 'q11',
    question: 'A Long Straddle profits when:',
    options: [
      'The stock stays near the strike price',
      'The stock moves significantly in either direction',
      'Implied volatility decreases',
      'Time passes quickly',
    ],
    correctAnswer: 1,
    explanation: 'A Long Straddle (buying both a call and put at the same strike) profits from large price movements in either direction. It loses if the stock stays near the strike or if IV drops.',
    category: 'strategies',
    difficulty: 'intermediate',
  },
  {
    id: 'q12',
    question: 'In an Iron Butterfly, where are the short options positioned?',
    options: [
      'Both out of the money',
      'Both in the money',
      'Both at the same strike (ATM)',
      'At different strikes on opposite sides',
    ],
    correctAnswer: 2,
    explanation: 'An Iron Butterfly has both short options (call and put) at the same strike price, typically ATM. The long options (wings) are further out to limit risk.',
    category: 'strategies',
    difficulty: 'intermediate',
  },

  // === RISK MANAGEMENT ===
  {
    id: 'q13',
    question: 'The "2% Rule" in position sizing suggests:',
    options: [
      'Only trade 2% of the time',
      'Risk no more than 2% of your account on any single trade',
      'Keep 2% of your account in cash',
      'Never lose more than 2% in a month',
    ],
    correctAnswer: 1,
    explanation: 'The 2% Rule states that you should never risk more than 2% of your trading account on any single trade. This helps preserve capital through inevitable losing streaks.',
    category: 'risk-management',
    difficulty: 'beginner',
  },
  {
    id: 'q14',
    question: 'When should you typically close a profitable Iron Condor?',
    options: [
      'Always hold to expiration for max profit',
      'Close at 50-75% of max profit',
      'Close as soon as you have any profit',
      'Only close if it becomes a loser',
    ],
    correctAnswer: 1,
    explanation: 'Best practice is to close Iron Condors at 50-75% of max profit. The risk/reward becomes unfavorable near expiration - you risk the remaining profit but could lose everything if it moves against you.',
    category: 'risk-management',
    difficulty: 'intermediate',
  },
  {
    id: 'q15',
    question: 'What is "rolling" a position?',
    options: [
      'Closing a position for a loss',
      'Closing one position and opening a new one at different strikes/expiration',
      'Adding more contracts to an existing position',
      'Converting calls to puts',
    ],
    correctAnswer: 1,
    explanation: 'Rolling involves closing your current position and simultaneously opening a new position, usually at a different strike or expiration. It is used to adjust trades that need more time or room.',
    category: 'risk-management',
    difficulty: 'intermediate',
  },
  {
    id: 'q16',
    question: 'What is the maximum loss on a credit spread with a $5 width that received $1.50 credit?',
    options: [
      '$1.50',
      '$3.50',
      '$5.00',
      '$6.50',
    ],
    correctAnswer: 1,
    explanation: 'Max loss on a credit spread = Width of spread - Credit received = $5.00 - $1.50 = $3.50 per share, or $350 per contract.',
    category: 'risk-management',
    difficulty: 'intermediate',
  },

  // === ADVANCED ===
  {
    id: 'q17',
    question: 'What typically happens to implied volatility immediately after an earnings announcement?',
    options: [
      'It increases sharply',
      'It decreases sharply (IV crush)',
      'It stays the same',
      'It becomes undefined',
    ],
    correctAnswer: 1,
    explanation: 'After earnings (or any major event), IV typically drops sharply. This is called "IV crush" - the uncertainty is resolved, so the volatility premium disappears from option prices.',
    category: 'advanced',
    difficulty: 'advanced',
  },
  {
    id: 'q18',
    question: 'When IV Rank is above 50%, which strategy approach is generally preferred?',
    options: [
      'Buying options (debit strategies)',
      'Selling options (credit strategies)',
      'Avoiding options entirely',
      'Only buying deep ITM options',
    ],
    correctAnswer: 1,
    explanation: 'When IV Rank is high (>50%), options are relatively expensive. Selling premium (credit strategies) allows you to benefit from potential IV contraction and time decay.',
    category: 'advanced',
    difficulty: 'advanced',
  },
  {
    id: 'q19',
    question: 'A Calendar Spread profits primarily from:',
    options: [
      'Large moves in the underlying',
      'Time decay differential between near and far expirations',
      'Decrease in implied volatility',
      'Interest rate changes',
    ],
    correctAnswer: 1,
    explanation: 'Calendar spreads profit from the faster time decay of the near-term short option compared to the longer-term long option. They benefit when the underlying stays near the strike.',
    category: 'advanced',
    difficulty: 'advanced',
  },
  {
    id: 'q20',
    question: 'Which position has POSITIVE gamma?',
    options: [
      'Short call',
      'Short put',
      'Long straddle',
      'Short straddle',
    ],
    correctAnswer: 2,
    explanation: 'Long options have positive gamma - their delta moves in your favor as the stock moves. A long straddle (long call + long put) has significant positive gamma. Short options have negative gamma.',
    category: 'advanced',
    difficulty: 'advanced',
  },
];

// Get questions by category
export const questionsByCategory = quizQuestions.reduce((acc, question) => {
  if (!acc[question.category]) {
    acc[question.category] = [];
  }
  acc[question.category].push(question);
  return acc;
}, {} as Record<string, QuizQuestion[]>);

// Get questions by difficulty
export const questionsByDifficulty = quizQuestions.reduce((acc, question) => {
  if (!acc[question.difficulty]) {
    acc[question.difficulty] = [];
  }
  acc[question.difficulty].push(question);
  return acc;
}, {} as Record<string, QuizQuestion[]>);

// Get random questions for a quiz
export function getRandomQuestions(count: number, category?: string, difficulty?: string): QuizQuestion[] {
  let pool = [...quizQuestions];

  if (category) {
    pool = pool.filter(q => q.category === category);
  }

  if (difficulty) {
    pool = pool.filter(q => q.difficulty === difficulty);
  }

  // Shuffle and take requested count
  const shuffled = pool.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
