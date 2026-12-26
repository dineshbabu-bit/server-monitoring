export function MetricCardSkeleton() {
  return (
    <div className="metric-card skeleton-card" aria-hidden="true">
      <div className="sk-row-between">
        <div className="sk sk-line w-40" />
        <div className="sk sk-box" />
      </div>
      <div className="sk sk-value" />
      <div className="sk sk-bar" />
      <div className="sk-row-between">
        <div className="sk sk-line w-55" />
        <div className="sk sk-pill" />
      </div>
    </div>
  );
}

export function PanelSkeleton({ rows = 5, height = null }) {
  return (
    <div className="panel skeleton-card" aria-hidden="true">
      <div className="sk-row-between" style={{ marginBottom: 18 }}>
        <div>
          <div className="sk sk-line w-40" style={{ marginBottom: 8 }} />
          <div className="sk sk-line w-65" />
        </div>
        <div className="sk sk-pill" />
      </div>
      {height ? (
        <div className="sk" style={{ height, width: "100%", borderRadius: 10 }} />
      ) : (
        <div className="sk-stack">
          {Array.from({ length: rows }).map((_, i) => (
            <div className="sk sk-line-lg" key={i} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function LoadingSkeleton({ type = "overview" }) {
  if (type === "table") return <PanelSkeleton rows={6} />;
  if (type === "chart") return <PanelSkeleton height={280} />;
  return (
    <div className="skeleton-overview">
      <div className="metric-grid-4">
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
      </div>
      <div className="dashboard-grid-2">
        <PanelSkeleton height={260} />
        <PanelSkeleton rows={6} />
      </div>
      <PanelSkeleton rows={4} />
    </div>
  );
}
