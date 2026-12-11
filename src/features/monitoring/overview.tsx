import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Server,
  ServerOff,
  Bell,
  CircleAlert,
  CheckCircle2,
  XCircle,
  Radio,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { isActive } from "./api";
import {
  useMonitoring,
  PageHeading,
  Badge,
  Tip,
  protocolDescriptions,
  MetricChart,
  TrafficLegend,
  RangeSelector,
  Footer,
  timeLabel,
} from "./shared";
export function OverviewScreen() {
  const { devices, alarms, metrics } = useMonitoring();
  const [hours, setHours] = useState(24);
  const active = alarms.filter(isActive);
  const up = devices.filter((d) => d.status === "Up").length;
  const critical = active.filter((a) => a.severity === "Critical").length;
  const stats = [
    {
      label: "Devices up",
      value: up,
      note: `of ${devices.length} monitored devices`,
      icon: Server,
      tone: "text-success",
    },
    {
      label: "Devices down",
      value: devices.length - up,
      note: "requires attention",
      icon: ServerOff,
      tone: "text-critical",
    },
    {
      label: "Active alarms",
      value: active.length,
      note: "raised, acknowledged or escalated",
      icon: Bell,
      tone: "text-foreground",
    },
    {
      label: "Critical alarms",
      value: critical,
      note: "highest severity · active",
      icon: CircleAlert,
      tone: "text-critical",
    },
  ];
  return (
    <main className="content">
      <PageHeading
        title="Network overview"
        description="Campus network health, active alarms, and interface traffic."
      >
        <span className="hidden items-center gap-1.5 text-[11px] text-muted-foreground xl:flex">
          <span className="status-dot text-success" />
          Live monitoring
        </span>
      </PageHeading>
      <section className="summary-grid" aria-label="Network summary">
        {stats.map((stat) => (
          <div className="summary-item" key={stat.label}>
            <div className="summary-label">
              <span>{stat.label}</span>
              <stat.icon size={16} strokeWidth={1.5} />
            </div>
            <div className={`summary-value ${stat.tone}`}>
              {stat.value.toString().padStart(2, "0")}
            </div>
            <div className="summary-note">{stat.note}</div>
          </div>
        ))}
      </section>
      <section className="protocol-strip" aria-label="Protocol health">
        {devices.map((device) => (
          <div className="protocol-item" key={device.id}>
            <div>
              <Tip text={protocolDescriptions[device.protocol]}>
                <span className="protocol-name">
                  <Radio size={16} strokeWidth={1.5} />
                  {device.protocol}
                </span>
              </Tip>
              <div className="protocol-sub">
                {device.protocol === "SNMP"
                  ? "Device polling"
                  : device.protocol === "NETCONF"
                    ? "Configuration sessions"
                    : "HTTP service checks"}
              </div>
            </div>
            <Link to="/devices" search={{ device: device.id }} title={`View ${device.label}`}>
              <span
                className={`flex items-center gap-1.5 text-[11px] font-medium ${device.status === "Up" ? "text-success" : "text-critical"}`}
              >
                {device.status === "Up" ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                {device.status}
              </span>
            </Link>
          </div>
        ))}
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div className="title-group">
            <h2>Recent alarms</h2>
            <span className="count-label">Latest 5</span>
          </div>
          <Button variant="link" size="sm" asChild>
            <Link to="/alarms">
              View all alarms
              <ArrowRight size={13} />
            </Link>
          </Button>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Severity</th>
                <th>Device</th>
                <th>Alarm message</th>
                <th>State</th>
                <th>Last event</th>
              </tr>
            </thead>
            <tbody>
              {alarms.slice(0, 5).map((alarm) => (
                <tr key={alarm.id}>
                  <td>
                    <Badge label={alarm.severity} />
                  </td>
                  <td>
                    <Button variant="link" className="table-link" asChild>
                      <Link to="/devices" search={{ device: alarm.nodeId }}>
                        {alarm.nodeLabel}
                      </Link>
                    </Button>
                  </td>
                  <td className="message-cell">
                    <Button variant="link" className="table-link" asChild>
                      <Link to="/alarms" search={{ alarm: alarm.id }}>
                        {alarm.logMessage}
                      </Link>
                    </Button>
                  </td>
                  <td>
                    <Badge label={alarm.status} state />
                  </td>
                  <td className="text-muted-foreground">{timeLabel(alarm.lastEventTime)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-foot">
          <span>
            {active.length} active alarms across {devices.length} devices
          </span>
          <span>Source: OpenNMS · mock</span>
        </div>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Interface traffic</h2>
            <div className="panel-subtitle">campus-router-01 · eth0 · Mbps</div>
          </div>
          <div className="flex items-center gap-6">
            <TrafficLegend />
            <RangeSelector value={hours} onChange={setHours} />
          </div>
        </div>
        <MetricChart data={metrics} hours={hours} />
        <div className="table-foot">
          <span>10-minute samples · Last {hours} hours</span>
          <span>Source: Prometheus · mock</span>
        </div>
      </section>
      <Footer />
    </main>
  );
}
