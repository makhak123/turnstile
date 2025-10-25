// Insurance health monitoring and buyback-and-burn system

import type { InsuranceHealth, BuybackConfig, BuybackEvent } from "./types"

export class InsuranceBuybackSystem {
  private config: BuybackConfig = {
    minHealthRatio: 1.5, // 150% health ratio required
    buybackPercentage: 50, // 50% of fees go to buyback
    burnPercentage: 80, // 80% of bought tokens are burned
  }

  private buybackHistory: BuybackEvent[] = []

  constructor(customConfig?: Partial<BuybackConfig>) {
    if (customConfig) {
      this.config = { ...this.config, ...customConfig }
    }
  }

  /**
   * Calculate insurance health
   */
  calculateInsuranceHealth(totalInsurance: number, openInterest: number, riskFactor = 0.1): InsuranceHealth {
    const requiredInsurance = openInterest * riskFactor
    const healthRatio = requiredInsurance > 0 ? totalInsurance / requiredInsurance : Number.POSITIVE_INFINITY
    const isHealthy = healthRatio >= this.config.minHealthRatio

    return {
      totalInsurance,
      requiredInsurance,
      healthRatio,
      isHealthy,
    }
  }

  /**
   * Determine if buyback should be triggered
   */
  shouldTriggerBuyback(health: InsuranceHealth): boolean {
    return health.isHealthy && health.healthRatio >= this.config.minHealthRatio
  }

  /**
   * Calculate buyback amount from collected fees
   */
  calculateBuybackAmount(totalFeesCollected: number): {
    buybackAmount: number
    remainingForInsurance: number
  } {
    const buybackAmount = (totalFeesCollected * this.config.buybackPercentage) / 100
    const remainingForInsurance = totalFeesCollected - buybackAmount

    return {
      buybackAmount,
      remainingForInsurance,
    }
  }

  /**
   * Execute buyback and burn
   */
  executeBuyback(usdcAmount: number, x402Price: number, timestamp: number = Date.now()): BuybackEvent {
    const x402Bought = usdcAmount / x402Price
    const x402Burned = (x402Bought * this.config.burnPercentage) / 100
    const x402ToTreasury = x402Bought - x402Burned

    const event: BuybackEvent = {
      timestamp,
      amountUsdc: usdcAmount,
      amountX402: x402Bought,
      burned: x402Burned,
      price: x402Price,
    }

    this.buybackHistory.push(event)

    return event
  }

  /**
   * Get buyback statistics
   */
  getBuybackStats(): {
    totalBuybacks: number
    totalUsdcSpent: number
    totalX402Bought: number
    totalX402Burned: number
    averagePrice: number
  } {
    const totalBuybacks = this.buybackHistory.length
    const totalUsdcSpent = this.buybackHistory.reduce((sum, e) => sum + e.amountUsdc, 0)
    const totalX402Bought = this.buybackHistory.reduce((sum, e) => sum + e.amountX402, 0)
    const totalX402Burned = this.buybackHistory.reduce((sum, e) => sum + e.burned, 0)
    const averagePrice = totalX402Bought > 0 ? totalUsdcSpent / totalX402Bought : 0

    return {
      totalBuybacks,
      totalUsdcSpent,
      totalX402Bought,
      totalX402Burned,
      averagePrice,
    }
  }

  getBuybackHistory(): BuybackEvent[] {
    return [...this.buybackHistory]
  }
}
