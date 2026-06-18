import { FormEvent, useEffect, useState } from "react";
import { Schedule, TradingAPI } from "../services/api";

const INTERVALS = [
  { value: "every_5_min", label: "Every 5 minutes" },
  { value: "every_15_min", label: "Every 15 minutes" },
  { value: "hourly", label: "Hourly" },
  { value: "daily", label: "Daily" },
];

export default function Schedules() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [symbol, setSymbol] = useState("NSE:NIFTY");
  const [timeframe, setTimeframe] = useState("1D");
  const [interval, setInterval] = useState("hourly");

  const load = () => TradingAPI.schedules().then((r) => setSchedules(r.data));
  useEffect(() => { load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    await TradingAPI.createSchedule(symbol.toUpperCase(), timeframe, ["RSI", "MACD", "EMA"], interval);
    load();
  }

  return (
    <div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Schedule Automated Analysis</h3>
        <form className="row" onSubmit={create}>
          <div>
            <label>Symbol</label>
            <input value={symbol} onChange={(e) => setSymbol(e.target.value)} />
          </div>
          <div style={{ flex: "0 0 120px" }}>
            <label>Timeframe</label>
            <select value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
              {["5m", "15m", "1h", "4h", "1D", "1W"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label>Frequency</label>
            <select value={interval} onChange={(e) => setInterval(e.target.value)}>
              {INTERVALS.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
            </select>
          </div>
          <button>Create</button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Active Schedules</h3>
        <table>
          <thead>
            <tr><th>Symbol</th><th>Timeframe</th><th>Frequency</th><th>Status</th><th>Next run</th><th></th></tr>
          </thead>
          <tbody>
            {schedules.map((s) => (
              <tr key={s.id}>
                <td>{s.symbol}</td>
                <td>{s.timeframe}</td>
                <td>{INTERVALS.find((i) => i.value === s.interval)?.label}</td>
                <td><span className={`badge ${s.is_active ? "completed" : "failed"}`}>{s.is_active ? "active" : "paused"}</span></td>
                <td className="muted">{s.next_run_at ? new Date(s.next_run_at).toLocaleString() : "—"}</td>
                <td className="flex">
                  <button className="ghost" onClick={() => TradingAPI.toggleSchedule(s.id).then(load)}>
                    {s.is_active ? "Pause" : "Resume"}
                  </button>
                  <button className="danger" onClick={() => TradingAPI.deleteSchedule(s.id).then(load)}>Delete</button>
                </td>
              </tr>
            ))}
            {schedules.length === 0 && <tr><td colSpan={6} className="muted">No schedules.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
