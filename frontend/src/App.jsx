import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Clock3 } from "lucide-react";
import api from "./api";
import Sidebar, { NAV_ITEMS } from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ConfirmDialog from "./components/ConfirmDialog";
import ToastContainer from "./components/ToastContainer";
import Dashboard from "./pages/Dashboard";
import Monitoring from "./pages/Monitoring";
import Analytics from "./pages/Analytics";
import Alerts from "./pages/Alerts";
import History from "./pages/History";
import Settings from "./pages/Settings";

const STORAGE_THEME = "cwp_theme";
const STORAGE_COLLAPSED = "cwp_sidebar_collapsed";
const STORAGE_AUTO_REFRESH = "cwp_auto_refresh";
const STORAGE_REFRESH_INTERVAL = "cwp_refresh_interval";

const PAGE_TITLES = {
  overview: { title: "Server Overview", breadcrumb: "Overview" },
  monitoring: { title: "Server Monitoring", breadcrumb: "Server Monitoring" },
  analytics: { title: "Performance Analytics", breadcrumb: "Analytics" },
  alerts: { title: "Alert Management", breadcrumb: "Alerts" },
  history: { title: "Monitoring History", breadcrumb: "History" },
  settings: { title: "Settings", breadcrumb: "Settings" }
};

export default function App() {
  const [activePage, setActivePage] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem(STORAGE_COLLAPSED) === "1");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE_THEME) || "light");
  const [autoRefresh, setAutoRefresh] = useState(() => localStorage.getItem(STORAGE_AUTO_REFRESH) !== "0");
  const [refreshIntervalSec, setRefreshIntervalSec] = useState(() => {
    const saved = Number(localStorage.getItem(STORAGE_REFRESH_INTERVAL));
    return [5, 10, 30, 60].includes(saved) ? saved : 10;
  });

  const [range, setRange] = useState("1h");
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState({ samples: 0, activeAlerts: 0, resolvedAlerts: 0, firstSample: null, lastSample: null });

  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [connected, setConnected] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const [confirmState, setConfirmState] = useState(null); // { mode: 'single' | 'all', alert? }
  const [resolvingId, setResolvingId] = useState(null);
  const [resolvingAll, setResolvingAll] = useState(false);

  const [toasts, setToasts] = useState([]);
  const toastSeq = useRef(0);
  const rangeRef = useRef(range);
  rangeRef.current = range;

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast) => {
    const id = ++toastSeq.current;
    setToasts((prev) => [...prev.slice(-3), { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_COLLAPSED, sidebarCollapsed ? "1" : "0");
  }, [sidebarCollapsed]);

  useEffect(() => {
    localStorage.setItem(STORAGE_AUTO_REFRESH, autoRefresh ? "1" : "0");
  }, [autoRefresh]);

  useEffect(() => {
    localStorage.setItem(STORAGE_REFRESH_INTERVAL, String(refreshIntervalSec));
  }, [refreshIntervalSec]);

  const loadAll = useCallback(async ({ manual = false, targetRange = rangeRef.current } = {}) => {
    if (manual) setRefreshing(true);
    try {
      const [c, h, a, s] = await Promise.all([
        api.get("/dashboard/current"),
        api.get(`/dashboard/history?range=${encodeURIComponent(targetRange)}&limit=300`),
        api.get("/dashboard/alerts?limit=50"),
        api.get("/dashboard/summary")
      ]);
      setCurrent(c.data);
      setHistory(Array.isArray(h.data) ? h.data : []);
      setAlerts(Array.isArray(a.data) ? a.data : []);
      setSummary(s.data || { samples: 0, activeAlerts: 0 });
      setLastUpdated(new Date());
      setConnected(true);
      setError("");
      if (manual) {
        addToast({ type: "success", title: "Refreshed", message: "Latest server metrics loaded." });
      }
    } catch {
      setConnected(false);
      setError("Cannot connect to backend API. Verify that MySQL and the Node.js server are running at http://localhost:5000.");
      if (manual) {
        addToast({ type: "error", title: "Connection failed", message: "Unable to reach the monitoring backend." });
      }
    } finally {
      setLoading(false);
      if (manual) setRefreshing(false);
    }
  }, [addToast]);

  const loadHistoryOnly = useCallback(async (targetRange) => {
    setChartLoading(true);
    try {
      const res = await api.get(`/dashboard/history?range=${encodeURIComponent(targetRange)}&limit=300`);
      setHistory(Array.isArray(res.data) ? res.data : []);
    } catch {
      addToast({ type: "error", title: "History error", message: "Could not load historical metrics for this range." });
    } finally {
      setChartLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => loadAll(), refreshIntervalSec * 1000);
    return () => clearInterval(id);
  }, [autoRefresh, refreshIntervalSec, loadAll]);

  const handleRangeChange = (nextRange) => {
    setRange(nextRange);
    loadHistoryOnly(nextRange);
  };

  const handleConfirmResolve = async () => {
    if (!confirmState) return;

    if (confirmState.mode === "single" && confirmState.alert) {
      const target = confirmState.alert;
      setResolvingId(target.id);
      try {
        await api.patch(`/alerts/${target.id}/resolve`);
        setConfirmState(null);
        await loadAll();
        addToast({ type: "success", title: "Alert resolved", message: `Alert #${target.id} (${target.metric}) marked as resolved.` });
      } catch {
        addToast({ type: "error", title: "Update failed", message: `Could not resolve alert #${target.id}.` });
      } finally {
        setResolvingId(null);
      }
      return;
    }

    if (confirmState.mode === "all") {
      const activeIds = alerts.filter((a) => !a.resolved).map((a) => a.id);
      if (!activeIds.length) {
        setConfirmState(null);
        return;
      }
      setResolvingAll(true);
      try {
        await Promise.all(activeIds.map((id) => api.patch(`/alerts/${id}/resolve`)));
        setConfirmState(null);
        await loadAll();
        addToast({ type: "success", title: "Alerts resolved", message: `${activeIds.length} active alert${activeIds.length === 1 ? "" : "s"} resolved.` });
      } catch {
        addToast({ type: "error", title: "Update failed", message: "Could not resolve all active alerts." });
      } finally {
        setResolvingAll(false);
      }
    }
  };

  const metrics = current?.metrics || {};
  const thresholds = current?.thresholds || {};
  const intervalSeconds = current?.intervalSeconds || 10;
  const activeAlertsCount = alerts.filter((a) => !a.resolved).length;
  const pageInfo = PAGE_TITLES[activePage] || { title: NAV_ITEMS[0].label, breadcrumb: NAV_ITEMS[0].label };

  return (
    <div className={`app-shell ${sidebarCollapsed ? "sidebar-is-collapsed" : ""}`}>
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        activeAlertsCount={activeAlertsCount}
        connected={connected}
        hostname={metrics.hostname}
      />

      <div className="main-area">
        <Topbar
          pageTitle={pageInfo.title}
          breadcrumb={pageInfo.breadcrumb}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigate={setActivePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          connected={connected}
          lastUpdated={lastUpdated}
          refreshing={refreshing}
          onRefresh={() => loadAll({ manual: true })}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          alerts={alerts}
          onRequestResolve={(alert) => setConfirmState({ mode: "single", alert })}
        />

        <main className="content-wrap">
          {error && (
            <div className="error-banner" role="alert">
              <AlertTriangle size={17} />
              <span>{error}</span>
              <button
                type="button"
                className="btn btn-secondary btn-xs"
                onClick={() => loadAll({ manual: true })}
              >
                Retry
              </button>
            </div>
          )}

          {activePage === "overview" && (
            <Dashboard
              metrics={metrics}
              thresholds={thresholds}
              history={history}
              chartLoading={chartLoading}
              range={range}
              onRangeChange={handleRangeChange}
              alerts={alerts}
              loading={loading}
              connected={connected}
              onResolveClick={(alert) => setConfirmState({ mode: "single", alert })}
              resolvingId={resolvingId}
              onNavigate={setActivePage}
            />
          )}

          {activePage === "monitoring" && (
            <Monitoring
              metrics={metrics}
              thresholds={thresholds}
              summary={summary}
              intervalSeconds={intervalSeconds}
              history={history}
              connected={connected}
              loading={loading}
            />
          )}

          {activePage === "analytics" && (
            <Analytics
              history={history}
              range={range}
              onRangeChange={handleRangeChange}
              loading={loading}
              chartLoading={chartLoading}
            />
          )}

          {activePage === "alerts" && (
            <Alerts
              alerts={alerts}
              loading={loading}
              onResolveClick={(alert) => setConfirmState({ mode: "single", alert })}
              onResolveAllClick={() => setConfirmState({ mode: "all" })}
              resolvingId={resolvingId}
              resolvingAll={resolvingAll}
            />
          )}

          {activePage === "history" && (
            <History
              history={history}
              summary={summary}
              thresholds={thresholds}
              range={range}
              onRangeChange={handleRangeChange}
              loading={loading}
              chartLoading={chartLoading}
            />
          )}

          {activePage === "settings" && (
            <Settings
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              autoRefresh={autoRefresh}
              onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
              refreshIntervalSec={refreshIntervalSec}
              onRefreshIntervalChange={setRefreshIntervalSec}
              thresholds={thresholds}
              backendIntervalSeconds={intervalSeconds}
              connected={connected}
              onNotify={addToast}
            />
          )}

          <footer className="app-footer">
            <span>
              <Clock3 size={13} />
              {lastUpdated ? `Last synced ${lastUpdated.toLocaleTimeString()}` : "Connecting to monitoring API…"}
              {autoRefresh ? ` · Auto-refresh every ${refreshIntervalSec}s` : " · Auto-refresh paused"}
            </span>
            <span>CloudWatch Pro · Local Infrastructure Monitor</span>
          </footer>
        </main>
      </div>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.mode === "all" ? "Resolve all active alerts?" : `Resolve alert #${confirmState?.alert?.id}?`}
        message={
          confirmState?.mode === "all"
            ? `This will mark all ${activeAlertsCount} active alert${activeAlertsCount === 1 ? "" : "s"} as resolved in MySQL. If a resource stays above its threshold, the next monitoring cycle will raise a new alert.`
            : `Mark "${confirmState?.alert?.message || ""}" as resolved? If ${confirmState?.alert?.metric || "the resource"} remains above ${confirmState?.alert?.threshold ?? "its"}%, a new alert will be triggered on the next poll.`
        }
        confirmLabel={confirmState?.mode === "all" ? "Resolve all" : "Mark resolved"}
        busy={Boolean(resolvingId || resolvingAll)}
        onConfirm={handleConfirmResolve}
        onCancel={() => setConfirmState(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
