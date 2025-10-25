// Oracle system for x402 price feeds

export interface PriceData {
  price: number
  timestamp: number
  confidence: number
}

export class OracleSystem {
  private priceHistory: Map<string, PriceData[]> = new Map()
  private maxHistorySize = 1000

  /**
   * Update price for a token
   */
  updatePrice(token: string, price: number, confidence = 1.0): void {
    const priceData: PriceData = {
      price,
      timestamp: Date.now(),
      confidence,
    }

    if (!this.priceHistory.has(token)) {
      this.priceHistory.set(token, [])
    }

    const history = this.priceHistory.get(token)!
    history.push(priceData)

    // Keep only recent history
    if (history.length > this.maxHistorySize) {
      history.shift()
    }
  }

  /**
   * Get latest price for a token
   */
  getPrice(token: string): PriceData | null {
    const history = this.priceHistory.get(token)
    if (!history || history.length === 0) return null
    return history[history.length - 1]
  }

  /**
   * Get time-weighted average price (TWAP)
   */
  getTWAP(token: string, windowMs: number): number | null {
    const history = this.priceHistory.get(token)
    if (!history || history.length === 0) return null

    const now = Date.now()
    const cutoff = now - windowMs

    const relevantPrices = history.filter((p) => p.timestamp >= cutoff)
    if (relevantPrices.length === 0) return null

    // Calculate time-weighted average
    let totalWeightedPrice = 0
    let totalWeight = 0

    for (let i = 0; i < relevantPrices.length - 1; i++) {
      const current = relevantPrices[i]
      const next = relevantPrices[i + 1]
      const weight = next.timestamp - current.timestamp
      totalWeightedPrice += current.price * weight
      totalWeight += weight
    }

    // Add the last price weighted to now
    const last = relevantPrices[relevantPrices.length - 1]
    const lastWeight = now - last.timestamp
    totalWeightedPrice += last.price * lastWeight
    totalWeight += lastWeight

    return totalWeight > 0 ? totalWeightedPrice / totalWeight : last.price
  }

  /**
   * Check if price is stale
   */
  isPriceStale(token: string, maxAgeMs = 60000): boolean {
    const priceData = this.getPrice(token)
    if (!priceData) return true
    return Date.now() - priceData.timestamp > maxAgeMs
  }
}
