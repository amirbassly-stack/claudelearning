// Educational Lessons for Options Trading
import type { Lesson } from '../types/options';

export const lessons: Lesson[] = [
  // === BASICS ===
  {
    id: 'options-101',
    title: 'What Are Options?',
    category: 'basics',
    difficulty: 'beginner',
    content: `
# What Are Options?

An **option** is a financial contract that gives the buyer the right, but not the obligation, to buy or sell an underlying asset at a specific price (strike price) on or before a certain date (expiration date).

## Two Types of Options

### Call Options
- Give the holder the right to **BUY** the underlying asset
- Buyers profit when the stock price **rises**
- Think of it as a "rain check" to purchase stock at today's price

### Put Options
- Give the holder the right to **SELL** the underlying asset
- Buyers profit when the stock price **falls**
- Think of it as insurance against price drops

## Key Terms

| Term | Definition |
|------|------------|
| **Strike Price** | The price at which you can buy (call) or sell (put) the stock |
| **Premium** | The price you pay to buy an option |
| **Expiration Date** | The date when the option contract expires |
| **Underlying** | The stock or asset the option is based on |

## Long vs Short Positions

- **Long (Buy)**: You pay premium for the right to exercise
- **Short (Sell/Write)**: You receive premium but have an obligation if assigned

## Why Trade Options?

1. **Leverage**: Control 100 shares with less capital
2. **Risk Management**: Hedge existing positions
3. **Income Generation**: Sell options for premium
4. **Flexibility**: Profit in any market direction

## Important Note

Options are powerful but risky instruments. Always understand your maximum potential loss before entering any trade.
    `,
    keyTakeaways: [
      'Options give you the right, not obligation, to buy or sell',
      'Calls are for bullish views, puts for bearish views',
      'Premium is the cost of buying an option',
      'Each option contract represents 100 shares',
    ],
  },
  {
    id: 'understanding-premium',
    title: 'Understanding Option Premium',
    category: 'basics',
    difficulty: 'beginner',
    content: `
# Understanding Option Premium

The **premium** is the price you pay to buy an option or receive when you sell one. Understanding what drives premium is essential for successful options trading.

## Components of Premium

### 1. Intrinsic Value
The "real" value if the option were exercised immediately.

**For Calls:**
- Intrinsic Value = Stock Price - Strike Price (if positive)
- A $100 call when stock is at $110 has $10 intrinsic value

**For Puts:**
- Intrinsic Value = Strike Price - Stock Price (if positive)
- A $100 put when stock is at $90 has $10 intrinsic value

### 2. Extrinsic (Time) Value
The premium above intrinsic value, representing the "possibility" value.

**Time Value = Premium - Intrinsic Value**

## Moneyness

| Status | Call | Put |
|--------|------|-----|
| **In-the-Money (ITM)** | Stock > Strike | Stock < Strike |
| **At-the-Money (ATM)** | Stock ≈ Strike | Stock ≈ Strike |
| **Out-of-the-Money (OTM)** | Stock < Strike | Stock > Strike |

## Factors Affecting Premium

1. **Stock Price Movement**: Most significant factor
2. **Time to Expiration**: More time = more premium (time decay)
3. **Implied Volatility**: Higher IV = higher premium
4. **Interest Rates**: Minor effect on premium
5. **Dividends**: Can affect call pricing

## Time Decay (Theta)

Options lose value over time - this is called **time decay** or **theta**.

- Time decay accelerates as expiration approaches
- Options lose approximately 1/3 of time value in the last week
- Time decay works against buyers, for sellers

## The Volatility Factor

**Implied Volatility (IV)** represents market expectations of future price movement.

- High IV = Expensive options (uncertainty priced in)
- Low IV = Cheaper options
- IV typically spikes before earnings, news events
    `,
    keyTakeaways: [
      'Premium = Intrinsic Value + Time Value',
      'ITM options have intrinsic value, OTM options do not',
      'Time decay accelerates near expiration',
      'Higher implied volatility means higher premiums',
    ],
  },
  {
    id: 'the-greeks',
    title: 'The Greeks: Measuring Risk',
    category: 'basics',
    difficulty: 'intermediate',
    content: `
# The Greeks: Measuring Risk

The "Greeks" are mathematical values that measure different risk factors affecting option prices. Understanding them helps you manage positions more effectively.

## Delta (Δ) - Price Sensitivity

**What it measures:** How much the option price changes for a $1 move in the stock.

| Position | Delta Range |
|----------|-------------|
| Long Call | 0 to +1.0 |
| Long Put | -1.0 to 0 |
| Short Call | -1.0 to 0 |
| Short Put | 0 to +1.0 |

**Example:** A call with 0.50 delta gains $0.50 when stock rises $1.

**Uses:**
- Approximate probability of expiring ITM
- Calculate equivalent stock exposure (100 delta = 100 shares)

## Gamma (Γ) - Delta's Rate of Change

**What it measures:** How fast delta changes as the stock moves.

- Highest for ATM options near expiration
- Long options have positive gamma
- Short options have negative gamma

**Risk:** High gamma can cause rapid P&L swings.

## Theta (Θ) - Time Decay

**What it measures:** How much value the option loses per day (all else equal).

- Always negative for long options
- Always positive for short options
- Accelerates near expiration

**Example:** Theta of -0.05 means the option loses $5/day per contract.

## Vega (V) - Volatility Sensitivity

**What it measures:** How much the option price changes for a 1% change in implied volatility.

- Long options have positive vega (benefit from IV increase)
- Short options have negative vega (benefit from IV decrease)
- Highest for ATM options with more time to expiration

## Rho (ρ) - Interest Rate Sensitivity

**What it measures:** Price change for 1% change in interest rates.

- Generally the least significant Greek
- Calls have positive rho, puts have negative rho
- More relevant for longer-term options

## Greeks in Spread Trading

When trading spreads, you can neutralize certain Greeks:
- **Delta neutral**: Balanced directional exposure
- **Gamma neutral**: Reduced acceleration risk
- **Vega neutral**: Protected from volatility changes
    `,
    keyTakeaways: [
      'Delta measures price sensitivity to stock movement',
      'Gamma measures how fast delta changes',
      'Theta represents daily time decay',
      'Vega measures sensitivity to volatility changes',
      'Spreads can be used to manage Greek exposure',
    ],
  },

  // === STRATEGIES ===
  {
    id: 'intro-to-spreads',
    title: 'Introduction to Option Spreads',
    category: 'strategies',
    difficulty: 'beginner',
    content: `
# Introduction to Option Spreads

A **spread** is an options strategy involving the simultaneous purchase and sale of options on the same underlying asset. Spreads help manage risk and reduce cost compared to single-leg strategies.

## Why Use Spreads?

1. **Reduced Cost**: Offset premium by selling options
2. **Defined Risk**: Cap your maximum loss
3. **Improved Probability**: Can profit even if wrong on direction
4. **Versatility**: Strategies for any market outlook

## Types of Spreads

### Vertical Spreads
- Same expiration, different strikes
- Examples: Bull call spread, bear put spread

### Horizontal (Calendar) Spreads
- Same strike, different expirations
- Profit from time decay differential

### Diagonal Spreads
- Different strikes AND different expirations
- Combines vertical and horizontal elements

### Complex Spreads
- **Iron Condor**: 4 legs, profit from range-bound trading
- **Butterfly**: 3 strikes, profit from price stability
- **Straddle/Strangle**: Profit from volatility

## Debit vs Credit Spreads

### Debit Spreads
- Pay net premium to enter
- Maximum loss = premium paid
- Examples: Bull call, bear put spreads

### Credit Spreads
- Receive net premium to enter
- Maximum profit = premium received
- Examples: Bull put, bear call spreads

## Spread Notation

Spreads are typically written as:
- **Buy/Sell** + **Quantity** + **Strike** + **Call/Put** + **Expiration**

Example: "Buy 1 XYZ Jan 100 Call, Sell 1 XYZ Jan 110 Call"

This is a bull call spread!
    `,
    keyTakeaways: [
      'Spreads involve multiple options on the same underlying',
      'They reduce cost and define risk compared to single options',
      'Debit spreads pay premium, credit spreads receive premium',
      'Different spread types suit different market outlooks',
    ],
    relatedStrategies: ['bull-call-spread', 'bear-put-spread', 'iron-condor'],
  },
  {
    id: 'vertical-spreads-deep-dive',
    title: 'Mastering Vertical Spreads',
    category: 'strategies',
    difficulty: 'intermediate',
    content: `
# Mastering Vertical Spreads

Vertical spreads are the foundation of spread trading. They involve buying and selling options at different strikes with the same expiration.

## The Four Basic Vertical Spreads

### 1. Bull Call Spread (Debit)
**Setup:** Buy lower strike call, sell higher strike call
**Outlook:** Moderately bullish
**Max Profit:** (High Strike - Low Strike - Net Debit) × 100
**Max Loss:** Net Debit × 100

### 2. Bear Put Spread (Debit)
**Setup:** Buy higher strike put, sell lower strike put
**Outlook:** Moderately bearish
**Max Profit:** (High Strike - Low Strike - Net Debit) × 100
**Max Loss:** Net Debit × 100

### 3. Bull Put Spread (Credit)
**Setup:** Sell higher strike put, buy lower strike put
**Outlook:** Neutral to bullish
**Max Profit:** Net Credit × 100
**Max Loss:** (High Strike - Low Strike - Net Credit) × 100

### 4. Bear Call Spread (Credit)
**Setup:** Sell lower strike call, buy higher strike call
**Outlook:** Neutral to bearish
**Max Profit:** Net Credit × 100
**Max Loss:** (High Strike - Low Strike - Net Credit) × 100

## Choosing Strike Prices

### Width of the Spread
- **Narrow spreads** (e.g., $5 wide): Lower cost, higher probability, lower max profit
- **Wide spreads** (e.g., $20 wide): Higher cost, lower probability, higher max profit

### Strike Selection Guidelines

| Spread Type | Long Leg | Short Leg |
|-------------|----------|-----------|
| Bull Call | ATM or slightly ITM | OTM |
| Bear Put | ATM or slightly ITM | OTM |
| Bull Put | OTM | ATM or slightly OTM |
| Bear Call | ATM or slightly OTM | OTM |

## Managing Vertical Spreads

### Taking Profits
- Consider closing at 50-75% of max profit
- Don't be greedy - time decay slows as you approach max profit

### Cutting Losses
- Set a loss limit (e.g., 2x the credit received)
- Consider rolling if your thesis hasn't changed

### Rolling Strategies
- **Roll out**: Extend expiration for more time
- **Roll up/down**: Adjust strikes to new market conditions
    `,
    keyTakeaways: [
      'Four basic verticals: bull call, bear put, bull put, bear call',
      'Debit spreads profit from movement, credit spreads from staying out of the money',
      'Wider spreads offer more profit potential but cost more',
      'Consider closing before expiration to capture most of the profit',
    ],
    relatedStrategies: ['bull-call-spread', 'bear-put-spread', 'bull-put-spread', 'bear-call-spread'],
  },
  {
    id: 'iron-condors-explained',
    title: 'Iron Condors: Profiting from Range-Bound Markets',
    category: 'strategies',
    difficulty: 'intermediate',
    content: `
# Iron Condors: Profiting from Range-Bound Markets

The **iron condor** is a popular strategy for generating income when you expect the market to trade in a range. It combines a bull put spread and a bear call spread.

## Structure

\`\`\`
Long OTM Put < Short Put < Stock Price < Short Call < Long OTM Call
\`\`\`

**Example with stock at $100:**
- Buy 1 $90 Put @ $0.50
- Sell 1 $95 Put @ $1.50
- Sell 1 $105 Call @ $1.50
- Buy 1 $110 Call @ $0.50

**Net Credit:** $2.00 ($200 per contract set)

## Risk/Reward Profile

### Maximum Profit
- Achieved when stock stays between short strikes ($95-$105)
- Equals net credit received: $200

### Maximum Loss
- Occurs below long put ($90) or above long call ($110)
- Width of spread - net credit: $5 - $2 = $3 ($300)

### Breakeven Points
- Lower: Short put strike - net credit = $95 - $2 = $93
- Upper: Short call strike + net credit = $105 + $2 = $107

## When to Use Iron Condors

**Ideal Conditions:**
- Low expected volatility
- Range-bound market
- High implied volatility (better premiums)
- 30-45 days to expiration

**Avoid When:**
- Earnings announcements pending
- Major economic events coming
- Stock showing strong trend

## Managing Iron Condors

### Defensive Adjustments
If the stock approaches a short strike:

1. **Close the tested side** early to limit loss
2. **Roll the untested side** closer for more credit
3. **Roll out in time** for more premium
4. **Close entire position** if thesis changes

### Taking Profits
- Consider closing at 50% of max profit
- Time decay slows after reaching 75% profit
- Risk/reward less favorable holding to expiration

## Variations

### Unbalanced Iron Condor
- Wider on one side for directional bias
- Example: Bullish bias = wider put spread

### Iron Butterfly
- Short strikes at the same price (ATM)
- Higher max profit but smaller profit zone
    `,
    keyTakeaways: [
      'Iron condors profit from range-bound, low volatility markets',
      'Maximum profit when stock stays between short strikes',
      'Risk is defined by the width of the spreads',
      'Consider closing at 50% profit to improve risk/reward',
      'Adjust or close when stock approaches short strikes',
    ],
    relatedStrategies: ['iron-condor', 'iron-butterfly'],
  },

  // === RISK MANAGEMENT ===
  {
    id: 'position-sizing',
    title: 'Position Sizing for Options',
    category: 'risk-management',
    difficulty: 'intermediate',
    content: `
# Position Sizing for Options

Proper position sizing is the cornerstone of risk management. Even the best strategy will fail if you risk too much on a single trade.

## The Golden Rules

### 1. Never Risk More Than You Can Afford to Lose
- Options can go to zero
- Only use money you don't need for living expenses

### 2. The 2% Rule
- Risk no more than 2% of your account on any single trade
- For a $10,000 account, max risk per trade = $200

### 3. Maximum Portfolio Risk
- Total open risk should not exceed 6-10% of portfolio
- Diversify across different strategies and underlyings

## Calculating Position Size

### For Debit Spreads (Defined Risk)
\`\`\`
Max Contracts = (Account × 2%) ÷ (Max Loss per Contract)
\`\`\`

**Example:**
- Account: $10,000
- Bull call spread max loss: $300 per spread
- Max contracts: ($10,000 × 0.02) ÷ $300 = 0.67 (round to 1)

### For Credit Spreads
\`\`\`
Max Contracts = (Account × 2%) ÷ (Width - Credit)
\`\`\`

## Account Size Considerations

### Small Accounts ($1,000 - $5,000)
- Focus on defined-risk strategies
- Trade narrow spreads ($2.50-$5 wide)
- One position at a time
- Paper trade first!

### Medium Accounts ($5,000 - $25,000)
- Can diversify across 2-3 positions
- Mix of credit and debit strategies
- Consider iron condors

### Larger Accounts ($25,000+)
- Greater diversification possible
- Can employ more complex strategies
- Still follow percentage-based rules

## Common Mistakes to Avoid

1. **Oversizing after wins** - Stick to your rules
2. **Revenge trading** - Don't chase losses
3. **All-in mentality** - Diversify
4. **Ignoring correlation** - Similar underlyings = compounded risk
5. **Neglecting buying power** - Keep reserves for adjustments
    `,
    keyTakeaways: [
      'Never risk more than 2% of your account on a single trade',
      'Total portfolio risk should stay under 6-10%',
      'Calculate position size based on maximum potential loss',
      'Smaller accounts need tighter risk controls',
      'Avoid oversizing after wins or losses',
    ],
  },
  {
    id: 'managing-losing-trades',
    title: 'Managing Losing Trades',
    category: 'risk-management',
    difficulty: 'intermediate',
    content: `
# Managing Losing Trades

Every trader faces losing trades. What separates successful traders is how they manage them. Here's a framework for handling positions that go against you.

## Prevention First

### Before Entry
1. Define your exit criteria BEFORE entering
2. Know your maximum acceptable loss
3. Identify key support/resistance levels
4. Have a plan for early exit signals

### Entry Checklist
- [ ] Max loss calculated and acceptable
- [ ] Stop-loss level defined
- [ ] Adjustment plan prepared
- [ ] Exit criteria documented

## Early Warning Signs

### Technical Signals
- Break of key support/resistance
- Increased volume against your position
- Breach of short strike

### Greeks Signals
- Delta approaching extremes
- Gamma exposure increasing rapidly
- P&L exceeding expected range

## Adjustment Strategies

### 1. Close and Accept the Loss
**When:** Thesis is invalidated
**Pro:** Preserves capital for better opportunities
**Con:** Locks in loss

### 2. Roll the Tested Side
**When:** Thesis unchanged, need more room
**How:** Close losing side, open new position further out
**Pro:** Reduce immediate risk
**Con:** May add to position size/risk

### 3. Roll in Time
**When:** Need more time for thesis to play out
**How:** Close current position, open same strikes at later expiration
**Pro:** More time value
**Con:** Ties up capital longer

### 4. Add a Hedge
**When:** Want to reduce delta exposure
**How:** Add opposite delta position
**Pro:** Immediate risk reduction
**Con:** Reduces profit potential

## The "2x Rule" for Credit Spreads

Close a credit spread when the loss equals 2x the credit received.

**Example:**
- Received $1.00 credit
- Close if spread reaches $3.00 (loss = $2.00)

## Psychological Aspects

### Common Mistakes
- **Hope trading** - Holding without a plan
- **Averaging down** - Adding to losers
- **Moving stop-losses** - Letting small losses become big
- **Paralysis** - Inability to act

### Healthy Mindset
- Losses are part of the game
- Protect capital to trade another day
- Stick to your rules
- Review and learn from each loss
    `,
    keyTakeaways: [
      'Define exit criteria before entering any trade',
      'Use the 2x rule for credit spreads',
      'Rolling can buy time but may increase risk',
      'Accept losses as part of trading',
      'Never let hope replace a plan',
    ],
  },

  // === ADVANCED ===
  {
    id: 'volatility-trading',
    title: 'Trading Volatility with Options',
    category: 'advanced',
    difficulty: 'advanced',
    content: `
# Trading Volatility with Options

Volatility is the lifeblood of options pricing. Understanding and trading volatility can give you an edge in the market.

## Historical vs Implied Volatility

### Historical Volatility (HV)
- Measures actual past price movements
- Calculated from historical price data
- Also called "realized volatility"

### Implied Volatility (IV)
- Market's expectation of future volatility
- Derived from option prices
- Forward-looking

### The IV/HV Relationship
- **IV > HV**: Options may be expensive
- **IV < HV**: Options may be cheap
- Use this to inform strategy selection

## IV Rank and IV Percentile

### IV Rank
Where current IV falls in the past year's range:
\`\`\`
IV Rank = (Current IV - 52-week Low) ÷ (52-week High - 52-week Low)
\`\`\`

### IV Percentile
Percentage of days in past year with lower IV.

**Strategy Selection:**
- **High IV (>50%)**: Sell premium (credit strategies)
- **Low IV (<30%)**: Buy premium (debit strategies)

## Volatility Strategies

### When IV is High

**Iron Condors**
- Sell premium in both directions
- Benefit from IV contraction

**Short Strangles (with caution)**
- Maximum theta decay
- High margin requirement

**Credit Spreads**
- Defined risk premium selling
- Benefit from IV drop

### When IV is Low

**Long Straddles/Strangles**
- Bet on volatility expansion
- Need significant move to profit

**Debit Spreads**
- Cheaper entry cost
- Benefit from IV expansion

**Calendar Spreads**
- Long vega exposure
- Profit from IV increase

## Earnings and Events

### Pre-Earnings
- IV typically elevated
- Options expensive
- Consider selling premium

### Post-Earnings
- "IV Crush" - IV drops sharply
- Options lose value quickly
- Buyers often lose even if correct on direction

### Trading Around Events
1. Sell premium 1-2 weeks before
2. Close before announcement
3. Or trade post-event when IV is low
    `,
    keyTakeaways: [
      'Implied volatility reflects market expectations, not guarantees',
      'High IV favors premium selling strategies',
      'Low IV favors premium buying strategies',
      'IV crush after earnings affects all options',
      'Compare IV rank/percentile before choosing strategy',
    ],
    relatedStrategies: ['iron-condor', 'long-straddle', 'long-strangle'],
  },
];

// Get lessons by category
export const lessonsByCategory = lessons.reduce((acc, lesson) => {
  if (!acc[lesson.category]) {
    acc[lesson.category] = [];
  }
  acc[lesson.category].push(lesson);
  return acc;
}, {} as Record<string, Lesson[]>);

// Get lesson by ID
export function getLessonById(id: string): Lesson | undefined {
  return lessons.find(l => l.id === id);
}
