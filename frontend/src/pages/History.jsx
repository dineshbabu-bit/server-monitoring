import { useMemo, useState } from "react";
import { Download, History as HistoryIcon, Search } from "lucide-react";
import StatusBadge from "../components/StatusBadge";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { fmt, fmtDateTime, fmtGb, getResourceStatus } from "../utils/format";

const RANGES = [
  { id: "1h", label: "1 Hour" },
  { id: "6h", label: "6 Hours" },
  { id: "24h", label: "24 Hours" },
  { id: "7d", label: "7 Days" }
];

export default function History({
  history = [],
  summary = {},
  thresholds = {},
  range,
  onRangeChange,
  loading = false,
  chartLoading = false
}) {
  const [search, setSearch] = useState("");

  const ordered = useMemo(() => [...history].reverse(), [history]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ordered;
    return ordered.filter((row) =>
      `#${row.id} ${row.hostname || ""} ${fmtDateTime(row.timestamp)}`.toLowerCase().includes(q)
    );
  }, [ordered, search]);

  function exportCsv() {
    if (!filtered.length) return;
    const headers = [
      "id",
      "timestamp",
      "hostname",
      "cpu_percent",
      "memory_percent",
      "memory_used_gb",
      "memory_total_gb",
      "disk_percent",
      "disk_used_gb",
      "disk_total_gb"
    ];
    const lines = [
      headers.join(","),
      ...filtered.map((r) =>
        [
          r.id,
          `"${new Date(r.timestamp).toISOString()}"`,
          `"${(r.hostname || "").replace(/"/g, '""')}"`,
          r.cpu,
          r.memory,
          r.memoryUsedGb ?? "",
          r.memoryTotalGb ?? "",
          r.disk,
          r.diskUsedGb ?? "",
          r.diskTotalGb ?? ""
        ].join(",")
      )
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cloudwatch-history-${range}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="page-stack">
      <section className="metric-grid-3">
        <article className="panel kpi-mini">
          <span className="kpi-icon icon-blue"><HistoryIcon size={18} /></span>
          <div>
            <span>Total stored samples</span>
            <strong className="tabular">{summary.samples ?? 0}</strong>
          </div>
        </article>
        <article className="panel kpi-mini">
          <div>
            <span>Oldest record</span>
            <strong className="kpi-text">{summary.firstSample ? fmtDateTime(summary.firstSample) : "—"}</strong>
          </div>
        </article>
        <article className="panel kpi-mini">
          <div>
            <span>Latest record</span>
            <strong className="kpi-text">{summary.lastSample ? fmtDateTime(summary.lastSample) : "—"}</strong>
          </div>
        </article>
      </section>

      <article className="panel">
        <div className="panel-header wrap">
          <div>
            <h3>Stored monitoring snapshots</h3>
            <p className="panel-sub">Real rows queried from the MySQL metrics table</p>
          </div>
          <div className="header-actions">
            <div className="segmented" role="tablist" aria-label="History time range">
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
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!filtered.length}
              onClick={exportCsv}
            >
              <Download size={14} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="table-toolbar">
          <div className="table-search">
            <Search size={14} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by sample ID, hostname, or date..."
              aria-label="Search monitoring history"
            />
          </div>
          <span className="muted-sm">{filtered.length} record{filtered.length === 1 ? "" : "s"}</span>
        </div>

        {chartLoading ? (
          <div className="empty-state-compact" style={{ height: 180 }}>Loading stored history...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><HistoryIcon size={24} /></div>
            <strong>No history records found</strong>
            <p>Try a wider time range or wait for new samples to be recorded.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Timestamp</th>
                  <th>Hostname</th>
                  <th>CPU %</th>
                  <th>Memory %</th>
                  <th>RAM Used / Total</th>
                  <th>Disk %</th>
                  <th>Disk Used / Total</th>
                  <th>Health</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 100).map((row) => {
                  const worst = ["cpu", "memory", "disk"]
                    .map((k) => getResourceStatus(row[k], thresholds[k]))
                    .reduce((acc, s) => (s === "critical" || acc === "critical" ? "critical" : s === "warning" || acc === "warning" ? "warning" : "normal"), "normal");
                  return (
                    <tr key={row.id}>
                      <td className="mono muted-cell">#{row.id}</td>
                      <td className="nowrap muted-cell">{fmtDateTime(row.timestamp)}</td>
                      <td>{row.hostname || "—"}</td>
                      <td className="tabular font-semibold">{fmt(row.cpu)}%</td>
                      <td className="tabular font-semibold">{fmt(row.memory)}%</td>
                      <td className="tabular muted-cell">
                        {row.memoryUsedGb != null ? `${fmtGb(row.memoryUsedGb)} / ${fmtGb(row.memoryTotalGb)}` : "—"}
                      </td>
                      <td className="tabular font-semibold">{fmt(row.disk)}%</td>
                      <td className="tabular muted-cell">
                        {row.diskUsedGb != null ? `${fmtGb(row.diskUsedGb)} / ${fmtGb(row.diskTotalGb)}` : "—"}
                      </td>
                      <td><StatusBadge status={worst} compact /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length > 100 && (
              <div className="table-note">
                Showing the latest 100 of {filtered.length} records in this view. Use Export CSV to download all displayed rows.
              </div>
            )}
          </div>
        )}
      </article>
    </div>
  );
}
