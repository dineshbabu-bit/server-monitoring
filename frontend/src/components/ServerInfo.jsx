import { Server } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { fmtGb, fmtUptime } from "../utils/format";

export default function ServerInfo({ metrics = {}, connected = true, title = "Server information", subtitle = "Monitored host hardware and OS specifications" }) {
  const osLabel = [metrics.osDistro, metrics.osRelease].filter(Boolean).join(" ").trim() || metrics.platform || "—";
  const cpuDetail = metrics.cpuModel
    ? `${metrics.cpuModel}${metrics.cpuCores ? ` (${metrics.cpuCores} threads)` : ""}`
    : "—";

  const items = [
    { label: "Hostname", value: metrics.hostname || "—" },
    { label: "Operating System", value: osLabel },
    { label: "Platform", value: metrics.platform || "—" },
    { label: "Architecture", value: metrics.arch || "—" },
    { label: "CPU Information", value: cpuDetail },
    { label: "Total RAM", value: metrics.memoryTotalGb != null ? fmtGb(metrics.memoryTotalGb) : "—" },
    { label: "Server Uptime", value: fmtUptime(metrics.uptimeSeconds) },
    { label: "Monitoring Status", value: <StatusBadge status={connected ? "online" : "offline"} label={connected ? "Active" : "Offline"} compact /> }
  ];

  return (
    <article className="panel server-info-panel">
      <div className="panel-header">
        <div className="panel-title-wrap">
          <span className="panel-icon"><Server size={16} /></span>
          <div>
            <h3>{title}</h3>
            <p className="panel-sub">{subtitle}</p>
          </div>
        </div>
        <StatusBadge status={connected ? "online" : "offline"} compact />
      </div>

      <div className="info-grid">
        {items.map((item) => (
          <div className="info-cell" key={item.label}>
            <span className="info-label">{item.label}</span>
            <div className="info-value">{item.value}</div>
          </div>
        ))}
      </div>
    </article>
  );
}
