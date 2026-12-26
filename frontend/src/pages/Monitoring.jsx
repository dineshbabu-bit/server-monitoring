import { Cpu, HardDrive, MemoryStick, Server } from "lucide-react";
import MetricCard from "../components/MetricCard";
import ServerInfo from "../components/ServerInfo";
import StatusBadge from "../components/StatusBadge";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { computeTrend, fmt, fmtGb, fmtDateTime, getResourceStatus } from "../utils/format";

export default function Monitoring({
  metrics = {},
  thresholds = {},
  summary = {},
  intervalSeconds = 10,
  history = [],
  connected = true,
  loading = false
}) {
  if (loading) return <LoadingSkeleton type="overview" />;

  const disks = Array.isArray(metrics.disks) ? metrics.disks : [];

  return (
    <div className="page-stack">
      <section className="metric-grid-3">
        <MetricCard
          title="CPU Utilization"
          value={metrics.cpuUsage}
          icon={Cpu}
          accent="blue"
          status={getResourceStatus(metrics.cpuUsage, thresholds.cpu)}
          trend={computeTrend(history, "cpu")}
          detail={metrics.cpuModel || "System processor"}
          secondaryDetail={
            metrics.cpuSpeed ? `${metrics.cpuSpeed} GHz · Threshold ${thresholds.cpu ?? "—"}%` : `Threshold ${thresholds.cpu ?? "—"}%`
          }
        />
        <MetricCard
          title="Memory Utilization"
          value={metrics.memoryUsage}
          icon={MemoryStick}
          accent="violet"
          status={getResourceStatus(metrics.memoryUsage, thresholds.memory)}
          trend={computeTrend(history, "memory")}
          detail={`${fmtGb(metrics.memoryUsedGb)} used of ${fmtGb(metrics.memoryTotalGb)}`}
          secondaryDetail={`Free: ${fmtGb(metrics.memoryAvailableGb)} · Threshold ${thresholds.memory ?? "—"}%`}
        />
        <MetricCard
          title="Primary Disk Utilization"
          value={metrics.diskUsage}
          icon={HardDrive}
          accent="amber"
          status={getResourceStatus(metrics.diskUsage, thresholds.disk)}
          trend={computeTrend(history, "disk")}
          detail={`${fmtGb(metrics.diskUsedGb)} used of ${fmtGb(metrics.diskTotalGb)}`}
          secondaryDetail={`Mount: ${metrics.diskMount || "—"} · Threshold ${thresholds.disk ?? "—"}%`}
        />
      </section>

      <section className="dashboard-grid-equal">
        <ServerInfo
          metrics={metrics}
          connected={connected}
          title="Host specifications"
          subtitle="Live system metadata collected by the Node.js agent"
        />

        <article className="panel">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <span className="panel-icon"><Server size={16} /></span>
              <div>
                <h3>Collector & threshold policy</h3>
                <p className="panel-sub">Active backend environment configuration</p>
              </div>
            </div>
            <StatusBadge status={connected ? "online" : "offline"} compact />
          </div>

          <div className="info-grid">
            <div className="info-cell">
              <span className="info-label">Sampling Interval</span>
              <div className="info-value tabular">Every {intervalSeconds}s</div>
            </div>
            <div className="info-cell">
              <span className="info-label">Samples Stored</span>
              <div className="info-value tabular">{summary.samples ?? 0}</div>
            </div>
            <div className="info-cell">
              <span className="info-label">CPU Alert Threshold</span>
              <div className="info-value tabular">{thresholds.cpu != null ? `${thresholds.cpu}%` : "—"}</div>
            </div>
            <div className="info-cell">
              <span className="info-label">Memory Alert Threshold</span>
              <div className="info-value tabular">{thresholds.memory != null ? `${thresholds.memory}%` : "—"}</div>
            </div>
            <div className="info-cell">
              <span className="info-label">Disk Alert Threshold</span>
              <div className="info-value tabular">{thresholds.disk != null ? `${thresholds.disk}%` : "—"}</div>
            </div>
            <div className="info-cell">
              <span className="info-label">Last Stored Sample</span>
              <div className="info-value">{summary.lastSample ? fmtDateTime(summary.lastSample) : "—"}</div>
            </div>
          </div>
        </article>
      </section>

      <article className="panel">
        <div className="panel-header">
          <div>
            <h3>Mounted storage volumes</h3>
            <p className="panel-sub">Filesystems detected on the monitored machine</p>
          </div>
          <span className="muted-sm">{disks.length} volume{disks.length === 1 ? "" : "s"}</span>
        </div>

        {disks.length === 0 ? (
          <div className="empty-state">
            <strong>No filesystem details available</strong>
            <p>Waiting for the backend collector to report storage volume data.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mount</th>
                  <th>Filesystem</th>
                  <th>Type</th>
                  <th>Used</th>
                  <th>Available</th>
                  <th>Total</th>
                  <th>Utilization</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {disks.map((d) => {
                  const status = getResourceStatus(d.use, thresholds.disk);
                  return (
                    <tr key={`${d.mount}-${d.fs}`}>
                      <td className="font-semibold mono">{d.mount}</td>
                      <td className="muted-cell mono">{d.fs || "—"}</td>
                      <td>{d.type || "—"}</td>
                      <td className="tabular">{fmtGb(d.usedGb)}</td>
                      <td className="tabular">{fmtGb(d.availableGb)}</td>
                      <td className="tabular">{fmtGb(d.totalGb)}</td>
                      <td>
                        <div className="inline-bar-wrap">
                          <div className="metric-progress sm">
                            <div
                              className={`metric-progress-fill fill-${status === "critical" ? "critical" : status === "warning" ? "warning" : "amber"}`}
                              style={{ width: `${Math.min(100, Math.max(0, d.use))}%` }}
                            />
                          </div>
                          <span className="tabular font-semibold">{fmt(d.use)}%</span>
                        </div>
                      </td>
                      <td><StatusBadge status={status} compact /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </div>
  );
}
