# Turnstile - x402 Token Utility System

A comprehensive token utility system for perpetual DEX platforms, providing fee discounts, buyback-and-burn mechanics, and a basis market for the x402 token.

## Features

### 1. Fee Discount System
- Tiered discounts based on x402 token holdings
- Pay fees in x402 for additional savings
- Automatic tier calculation based on balance + staked balance

### 2. Insurance Health & Buyback
- Monitor insurance fund health in real-time
- Automatic buyback-and-burn when insurance is healthy
- Configurable buyback and burn percentages
- Complete buyback history and statistics

### 3. x402 Basis Market
- Trade the basis between x402 spot and perpetual prices
- Funding rate calculations based on basis
- Implied buyback rate from market pricing
- Support for both perpetual and futures contracts

### 4. Oracle System
- Price feed management for x402 and other tokens
- Time-weighted average price (TWAP) calculations
- Staleness detection
- Confidence scoring

### 5. Keeper Bot
- Automated price updates
- Insurance health monitoring
- Automatic buyback execution
- Basis market updates
- Configurable check intervals

## Installation

\`\`\`bash
npm install
\`\`\`

## Usage

### Initialize the System

\`\`\`typescript
import { initializeTurnstile } from './lib/turnstile';

const turnstile = initializeTurnstile();
\`\`\`

### Fee Discount Example

\`\`\`typescript
import { FeeDiscountSystem } from './lib/turnstile/fee-discount';

const feeSystem = new FeeDiscountSystem();

const account = {
  owner: 'user123',
  balance: 10000,
  stakedBalance: 5000,
  discountTier: 0,
  lastFeePayment: Date.now(),
};

const tradeParams = {
  user: 'user123',
  market: 'SOL-PERP',
  size: 100,
  price: 150,
  side: 'long' as const,
  payWithX402: true,
};

const fee = feeSystem.calculateFee(tradeParams, account);
console.log('Discounted fee:', fee.discountedFee);
\`\`\`

### Buyback System Example

\`\`\`typescript
import { InsuranceBuybackSystem } from './lib/turnstile/insurance-buyback';

const insuranceSystem = new InsuranceBuybackSystem();

// Check insurance health
const health = insuranceSystem.calculateInsuranceHealth(
  1000000, // $1M insurance
  500000   // $500K open interest
);

if (insuranceSystem.shouldTriggerBuyback(health)) {
  const buybackEvent = insuranceSystem.executeBuyback(
    5000,  // $5K USDC
    1.0    // x402 price
  );
  console.log('Burned:', buybackEvent.burned, 'x402');
}
\`\`\`

### Basis Market Example

\`\`\`typescript
import { BasisMarket } from './lib/turnstile/basis-market';

const basisMarket = new BasisMarket(1.0); // Initial spot price

// Update market
basisMarket.updateMarket(
  1.02,    // Perp price
  500000   // Open interest
);

const state = basisMarket.getMarketState();
console.log('Funding rate:', state.fundingRate, 'bps/hour');
\`\`\`

### Keeper Bot Example

\`\`\`typescript
import { KeeperBot } from './lib/turnstile/keeper';

const keeper = new KeeperBot(
  insuranceSystem,
  oracle,
  basisMarket,
  {
    checkIntervalMs: 60000,  // Check every minute
    minBuybackAmount: 100,   // Min $100 buyback
    maxSlippageBps: 100,     // 1% max slippage
  }
);

keeper.start();

// Stop when done
keeper.stop();
\`\`\`

## Running the Example

\`\`\`bash
npm run dev
\`\`\`

Then execute the example script:

\`\`\`bash
npx tsx scripts/example-usage.ts
\`\`\`

## Configuration

### Fee Discount Tiers

Default tiers (customizable):
- 0 x402: 0% discount
- 1,000 x402: 5% discount
- 5,000 x402: 10% discount
- 10,000 x402: 15% discount
- 50,000 x402: 20% discount

### Buyback Configuration

Default settings (customizable):
- Min health ratio: 1.5 (150%)
- Buyback percentage: 50% of fees
- Burn percentage: 80% of bought tokens

### Keeper Configuration

Default settings (customizable):
- Check interval: 60 seconds
- Min buyback amount: $100 USDC
- Max slippage: 1%

## Architecture

\`\`\`
lib/turnstile/
├── types.ts              # Core type definitions
├── fee-discount.ts       # Fee discount system
├── insurance-buyback.ts  # Insurance & buyback logic
├── basis-market.ts       # Basis market implementation
├── oracle.ts             # Price oracle system
├── keeper.ts             # Automated keeper bot
└── index.ts              # Main entry point
\`\`\`

## Integration with Solana

To integrate with Solana on-chain programs:

1. Replace oracle price updates with actual Pyth/Switchboard feeds
2. Connect fee system to your perp exchange program
3. Implement on-chain buyback execution via Jupiter/Raydium
4. Store insurance health data in program accounts
5. Deploy keeper bot as a cron job or use Clockwork

## License

MIT
