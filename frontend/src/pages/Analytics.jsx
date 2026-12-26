import PerformanceChart from "../components/PerformanceChart";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { computeStats, fmt } from "../utils/format";

function StatSummaryCard({ label, stats, accent }) {
  return (
    <article className={`panel stat-summary accent-${accent}`}>
      <div className="stat-summary-head">
        <span className="stat-dot" />
        <strong>{label}</strong>
      </div>
      <div className="stat-summary-grid">
        <div>
          <span>Current</span>
          <strong className="tabular">{stats.current != null ? `${fmt(stats.current)}%` : "—"}</strong>
        </div>
        <div>
          <span>Average</span>
          <strong className="tabular">{stats.avg != null ? `${fmt(stats.avg)}%` : "—"}</strong>
        </div>
        <div>
          <span>Peak</span>
          <strong className="tabular">{stats.max != null ? `${fmt(stats.max)}%` : "—"}</strong>
        </div>
        <div>
          <span>Min</span>
          <strong className="tabular">{stats.min != null ? `${fmt(stats.min)}%` : "—"}</strong>
        </div>
      </div>
    </article>
  );
}

export default function Analytics({
  history = [],
  range,
  onRangeChange,
  loading = false,
  chartLoading = false
}) {
  if (loading) return <LoadingSkeleton type="overview" />;

  const cpuStats = computeStats(history, "cpu");
  const memStats = computeStats(history, "memory");
  const diskStats = computeStats(history, "disk");

  return (
    <div className="page-stack">
      <section className="metric-grid-3">
        <StatSummaryCard label="CPU Utilization" stats={cpuStats} accent="blue" />
        <StatSummaryCard label="Memory Utilization" stats={memStats} accent="violet" />
        <StatSummaryCard label="Disk Utilization" stats={diskStats} accent="amber" />
      </section>

      <PerformanceChart
        title="Combined resource trend"
        subtitle="Real CPU, memory, and disk samples fetched directly from MySQL"
        data={history}
        range={range}
        onRangeChange={onRangeChange}
        loading={chartLoading}
        variant="line"
        height={300}
      />

      <section className="dashboard-grid-3">
        <PerformanceChart
          title="CPU trend"
          subtitle="Processor load over selected window"
          data={history}
          range={range}
          showRangeFilter={false}
          series={["cpu"]}
          variant="area"
          height={230}
          loading={chartLoading}
        />
        <PerformanceChart
          title="Memory trend"
          subtitle="RAM utilization over selected window"
          data={history}
          range={range}
          showRangeFilter={false}
          series={["memory"]}
          variant="area"
          height={230}
          loading={chartLoading}
        />
        <PerformanceChart
          title="Disk trend"
          subtitle="Primary disk usage over selected window"
          data={history}
          range={range}
          showRangeFilter={false}
          series={["disk"]}
          variant="area"
          height={230}
          loading={chartLoading}
        />
      </section>
    </div>
  );
}
