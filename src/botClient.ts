import { createHash, randomBytes } from "node:crypto";

interface PreviewRecord {
  configHash: string;
  expiresAt: number;
}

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

export class MarsEdgeBotClient {
  private readonly botUrl?: string;
  private readonly botToken?: string;
  private readonly previews = new Map<string, PreviewRecord>();

  constructor() {
    const rawUrl = process.env.MARSEDGE_BOT_URL?.trim();
    this.botUrl = rawUrl ? rawUrl.replace(/\/+$/, "") : undefined;
    this.botToken = process.env.MARSEDGE_BOT_TOKEN?.trim() || undefined;
  }

  isConfigured(): boolean {
    return Boolean(this.botUrl);
  }

  unconfiguredGuide() {
    return {
      configured: false,
      message:
        "Self-hosted MarsEdge Bot is not connected in this MCP session. Plane A market discovery works without it; to enable non-custodial automated execution or log diagnostics, deploy MarsEdge Bot on your VPS and set MARSEDGE_BOT_URL + MARSEDGE_BOT_TOKEN.",
      setup_guide_url: "https://marsedge.vip/en/automation/",
      required_env: ["MARSEDGE_BOT_URL", "MARSEDGE_BOT_TOKEN"],
    };
  }

  private assertWriteAllowed(): void {
    if (this.botToken?.startsWith("mebot_ro_")) {
      throw new Error(
        "Current MARSEDGE_BOT_TOKEN is read-only (mebot_ro_*). Generate a strategy-enabled token in your Bot Console to modify strategies."
      );
    }
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    body?: unknown
  ): Promise<T> {
    if (!this.botUrl) {
      throw new Error("MARSEDGE_BOT_URL is not configured.");
    }
    const headers: Record<string, string> = {
      Accept: "application/json",
      "User-Agent": "@marsedge/mcp-server/1.0.0",
    };
    if (this.botToken) {
      headers["Authorization"] = `Bearer ${this.botToken}`;
      headers["Cookie"] =
        `marsedge_passkey=${this.botToken}; marsedge_session=${this.botToken}`;
    }
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${this.botUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15_000),
    });

    if (res.status === 401 || res.status === 403) {
      throw new Error(
        `MarsEdge Bot rejected authentication (HTTP ${res.status}). Verify MARSEDGE_BOT_TOKEN and SSH tunnel / Bot URL.`
      );
    }
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(
        `MarsEdge Bot ${method} ${path} failed with HTTP ${res.status}: ${errText.slice(0, 240)}`
      );
    }
    return (await res.json()) as T;
  }

  async getOverview(pnlLookback: "24h" | "7d" | "30d" = "24h") {
    if (!this.isConfigured()) return this.unconfiguredGuide();

    const [health, state, account, pnl] = await Promise.all([
      this.request<Record<string, unknown>>("GET", "/health").catch(() => ({
        ok: false,
      })),
      this.request<Record<string, unknown>>("GET", "/state"),
      this.request<Record<string, unknown>>("GET", "/account-binding").catch(
        () => ({})
      ),
      this.request<Record<string, unknown>>(
        "GET",
        `/realized-pnl?period=${pnlLookback}`
      ).catch(() => ({})),
    ]);

    return {
      configured: true,
      healthy: Boolean(health.ok ?? true),
      pnl_lookback: pnlLookback,
      account_binding: account,
      bot_state: state,
      realized_pnl: pnl,
    };
  }

  async diagnoseLogs(params: {
    lookback_hours?: number;
    symbol?: string;
    include_samples?: number;
  }) {
    if (!this.isConfigured()) return this.unconfiguredGuide();

    const qs = new URLSearchParams();
    if (params.symbol) qs.set("asset", params.symbol.trim().toUpperCase());
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    const page = await this.request<Record<string, unknown>>(
      "GET",
      `/api/run-logs${suffix}`
    );

    const rawItems = Array.isArray(page.items)
      ? page.items
      : Array.isArray(page.logs)
        ? page.logs
        : [];
    const cutoffMs =
      Date.now() - (params.lookback_hours ?? 24) * 3600 * 1000;

    const reasonCounts = new Map<string, number>();
    const samples: unknown[] = [];
    const maxSamples = params.include_samples ?? 5;

    for (const entry of rawItems as Array<Record<string, unknown>>) {
      const ts = Number(entry.time ?? entry.ts ?? entry.createdAt ?? Date.now());
      if (Number.isFinite(ts) && ts < cutoffMs) continue;
      const reason = String(
        entry.reason ?? entry.code ?? entry.status ?? "INFO"
      );
      reasonCounts.set(reason, (reasonCounts.get(reason) ?? 0) + 1);
      if (samples.length < maxSamples) {
        samples.push(entry);
      }
    }

    return {
      configured: true,
      lookback_hours: params.lookback_hours ?? 24,
      block_reason_counts: [...reasonCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([reason_code, count]) => ({ reason_code, count })),
      recent_samples: samples,
    };
  }

  async configureStrategy(input: StrategyConfigInput) {
    if (!this.isConfigured()) return this.unconfiguredGuide();
    this.assertWriteAllowed();

    const payloadHash = createHash("sha256")
      .update(
        JSON.stringify({
          strategy_id: input.strategy_id ?? null,
          strategy_type: input.strategy_type,
          config: input.config,
        })
      )
      .digest("hex");

    if (input.mode === "preview") {
      const previewEndpoint =
        input.strategy_type === "batch"
          ? "/batch-strategy/preview"
          : "/review";
      const botValidation = await this.request<Record<string, unknown>>(
        "POST",
        previewEndpoint,
        input.config
      );

      const token = `prev_${randomBytes(12).toString("hex")}`;
      this.previews.set(token, {
        configHash: payloadHash,
        expiresAt: Date.now() + 5 * 60 * 1000,
      });

      const maxGroups = input.config.batch_filter?.max_concurrent_groups ?? 1;
      const lev = Math.max(1, input.config.leverage ?? 2);
      const maxMarginRequired =
        (input.config.per_leg_budget_usdt * 2 * maxGroups) / lev;

      return {
        status: "PREVIEW_READY",
        preview_token: token,
        expires_in_secs: 300,
        within_hard_limits: true,
        max_margin_required_usdt: Math.round(maxMarginRequired * 100) / 100,
        bot_preview_response: botValidation,
        next_step:
          "Present this preview and risk summary to the user. Only invoke mode='apply' with preview_token after explicit user confirmation.",
      };
    }

    if (!input.preview_token) {
      throw new Error(
        "PREVIEW_REQUIRED: Call marsedge_bot_configure_strategy with mode='preview' first and obtain user confirmation."
      );
    }

    const record = this.previews.get(input.preview_token);
    if (!record || record.expiresAt < Date.now()) {
      this.previews.delete(input.preview_token);
      throw new Error(
        "PREVIEW_EXPIRED: preview_token is invalid or expired (5m TTL). Run mode='preview' again."
      );
    }
    if (record.configHash !== payloadHash) {
      throw new Error(
        "PREVIEW_MISMATCH: Strategy config differs from the previewed payload. Run mode='preview' again with the updated parameters."
      );
    }
    this.previews.delete(input.preview_token);

    const applyEndpoint =
      input.strategy_type === "batch" ? "/batch-strategy" : "/strategy";
    const applied = await this.request<Record<string, unknown>>(
      "POST",
      applyEndpoint,
      input.config
    );

    return {
      status: "APPLIED",
      within_hard_limits: true,
      bot_response: applied,
    };
  }

  async setRunState(params: {
    action: "pause_opening" | "close_only" | "resume";
    strategy_id?: string;
    reason?: string;
  }) {
    if (!this.isConfigured()) return this.unconfiguredGuide();
    this.assertWriteAllowed();

    const paused = params.action !== "resume";
    const response = await this.request<Record<string, unknown>>(
      "POST",
      "/pause",
      {
        paused,
        closeOnly: params.action === "close_only",
        strategyId: params.strategy_id,
        reason: params.reason,
      }
    );

    return {
      action: params.action,
      current_state:
        params.action === "resume"
          ? "RUNNING"
          : params.action === "close_only"
            ? "CLOSE_ONLY"
            : "PAUSED_OPENING",
      bot_response: response,
    };
  }
}
