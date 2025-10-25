// Core types for Turnstile x402 token utility system

export interface FeeDiscountTier {
  minX402Balance: number
  discountBps: number // basis points (100 = 1%)
}

export interface InsuranceHealth {
  totalInsurance: number
  requiredInsurance: number
  healthRatio: number // ratio of total/required
  isHealthy: boolean
}

export interface BuybackConfig {
  minHealthRatio: number // minimum health ratio to trigger buyback
  buybackPercentage: number // percentage of fees to use for buyback
  burnPercentage: number // percentage of bought tokens to burn
}

export interface BasisMarketState {
  spotPrice: number
  basisPrice: number
  fundingRate: number
  openInterest: number
  lastUpdateTime: number
}

export interface X402Account {
  owner: string
  balance: number
  stakedBalance: number
  discountTier: number
  lastFeePayment: number
}

export interface TradeParams {
  user: string
  market: string
  size: number
  price: number
  side: "long" | "short"
  payWithX402: boolean
}

export interface BuybackEvent {
  timestamp: number
  amountUsdc: number
  amountX402: number
  burned: number
  price: number
}
