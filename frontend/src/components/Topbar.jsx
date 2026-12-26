import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock3,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Settings,
  Sun,
  X
} from "lucide-react";
import { NAV_ITEMS } from "./Sidebar";
import { fmtDateTime, fmtTime } from "../utils/format";

export default function Topbar({
  pageTitle,
  breadcrumb,
  searchQuery,
  onSearchChange,
  onNavigate,
  onOpenMobileMenu,
  connected,
  lastUpdated,
  refreshing,
  onRefresh,
  theme,
  onToggleTheme,
  alerts = [],
  onRequestResolve
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  const activeAlerts = alerts.filter((a) => !a.resolved);

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const q = searchQuery.trim().toLowerCase();
  const matchedPages = q
    ? NAV_ITEMS.filter((item) => item.label.toLowerCase().includes(q))
    : [];
  const matchedAlerts = q
    ? alerts.filter((a) =>
        `${a.metric || ""} ${a.message || ""} #${a.id}`.toLowerCase().includes(q)
      ).slice(0, 5)
    : [];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div className="topbar-heading">
          <div className="breadcrumb">
            <span>CloudWatch Pro</span>
            <span className="sep">/</span>
            <strong>{breadcrumb}</strong>
          </div>
          <h1>{pageTitle}</h1>
        </div>
      </div>

      <div className="topbar-search" ref={searchRef}>
        <Search size={15} className="search-icon" />
        <input
          type="text"
          value={searchQuery}
          placeholder="Search pages, metrics, alerts..."
          aria-label="Global search"
          onFocus={() => setSearchOpen(true)}
          onChange={(e) => {
            onSearchChange(e.target.value);
            setSearchOpen(true);
          }}
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
        {searchOpen && q && (
          <div className="dropdown search-dropdown" role="listbox" aria-label="Search results">
            {matchedPages.length === 0 && matchedAlerts.length === 0 ? (
              <div className="dropdown-empty">No matching pages or alerts found.</div>
            ) : (
              <>
                {matchedPages.length > 0 && (
                  <div className="dropdown-section">
                    <div className="dropdown-label">Pages</div>
                    {matchedPages.map((p) => {
                      const Icon = p.icon;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className="dropdown-item"
                          onClick={() => {
                            onNavigate(p.id);
                            setSearchOpen(false);
                            onSearchChange("");
                          }}
                        >
                          <Icon size={15} />
                          <span>{p.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {matchedAlerts.length > 0 && (
                  <div className="dropdown-section">
                    <div className="dropdown-label">Alerts</div>
                    {matchedAlerts.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        className="dropdown-item"
                        onClick={() => {
                          onNavigate("alerts");
                          setSearchOpen(false);
                        }}
                      >
                        <AlertTriangle size={15} className={a.resolved ? "text-success" : "text-warning"} />
                        <div className="dropdown-item-copy">
                          <strong>{a.message}</strong>
                          <small>#{a.id} · {a.metric}</small>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div className="topbar-right">
        <div className={`live-indicator ${connected ? "online" : "offline"}`} title="Live API connection status">
          <span className="pulse-dot" />
          <span>{connected ? "Live" : "Offline"}</span>
        </div>

        <div className="last-updated" title="Last successful data refresh">
          <Clock3 size={14} />
          <span>{lastUpdated ? fmtTime(lastUpdated) : "—"}</span>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm refresh-action"
          disabled={refreshing}
          onClick={onRefresh}
          title="Refresh monitoring data"
        >
          <RefreshCw size={14} className={refreshing ? "spin" : ""} />
          <span className="btn-text">{refreshing ? "Refreshing..." : "Refresh"}</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <div className="dropdown-wrap" ref={notifRef}>
          <button
            type="button"
            className="icon-btn notif-btn"
            aria-label="Notifications"
            aria-expanded={notifOpen}
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
          >
            <Bell size={17} />
            {activeAlerts.length > 0 && (
              <span className="notif-count">{activeAlerts.length > 9 ? "9+" : activeAlerts.length}</span>
            )}
          </button>

          {notifOpen && (
            <div className="dropdown notif-dropdown">
              <div className="dropdown-head">
                <strong>Notifications</strong>
                <span className="muted-sm">{activeAlerts.length} active</span>
              </div>
              {activeAlerts.length === 0 ? (
                <div className="dropdown-empty">
                  <CheckCircle2 size={20} className="text-success" />
                  <span>All systems are operating normally.</span>
                </div>
              ) : (
                <div className="notif-list">
                  {activeAlerts.slice(0, 6).map((a) => (
                    <div className="notif-item" key={a.id}>
                      <AlertTriangle size={15} className="text-warning" />
                      <div className="dropdown-item-copy">
                        <strong>{a.message}</strong>
                        <small>{fmtDateTime(a.timestamp)}</small>
                      </div>
                      <button
                        type="button"
                        className="mini-link"
                        onClick={() => {
                          setNotifOpen(false);
                          onRequestResolve?.(a);
                        }}
                      >
                        Resolve
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <button
                type="button"
                className="dropdown-footer-btn"
                onClick={() => {
                  setNotifOpen(false);
                  onNavigate("alerts");
                }}
              >
                Open Alert Management
              </button>
            </div>
          )}
        </div>

        <div className="dropdown-wrap" ref={profileRef}>
          <button
            type="button"
            className="avatar-btn"
            aria-label="User menu"
            aria-expanded={profileOpen}
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
          >
            SA
          </button>
          {profileOpen && (
            <div className="dropdown profile-dropdown">
              <div className="profile-dropdown-head">
                <strong>System Admin</strong>
                <small>Local Monitoring Operator</small>
              </div>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate("monitoring");
                }}
              >
                <Clock3 size={15} />
                <span>Server Monitoring</span>
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setProfileOpen(false);
                  onNavigate("settings");
                }}
              >
                <Settings size={15} />
                <span>Settings</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
