import { useMemo, useState } from "react";
import { CheckCircle2, Search, ShieldCheck } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { fmtDateTime, getAlertSeverity } from "../utils/format";

export default function AlertsTable({
  alerts = [],
  title = "Recent alerts",
  subtitle = "Threshold-based events reported by the monitoring engine",
  maxRows = null,
  onResolveClick,
  onResolveAllClick,
  onViewAll,
  resolvingId = null,
  resolvingAll = false,
  initialStatus = "all",
  compactHeader = false
}) {
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState(initialStatus);

  const enriched = useMemo(
    () =>
      alerts.map((a) => ({
        ...a,
        severity: getAlertSeverity(a),
        alertType: "Threshold Breach"
      })),
    [alerts]
  );

  const activeCount = enriched.filter((a) => !a.resolved).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter((a) => {
      if (statusFilter === "active" && a.resolved) return false;
      if (statusFilter === "resolved" && !a.resolved) return false;
      if (severityFilter !== "all" && a.severity !== severityFilter) return false;
      if (q) {
        const hay = `#${a.id} ${a.metric} ${a.message} ${a.alertType} ${a.severity}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enriched, search, severityFilter, statusFilter]);

  const rows = maxRows ? filtered.slice(0, maxRows) : filtered;

  return (
    <article className="panel alerts-panel">
      <div className="panel-header wrap">
        <div>
          <h3>{title}</h3>
          <p className="panel-sub">{subtitle}</p>
        </div>
        <div className="header-actions">
          <StatusBadge
            status={activeCount > 0 ? "warning" : "normal"}
            label={activeCount > 0 ? `${activeCount} active` : "0 active"}
            compact
          />
          {onResolveAllClick && activeCount > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={resolvingAll}
              onClick={onResolveAllClick}
            >
              <CheckCircle2 size={14} />
              {resolvingAll ? "Resolving..." : "Resolve all"}
            </button>
          )}
          {onViewAll && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onViewAll}>
              View all
            </button>
          )}
        </div>
      </div>

      {!compactHeader && (
        <div className="table-toolbar">
          <div className="table-search">
            <Search size={14} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search alert ID, metric, or message..."
              aria-label="Search alerts"
            />
          </div>
          <div className="table-filters">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              aria-label="Filter by severity"
            >
              <option value="all">All severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="resolved">Resolved</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <ShieldCheck size={24} />
          </div>
          <strong>
            {alerts.length === 0 ? "No alerts recorded" : "No alerts match the current filters"}
          </strong>
          <p>
            {alerts.length === 0
              ? "All monitored resources are currently operating within configured thresholds."
              : "Try clearing the search query or selecting a different severity or status filter."}
          </p>
          {alerts.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearch("");
                setSeverityFilter("all");
                setStatusFilter("all");
              }}
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Alert Type</th>
                <th>Metric</th>
                <th>Current Value</th>
                <th>Threshold</th>
                <th>Severity</th>
                <th>Date and Time</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className="mono muted-cell">#{a.id}</td>
                  <td>{a.alertType}</td>
                  <td>
                    <span className="metric-pill">{a.metric || "—"}</span>
                  </td>
                  <td className="tabular font-semibold">{Number(a.value).toFixed(1)}%</td>
                  <td className="tabular muted-cell">{Number(a.threshold).toFixed(1)}%</td>
                  <td>
                    <StatusBadge status={a.severity} compact />
                  </td>
                  <td className="nowrap muted-cell">{fmtDateTime(a.timestamp)}</td>
                  <td>
                    <StatusBadge
                      status={a.resolved ? "resolved" : "active"}
                      label={a.resolved ? "Resolved" : "Active"}
                      compact
                    />
                  </td>
                  <td className="text-right">
                    {!a.resolved ? (
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-xs"
                        disabled={resolvingId === a.id || resolvingAll}
                        onClick={() => onResolveClick?.(a)}
                      >
                        {resolvingId === a.id ? "Resolving..." : "Resolve"}
                      </button>
                    ) : (
                      <span className="muted-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}
