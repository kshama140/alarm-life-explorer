import { useState } from "react";
import {
  Search,
  Check,
  ArrowUpRight,
  CircleCheck,
  Trash2,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ackAlarm, escalateAlarm, clearAlarm, deleteAlarm, actionReason, type Alarm } from "./api";
import {
  useMonitoring,
  useActions,
  PageHeading,
  Badge,
  Tip,
  DetailPanel,
  Lifecycle,
  EmptyState,
  Footer,
  dateLabel,
  timeLabel,
} from "./shared";
export function AlarmsScreen({
  selectedId,
  onSelect,
}: {
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}) {
  const { alarms, devices } = useMonitoring();
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("");
  const [device, setDevice] = useState("");
  const [search, setSearch] = useState("");
  const actions = useActions();
  const filtered = alarms.filter(
    (a) =>
      (!severity || a.severity === severity) &&
      (!status || a.status === status) &&
      (!device || a.nodeId.toString() === device) &&
      `${a.id} ${a.nodeLabel} ${a.logMessage}`.toLowerCase().includes(search.toLowerCase()),
  );
  const selected = alarms.find((a) => a.id === selectedId);
  const reset = () => {
    setSeverity("");
    setStatus("");
    setDevice("");
    setSearch("");
  };
  const actionButton = (
    alarm: Alarm,
    action: "ack" | "escalate" | "clear" | "delete",
    label: string,
    Icon: typeof Check,
    fn: (id: number) => Promise<unknown>,
  ) => {
    const reason = actionReason(alarm, action);
    const button = (
      <Button
        variant={action === "ack" ? "default" : "outline"}
        size="sm"
        disabled={Boolean(reason) || actions.busy}
        onClick={() =>
          actions.run(
            async () => {
              await fn(alarm.id);
              if (action === "delete") onSelect(null);
            },
            `Alarm #${alarm.id} ${action === "ack" ? "acknowledged" : action === "escalate" ? "escalated" : action === "clear" ? "cleared" : "deleted"}`,
          )
        }
      >
        <Icon size={13} />
        {label}
      </Button>
    );
    return reason ? (
      <Tip text={reason}>
        <span className="disabled-wrapper">{button}</span>
      </Tip>
    ) : (
      button
    );
  };
  return (
    <main className="content">
      <PageHeading
        title="Alarms"
        description="Review network events, take ownership, and track each alarm to resolution."
      />
      <section className="panel">
        <div className="panel-heading">
          <div className="title-group">
            <h2>Alarm log</h2>
            <span className="count-label">{alarms.length} total</span>
          </div>
          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <SlidersHorizontal size={13} />
            Filters
          </span>
        </div>
        <div className="filter-bar">
          <div className="search-field">
            <Search size={14} />
            <input
              className="field"
              aria-label="Search alarms"
              placeholder="Search alarms, devices, or IDs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="field"
            aria-label="Filter by severity"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            <option value="">All severities</option>
            {["Critical", "Major", "Minor", "Normal"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            className="field"
            aria-label="Filter by state"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All states</option>
            {["Raised", "Acknowledged", "Escalated", "Cleared"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            className="field"
            aria-label="Filter by device"
            value={device}
            onChange={(e) => setDevice(e.target.value)}
          >
            <option value="">All devices</option>
            {devices.map((d) => (
              <option value={d.id} key={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          {(severity || status || device || search) && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Reset filters"
              title="Reset filters"
              onClick={reset}
            >
              <RotateCcw size={14} />
            </Button>
          )}
        </div>
        {filtered.length ? (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Severity</th>
                  <th>Device / message</th>
                  <th>State</th>
                  <th>Count</th>
                  <th>Last event</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((alarm) => (
                  <tr key={alarm.id} onClick={() => onSelect(alarm.id)} className="cursor-pointer">
                    <td className="text-muted-foreground">#{alarm.id}</td>
                    <td>
                      <Badge label={alarm.severity} />
                    </td>
                    <td className="message-cell">
                      <Button
                        variant="link"
                        className="table-link"
                        onClick={() => onSelect(alarm.id)}
                        aria-label={`View alarm ${alarm.id}`}
                      >
                        {alarm.nodeLabel}
                      </Button>
                      <div className="mt-1 text-[11px] text-muted-foreground">
                        {alarm.logMessage}
                      </div>
                    </td>
                    <td>
                      <Badge label={alarm.status} state />
                    </td>
                    <td>{alarm.counter}</td>
                    <td className="text-muted-foreground">{timeLabel(alarm.lastEventTime)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState />
        )}
        <div className="table-foot">
          <span>
            Showing {filtered.length} of {alarms.length} alarms
          </span>
          <span>Source: OpenNMS · mock</span>
        </div>
      </section>
      <Footer />
      <DetailPanel
        open={selectedId !== null}
        onClose={() => onSelect(null)}
        title={selected ? `Alarm #${selected.id}` : "Alarm unavailable"}
        subtitle="ALARM DETAILS"
      >
        {selected ? (
          <>
            <div className="detail-section pt-0">
              <div className="flex gap-2">
                <Badge label={selected.severity} />
                <Badge label={selected.status} state />
              </div>
              <p className="detail-message">{selected.logMessage}</p>
            </div>
            <div className="detail-section">
              <h3>Lifecycle</h3>
              <Lifecycle status={selected.status} />
              <div className="action-row">
                {actionButton(selected, "ack", "Acknowledge", Check, ackAlarm)}
                {actionButton(selected, "escalate", "Escalate", ArrowUpRight, escalateAlarm)}
                {actionButton(selected, "clear", "Clear", CircleCheck, clearAlarm)}
                {selected.status === "Cleared" &&
                  actionButton(selected, "delete", "Delete", Trash2, deleteAlarm)}
              </div>
            </div>
            <div className="detail-section">
              <h3>Event details</h3>
              <dl className="detail-grid">
                <div>
                  <dt>Device</dt>
                  <dd>{selected.nodeLabel}</dd>
                </div>
                <div>
                  <dt>Event count</dt>
                  <dd>{selected.counter}</dd>
                </div>
                <div>
                  <dt>First event</dt>
                  <dd>{dateLabel(selected.firstEventTime)}</dd>
                </div>
                <div>
                  <dt>Last event</dt>
                  <dd>{dateLabel(selected.lastEventTime)}</dd>
                </div>
                <div>
                  <dt>Acknowledged by</dt>
                  <dd>{selected.ackUser ?? "Not acknowledged"}</dd>
                </div>
                <div>
                  <dt>Acknowledged at</dt>
                  <dd>{selected.ackTime ? dateLabel(selected.ackTime) : "—"}</dd>
                </div>
              </dl>
            </div>
            <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
              Alarms clear automatically when the monitored service recovers. Clearing an alarm
              manually does not restore the device.
            </p>
          </>
        ) : (
          <EmptyState
            title="This alarm is no longer available"
            description="It may have been deleted. Close this panel to return to the alarm log."
          />
        )}
      </DetailPanel>
    </main>
  );
}
