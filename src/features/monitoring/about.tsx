import { Bell, Activity, PanelsTopLeft, Network, ArrowRight } from "lucide-react";
import { PageHeading, Footer, Tip, protocolDescriptions, stateDescriptions } from "./shared";
export function AboutScreen() {
  const architecture = [
    {
      name: "OpenNMS Horizon",
      role: "Devices & alarms",
      icon: Bell,
      description:
        "Polls network devices, detects service failures, and manages the alarm lifecycle.",
      label: "SNMP · NETCONF · RESTCONF",
    },
    {
      name: "Prometheus",
      role: "Time-series metrics",
      icon: Activity,
      description:
        "Collects and stores interface traffic, session times, and service response times.",
      label: "Metrics collection & storage",
    },
    {
      name: "Grafana",
      role: "Dashboards",
      icon: PanelsTopLeft,
      description:
        "Connects to Prometheus to visualize network trends and help operators investigate.",
      label: "Metrics visualization",
    },
  ];
  return (
    <main className="content">
      <PageHeading
        title="About this project"
        description="The monitoring architecture and alarm lifecycle, explained in plain language."
      />
      <section className="about-section border-t-0 pt-0">
        <div className="mb-3 flex items-center gap-2">
          <Network size={19} />
          <h2 className="mb-0">Smart Campus Network Monitoring System</h2>
        </div>
        <p>
          A Network Management Systems course project for university IT operations. Three
          multi-vendor campus devices are monitored through SNMP, NETCONF, and RESTCONF. This
          frontend uses mock data to demonstrate device health, alarms, and performance metrics.
        </p>
      </section>
      <section className="about-section">
        <h2>Monitoring architecture</h2>
        <p>
          The monitoring stack runs on Ubuntu. Each tool has a clear role: OpenNMS handles device
          health and alarms, Prometheus stores metrics, and Grafana displays dashboards.
        </p>
        <div className="architecture-grid">
          {architecture.map((node) => (
            <div className="architecture-node" key={node.name}>
              <node.icon size={24} strokeWidth={1.5} className="text-primary" />
              <h3>{node.name}</h3>
              <div className="mb-3 text-[11px] font-medium">{node.role}</div>
              <p>{node.description}</p>
              <div className="architecture-label">{node.label}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>Campus devices</span>
          <ArrowRight size={12} />
          <span>OpenNMS & Prometheus</span>
          <ArrowRight size={12} />
          <span>Monitoring dashboards</span>
        </div>
      </section>
      <section className="about-section">
        <h2>Alarm lifecycle</h2>
        <p>
          A service failure raises an alarm. An operator can acknowledge it, escalate it, or clear
          it. Recovery automatically clears the alarm; a cleared alarm can then be deleted.
        </p>
        <div className="lifecycle-explanation">
          {["Raised", "Acknowledged", "Escalated", "Cleared", "Deleted"].map((stage, index) => (
            <div key={stage}>
              <span className="about-number">0{index + 1}</span>
              <h3>
                <Tip text={stateDescriptions[stage] ?? stage}>{stage}</Tip>
              </h3>
              <p>{stateDescriptions[stage]}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="about-section">
        <h2>Monitored protocols</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {(["SNMP", "NETCONF", "RESTCONF"] as const).map((protocol) => (
            <div key={protocol}>
              <h3 className="mb-2 text-xs font-semibold">
                <Tip text={protocolDescriptions[protocol]}>{protocol}</Tip>
              </h3>
              <p className="m-0 text-xs">{protocolDescriptions[protocol]}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="notice">
        Demo environment: no live monitoring services are connected. Device changes and alarm
        actions last until the page is reloaded.
      </div>
      <Footer />
    </main>
  );
}
