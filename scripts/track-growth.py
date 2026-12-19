#!/usr/bin/env python3
"""First-party MCP, AI Crawler (GEO), English funnel, and Bot release tracker for MarsEdge."""

from collections import Counter
from datetime import datetime, timezone
import gzip
import json
from pathlib import Path
import re
from urllib.parse import parse_qs, urlsplit
import urllib.request

LOG_CANDIDATES = [
    Path("/var/log/nginx/access.log"),
    Path("/var/log/nginx/access.log.1"),
]
STATE_DIR = Path("/var/lib/marsedge-growth-tracker")
HISTORY_FILE = STATE_DIR / "history.jsonl"

AI_BOTS = (
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "anthropic-ai",
    "PerplexityBot",
    "Perplexity-User",
    "Google-Extended",
    "Googlebot",
    "bingbot",
    "Applebot",
)

# Standard combined Nginx log format: IP - - [date] "METHOD PATH HTTP/x" STATUS BYTES "REF" "UA"
LOG_RE = re.compile(
    r'^(?P<ip>\S+)\s+\S+\s+\S+\s+\[(?P<time>[^\]]+)\]\s+"(?P<method>[A-Z]+)\s+(?P<target>\S+)\s+[^"]+"\s+(?P<status>\d{3})\s+\S+\s+"(?P<ref>[^"]*)"\s+"(?P<ua>[^"]*)"'
)


def iter_log_lines():
    for path in LOG_CANDIDATES:
        if not path.exists():
            continue
        opener = gzip.open if path.suffix == ".gz" else open
        try:
            with opener(path, "rt", encoding="utf-8", errors="replace") as fh:
                yield from fh
        except OSError:
            continue


def fetch_npm_weekly_downloads():
    url = "https://api.npmjs.org/downloads/point/last-week/@marsedge/mcp-server"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "marsedge-growth-tracker/1.0"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return int(data.get("downloads", 0))
    except Exception:
        return None


def collect_metrics():
    mcp_calls = 0
    mcp_ips = set()
    mcp_history_assets = Counter()

    ai_bot_hits = Counter()
    doc_hits = Counter()
    en_page_hits = Counter()
    deep_link_assets = Counter()
    bot_release_hits = Counter()

    for line in iter_log_lines():
        m = LOG_RE.match(line)
        if not m:
            continue
        status = int(m.group("status"))
        if status >= 400:
            continue
        ip = m.group("ip")
        target = m.group("target")
        ua = m.group("ua")
        parsed = urlsplit(target)
        path = parsed.path

        if "@marsedge/mcp-server" in ua:
            mcp_calls += 1
            mcp_ips.add(ip)
            if path in ("/spread/api/history", "/api/history"):
                qs = parse_qs(parsed.query)
                if asset := qs.get("asset", [""])[0]:
                    mcp_history_assets[asset] += 1

        ua_lower = ua.lower()
        for bot in AI_BOTS:
            if bot.lower() in ua_lower:
                ai_bot_hits[bot] += 1
                break

        if path in ("/llms.txt", "/SKILL.md", "/index.md", "/spread/overview.zh.md", "/sitemap.xml"):
            doc_hits[path] += 1

        if path == "/en" or path.startswith("/en/"):
            en_page_hits[path] += 1

        if path in ("/en/spread/", "/spread/") and "asset=" in parsed.query:
            qs = parse_qs(parsed.query)
            if asset := qs.get("asset", [""])[0]:
                deep_link_assets[asset] += 1

        if path == "/automation/install.sh":
            bot_release_hits["install.sh"] += 1
        elif path == "/automation/releases/latest.json":
            bot_release_hits["latest.json_checks"] += 1
        elif path.startswith("/automation/releases/marsedge-bot-") and path.endswith(".tar.gz"):
            bot_release_hits[path.rsplit("/", 1)[-1]] += 1

    npm_weekly = fetch_npm_weekly_downloads()
    return {
        "ts_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "mcp_usage": {
            "api_calls": mcp_calls,
            "unique_client_ips": len(mcp_ips),
            "top_queried_assets": dict(mcp_history_assets.most_common(10)),
            "npm_last_7d_downloads": npm_weekly,
        },
        "ai_crawlers_and_geo": {
            "crawler_hits": dict(ai_bot_hits.most_common()),
            "machine_doc_fetches": dict(doc_hits.most_common()),
        },
        "english_and_deeplink_funnel": {
            "en_page_views": dict(en_page_hits.most_common(10)),
            "asset_deeplink_clicks": dict(deep_link_assets.most_common(10)),
        },
        "bot_adoption": dict(bot_release_hits.most_common()),
    }


def main():
    snapshot = collect_metrics()
    prev = None
    try:
        STATE_DIR.mkdir(parents=True, exist_ok=True)
        if HISTORY_FILE.exists():
            lines = [ln for ln in HISTORY_FILE.read_text(encoding="utf-8").splitlines() if ln.strip()]
            if lines:
                prev = json.loads(lines[-1])
        with HISTORY_FILE.open("a", encoding="utf-8") as out:
            out.write(json.dumps(snapshot, ensure_ascii=False) + "\n")
    except OSError:
        pass

    report = {"current": snapshot}
    if prev:
        report["previous_ts_utc"] = prev.get("ts_utc")
        report["delta"] = {
            "mcp_api_calls": snapshot["mcp_usage"]["api_calls"] - prev.get("mcp_usage", {}).get("api_calls", 0),
            "mcp_unique_ips": snapshot["mcp_usage"]["unique_client_ips"] - prev.get("mcp_usage", {}).get("unique_client_ips", 0),
            "en_total_views": sum(snapshot["english_and_deeplink_funnel"]["en_page_views"].values())
            - sum(prev.get("english_and_deeplink_funnel", {}).get("en_page_views", {}).values()),
        }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
