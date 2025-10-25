// Keeper bot logic for automated operations

import type { InsuranceBuybackSystem } from "./insurance-buyback"
import type { OracleSystem } from "./oracle"
import type { BasisMarket } from "./basis-market"

export interface KeeperConfig {
  checkIntervalMs: number
  minBuybackAmount: number
  maxSlippageBps: number
}

export class KeeperBot {
  private config: KeeperConfig
  private isRunning = false
  private intervalId?: NodeJS.Timeout

  constructor(
    private insuranceSystem: InsuranceBuybackSystem,
    private oracle: OracleSystem,
    private basisMarket: BasisMarket,
    config?: Partial<KeeperConfig>,
  ) {
    this.config = {
      checkIntervalMs: 60000, // Check every minute
      minBuybackAmount: 100, // Minimum $100 USDC for buyback
      maxSlippageBps: 100, // 1% max slippage
      ...config,
    }
  }

  /**
   * Start the keeper bot
   */
  start(): void {
    if (this.isRunning) {
      console.log("[Keeper] Already running")
      return
    }

    console.log("[Keeper] Starting keeper bot")
    this.isRunning = true

    this.intervalId = setInterval(() => {
      this.runKeeperCycle()
    }, this.config.checkIntervalMs)

    // Run immediately on start
    this.runKeeperCycle()
  }

  /**
   * Stop the keeper bot
   */
  stop(): void {
    if (!this.isRunning) return

    console.log("[Keeper] Stopping keeper bot")
    this.isRunning = false

    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = undefined
    }
  }

  /**
   * Run a single keeper cycle
   */
  private async runKeeperCycle(): Promise<void> {
    try {
      console.log("[Keeper] Running keeper cycle")

      // 1. Update oracle prices
      await this.updatePrices()

      // 2. Check insurance health
      const health = await this.checkInsuranceHealth()

      // 3. Execute buyback if conditions are met
      if (health.isHealthy) {
        await this.executeBuybackIfNeeded()
      }

      // 4. Update basis market
      await this.updateBasisMarket()

      console.log("[Keeper] Cycle complete")
    } catch (error) {
      console.error("[Keeper] Error in keeper cycle:", error)
    }
  }

  /**
   * Update oracle prices
   */
  private async updatePrices(): Promise<void> {
    // In production, fetch from actual price feeds
    // For now, simulate price updates
    console.log("[Keeper] Updating oracle prices")

    // Simulate fetching x402 price
    const x402Price = 1.0 + Math.random() * 0.1 - 0.05 // $0.95 - $1.05
    this.oracle.updatePrice("x402", x402Price, 0.99)
  }

  /**
   * Check insurance health
   */
  private async checkInsuranceHealth(): Promise<{
    isHealthy: boolean
    healthRatio: number
  }> {
    // In production, fetch actual insurance and OI data
    const totalInsurance = 1000000 // $1M
    const openInterest = 500000 // $500K

    const health = this.insuranceSystem.calculateInsuranceHealth(totalInsurance, openInterest)

    console.log("[Keeper] Insurance health:", {
      ratio: health.healthRatio.toFixed(2),
      isHealthy: health.isHealthy,
    })

    return {
      isHealthy: health.isHealthy,
      healthRatio: health.healthRatio,
    }
  }

  /**
   * Execute buyback if conditions are met
   */
  private async executeBuybackIfNeeded(): Promise<void> {
    // In production, fetch actual fee collection data
    const feesCollected = 10000 // $10K collected

    const { buybackAmount } = this.insuranceSystem.calculateBuybackAmount(feesCollected)

    if (buybackAmount < this.config.minBuybackAmount) {
      console.log("[Keeper] Buyback amount too small:", buybackAmount)
      return
    }

    const x402Price = this.oracle.getPrice("x402")
    if (!x402Price) {
      console.log("[Keeper] No x402 price available")
      return
    }

    console.log("[Keeper] Executing buyback:", {
      usdcAmount: buybackAmount,
      x402Price: x402Price.price,
    })

    const event = this.insuranceSystem.executeBuyback(buybackAmount, x402Price.price)

    console.log("[Keeper] Buyback executed:", {
      x402Bought: event.amountX402.toFixed(2),
      burned: event.burned.toFixed(2),
    })
  }

  /**
   * Update basis market state
   */
  private async updateBasisMarket(): Promise<void> {
    const x402Price = this.oracle.getPrice("x402")
    if (!x402Price) return

    // In production, fetch actual perp price and OI
    const perpPrice = x402Price.price * (1 + Math.random() * 0.02 - 0.01)
    const openInterest = 500000

    this.basisMarket.updateSpotPrice(x402Price.price)
    this.basisMarket.updateMarket(perpPrice, openInterest)

    const state = this.basisMarket.getMarketState()
    console.log("[Keeper] Basis market updated:", {
      basis: (state.basisPrice - state.spotPrice).toFixed(4),
      fundingRate: state.fundingRate.toFixed(2) + " bps",
    })
  }

  /**
   * Get keeper status
   */
  getStatus(): {
    isRunning: boolean
    config: KeeperConfig
  } {
    return {
      isRunning: this.isRunning,
      config: this.config,
    }
  }
}
