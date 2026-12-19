export interface StrategyConfigInput {
    mode: "preview" | "apply";
    preview_token?: string;
    strategy_id?: string;
    strategy_type: "single" | "batch";
    config: {
        pair_id?: string;
        batch_filter?: {
            category?: "all" | "crypto" | "stocks_etf";
            exchanges?: string[];
            max_concurrent_groups?: number;
            fixed_take_profit_pct?: number;
        };
        per_leg_budget_usdt: number;
        leverage?: number;
        mean_window: "4h" | "12h" | "24h" | "7d" | "30d";
        open_deviation_pct: number;
        min_coverage_pct?: number;
        min_top_book_multiplier?: number;
        exit_reversion_offset_pct: number;
        stop_loss_pct: number;
        max_holding_mins: number;
    };
}
export declare class MarsEdgeBotClient {
    private readonly botUrl?;
    private readonly botToken?;
    private readonly previews;
    constructor();
    isConfigured(): boolean;
    unconfiguredGuide(): {
        configured: boolean;
        message: string;
        setup_guide_url: string;
        required_env: string[];
    };
    private assertWriteAllowed;
    private request;
    getOverview(pnlLookback?: "24h" | "7d" | "30d"): Promise<{
        configured: boolean;
        message: string;
        setup_guide_url: string;
        required_env: string[];
    } | Record<string, unknown>>;
    diagnoseLogs(params: {
        lookback_hours?: number;
        symbol?: string;
        include_samples?: number;
    }): Promise<{
        configured: boolean;
        message: string;
        setup_guide_url: string;
        required_env: string[];
    } | Record<string, unknown>>;
    configureStrategy(input: StrategyConfigInput): Promise<{
        configured: boolean;
        message: string;
        setup_guide_url: string;
        required_env: string[];
    } | Record<string, unknown>>;
    setRunState(params: {
        action: "pause_opening" | "close_only" | "resume";
        strategy_id?: string;
        reason?: string;
    }): Promise<{
        configured: boolean;
        message: string;
        setup_guide_url: string;
        required_env: string[];
    } | Record<string, unknown>>;
}
