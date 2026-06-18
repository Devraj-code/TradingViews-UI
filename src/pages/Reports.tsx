import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Report, TradingAPI } from "../services/api";

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [symbol, setSymbol] = useState("");
  const [trend, setTrend] = useState("");
  const [minConf, setMinConf] = useState("");

  function load() {
    const params: Record<string, string> = {};
    if (symbol) params.symbol = symbol.toUpperCase();
    if (trend) params.trend = trend;
    if (minConf) params.min_confidence = minConf;
    TradingAPI.reports(params).then((r) => setReports(r.data));
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  return (
    <div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Filter Reports</h3>
        <div className="row">
          <div>
            <label>Symbol</label>
            <input value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="NSE:NIFTY" />
          </div>
          <div>
            <label>Trend</label>
            <select value={trend} onChange={(e) => setTrend(e.target.value)}>
              <option value="">Any</option>
              <option value="bullish">Bullish</option>
              <option value="bearish">Bearish</option>
              <option value="neutral">Neutral</option>
            </select>
          </div>
          <div>
            <label>Min confidence</label>
            <input type="number" min={0} max={100} value={minConf} onChange={(e) => setMinConf(e.target.value)} />
          </div>
          <button onClick={load}>Apply</button>
        </div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>Symbol</th><th>Timeframe</th><th>Trend</th><th>Confidence</th><th>Date</th><th></th></tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id}>
                <td>{r.symbol}</td>
                <td>{r.timeframe}</td>
                <td><span className={`badge ${r.trend}`}>{r.trend}</span></td>
                <td>{r.confidence?.toFixed(0)}%</td>
                <td>{new Date(r.created_at).toLocaleString()}</td>
                <td className="flex">
                  <Link to={`/reports/${r.id}`}>View</Link>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      TradingAPI.downloadPdf(r.id, `${r.symbol}_${r.timeframe}.pdf`);
                    }}
                  >
                    PDF
                  </a>
                </td>
              </tr>
            ))}
            {reports.length === 0 && <tr><td colSpan={6} className="muted">No reports match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
