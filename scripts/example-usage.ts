// Example usage of the Turnstile system

import { initializeTurnstile } from "../lib/turnstile"
import type { X402Account, TradeParams } from "../lib/turnstile/types"

// Initialize the system
const turnstile = initializeTurnstile()

console.log("=== Turnstile System Example ===\n")

// 1. Setup oracle with initial price
console.log("1. Setting up oracle...")
turnstile.oracle.updatePrice("x402", 1.0, 0.99)
console.log("   x402 price: $1.00\n")

// 2. Create a user account
console.log("2. Creating user account...")
const userAccount: X402Account = {
  owner: "user123",
  balance: 10000, // 10,000 x402 tokens
  stakedBalance: 5000, // 5,000 staked
  discountTier: 0,
  lastFeePayment: Date.now(),
}
console.log("   Balance:", userAccount.balance, "x402")
console.log("   Staked:", userAccount.stakedBalance, "x402\n")

// 3. Calculate fee discount
console.log("3. Calculating fee discount...")
const tier = turnstile.feeSystem.getDiscountTier(userAccount.balance + userAccount.stakedBalance)
console.log("   Qualified tier:", tier.minX402Balance, "x402")
console.log("   Discount:", tier.discountBps / 100, "%\n")

// 4. Execute a trade with x402 fee payment
console.log("4. Executing trade with x402 payment...")
const tradeParams: TradeParams = {
  user: "user123",
  market: "SOL-PERP",
  size: 100, // 100 SOL
  price: 150, // $150 per SOL
  side: "long",
  payWithX402: true,
}

const feeCalc = turnstile.feeSystem.calculateFee(tradeParams, userAccount)
console.log("   Trade size:", tradeParams.size, "SOL @", tradeParams.price)
console.log("   Base fee:", feeCalc.baseFee.toFixed(2), "USDC")
console.log("   Discounted fee:", feeCalc.discountedFee.toFixed(2), "USDC")
console.log("   Savings:", feeCalc.discount.toFixed(2), "USDC")
console.log("   Fee in x402:", feeCalc.feeInX402.toFixed(2), "x402\n")

// 5. Check insurance health
console.log("5. Checking insurance health...")
const health = turnstile.insuranceSystem.calculateInsuranceHealth(
  1000000, // $1M insurance
  500000, // $500K open interest
)
console.log("   Health ratio:", health.healthRatio.toFixed(2))
console.log("   Is healthy:", health.isHealthy)
console.log("   Can trigger buyback:", turnstile.insuranceSystem.shouldTriggerBuyback(health), "\n")

// 6. Calculate buyback
console.log("6. Calculating buyback...")
const feesCollected = 10000 // $10K in fees
const buyback = turnstile.insuranceSystem.calculateBuybackAmount(feesCollected)
console.log("   Fees collected:", feesCollected, "USDC")
console.log("   Buyback amount:", buyback.buybackAmount, "USDC")
console.log("   To insurance:", buyback.remainingForInsurance, "USDC\n")

// 7. Execute buyback
console.log("7. Executing buyback...")
const x402Price = turnstile.oracle.getPrice("x402")!.price
const buybackEvent = turnstile.insuranceSystem.executeBuyback(buyback.buybackAmount, x402Price)
console.log("   x402 bought:", buybackEvent.amountX402.toFixed(2))
console.log("   x402 burned:", buybackEvent.burned.toFixed(2))
console.log("   To treasury:", (buybackEvent.amountX402 - buybackEvent.burned).toFixed(2), "\n")

// 8. Update basis market
console.log("8. Updating basis market...")
const perpPrice = 1.02 // x402 perp trading at $1.02
turnstile.basisMarket.updateMarket(perpPrice, 500000)
const marketState = turnstile.basisMarket.getMarketState()
console.log("   Spot price:", marketState.spotPrice.toFixed(4))
console.log("   Perp price:", marketState.basisPrice.toFixed(4))
console.log("   Basis:", (marketState.basisPrice - marketState.spotPrice).toFixed(4))
console.log("   Funding rate:", marketState.fundingRate.toFixed(2), "bps/hour")
console.log("   Implied buyback rate:", turnstile.basisMarket.getImpliedBuybackRate().toFixed(2), "% annually\n")

// 9. Calculate funding payment
console.log("9. Calculating funding payment...")
const fundingPayment = turnstile.basisMarket.calculateFundingPayment(
  100, // 100 x402 position
  "long",
  24, // held for 24 hours
)
console.log("   Position: 100 x402 long")
console.log("   Duration: 24 hours")
console.log("   Funding payment:", fundingPayment.toFixed(2), "USDC\n")

// 10. Start keeper bot
console.log("10. Starting keeper bot...")
turnstile.keeper.start()
console.log("    Keeper status:", turnstile.keeper.getStatus().isRunning ? "Running" : "Stopped")

// Stop keeper after 5 seconds
setTimeout(() => {
  console.log("\n11. Stopping keeper bot...")
  turnstile.keeper.stop()
  console.log("    Keeper status:", turnstile.keeper.getStatus().isRunning ? "Running" : "Stopped")

  // Show buyback stats
  console.log("\n12. Buyback statistics:")
  const stats = turnstile.insuranceSystem.getBuybackStats()
  console.log("    Total buybacks:", stats.totalBuybacks)
  console.log("    Total USDC spent:", stats.totalUsdcSpent.toFixed(2))
  console.log("    Total x402 bought:", stats.totalX402Bought.toFixed(2))
  console.log("    Total x402 burned:", stats.totalX402Burned.toFixed(2))
  console.log("    Average price:", stats.averagePrice.toFixed(4))

  console.log("\n=== Example Complete ===")
}, 5000)
