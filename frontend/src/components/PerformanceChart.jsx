import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Activity } from "lucide-react";
import { fmtShortTime } from "../utils/format";

const RANGES = [
  { id: "1h", label: "1 Hour" },
  { id: "6h", label: "6 Hours" },
  { id: "24h", label: "24 Hours" },
  { id: "7d", label: "7 Days" }
];

const SERIES_META = {
  cpu: { name: "CPU %", color: "#2563eb" },
  memory: { name: "Memory %", color: "#7c3aed" },
  disk: { name: "Disk %", color: "#d97706" }
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const fullTime = payload[0]?.payload?.fullTime || label;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-time">{fullTime}</div>
      {payload.map((entry) => (
        <div className="chart-tooltip-row" key={entry.dataKey}>
          <span className="legend-dot" style={{ background: entry.color }} />
          <span className="tooltip-name">{entry.name}</span>
          <strong className="tabular">{Number(entry.value).toFixed(1)}%</strong>
        </div>
      ))}
    </div>
  );
}

export default function PerformanceChart({
  title = "Performance monitoring",
  subtitle = "Historical CPU, memory, and disk utilization",
  data = [],
  range = "1h",
  onRangeChange,
  showRangeFilter = true,
  series = ["cpu", "memory", "disk"],
  variant = "area",
  height = 285,
  loading = false
}) {
  const includeDate = range === "24h" || range === "7d";
  const chartData = data.map((row) => ({
    ...row,
    cpu: Number(row.cpu),
    memory: Number(row.memory),
    disk: Number(row.disk),
    label: fmtShortTime(row.timestamp, includeDate),
    fullTime: new Date(row.timestamp).toLocaleString()
  }));

  const firstTs = data.length ? new Date(data[0].timestamp).toLocaleString() : null;
  const lastTs = data.length ? new Date(data[data.length - 1].timestamp).toLocaleString() : null;

  return (
    <article className="panel chart-panel">
      <div className="panel-header">
        <div>
          <h3>{title}</h3>
          <p className="panel-sub">{subtitle}</p>
        </div>
        {showRangeFilter && onRangeChange && (
          <div className="segmented" role="tablist" aria-label="Time range">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={range === r.id}
                className={`seg-btn ${range === r.id ? "active" : ""}`}
                onClick={() => onRangeChange(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="chart-body" style={{ height }}>
        {loading ? (
          <div className="empty-state-compact">Loading historical metrics...</div>
        ) : !chartData.length ? (
          <div className="empty-state-compact">
            <Activity size={24} />
            <strong>No stored samples in this time range</strong>
            <span>Wait for the monitoring collector to record metrics in MySQL.</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {variant === "line" ? (
              <LineChart data={chartData} margin={{ top: 12, right: 16, left: -14, bottom: 2 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                  minTickGap={28}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                {series.map((key) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={SERIES_META[key]?.name || key}
                    stroke={SERIES_META[key]?.color || "#2563eb"}
                    strokeWidth={2.2}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            ) : (
              <AreaChart data={chartData} margin={{ top: 12, right: 16, left: -14, bottom: 2 }}>
                <defs>
                  {series.map((key) => (
                    <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={SERIES_META[key]?.color || "#2563eb"} stopOpacity={0.2} />
                      <stop offset="100%" stopColor={SERIES_META[key]?.color || "#2563eb"} stopOpacity={0.01} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                  minTickGap={28}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                {series.map((key) => (
                  <Area
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={SERIES_META[key]?.name || key}
                    stroke={SERIES_META[key]?.color || "#2563eb"}
                    fill={`url(#grad-${key})`}
                    strokeWidth={2.1}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                    isAnimationActive={false}
                  />
                ))}
              </AreaChart>
            )}
          </ResponsiveContainer>
        )}
      </div>

      <div className="chart-foot">
        <span>
          <strong>{data.length}</strong> stored sample{data.length === 1 ? "" : "s"} displayed
        </span>
        {firstTs && lastTs && (
          <span className="chart-span">
            Actual span: {firstTs} → {lastTs}
          </span>
        )}
      </div>
    </article>
  );
}
