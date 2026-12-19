import { MeanWindow, RawCatalogResponse, RawMarketSnapshot, SpreadOpportunity } from "./types.js";
export interface ScanSpreadsParams {
    category?: "all" | "crypto" | "stocks_etf";
    symbols?: string[];
    exchanges?: string[];
    venue_mode?: "all" | "cross_exchange" | "same_exchange";
    quote_filter?: "ALL" | "USDT-USDT" | "USDT-USDC" | "USDC-USDC";
    mean_window?: MeanWindow;
    min_gross_spread_pct?: number;
    min_deviation_pct?: number;
    min_coverage_pct?: number;
    min_top_book_usdt?: number;
    executable_only?: boolean;
    sort_by?: "deviation_desc" | "gross_spread_desc" | "top_book_desc";
    limit?: number;
}
export interface PairHistoryParams {
    symbol: string;
    long_exchange: string;
    long_contract?: string;
    short_exchange: string;
    short_contract?: string;
    window?: MeanWindow;
    event_threshold_pct?: number;
}
export interface SimulateNetPnlParams {
    symbol: string;
    long_exchange: string;
    long_contract?: string;
    short_exchange: string;
    short_contract?: string;
    per_leg_usdt: number;
    target_exit_spread_pct?: number;
    long_fee_bps?: number;
    short_fee_bps?: number;
}
export declare class MarsEdgeCloudClient {
    private readonly apiUrl;
    private readonly webUrl;
    private readonly apiKey?;
    private readonly lang;
    private readonly cache;
    private readonly inflight;
    private readonly baselineIndexCache;
    constructor();
    private chartUrl;
    private fetchJson;
    getCatalog(): Promise<RawCatalogResponse>;
    getMarket(): Promise<RawMarketSnapshot>;
    getBaselineMap(window: MeanWindow): Promise<Map<string, [number, number]>>;
    private resolveMatchingAssets;
    scanSpreads(params?: ScanSpreadsParams): Promise<{
        tier: string;
        snapshot_ts_ms: number;
        mean_window: "4h" | "12h" | "24h" | "7d" | "30d" | "1h";
        market_summary: {
            online_exchanges: number;
            live_assets: number;
            positive_spread_assets: number;
            matched_pairs_total: number;
        };
        opportunities: SpreadOpportunity[];
    }>;
    private resolveSingleAsset;
    getPairHistory(params: PairHistoryParams): Promise<{
        pair_id: string;
        window: "4h" | "12h" | "24h" | "7d" | "30d" | "1h";
        sampling_spec: {
            interval_sec: number;
            valid_samples: number;
            expected_samples: number;
            coverage_pct: number;
            quote_ttl_sec: number;
            max_leg_delta_sec: number;
        };
        distribution: {
            mean_pct: number;
            std_pct: number;
            min_pct: number;
            p10_pct: number;
            p50_pct: number;
            p90_pct: number;
            p99_pct: number;
            max_pct: number;
            live_spread_pct: number | null;
            current_z_score: number;
        };
        reversion_stats: {
            event_threshold_pct: number;
            qualifying_episodes: number;
            top_sample_count: number;
            top_sample_reverted_count: number;
            median_top_event_duration_secs: number;
            longest_duration_secs: number;
        };
        top_events: {
            start_ts_ms: number;
            duration_secs: number;
            peak_spread_pct: number;
            peak_min_book_usdt: number;
            peak_leg_delta_ms: number;
            reverted: boolean;
        }[];
        chart_url: string;
    }>;
    private findLiveQuote;
    simulateNetPnl(params: SimulateNetPnlParams): Promise<{
        pair_id: string;
        verdict: "ACTIONABLE" | "MARGINAL_EDGE" | "UNPROFITABLE_AFTER_FEES";
        verdict_reason: string;
        entry_spread_pct: number;
        exit_spread_pct: number;
        min_top_book_usdt: number;
        coverage_24h_pct: number;
        cost_breakdown_usdt: {
            gross_spread_capture: number;
            exchange_fees_4legs: number;
            estimated_slippage: number;
            marsedge_token_fee: number;
        };
        expected_net_pnl_usdt: number;
        expected_net_roi_pct: number;
        breakeven_exit_spread_pct: number;
        risk_flags: string[];
        scope_note: string;
        chart_url: string;
    }>;
}
