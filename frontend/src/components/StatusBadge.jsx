import { CheckCircle2, AlertTriangle, XCircle, Circle } from "lucide-react";

const CONFIG = {
  normal: { label: "Normal", icon: CheckCircle2 },
  online: { label: "Online", icon: CheckCircle2 },
  resolved: { label: "Resolved", icon: CheckCircle2 },
  warning: { label: "Warning", icon: AlertTriangle },
  critical: { label: "Critical", icon: XCircle },
  active: { label: "Active", icon: AlertTriangle },
  offline: { label: "Offline", icon: XCircle }
};

export default function StatusBadge({ status = "normal", label, compact = false }) {
  const key = String(status).toLowerCase();
  const cfg = CONFIG[key] || { label: status, icon: Circle };
  const Icon = cfg.icon;
  return (
    <span className={`status-badge status-${key} ${compact ? "compact" : ""}`}>
      <Icon size={12} strokeWidth={2.2} />
      <span>{label || cfg.label}</span>
    </span>
  );
}
