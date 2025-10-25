// x402 basis market implementation

import type { BasisMarketState } from "./types"

export class BasisMarket {
  private state: BasisMarketState
  private fundingInterval = 3600000 // 1 hour in ms

  constructor(initialSpotPrice: number) {
    this.state = {
      spotPrice: initialSpotPrice,
      basisPrice: 0,
      fundingRate: 0,
      openInterest: 0,
      lastUpdateTime: Date.now(),
    }
  }

  /**
   * Update spot price from oracle
   */
  updateSpotPrice(newSpotPrice: number): void {
    this.state.spotPrice = newSpotPrice
    this.state.lastUpdateTime = Date.now()
  }

  /**
   * Calculate basis (difference between perp and spot)
   */
  calculateBasis(): number {
    return this.state.basisPrice - this.state.spotPrice
  }

  /**
   * Calculate funding rate based on basis
   */
  calculateFundingRate(): number {
    const basis = this.calculateBasis()
    const basisBps = (basis / this.state.spotPrice) * 10000

    // Funding rate is proportional to basis
    // If basis is positive (perp > spot), longs pay shorts
    // If basis is negative (perp < spot), shorts pay longs
    const fundingRateBps = basisBps * 0.01 // 1% of basis per hour

    return fundingRateBps
  }

  /**
   * Update basis market state
   */
  updateMarket(perpPrice: number, openInterest: number): void {
    this.state.basisPrice = perpPrice
    this.state.openInterest = openInterest
    this.state.fundingRate = this.calculateFundingRate()
    this.state.lastUpdateTime = Date.now()
  }

  /**
   * Calculate funding payment for a position
   */
  calculateFundingPayment(positionSize: number, side: "long" | "short", hoursHeld: number): number {
    const fundingRate = this.state.fundingRate / 10000 // Convert from bps
    const notionalValue = positionSize * this.state.basisPrice
    const fundingPayment = notionalValue * fundingRate * hoursHeld

    // Longs pay when funding is positive, shorts pay when negative
    return side === "long" ? -fundingPayment : fundingPayment
  }

  /**
   * Get current market state
   */
  getMarketState(): BasisMarketState {
    return { ...this.state }
  }

  /**
   * Calculate implied buyback rate from basis
   */
  getImpliedBuybackRate(): number {
    const basis = this.calculateBasis()
    // If basis is negative, it implies expected buybacks
    // Convert to annualized rate
    const hourlyRate = basis / this.state.spotPrice
    const annualizedRate = hourlyRate * 24 * 365
    return annualizedRate * 100 // Return as percentage
  }
}
