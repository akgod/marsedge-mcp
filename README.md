# MarsEdge MCP Server & Arbitrage Skill

[![npm version](https://img.shields.io/badge/npm-@marsedge%2Fmcp--server-D97736)](https://www.npmjs.com/package/@marsedge/mcp-server)
[![Glama MCP Server](https://glama.ai/mcp/servers/akgod/marsedge-mcp/badges/score.svg)](https://glama.ai/mcp/servers/akgod/marsedge-mcp)
[![MCP Compatible](https://img.shields.io/badge/MCP-2025--06--18-blue)](https://modelcontextprotocol.io)
[![Exchanges](https://img.shields.io/badge/Venues-15%20CEX%20%26%20Perp%20DEX-success)](https://marsedge.vip/en/)
[![Security](https://img.shields.io/badge/Execution-Non--Custodial%20%2F%20Passkey-brightgreen)](https://marsedge.vip/en/automation/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

**Give your AI Agent institutional-grade 1-second cross-exchange perpetual arbitrage eyes—without ever handing an LLM your private keys.**

`@marsedge/mcp-server` connects **Cursor, Windsurf, OpenAI Codex, Google Gemini CLI, Antigravity, Claude Code / Desktop, Cline, Cherry Studio, OpenClaw, and custom AI Agents** to [MarsEdge](https://marsedge.vip/en/) ([中文官网](https://marsedge.vip/)):
- **15 CEX & Perp DEX Venues at 1-Second Resolution:** `820+` live perpetual markets spanning **Crypto** and **Tokenized US Stocks & ETFs** (`NVDA`, `TSLA`, `QQQ`, `TLT`, etc.).
- **True Mean-Reversion Baselines (`1h`–`30d`):** Measure live top-of-book opening spreads against directional 1-second historical means—complete with valid sample coverage ratios, first-level orderbook liquidity, and 4-leg round-trip fee net PnL simulation.
- **Zero-Trust Self-Hosted Execution:** Pair with **MarsEdge Bot** on your own Ubuntu VPS. Exchange API keys and on-chain Agent Wallets stay encrypted locally behind **WebAuthn Passkey** and immutable hard risk caps.

---

## Quickstart (10 Seconds · Zero API Key Required)

Market discovery works **out of the box with zero registration** on the free tier.

### Universal MCP JSON (`Cursor` / `Windsurf` / `Antigravity` / `Claude Desktop` / `Cline` / `Cherry Studio`)
```json
{
  "mcpServers": {
    "marsedge": {
      "command": "npx",
      "args": ["-y", "github:akgod/marsedge-mcp"]
    }
  }
}
```
*(Also available via `@marsedge/mcp-server` or direct tarball `https://marsedge.vip/mcp/marsedge-mcp-server.tgz`.)*

### Terminal AI Coding Agents (`OpenAI Codex` / `Google Gemini CLI` / `Claude Code`)
```bash
# OpenAI Codex CLI
codex mcp add marsedge -- npx -y github:akgod/marsedge-mcp

# Google Gemini CLI
gemini mcp add marsedge npx -y github:akgod/marsedge-mcp

# Anthropic Claude Code
claude mcp add marsedge -- npx -y github:akgod/marsedge-mcp
```

### Install the Universal Companion Quant Skill (`SKILL.md`)
MCP gives your agent the data tools; [`SKILL.md`](https://marsedge.vip/SKILL.md) gives any AI **HFT arbitrage discipline** (5-gate coverage/depth/reversion/fee filtering, HIP-3 US stock pool handling, and two-phase Bot strategy previews). Compatible with `.agents/skills/`, `.cursor/rules/`, Antigravity / Gemini Skills, Codex, Claude Skills, OpenClaw, and web-chat attachments (ChatGPT / Gemini / DeepSeek / Grok):

```bash
mkdir -p ~/.agents/skills/marsedge-perp-arbitrage
curl -fsSL https://marsedge.vip/SKILL.md \
  -o ~/.agents/skills/marsedge-perp-arbitrage/SKILL.md
```

---

## Why MarsEdge MCP? (Zero-Trust Dual-Plane Architecture)

Most "crypto trading MCPs" ask you to paste raw exchange API secrets or wallet private keys into your AI host's `.env` file—where a single prompt injection can market-dump your portfolio. **MarsEdge never exposes raw order placement or exchange credentials to the LLM.**

```mermaid
flowchart LR
    AI["Cursor / Codex / Gemini / Claude / OpenClaw"] <-->|"MCP Protocol"| Server["@marsedge/mcp-server"]
    Server -->|"Plane A: Read-Only Discovery (Zero Key)"| Cloud["MarsEdge Cloud (15 Venues · 1s Feeds · 30d Mean)"]
    Server -->|"Plane B: Scoped Token (Preview -> Confirm)"| Bot["Your Self-Hosted MarsEdge Bot (Ubuntu VPS)"]
    Bot -->|"Encrypted Keys + Hard Risk Ceilings"| Venues["13 Execution Venues (CEX + Perp DEX)"]
```

| Capability | Typical Crypto MCP Wrappers | MarsEdge MCP + Self-Hosted Bot |
| :--- | :--- | :--- |
| **Spread Baseline** | Single-snapshot raw price diff (full of fake spikes) | **1s-sampled directional mean (`1h`–`30d`) + coverage %** |
| **Asset Coverage** | Basic CEX majors only | **820+ Crypto, HIP-3 US Stocks/ETFs (`NVDA`, `TSLA`) & Prediction Perps** |
| **Profitability Check** | Ignores 4-leg fees & thin top-of-book depth | **4-leg exchange + Bot fee & depth net PnL simulator** |
| **Key Custody & Safety** | Plaintext exchange keys inside LLM `.env` | **Encrypted on your VPS; Passkey hard caps block prompt injection** |

---

## High-Alpha Prompts to Try Immediately

### 1. Tokenized US Stock & ETF Perp Arbitrage (`NVDA` / `TSLA` / `QQQ`)
> *"Use MarsEdge to scan `stocks_etf` perpetual spread opportunities across Hyperliquid, Lighter, Aster, and CEXs against a 7-day historical mean. Filter out pairs with <90% coverage, check 7-day reversion speed, and simulate net after-fee PnL for 2,000 USDT per leg."*

### 2. Zero-Wear Delta-Neutral Perp DEX Points Farming
> *"Find the cleanest delta-neutral pairs exclusively across `hyperliquid`, `lighter`, `lighter_rh`, `aster`, and `arcus` with >=92% sample coverage, positive net spread after 4-leg fees, and median reversion under 30 minutes so I can farm Perp DEX volume profitably."*

### 3. Spread Quality & Reversion Audit
> *"I see a +1.2% gross spread on an altcoin perp right now. Run MarsEdge's 7-day 1-second pair history and net PnL simulator for 1,500 USDT/leg—does top-of-book liquidity support my clip size and how fast did past spikes revert?"*

### 4. Overnight Self-Hosted Bot Log Diagnostics *(Plane B)*
> *"Audit my MarsEdge Bot runtime logs over the past 24 hours. Why were candidate trades blocked, how did my closed groups perform net of fees, and what open-deviation threshold should we preview?"*

---

## Supported Exchanges & Venues (15 Live)

| Venue | ID | Type | 1s Discovery & 30d Mean | Self-Hosted Bot Execution | Bot Credential Model |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Hyperliquid** *(incl. HIP-3 `xyz:*` / `io:*`)* | `hyperliquid` | Perp DEX | Yes | Yes | Non-Custodial API Agent Wallet |
| **Lighter** / **Lighter RH** | `lighter` / `lighter_rh` | Perp DEX | Yes | Yes | Account ID + Trading API Key |
| **Aster** | `aster` | Perp DEX | Yes | Yes | Wallet + Pro API Agent Key |
| **Arcus** | `arcus` | Perp DEX | Yes | Yes | Wallet + Subaccount Trading Key |
| **Binance** / **OKX** / **Bybit** / **Bitget** | `binance` / `okx` / `bybit` / `bitget` | CEX | Yes | Yes | Withdrawal-Disabled API Key |
| **Gate** / **KuCoin** / **MEXC** / **HTX** | `gate` / `kucoin` / `mexc` / `htx` | CEX | Yes | Yes | Withdrawal-Disabled API Key |
| **Polymarket Perps** | `polymarket` | Prediction Perp | Yes | Discovery | Spread Discovery |
| **Kalshi Perps** | `kalshi` | Prediction Perp | Yes | Discovery | Spread Discovery |

---

## Available MCP Tools (7 Core Tools)

### Plane A — Market Intelligence (Works Immediately)
- `marsedge_scan_spreads` — Rank real-time perpetual arbitrage spreads across 15 venues by deviation from `1h`–`30d` directional historical mean, with 1st-level liquidity, sample coverage, and baseline 4-leg round-trip fee estimates.
- `marsedge_get_pair_history` — Query 1s-sampled spread percentiles (`p10`–`p99`), z-score, reversion win-rate, median reversion duration, and top historical excursion events.
- `marsedge_simulate_net_pnl` — Calculate expected net round-trip profit after 4-leg exchange fees, top-of-book depth impact, and Bot execution fee (`ACTIONABLE` vs `UNPROFITABLE_AFTER_FEES`).

### Plane B — Self-Hosted Bot Diagnostics & Guardrailed Control (Optional)
- `marsedge_bot_overview` — Inspect Bot health, connected exchange margin, active hedged position groups, Passkey hard risk ceilings, and realized net PnL breakdown.
- `marsedge_bot_diagnose_logs` — Aggregate runtime block reasons (`TOP_BOOK_DEPTH_INSUFFICIENT`, `SLIPPAGE_COST_GUARD`, etc.) and single-leg rebalance statistics.
- `marsedge_bot_configure_strategy` — Two-phase (`preview` -> user confirmation -> `apply`) single-pair or batch-scan configuration bounded strictly by your local Passkey hard limits.
- `marsedge_bot_set_run_state` — Safely toggle `pause_opening`, `close_only`, or `resume`.

---

## Connecting Plane B (Self-Hosted MarsEdge Bot) + Optional Pro API

1. Deploy MarsEdge Bot on your Ubuntu 22.04/24.04 VPS via **[marsedge.vip/en/automation/](https://marsedge.vip/en/automation/)** and lock your hard risk limits with Passkey.
2. Connect via local SSH port-forwarding (`ssh -L 8787:127.0.0.1:8787 user@your-vps`) or scoped Bot token:

```json
{
  "mcpServers": {
    "marsedge": {
      "command": "npx",
      "args": ["-y", "@marsedge/mcp-server"],
      "env": {
        "MARSEDGE_API_KEY": "me_live_optional_pro_key",
        "MARSEDGE_BOT_URL": "http://127.0.0.1:8787",
        "MARSEDGE_BOT_TOKEN": "mebot_ro_your_scoped_bot_token"
      }
    }
  }
}
```

---

## Online Inspection & Quality Score (Glama)

[![akgod/marsedge-mcp MCP server](https://glama.ai/mcp/servers/akgod/marsedge-mcp/badges/score.svg)](https://glama.ai/mcp/servers/akgod/marsedge-mcp)

You can inspect `@marsedge/mcp-server` on the [Glama MCP Server Directory](https://glama.ai/mcp/servers/akgod/marsedge-mcp) before installing it locally:
- Browse all 7 registered tools, input schemas, and check the repository's automated quality & security score.
- Test live Plane A market discovery online using the [Glama MCP Inspector](https://glama.ai/mcp/inspector).

---

## Links & Community

- **MarsEdge Homepage:** [English](https://marsedge.vip/en/) · [中文官网](https://marsedge.vip/)
- **Live 1s Perpetual Spread Board:** [Spread Discovery Board (EN)](https://marsedge.vip/en/spread/) · [实时价差看板](https://marsedge.vip/spread/)
- **Interactive Arbitrage Tutorial:** [ETH Spread Simulator (EN)](https://marsedge.vip/en/learn/) · [新手互动教程](https://marsedge.vip/learn/)
- **Self-Hosted Bot & Multi-AI Docs:** [Bot & MCP Guide (EN)](https://marsedge.vip/en/automation/) · [自托管与 AI 接入指南](https://marsedge.vip/automation/)
- **Methodology & Market Pairs:** [Spread Methodology](https://marsedge.vip/en/spread/methodology/) · [Contract Selection Guide](https://marsedge.vip/en/spread/markets/)
- **X (Twitter):** [@0x_marsedge](https://x.com/0x_marsedge)
- **Discord Community:** [Join MarsEdge Discord](https://discord.gg/9mAmqzXTKM)
- **License:** [MIT](./LICENSE)
