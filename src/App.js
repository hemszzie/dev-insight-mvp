import "./App.css";
import { useEffect, useState } from "react";
import { generateInsights } from "./utils/insightEngine";

const METRIC_CONFIG = {
  leadTime:      { label: "Lead Time",       unit: "days avg.",       thresholds: { red: v => v > 7,   yellow: v => v > 4 } },
  cycleTime:     { label: "Cycle Time",       unit: "days avg.",       thresholds: { red: v => v > 5,   yellow: v => v > 3 } },
  bugRate:       { label: "Bug Rate",         unit: "escaped / issue", thresholds: { red: v => v > 0.2, yellow: v => v > 0.1 } },
  deployments:   { label: "Deployments",      unit: "this month",      thresholds: { red: () => false,  yellow: v => v < 5 } },
  prThroughput:  { label: "PR Throughput",    unit: "merged PRs",      thresholds: { red: () => false,  yellow: v => v < 20 } },
};

function getStatus(key, value) {
  const config = METRIC_CONFIG[key];
  if (!config) return "green";
  if (config.thresholds.red(value)) return "red";
  if (config.thresholds.yellow(value)) return "yellow";
  return "green";
}

function getStatusLabel(status) {
  if (status === "red")    return "↑ High";
  if (status === "yellow") return "~ Moderate";
  return "✓ On track";
}

function calculateHealth(metrics) {
  let score = 100;
  Object.entries(METRIC_CONFIG).forEach(([key, config]) => {
    const val = metrics[key];
    if (val === undefined) return;
    if (config.thresholds.red(val))    score -= 20;
    else if (config.thresholds.yellow(val)) score -= 10;
  });
  return Math.max(0, score);
}

function getHealthColor(score) {
  if (score >= 80) return "#3B6D11";
  if (score >= 60) return "#854F0B";
  return "#A32D2D";
}

function MetricCard({ metricKey, value }) {
  const config = METRIC_CONFIG[metricKey];
  if (!config) return null;
  const status = getStatus(metricKey, value);
  return (
    <div className={`metric-card status-${status}`}>
      <div className="metric-card-label">{config.label}</div>
      <div className="metric-card-value">
        {typeof value === "number" ? (value % 1 === 0 ? value : value.toFixed(2)) : value}
      </div>
      <div className="metric-card-unit">{config.unit}</div>
      <span className={`metric-card-badge badge-${status}`}>
        {getStatusLabel(status)}
      </span>
    </div>
  );
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/dev")
      .then(res => {
        if (!res.ok) throw new Error(`Server error: ${res.status}`);
        return res.json();
      })
      .then(setData)
      .catch(err => {
        console.error("Fetch error:", err);
        setError(err.message);
      });
  }, []);

  if (error) return (
    <div className="container">
      <div className="error-state">
        <p>⚠ Could not load developer data</p>
        <small>{error}</small>
      </div>
    </div>
  );

  if (!data) return (
    <div className="container">
      <div className="loading-state">Loading metrics…</div>
    </div>
  );

  const { insights, actions } = generateInsights(data);
  const health = calculateHealth(data);
  const flaggedCount = Object.entries(METRIC_CONFIG).filter(
    ([key]) => getStatus(key, data[key]) !== "green"
  ).length;

  const metricKeys = Object.keys(METRIC_CONFIG).filter(k => data[k] !== undefined);

  return (
    <div className="container">
      {/* Header */}
      <div className="db-header">
        <div className="db-identity">
          <div className="db-eyebrow">Developer Insight Dashboard</div>
          <h1 className="db-name">{data.name || "Developer"}</h1>
          {data.role && <p className="db-role">{data.role}</p>}
        </div>
        <div className="health-panel">
          <div className="health-label">Health score</div>
          <div className="health-score" style={{ color: getHealthColor(health) }}>
            {health}<span className="health-denom">/100</span>
          </div>
          {flaggedCount > 0 && (
            <div className="health-sub">{flaggedCount} issue{flaggedCount > 1 ? "s" : ""} flagged</div>
          )}
        </div>
      </div>

      {/* Metrics */}
      <div className="metrics-grid">
        {metricKeys.map(key => (
          <MetricCard key={key} metricKey={key} value={data[key]} />
        ))}
      </div>

      {/* Insights + Actions */}
      <div className="two-col">
        <div className="section-block">
          <h2 className="section-heading">Interpretation</h2>
          {insights.length > 0 ? (
            insights.map((insight, idx) => (
              <div className="insight-item" key={idx}>
                <span className="insight-dot" aria-hidden="true" />
                <p>{insight}</p>
              </div>
            ))
          ) : (
            <p className="empty-state">All metrics look healthy — keep it up!</p>
          )}
        </div>

        <div className="section-block">
          <h2 className="section-heading">Suggested next steps</h2>
          {actions.length > 0 ? (
            actions.map((action, idx) => (
              <div className="action-item" key={idx}>
                <span className="action-num">0{idx + 1}</span>
                <p>{action}</p>
              </div>
            ))
          ) : (
            <p className="empty-state">No actions needed right now.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;