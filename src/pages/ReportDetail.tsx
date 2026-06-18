import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Report, TradingAPI } from "../services/api";

export default function ReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState<Report | null>(null);
  const [imgError, setImgError] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>("");

  useEffect(() => {
    if (id) TradingAPI.report(id).then((r) => setReport(r.data));
  }, [id]);

  useEffect(() => {
    if (!report) return;
    TradingAPI.snapshotBlobUrl(report.job_id)
      .then(setImgSrc)
      .catch(() => setImgError(true));
  }, [report]);

  if (!report) return <div>Loading…</div>;
  const c = report.content;
  const t = c.trade_setup || {};
  const snap = c.snapshot || {};
  const news = c.news || [];
  const drivers = c.key_drivers || [];

  return (
    <div>
      <div className="card">
        <div className="flex">
          <h2 style={{ margin: 0 }}>
            {report.symbol} <span className="muted">· {report.timeframe}</span>
          </h2>
          <span className={`badge ${c.trend}`}>{c.trend}</span>
          <span className={`badge ${c.sentiment}`}>sentiment: {c.sentiment}</span>
          <div className="spacer" />
          <button onClick={() => TradingAPI.downloadPdf(report.id, `${report.symbol}.pdf`)}>
            ⬇ Download PDF
          </button>
        </div>
        <p className="muted">Confidence: <b>{c.confidence?.toFixed(0)}%</b></p>
        {c.analysis_as_of && (
          <p className="muted">
            Analysis as of: <b>{new Date(c.analysis_as_of).toLocaleString()}</b>
          </p>
        )}
      </div>

      <div className="grid cols-2">
        <div className="card">
          <h3>Trade Setup</h3>
          <table>
            <tbody>
              <tr><td>Entry</td><td>{t.entry ?? "—"}</td></tr>
              <tr><td>Stop Loss</td><td>{t.stop_loss ?? "—"}</td></tr>
              <tr><td>Target 1</td><td>{t.target_1 ?? "—"}</td></tr>
              <tr><td>Target 2</td><td>{t.target_2 ?? "—"}</td></tr>
              <tr><td>Risk / Reward</td><td>{t.risk_reward ?? "—"}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3>Levels</h3>
          <p><b>Support:</b> {c.support?.join(", ") || "—"}</p>
          <p><b>Resistance:</b> {c.resistance?.join(", ") || "—"}</p>
          <p><b>Candlestick patterns:</b> {c.candlestick_patterns?.join(", ") || "—"}</p>
        </div>
      </div>

      <Section title="Executive Summary" body={c.executive_summary} />

      {/* Why the call is bullish / bearish, with the evidence behind it. */}
      <div className="card">
        <h3>
          Why {c.trend}? <span className={`badge ${c.trend}`}>{c.trend}</span>
        </h3>
        <p style={{ lineHeight: 1.6 }}>{c.why_bias || c.ai_reasoning || "—"}</p>
        {drivers.length > 0 && (
          <>
            <h4 style={{ marginBottom: 6 }}>Key drivers</h4>
            <ul style={{ lineHeight: 1.6 }}>
              {drivers.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* News & sources behind the sentiment call. */}
      <div className="card">
        <h3>
          News &amp; Sources{" "}
          <span className={`badge ${c.sentiment}`}>sentiment: {c.sentiment}</span>
          {typeof c.sentiment_score === "number" && (
            <span className="muted"> · score {c.sentiment_score.toFixed(2)}</span>
          )}
        </h3>
        {c.sentiment_rationale && <p style={{ lineHeight: 1.6 }}>{c.sentiment_rationale}</p>}
        {news.length > 0 ? (
          <ul style={{ lineHeight: 1.7 }}>
            {news.map((n, i) => (
              <li key={i}>
                {n.url ? (
                  <a href={n.url} target="_blank" rel="noreferrer">
                    {n.title}
                  </a>
                ) : (
                  n.title
                )}
                {n.source && <span className="muted"> — {n.source}</span>}
                {n.published_at && (
                  <span className="muted"> · {new Date(n.published_at).toLocaleDateString()}</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">
            No live news source returned results — sentiment is technicals-driven.
          </p>
        )}
      </div>

      <Section title="Technical Analysis" body={c.technical_analysis} />
      <Section title="Risk Analysis" body={c.risk_analysis} />
      <Section title="AI Reasoning" body={c.ai_reasoning} />

      <div className="card">
        <h3>Chart Snapshot</h3>
        <div className="flex" style={{ flexWrap: "wrap", gap: 16, marginBottom: 12 }}>
          {snap.price != null && (
            <span>
              <span className="muted">Price </span>
              <b>{snap.price}</b>
            </span>
          )}
          {snap.technical_summary && (
            <span>
              <span className="muted">TV summary </span>
              <b>{snap.technical_summary.replace(/_/g, " ")}</b>
            </span>
          )}
          {snap.scraped_at && (
            <span>
              <span className="muted">Captured </span>
              <b>{new Date(snap.scraped_at).toLocaleString()}</b>
            </span>
          )}
        </div>
        {snap.indicators && Object.keys(snap.indicators).length > 0 && (
          <p className="muted" style={{ marginTop: 0 }}>
            Indicators:{" "}
            {Object.entries(snap.indicators)
              .map(([k, v]) => `${k}: ${v}`)
              .join("  ·  ")}
          </p>
        )}
        {imgError || !imgSrc ? (
          <p className="muted">{imgError ? "Screenshot not available." : "Loading…"}</p>
        ) : (
          <img
            src={imgSrc}
            alt="chart"
            style={{ width: "100%", borderRadius: 8, border: "1px solid var(--border)" }}
            onError={() => setImgError(true)}
          />
        )}
      </div>

      <p className="muted" style={{ fontStyle: "italic" }}>{c.disclaimer}</p>
    </div>
  );
}

function Section({ title, body }: { title: string; body?: string }) {
  if (!body) return null;
  return (
    <div className="card">
      <h3>{title}</h3>
      <p style={{ lineHeight: 1.6 }}>{body}</p>
    </div>
  );
}
