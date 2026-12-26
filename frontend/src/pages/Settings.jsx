import { useState } from "react";
import { Activity, CheckCircle2, Moon, RefreshCw, Server, Sun } from "lucide-react";
import api from "../api";
import StatusBadge from "../components/StatusBadge";

export default function Settings({
  theme,
  onToggleTheme,
  autoRefresh,
  onToggleAutoRefresh,
  refreshIntervalSec,
  onRefreshIntervalChange,
  thresholds = {},
  backendIntervalSeconds = 10,
  connected = true,
  onNotify
}) {
  const [testing, setTesting] = useState(false);
  const [healthResult, setHealthResult] = useState(null);

  async function testHealth() {
    setTesting(true);
    try {
      const start = performance.now();
      const res = await api.get("/health");
      const latency = Math.round(performance.now() - start);
      setHealthResult({ ok: true, status: res.data?.status || "ok", service: res.data?.service || "api", latency });
      onNotify?.({ type: "success", title: "API Healthy", message: `Backend responded in ${latency} ms.` });
    } catch {
      setHealthResult({ ok: false });
      onNotify?.({ type: "error", title: "API Unreachable", message: "Could not reach http://localhost:5000/api/health." });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="page-stack">
      <section className="dashboard-grid-equal">
        <article className="panel">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <span className="panel-icon">{theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}</span>
              <div>
                <h3>Appearance & display</h3>
                <p className="panel-sub">Saved locally in your browser</p>
              </div>
            </div>
          </div>

          <div className="settings-list">
            <div className="settings-row">
              <div>
                <strong>Dashboard theme</strong>
                <p>Switch between light and dark interface modes.</p>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleTheme}>
                {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
              </button>
            </div>

            <div className="settings-row">
              <div>
                <strong>Automatic dashboard refresh</strong>
                <p>Periodically fetch fresh metrics, charts, and alerts.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoRefresh}
                className={`toggle-switch ${autoRefresh ? "on" : ""}`}
                onClick={onToggleAutoRefresh}
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="settings-row">
              <div>
                <strong>Refresh interval</strong>
                <p>How often the dashboard polls the backend API.</p>
              </div>
              <select
                value={refreshIntervalSec}
                disabled={!autoRefresh}
                onChange={(e) => onRefreshIntervalChange(Number(e.target.value))}
                aria-label="Dashboard refresh interval"
              >
                <option value={5}>Every 5 seconds</option>
                <option value={10}>Every 10 seconds</option>
                <option value={30}>Every 30 seconds</option>
                <option value={60}>Every 60 seconds</option>
              </select>
            </div>
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <span className="panel-icon"><Server size={16} /></span>
              <div>
                <h3>Backend connection & health</h3>
                <p className="panel-sub">Verify live Node.js API connectivity</p>
              </div>
            </div>
            <StatusBadge status={connected ? "online" : "offline"} compact />
          </div>

          <div className="settings-list">
            <div className="settings-row">
              <div>
                <strong>API base URL</strong>
                <p className="mono">{api.defaults.baseURL}</p>
              </div>
              <button type="button" className="btn btn-primary btn-sm" disabled={testing} onClick={testHealth}>
                <RefreshCw size={14} className={testing ? "spin" : ""} />
                {testing ? "Testing..." : "Test Connection"}
              </button>
            </div>

            {healthResult && (
              <div className={`health-box ${healthResult.ok ? "ok" : "err"}`}>
                {healthResult.ok ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>
                      <strong>{healthResult.service}</strong> returned status <code>{healthResult.status}</code> in{" "}
                      <strong>{healthResult.latency} ms</strong>.
                    </span>
                  </>
                ) : (
                  <>
                    <Activity size={16} />
                    <span>Health check failed. Verify the backend server and MySQL are running.</span>
                  </>
                )}
              </div>
            )}

            <div className="settings-row">
              <div>
                <strong>Backend sampling interval</strong>
                <p>Configured by MONITOR_INTERVAL_SECONDS in backend/.env</p>
              </div>
              <span className="metric-pill tabular">{backendIntervalSeconds}s</span>
            </div>
          </div>
        </article>
      </section>

      <article className="panel">
        <div className="panel-header">
          <div>
            <h3>Configured alert thresholds</h3>
            <p className="panel-sub">
              Read directly from backend environment variables. Edit <code>backend/.env</code> and restart the backend to update these values.
            </p>
          </div>
        </div>
        <div className="metric-grid-3" style={{ marginTop: 14 }}>
          <div className="threshold-box">
            <span>CPU_THRESHOLD</span>
            <strong className="tabular">{thresholds.cpu != null ? `${thresholds.cpu}%` : "—"}</strong>
          </div>
          <div className="threshold-box">
            <span>MEMORY_THRESHOLD</span>
            <strong className="tabular">{thresholds.memory != null ? `${thresholds.memory}%` : "—"}</strong>
          </div>
          <div className="threshold-box">
            <span>DISK_THRESHOLD</span>
            <strong className="tabular">{thresholds.disk != null ? `${thresholds.disk}%` : "—"}</strong>
          </div>
        </div>
      </article>
    </div>
  );
}
