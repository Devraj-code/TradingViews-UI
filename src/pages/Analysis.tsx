import { FormEvent, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnalysisJob, TradingAPI } from "../services/api";

const TIMEFRAMES = ["5m", "15m", "1h", "4h", "1D", "1W"];
const INDICATORS = ["RSI", "MACD", "EMA", "SMA", "Bollinger", "Stochastic", "ADX"];

export default function Analysis() {
  const nav = useNavigate();
  const [symbol, setSymbol] = useState("NSE:NIFTY");
  const [timeframe, setTimeframe] = useState("1D");
  const [indicators, setIndicators] = useState<string[]>(["RSI", "MACD", "EMA"]);
  const [liveNow, setLiveNow] = useState(true);
  const [now, setNow] = useState(new Date());
  const [job, setJob] = useState<AnalysisJob | null>(null);
  const [busy, setBusy] = useState(false);
  const poll = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(poll.current), []);

  // Tick the live clock every second while the option is enabled.
  useEffect(() => {
    if (!liveNow) return;
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, [liveNow]);

  function toggle(ind: string) {
    setIndicators((prev) => (prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind]));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const asOf = liveNow ? new Date().toISOString() : undefined;
    const resp = await TradingAPI.runAnalysis(symbol.toUpperCase(), timeframe, indicators, asOf);
    setJob(resp.data);
    // Poll job status until terminal.
    poll.current = window.setInterval(async () => {
      const j = await TradingAPI.job(resp.data.id);
      setJob(j.data);
      if (j.data.status === "completed") {
        window.clearInterval(poll.current);
        const rep = await TradingAPI.jobReport(resp.data.id);
        nav(`/reports/${rep.data.id}`);
      } else if (j.data.status === "failed") {
        window.clearInterval(poll.current);
        setBusy(false);
      }
    }, 3000);
  }

  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <h3 style={{ marginTop: 0 }}>Run AI Analysis</h3>
      <form onSubmit={submit}>
        <label>Symbol (e.g. NSE:NIFTY, NSE:BANKNIFTY, BINANCE:BTCUSDT)</label>
        <input value={symbol} onChange={(e) => setSymbol(e.target.value)} required />
        <label>Timeframe</label>
        <select value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
          {TIMEFRAMES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <label>Indicators</label>
        <div className="flex" style={{ flexWrap: "wrap" }}>
          {INDICATORS.map((ind) => (
            <button
              type="button"
              key={ind}
              className={indicators.includes(ind) ? "" : "ghost"}
              onClick={() => toggle(ind)}
            >
              {ind}
            </button>
          ))}
        </div>
        <label>Analysis time</label>
        <label
          className="flex"
          style={{ gap: 8, alignItems: "center", fontWeight: 400, cursor: "pointer" }}
        >
          <input
            type="checkbox"
            checked={liveNow}
            onChange={(e) => setLiveNow(e.target.checked)}
            style={{ width: "auto", margin: 0 }}
          />
          <span>
            Live now — today &amp; current time{" "}
            {liveNow && (
              <code>
                {now.toLocaleDateString()} {now.toLocaleTimeString()}
              </code>
            )}
          </span>
        </label>
        <button style={{ marginTop: 18 }} disabled={busy}>
          {busy ? "Analyzing…" : "Generate Insights"}
        </button>
      </form>
      {job && (
        <p className="muted" style={{ marginTop: 16 }}>
          Job <code>{job.id.slice(0, 8)}</code> — status:{" "}
          <span className={`badge ${job.status}`}>{job.status}</span>
          {job.status === "failed" && <div className="error">{job.error}</div>}
        </p>
      )}
    </div>
  );
}
