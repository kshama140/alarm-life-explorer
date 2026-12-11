import { useState, type ReactNode } from "react";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as Tooltip from "@radix-ui/react-tooltip";
import * as Dialog from "@radix-ui/react-dialog";
import { X, RefreshCw, Check, AlertCircle } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getSnapshot, type MetricPoint, type Alarm, type Protocol } from "./api";
export const monitoringOptions = queryOptions({
  queryKey: ["monitoring"],
  queryFn: getSnapshot,
  staleTime: Infinity,
});
export const useMonitoring = () => useSuspenseQuery(monitoringOptions).data;
export const timeLabel = (value: number) =>
  new Date(value).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
export const dateLabel = (value: number) =>
  new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
export const protocolDescriptions: Record<Protocol, string> = {
  SNMP: "Simple Network Management Protocol reads device health and counters over UDP port 161.",
  NETCONF:
    "Network Configuration Protocol manages devices over a secure SSH connection on TCP port 830.",
  RESTCONF: "An HTTP-based protocol for reading and managing device configuration over HTTPS.",
};
export const stateDescriptions: Record<string, string> = {
  Raised: "A device or service problem has been detected.",
  Acknowledged: "An operator has seen the alarm and taken ownership.",
  Escalated: "The problem needs additional attention or a higher-level response.",
  Cleared: "The service has recovered or an operator has cleared the alarm.",
  Deleted: "A cleared alarm has been removed from the active record.",
};
export function Tip({ children, text }: { children: ReactNode; text: string }) {
  return (
    <Tooltip.Root delayDuration={180}>
      <Tooltip.Trigger asChild>
        <span tabIndex={0} className="inline-flex items-center">
          {children}
        </span>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={7}
          className="z-[80] max-w-64 rounded-md border border-border bg-foreground px-3 py-2 text-xs leading-relaxed text-primary-foreground"
        >
          {text}
          <Tooltip.Arrow className="fill-foreground" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
export function Badge({ label, state = false }: { label: string; state?: boolean }) {
  const tone = state
    ? ({
        Raised: "critical",
        Acknowledged: "primary",
        Escalated: "major",
        Cleared: "muted",
        Deleted: "muted",
      }[label] ?? "muted")
    : ({
        Critical: "critical",
        Major: "major",
        Minor: "minor",
        Normal: "success",
        Up: "success",
        Down: "critical",
      }[label] ?? "muted");
  const badge = (
    <span className={`status-badge tone-${tone}`}>
      <span className="status-dot" />
      {label}
    </span>
  );
  return state ? <Tip text={stateDescriptions[label] ?? label}>{badge}</Tip> : badge;
}
export function PageHeading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  const client = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions">
        {children}
        <Button
          variant="outline"
          size="sm"
          disabled={refreshing}
          onClick={async () => {
            setRefreshing(true);
            try {
              await client.invalidateQueries({ queryKey: ["monitoring"] });
              toast.success("Monitoring data refreshed");
            } catch {
              toast.error("Could not refresh data. Try again.");
            } finally {
              setRefreshing(false);
            }
          }}
        >
          <RefreshCw size={14} />
          {refreshing ? "Refreshing…" : "Refresh"}
        </Button>
      </div>
    </div>
  );
}
export function useActions() {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ fn }: { fn: () => Promise<unknown>; message: string }) => fn(),
    onSuccess: async (_, args) => {
      await client.invalidateQueries({ queryKey: ["monitoring"] });
      toast.success(args.message);
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "The action failed. Try again."),
  });
  return {
    run: (fn: () => Promise<unknown>, message: string) => mutation.mutate({ fn, message }),
    busy: mutation.isPending,
  };
}
export function RangeSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="range-selector" aria-label="Time range">
      {[1, 6, 24].map((hours) => (
        <Button
          key={hours}
          variant="ghost"
          aria-pressed={value === hours}
          className={value === hours ? "selected" : ""}
          onClick={() => onChange(hours)}
        >
          {hours}h
        </Button>
      ))}
    </div>
  );
}
export function TrafficLegend() {
  return (
    <div className="chart-legend">
      <span className="legend-item">
        <span className="legend-line" />
        Inbound
      </span>
      <span className="legend-item">
        <span className="legend-line outbound" />
        Outbound
      </span>
    </div>
  );
}
export function MetricChart({
  data,
  hours = 24,
  series = "traffic",
  tall = false,
}: {
  data: MetricPoint[];
  hours?: number;
  series?: "traffic" | "snmp" | "netconf" | "restconf";
  tall?: boolean;
}) {
  const end = data.at(-1)?.time ?? 0;
  const filtered = data.filter((p) => p.time >= end - hours * 3600000);
  return (
    <div
      className={`chart-wrap${tall ? " tall" : ""}`}
      role="img"
      aria-label={
        series === "traffic"
          ? `Inbound and outbound interface traffic over ${hours} hours, in megabits per second`
          : `${series.toUpperCase()} response time over ${hours} hours, in milliseconds`
      }
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart
          data={filtered}
          margin={{ top: 8, right: 14, left: 8, bottom: 3 }}
          accessibilityLayer
        >
          <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey="time"
            tickFormatter={timeLabel}
            tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            minTickGap={75}
            dy={8}
          />
          <YAxis
            tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            width={48}
            tickFormatter={(v) => `${v}`}
            unit=""
          />
          <ChartTooltip
            labelFormatter={(v) => timeLabel(Number(v))}
            formatter={(v: number, name: string) => [
              `${v} ${series === "traffic" ? "Mbps" : "ms"}`,
              name,
            ]}
            contentStyle={{
              background: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: 4,
              fontSize: 11,
            }}
          />
          <Line
            type="linear"
            dataKey={series === "traffic" ? "inbound" : series}
            name={
              series === "traffic"
                ? "Inbound"
                : series === "netconf"
                  ? "Session time"
                  : "Response time"
            }
            stroke="var(--traffic-in)"
            strokeWidth={1.8}
            dot={false}
            isAnimationActive={false}
          />
          {series === "traffic" && (
            <Line
              type="linear"
              dataKey="outbound"
              name="Outbound"
              stroke="var(--traffic-out)"
              strokeWidth={1.8}
              dot={false}
              isAnimationActive={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
export function DetailPanel({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="detail-overlay" />
        <Dialog.Content className="detail-panel">
          <div className="detail-header">
            <div>
              <Dialog.Description>
                <small>{subtitle}</small>
              </Dialog.Description>
              <Dialog.Title asChild>
                <h2>{title}</h2>
              </Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close details">
                <X size={18} />
              </Button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Lifecycle({ status }: { status: Alarm["status"] }) {
  const stages = ["Raised", "Acknowledged", "Escalated", "Cleared"];
  const current = stages.indexOf(status);
  return (
    <div className="lifecycle" aria-label={`Alarm lifecycle: ${status}`}>
      {stages.map((stage, index) => (
        <div
          key={stage}
          className={`lifecycle-step ${index <= current ? "complete" : ""} ${index === current ? "current" : ""}`}
        >
          <Tip text={stateDescriptions[stage] ?? stage}>
            <span className="step-number">{index < current ? <Check size={11} /> : index + 1}</span>
          </Tip>
          <div>{stage}</div>
        </div>
      ))}
    </div>
  );
}
export function EmptyState({
  title = "No alarms found",
  description = "Try changing your filters or search.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="empty-state">
      <AlertCircle size={24} className="mx-auto" />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
export function LoadingScreen() {
  return (
    <div className="content" role="status" aria-label="Loading monitoring data">
      <h1 className="mb-8 text-2xl font-semibold">Loading monitoring data…</h1>
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="loading-line mb-6" />
      ))}
    </div>
  );
}
export function Footer() {
  return (
    <footer className="page-footer">
      <span>Smart Campus Network Monitoring System</span>
      <span>Network Management Systems · Student project</span>
    </footer>
  );
}
