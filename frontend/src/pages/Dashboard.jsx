import { Clock3, Cpu, HardDrive, MemoryStick } from "lucide-react";
import MetricCard from "../components/MetricCard";
import PerformanceChart from "../components/PerformanceChart";
import ServerInfo from "../components/ServerInfo";
import AlertsTable from "../components/AlertsTable";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { computeTrend, fmtGb, fmtUptime, getResourceStatus } from "../utils/format";

export default function Dashboard({
  metrics = {},
  thresholds = {},
  history = [],
  chartLoading = false,
  range,
  onRangeChange,
  alerts = [],
  loading = false,
  connected = true,
  onResolveClick,
  resolvingId,
  onNavigate
}) {
  if (loading) return <LoadingSkeleton type="overview" />;

  const osLabel = [metrics.osDistro, metrics.osRelease].filter(Boolean).join(" ").trim() || metrics.platform || "—";

  return (
    <div className="page-stack">
      <section className="metric-grid-4" aria-label="Primary metrics">
        <MetricCard
          title="CPU Usage"
          value={metrics.cpuUsage}
          icon={Cpu}
          accent="blue"
          status={getResourceStatus(metrics.cpuUsage, thresholds.cpu)}
          trend={computeTrend(history, "cpu")}
          detail={metrics.cpuCores ? `${metrics.cpuCores} logical cores` : "Processor load"}
          secondaryDetail={thresholds.cpu != null ? `Threshold ${thresholds.cpu}%` : null}
        />
        <MetricCard
          title="Memory Usage"
          value={metrics.memoryUsage}
          icon={MemoryStick}
          accent="violet"
          status={getResourceStatus(metrics.memoryUsage, thresholds.memory)}
          trend={computeTrend(history, "memory")}
          detail={metrics.memoryUsedGb != null ? `Used: ${fmtGb(metrics.memoryUsedGb)}` : "Used: —"}
          secondaryDetail={metrics.memoryTotalGb != null ? `Total: ${fmtGb(metrics.memoryTotalGb)}` : null}
        />
        <MetricCard
          title="Disk Usage"
          value={metrics.diskUsage}
          icon={HardDrive}
          accent="amber"
          status={getResourceStatus(metrics.diskUsage, thresholds.disk)}
          trend={computeTrend(history, "disk")}
          detail={metrics.diskUsedGb != null ? `Used: ${fmtGb(metrics.diskUsedGb)}` : "Used: —"}
          secondaryDetail={metrics.diskAvailableGb != null ? `Available: ${fmtGb(metrics.diskAvailableGb)}` : null}
        />
        <MetricCard
          title="System Uptime"
          textValue={fmtUptime(metrics.uptimeSeconds)}
          icon={Clock3}
          accent="emerald"
          status={connected ? "online" : "offline"}
          statusLabel={connected ? "Available" : "Offline"}
          showProgress={false}
          detail={metrics.hostname || "Local server"}
          secondaryDetail={osLabel}
        />
      </section>

      <section className="dashboard-grid-2">
        <PerformanceChart
          title="Performance monitoring"
          subtitle="Live CPU, memory, and disk utilization history from MySQL"
          data={history}
          range={range}
          onRangeChange={onRangeChange}
          loading={chartLoading}
          variant="area"
          height={290}
        />
        <ServerInfo metrics={metrics} connected={connected} />
      </section>

      <AlertsTable
        alerts={alerts}
        title="Recent alerts"
        subtitle="Filter, search, and resolve threshold alerts"
        maxRows={8}
        onResolveClick={onResolveClick}
        resolvingId={resolvingId}
        onViewAll={() => onNavigate("alerts")}
      />
    </div>
  );
}
