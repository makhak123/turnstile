// Fee discount system for x402 token holders

import type { FeeDiscountTier, X402Account, TradeParams } from "./types"

export class FeeDiscountSystem {
  private discountTiers: FeeDiscountTier[] = [
    { minX402Balance: 0, discountBps: 0 },
    { minX402Balance: 1000, discountBps: 500 }, // 5% discount
    { minX402Balance: 5000, discountBps: 1000 }, // 10% discount
    { minX402Balance: 10000, discountBps: 1500 }, // 15% discount
    { minX402Balance: 50000, discountBps: 2000 }, // 20% discount
  ]

  private baseFeeRateBps = 30 // 0.3% base fee

  constructor(customTiers?: FeeDiscountTier[], baseFeeRate?: number) {
    if (customTiers) this.discountTiers = customTiers
    if (baseFeeRate) this.baseFeeRateBps = baseFeeRate
  }

  /**
   * Calculate the discount tier for a given x402 balance
   */
  getDiscountTier(x402Balance: number): FeeDiscountTier {
    // Find the highest tier the user qualifies for
    let tier = this.discountTiers[0]
    for (const t of this.discountTiers) {
      if (x402Balance >= t.minX402Balance) {
        tier = t
      } else {
        break
      }
    }
    return tier
  }

  /**
   * Calculate the fee for a trade
   */
  calculateFee(
    tradeParams: TradeParams,
    account: X402Account,
  ): {
    baseFee: number
    discountedFee: number
    discount: number
    discountBps: number
    feeInX402: number
  } {
    const notionalValue = tradeParams.size * tradeParams.price
    const baseFee = (notionalValue * this.baseFeeRateBps) / 10000

    const tier = this.getDiscountTier(account.balance + account.stakedBalance)
    const discountBps = tradeParams.payWithX402 ? tier.discountBps : 0
    const discount = (baseFee * discountBps) / 10000
    const discountedFee = baseFee - discount

    // If paying with x402, calculate the amount needed
    // Assume 1 x402 = 1 USDC for simplicity (in reality, use oracle price)
    const feeInX402 = tradeParams.payWithX402 ? discountedFee : 0

    return {
      baseFee,
      discountedFee,
      discount,
      discountBps,
      feeInX402,
    }
  }

  /**
   * Process a fee payment
   */
  processFeePayment(
    tradeParams: TradeParams,
    account: X402Account,
    x402Price: number,
  ): {
    success: boolean
    feeCharged: number
    x402Spent: number
    usdcSpent: number
    error?: string
  } {
    const feeCalc = this.calculateFee(tradeParams, account)

    if (tradeParams.payWithX402) {
      const x402Required = feeCalc.feeInX402 / x402Price

      if (account.balance < x402Required) {
        return {
          success: false,
          feeCharged: 0,
          x402Spent: 0,
          usdcSpent: 0,
          error: "Insufficient x402 balance",
        }
      }

      return {
        success: true,
        feeCharged: feeCalc.discountedFee,
        x402Spent: x402Required,
        usdcSpent: 0,
      }
    } else {
      return {
        success: true,
        feeCharged: feeCalc.baseFee,
        x402Spent: 0,
        usdcSpent: feeCalc.baseFee,
      }
    }
  }
}
