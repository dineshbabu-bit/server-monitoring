export const fmt = (v, digits = 1) => {
  const n = Number(v);
  return Number.isFinite(n) ? n.toFixed(digits) : "0.0";
};

export const fmtGb = (v) => {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
  return `${Number(v).toFixed(1)} GB`;
};

export const fmtUptime = (seconds) => {
  const s = Number(seconds);
  if (!Number.isFinite(s) || s <= 0) return "—";
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

export const fmtTime = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
};

export const fmtShortTime = (value, includeDate = false) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  if (includeDate) {
    return d.toLocaleDateString([], { month: "short", day: "numeric" }) + " " +
      d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export const fmtDateTime = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
};

export function getResourceStatus(value, threshold) {
  const val = Number(value) || 0;
  const limit = Number(threshold);
  if (Number.isFinite(limit) && limit > 0) {
    if (val >= limit) return "critical";
    if (val >= limit - 15) return "warning";
    return "normal";
  }
  if (val >= 85) return "critical";
  if (val >= 70) return "warning";
  return "normal";
}

export function getAlertSeverity(alert) {
  if (alert.resolved) return "resolved";
  const val = Number(alert.value) || 0;
  const threshold = Number(alert.threshold) || 0;
  if (threshold > 0 && val >= threshold + 10) return "critical";
  if (val >= 90) return "critical";
  return "warning";
}

export function computeTrend(history, key) {
  if (!Array.isArray(history) || history.length < 2) return null;
  const latest = Number(history[history.length - 1]?.[key]);
  const prev = Number(history[history.length - 2]?.[key]);
  if (!Number.isFinite(latest) || !Number.isFinite(prev)) return null;
  const diff = Number((latest - prev).toFixed(1));
  return diff;
}

export function computeStats(rows, key) {
  const values = rows
    .map((r) => Number(r[key]))
    .filter((n) => Number.isFinite(n));
  if (!values.length) return { min: null, avg: null, max: null, current: null };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return {
    min: Number(min.toFixed(1)),
    avg: Number(avg.toFixed(1)),
    max: Number(max.toFixed(1)),
    current: Number(values[values.length - 1].toFixed(1))
  };
}
