export const EXCHANGE_IDS = [
    "binance",
    "okx",
    "bybit",
    "bitget",
    "gate",
    "kucoin",
    "mexc",
    "htx",
    "hyperliquid",
    "lighter",
    "lighter_rh",
    "aster",
    "arcus",
    "polymarket",
    "kalshi",
];
export const EXECUTABLE_EXCHANGES = new Set([
    "binance",
    "okx",
    "bybit",
    "bitget",
    "gate",
    "kucoin",
    "mexc",
    "htx",
    "hyperliquid",
    "lighter",
    "lighter_rh",
    "aster",
    "arcus",
]);
export const MEAN_WINDOWS = ["1h", "4h", "12h", "24h", "7d", "30d"];
export const WINDOW_TO_HOURS = {
    "1h": 1,
    "4h": 4,
    "12h": 12,
    "24h": 24,
    "7d": 168,
    "30d": 720,
};
export const HISTORY_THRESHOLDS_BPS = [1, 2, 5, 10, 25, 50, 100, 200];
