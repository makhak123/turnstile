// Main entry point for Turnstile system

export * from "./types"
export * from "./fee-discount"
export * from "./insurance-buyback"
export * from "./basis-market"
export * from "./oracle"
export * from "./keeper"

import { FeeDiscountSystem } from "./fee-discount"
import { InsuranceBuybackSystem } from "./insurance-buyback"
import { BasisMarket } from "./basis-market"
import { OracleSystem } from "./oracle"
import { KeeperBot } from "./keeper"

/**
 * Initialize the complete Turnstile system
 */
export function initializeTurnstile() {
  const feeSystem = new FeeDiscountSystem()
  const insuranceSystem = new InsuranceBuybackSystem()
  const oracle = new OracleSystem()
  const basisMarket = new BasisMarket(1.0) // Initial x402 price = $1
  const keeper = new KeeperBot(insuranceSystem, oracle, basisMarket)

  return {
    feeSystem,
    insuranceSystem,
    oracle,
    basisMarket,
    keeper,
  }
}
