import { Link } from "@tanstack/react-router";
import { Server, Unplug, RotateCcw, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { simulateFailure, simulateRecovery } from "./api";
import {
  useMonitoring,
  useActions,
  PageHeading,
  Badge,
  Tip,
  protocolDescriptions,
  DetailPanel,
  MetricChart,
  EmptyState,
  Footer,
  dateLabel,
  timeLabel,
} from "./shared";
export function DevicesScreen({
  selectedId,
  onSelect,
}: {
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}) {
  const { devices, alarms, metrics } = useMonitoring();
  const actions = useActions();
  const selected = devices.find((d) => d.id === selectedId);
  const controls = (id: number, down: boolean) => (
    <div className="flex gap-2">
      <Tip
        text={
          down
            ? "This device is already down. Simulate recovery first."
            : "Mock only: stop the monitored service and raise a critical alarm."
        }
      >
        <span className="disabled-wrapper">
          <Button
            size="sm"
            variant="outline"
            disabled={down || actions.busy}
            onClick={(e) => {
              e.stopPropagation();
              actions.run(
                () => simulateFailure(id),
                "Failure simulated. A critical alarm was raised.",
              );
            }}
          >
            <Unplug size={13} />
            Simulate failure
          </Button>
        </span>
      </Tip>
      <Tip
        text={
          !down
            ? "This device is already up. Simulate failure first."
            : "Mock only: restore services and automatically clear this device’s active alarms."
        }
      >
        <span className="disabled-wrapper">
          <Button
            size="sm"
            variant="outline"
            disabled={!down || actions.busy}
            onClick={(e) => {
              e.stopPropagation();
              actions.run(
                () => simulateRecovery(id),
                "Recovery simulated. Device alarms cleared automatically.",
              );
            }}
          >
            <RotateCcw size={13} />
            Simulate recovery
          </Button>
        </span>
      </Tip>
    </div>
  );
  return (
    <main className="content">
      <PageHeading
        title="Devices"
        description="Monitor campus devices, inspect their services, and simulate network events."
      />
      <section className="panel">
        <div className="panel-heading">
          <div className="title-group">
            <h2>Monitored devices</h2>
            <span className="count-label">{devices.length}</span>
          </div>
          <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <Server size={14} />
            Multi-vendor network
          </span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Device / vendor</th>
                <th>IP address</th>
                <th>Protocol</th>
                <th>Status</th>
                <th>Last checked</th>
                <th>Uptime</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((device) => (
                <tr key={device.id} className="cursor-pointer" onClick={() => onSelect(device.id)}>
                  <td>
                    <Button
                      variant="link"
                      className="table-link"
                      aria-label={`View device ${device.label}`}
                      onClick={() => onSelect(device.id)}
                    >
                      {device.label}
                    </Button>
                    <div className="mt-1 text-[11px] text-muted-foreground">{device.vendor}</div>
                  </td>
                  <td className="font-mono text-[11px]">{device.ipAddress}</td>
                  <td>
                    <Tip text={protocolDescriptions[device.protocol]}>{device.protocol}</Tip>
                  </td>
                  <td>
                    <Badge label={device.status} />
                  </td>
                  <td className="text-muted-foreground">{timeLabel(device.lastChecked)}</td>
                  <td>{device.uptime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-foot">
          <span>
            {devices.filter((d) => d.status === "Up").length} up ·{" "}
            {devices.filter((d) => d.status === "Down").length} down
          </span>
          <span>Polling interval: 60 seconds · mock</span>
        </div>
      </section>
      <section className="mb-6">
        <h2 className="mb-3 text-sm font-semibold">Device simulations</h2>
        <div className="panel mb-0">
          {devices.map((d) => (
            <div
              className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4 last:border-0"
              key={d.id}
            >
              <div>
                <div className="text-xs font-medium">{d.label}</div>
                <div className="mt-1 text-[11px] text-muted-foreground">
                  {d.protocol} · {d.location}
                </div>
              </div>
              {controls(d.id, d.status === "Down")}
            </div>
          ))}
        </div>
      </section>
      <Footer />
      <DetailPanel
        open={selectedId !== null}
        onClose={() => onSelect(null)}
        title={selected?.label ?? "Device unavailable"}
        subtitle="DEVICE DETAILS"
      >
        {selected ? (
          <>
            <div className="detail-section pt-0">
              <div className="mb-5 flex items-center gap-2">
                <Badge label={selected.status} />
                <span className="text-xs text-muted-foreground">{selected.vendor}</span>
              </div>
              <dl className="detail-grid">
                <div>
                  <dt>IP address</dt>
                  <dd className="font-mono">{selected.ipAddress}</dd>
                </div>
                <div>
                  <dt>Protocol</dt>
                  <dd>
                    <Tip text={protocolDescriptions[selected.protocol]}>{selected.protocol}</Tip>
                  </dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>{selected.location}</dd>
                </div>
                <div>
                  <dt>Last checked</dt>
                  <dd>{dateLabel(selected.lastChecked)}</dd>
                </div>
              </dl>
            </div>
            <div className="detail-section">
              <h3>Monitored services</h3>
              {selected.services.map((s) => (
                <div className="device-service" key={s.name}>
                  <div>
                    {s.name}
                    <small>{s.port}</small>
                  </div>
                  <Badge label={s.status} />
                </div>
              ))}
              <div className="mt-4">{controls(selected.id, selected.status === "Down")}</div>
            </div>
            <div className="detail-section">
              <h3>
                Response time{" "}
                <span className="font-normal text-muted-foreground">· Last 24h · ms</span>
              </h3>
              <MetricChart
                data={metrics}
                series={
                  selected.protocol === "SNMP"
                    ? "snmp"
                    : selected.protocol === "NETCONF"
                      ? "netconf"
                      : "restconf"
                }
              />
            </div>
            <div className="detail-section">
              <div className="mb-4 flex justify-between">
                <h3 className="mb-0">Device alarms</h3>
                <Button asChild variant="link" size="sm">
                  <Link to="/alarms" onClick={() => onSelect(null)}>
                    Alarm log
                    <ArrowRight size={12} />
                  </Link>
                </Button>
              </div>
              {alarms
                .filter((a) => a.nodeId === selected.id)
                .map((a) => (
                  <div className="device-alarm" key={a.id}>
                    <div className="flex items-center gap-2">
                      <Badge label={a.severity} />
                      <Badge label={a.status} state />
                      <span className="ml-auto text-[10px] text-muted-foreground">#{a.id}</span>
                    </div>
                    <p>
                      <Link to="/alarms" search={{ alarm: a.id }} onClick={() => onSelect(null)}>
                        {a.logMessage}
                      </Link>
                    </p>
                  </div>
                ))}
              {!alarms.some((a) => a.nodeId === selected.id) && (
                <EmptyState
                  title="No alarms for this device"
                  description="All monitored services are healthy."
                />
              )}
            </div>
          </>
        ) : (
          <EmptyState
            title="Device not found"
            description="Close this panel and choose a monitored device."
          />
        )}
      </DetailPanel>
    </main>
  );
}
