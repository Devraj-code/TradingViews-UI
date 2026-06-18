import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnalysisJob, TradingAPI } from "../services/api";

export default function History() {
  const [jobs, setJobs] = useState<AnalysisJob[]>([]);

  const load = () => TradingAPI.history().then((r) => setJobs(r.data));
  useEffect(() => {
    load();
    const t = window.setInterval(load, 5000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Analysis History</h3>
      <table>
        <thead>
          <tr>
            <th>Symbol</th><th>Timeframe</th><th>Status</th><th>Created</th><th></th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((j) => (
            <tr key={j.id}>
              <td>{j.symbol}</td>
              <td>{j.timeframe}</td>
              <td><span className={`badge ${j.status}`}>{j.status}</span></td>
              <td>{new Date(j.created_at).toLocaleString()}</td>
              <td>
                {j.status === "completed" ? (
                  <JobReportLink jobId={j.id} />
                ) : (
                  <span className="muted">—</span>
                )}
              </td>
            </tr>
          ))}
          {jobs.length === 0 && <tr><td colSpan={5} className="muted">No analyses yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function JobReportLink({ jobId }: { jobId: string }) {
  const [reportId, setReportId] = useState<string | null>(null);
  useEffect(() => {
    TradingAPI.jobReport(jobId).then((r) => setReportId(r.data.id)).catch(() => {});
  }, [jobId]);
  return reportId ? <Link to={`/reports/${reportId}`}>View report</Link> : <span className="muted">…</span>;
}
