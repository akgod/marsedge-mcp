import { ExchangeId } from "./types.js";
/**
 * Standard public tier-0 taker fees in basis points (1 bps = 0.01%).
 * Users with VIP tiers can override fees in marsedge_simulate_net_pnl.
 */
export declare const DEFAULT_TAKER_BPS: Record<ExchangeId, number>;
/** MarsEdge Bot charges 0.002% (0.2 bps) per verified executed leg volume. */
export declare const MARSEDGE_FEE_PER_LEG_RATE = 0.00002;
export declare const MARSEDGE_ROUNDTRIP_PCT = 0.008;
export declare function normalizeExchangeId(raw: string): ExchangeId;
/**
 * Baseline 4-leg round-trip percentage cost:
 * 2 * (longTakerPct + shortTakerPct) + 0.008% MarsEdge Token fee.
 */
export declare function estimateRoundtripFeePct(longExchange: ExchangeId, shortExchange: ExchangeId, longFeeBpsOverride?: number, shortFeeBpsOverride?: number): number;
/**
 * MarsEdge Token deduction for a 4-leg round trip, rounded up to 0.000001.
 */
export declare function calcMarsEdgeTokenFee(perLegUsdt: number, legs?: number): number;
export declare function round4(value: number): number;
export declare function round6(value: number): number;
