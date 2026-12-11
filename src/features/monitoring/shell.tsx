import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Server,
  Bell,
  Activity,
  Info,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  CircleHelp,
  ArrowUpRight,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { monitoringOptions, timeLabel } from "./shared";
import { isActive } from "./api";
const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/devices", label: "Devices", icon: Server },
  { to: "/alarms", label: "Alarms", icon: Bell },
  { to: "/metrics", label: "Metrics", icon: Activity },
  { to: "/about", label: "About", icon: Info },
] as const;
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const current = navigation.find((n) => n.to === path)?.label ?? "Overview";
  const { data, dataUpdatedAt } = useQuery(monitoringOptions);
  const active = data?.alarms.filter(isActive).length ?? 0;
  return (
    <div className="app-shell">
      <aside className={`sidebar${collapsed ? " collapsed" : ""}`} aria-label="Main navigation">
        <Link to="/" className="brand" aria-label="Smart Campus overview">
          <span className="brand-symbol">
            <Network size={22} strokeWidth={1.6} />
          </span>
          <span className="brand-copy">
            <span className="brand-name">Smart Campus</span>
            <div className="brand-subtitle">NETWORK MONITOR</div>
          </span>
        </Link>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="nav-items">
          {navigation.map((item) => (
            <Link
              to={item.to}
              key={item.to}
              className={`nav-item${path === item.to ? " active" : ""}`}
              aria-current={path === item.to ? "page" : undefined}
              title={item.label}
            >
              <item.icon size={18} strokeWidth={1.6} />
              <span className="nav-label">{item.label}</span>
              {item.to === "/alarms" && active > 0 && <span className="nav-count">{active}</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="stack-status">
            <strong className="flex items-center gap-2">
              <span className="status-dot" />
              Demo environment
            </strong>
            <div>OpenNMS · Prometheus · Grafana</div>
            <div>Local mock data</div>
          </div>
          <div className="user-profile">
            <span className="user-avatar">AD</span>
            <div className="profile-copy">
              <div className="font-medium">Campus administrator</div>
              <div className="mt-1 text-[10px] text-nav-muted">IT operations</div>
            </div>
          </div>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((c) => !c)}
            >
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </Button>
            <span>Campus network</span>
            <ChevronRight size={12} />
            <strong>{current}</strong>
          </div>
          <div className="topbar-right">
            <span className="sync-label text-[11px] text-muted-foreground">
              Last synced {timeLabel(dataUpdatedAt || Date.now())}
            </span>
            <span className="demo-label">MOCK DATA</span>
            <Button variant="ghost" size="icon" asChild>
              <Link
                to="/alarms"
                aria-label={`View alarms, ${active} active`}
                title="View active alarms"
              >
                <Bell size={17} />
              </Link>
            </Button>
            <span className="h-5 border-l border-border" />
            <Button variant="ghost" size="icon" asChild>
              <Link to="/about" aria-label="About this project" title="About this project">
                <CircleHelp size={17} />
              </Link>
            </Button>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
