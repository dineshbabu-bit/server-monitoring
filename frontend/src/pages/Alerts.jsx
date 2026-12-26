import { AlertTriangle, Bell, CheckCircle2, ShieldAlert } from "lucide-react";
import AlertsTable from "../components/AlertsTable";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { getAlertSeverity } from "../utils/format";

export default function Alerts({
  alerts = [],
  loading = false,
  onResolveClick,
  onResolveAllClick,
  resolvingId,
  resolvingAll
}) {
  if (loading) return <LoadingSkeleton type="table" />;

  const active = alerts.filter((a) => !a.resolved);
  const resolved = alerts.filter((a) => a.resolved);
  const critical = active.filter((a) => getAlertSeverity(a) === "critical");

  return (
    <div className="page-stack">
      <section className="metric-grid-4">
        <article className="panel kpi-mini">
          <span className="kpi-icon icon-blue"><Bell size={18} /></span>
          <div>
            <span>Total alerts</span>
            <strong className="tabular">{alerts.length}</strong>
          </div>
        </article>
        <article className="panel kpi-mini">
          <span className="kpi-icon icon-amber"><AlertTriangle size={18} /></span>
          <div>
            <span>Active alerts</span>
            <strong className="tabular">{active.length}</strong>
          </div>
        </article>
        <article className="panel kpi-mini">
          <span className="kpi-icon icon-red"><ShieldAlert size={18} /></span>
          <div>
            <span>Critical severity</span>
            <strong className="tabular">{critical.length}</strong>
          </div>
        </article>
        <article className="panel kpi-mini">
          <span className="kpi-icon icon-emerald"><CheckCircle2 size={18} /></span>
          <div>
            <span>Resolved alerts</span>
            <strong className="tabular">{resolved.length}</strong>
          </div>
        </article>
      </section>

      <AlertsTable
        alerts={alerts}
        title="Alert management"
        subtitle="Showing up to 50 most recent threshold events stored in MySQL"
        onResolveClick={onResolveClick}
        onResolveAllClick={onResolveAllClick}
        resolvingId={resolvingId}
        resolvingAll={resolvingAll}
      />
    </div>
  );
}
