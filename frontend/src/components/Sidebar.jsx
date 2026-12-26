import {
  Activity,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Cloud,
  History,
  LayoutDashboard,
  Server,
  Settings,
  X
} from "lucide-react";

export const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, section: "Monitor" },
  { id: "monitoring", label: "Server Monitoring", icon: Server, section: "Monitor" },
  { id: "analytics", label: "Performance Analytics", icon: BarChart3, section: "Monitor" },
  { id: "alerts", label: "Alert Management", icon: Bell, section: "Operations" },
  { id: "history", label: "Monitoring History", icon: History, section: "Operations" },
  { id: "settings", label: "Settings", icon: Settings, section: "System" }
];

export default function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  activeAlertsCount = 0,
  connected = true,
  hostname
}) {
  const sections = ["Monitor", "Operations", "System"];

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-header">
          <button
            type="button"
            className="brand-btn"
            onClick={() => {
              onNavigate("overview");
              onCloseMobile?.();
            }}
            title="CloudWatch Pro"
          >
            <span className="brand-logo">
              <Cloud size={19} strokeWidth={2.2} />
            </span>
            {!collapsed && (
              <span className="brand-text">
                CloudWatch <span className="brand-accent">Pro</span>
              </span>
            )}
          </button>
          <button
            type="button"
            className="mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {sections.map((section) => (
            <div key={section} className="nav-group">
              {!collapsed && <div className="nav-section-label">{section}</div>}
              {NAV_ITEMS.filter((item) => item.section === section).map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-link ${isActive ? "active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    onClick={() => {
                      onNavigate(item.id);
                      onCloseMobile?.();
                    }}
                  >
                    <Icon size={18} strokeWidth={1.9} className="nav-icon" />
                    {!collapsed && <span className="nav-label">{item.label}</span>}
                    {item.id === "alerts" && activeAlertsCount > 0 && (
                      <span className={`nav-badge ${collapsed ? "dot" : ""}`}>
                        {collapsed ? "" : activeAlertsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sys-status-box" title={connected ? "Monitoring API connected" : "API disconnected"}>
            <span className={`status-dot ${connected ? "online" : "offline"}`} />
            {!collapsed && (
              <div className="sys-status-copy">
                <strong>{connected ? "System Online" : "Connection Lost"}</strong>
                <small>{hostname || "Local host agent"}</small>
              </div>
            )}
          </div>

          <div className="sidebar-profile" title="System Administrator">
            <div className="avatar-sm">SA</div>
            {!collapsed && (
              <div className="profile-copy">
                <strong>System Admin</strong>
                <small>Local Workspace</small>
              </div>
            )}
          </div>

          <button
            type="button"
            className="collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && <span>Collapse sidebar</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
