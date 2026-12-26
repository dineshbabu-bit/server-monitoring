import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { fmt } from "../utils/format";

export default function MetricCard({
  title,
  value,
  unit = "%",
  textValue,
  icon: Icon,
  accent = "blue",
  status = "normal",
  statusLabel,
  trend,
  detail,
  secondaryDetail,
  showProgress = true
}) {
  const numericVal = Number(value);
  const pct = Number.isFinite(numericVal) ? Math.min(100, Math.max(0, numericVal)) : 0;

  const renderTrend = () => {
    if (trend === null || trend === undefined || Number.isNaN(trend)) return null;
    if (trend === 0) {
      return (
        <span className="trend-chip neutral" title="Change vs previous sample">
          <Minus size={12} /> 0.0%
        </span>
      );
    }
    const up = trend > 0;
    return (
      <span
        className={`trend-chip ${up ? "up" : "down"}`}
        title="Change vs previous sample"
      >
        {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        {up ? "+" : ""}{trend.toFixed(1)}%
      </span>
    );
  };

  return (
    <article className={`metric-card accent-${accent}`}>
      <div className="metric-card-top">
        <span className="metric-title">{title}</span>
        <span className={`metric-icon icon-${accent}`}>
          <Icon size={18} strokeWidth={2} />
        </span>
      </div>

      <div className="metric-main-row">
        {textValue !== undefined ? (
          <div className="metric-value metric-value-text">{textValue}</div>
        ) : (
          <div className="metric-value tabular">
            {fmt(value)}
            {unit && <span className="metric-unit">{unit}</span>}
          </div>
        )}
        {renderTrend()}
      </div>

      {showProgress && (
        <div className="metric-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div
            className={`metric-progress-fill fill-${status === "critical" ? "critical" : status === "warning" ? "warning" : accent}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      <div className="metric-card-foot">
        <div className="metric-meta">
          <span>{detail}</span>
          {secondaryDetail && <span className="metric-sub">{secondaryDetail}</span>}
        </div>
        <StatusBadge status={status} label={statusLabel} compact />
      </div>
    </article>
  );
}
