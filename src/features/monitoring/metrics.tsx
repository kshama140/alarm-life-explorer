import { useState } from "react";
import { Activity } from "lucide-react";
import {
  useMonitoring,
  PageHeading,
  MetricChart,
  TrafficLegend,
  RangeSelector,
  Footer,
  Tip,
  protocolDescriptions,
} from "./shared";
export function MetricsScreen() {
  const { metrics } = useMonitoring();
  const [hours, setHours] = useState(24);
  return (
    <main className="content">
      <PageHeading
        title="Metrics"
        description="Compare interface traffic and protocol response times across the campus network."
      >
        <RangeSelector value={hours} onChange={setHours} />
      </PageHeading>
      <div className="metrics-grid">
        <section className="panel wide">
          <div className="panel-heading">
            <div>
              <h2>Interface traffic</h2>
              <div className="panel-subtitle">campus-router-01 · eth0 · Mbps</div>
            </div>
            <TrafficLegend />
          </div>
          <MetricChart data={metrics} hours={hours} tall />
          <div className="table-foot">
            <span>Inbound and outbound throughput</span>
            <span>Last {hours}h</span>
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>
                <Tip text={protocolDescriptions.NETCONF}>NETCONF</Tip> session time
              </h2>
              <div className="panel-subtitle">campus-switch-01 · TCP 830 · ms</div>
            </div>
            <Activity size={15} className="text-muted-foreground" />
          </div>
          <MetricChart data={metrics} hours={hours} series="netconf" />
          <div className="table-foot">
            <span>SSH session establishment time</span>
            <span>Last {hours}h</span>
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>
                <Tip text={protocolDescriptions.RESTCONF}>RESTCONF</Tip> response time
              </h2>
              <div className="panel-subtitle">campus-apctrl-01 · HTTPS 443 · ms</div>
            </div>
            <Activity size={15} className="text-muted-foreground" />
          </div>
          <MetricChart data={metrics} hours={hours} series="restconf" />
          <div className="table-foot">
            <span>HTTP request duration</span>
            <span>Last {hours}h</span>
          </div>
        </section>
      </div>
      <div className="page-footer mb-4">
        <span>
          10-minute samples · Historical mock series; simulations do not change the charts.
        </span>
        <span>Source: Prometheus · mock</span>
      </div>
      <Footer />
    </main>
  );
}
