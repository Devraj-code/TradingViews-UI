import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TradingAPI, WatchlistItem } from "../services/api";

export default function Watchlist() {
  const nav = useNavigate();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [symbol, setSymbol] = useState("");
  const [timeframe, setTimeframe] = useState("1D");

  const load = () => TradingAPI.watchlist().then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!symbol) return;
    await TradingAPI.addWatch(symbol.toUpperCase(), timeframe);
    setSymbol("");
    load();
  }

  async function analyze(item: WatchlistItem) {
    const resp = await TradingAPI.runAnalysis(item.symbol, item.timeframe, ["RSI", "MACD", "EMA"]);
    nav("/history");
    return resp;
  }

  return (
    <div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Add to Watchlist</h3>
        <form className="row" onSubmit={add}>
          <div>
            <label>Symbol</label>
            <input value={symbol} placeholder="NSE:RELIANCE" onChange={(e) => setSymbol(e.target.value)} />
          </div>
          <div style={{ flex: "0 0 120px" }}>
            <label>Timeframe</label>
            <select value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
              {["5m", "15m", "1h", "4h", "1D", "1W"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <button>Add</button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Your Watchlist</h3>
        <table>
          <thead>
            <tr><th>Symbol</th><th>Timeframe</th><th>Note</th><th></th></tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id}>
                <td>{it.symbol}</td>
                <td>{it.timeframe}</td>
                <td className="muted">{it.note || "—"}</td>
                <td className="flex">
                  <button onClick={() => analyze(it)}>Analyze</button>
                  <button className="danger" onClick={() => TradingAPI.removeWatch(it.id).then(load)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={4} className="muted">No symbols yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
