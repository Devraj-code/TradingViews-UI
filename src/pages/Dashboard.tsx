import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardSummary, TradingAPI } from "../services/api";

export default function Dashboard() {
  const [data, setData] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    TradingAPI.summary().then((r) => setData(r.data));
  }, []);

  if (!data) return <div>Loading…</div>;

  const stats = [
    { label: "Total Jobs", value: data.total_jobs },
    { label: "Completed", value: data.completed_jobs },
    { label: "Reports", value: data.total_reports },
    { label: "Active Schedules", value: data.active_schedules },
  ];

  return (
    <div>
      <div className="grid cols-4">
        {stats.map((s) => (
          <div className="card" key={s.label}>
            <div className="stat">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex">
          <h3 style={{ margin: 0 }}>Recent Reports</h3>
          <div className="spacer" />
          <Link to="/analysis">
            <button>+ Run Analysis</button>
          </Link>
        </div>
        {data.recent_reports.length === 0 ? (
          <p className="muted">No reports yet. Run your first analysis.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Timeframe</th>
                <th>Trend</th>
                <th>Confidence</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.recent_reports.map((r) => (
                <tr key={r.id}>
                  <td>{r.symbol}</td>
                  <td>{r.timeframe}</td>
                  <td>
                    <span className={`badge ${r.trend}`}>{r.trend}</span>
                  </td>
                  <td>{r.confidence?.toFixed(0)}%</td>
                  <td>{new Date(r.created_at).toLocaleString()}</td>
                  <td>
                    <Link to={`/reports/${r.id}`}>View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
