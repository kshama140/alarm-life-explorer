/** Mock-only data boundary. Replace these functions with authenticated OpenNMS/Prometheus calls. */
export type Protocol = "SNMP" | "NETCONF" | "RESTCONF";
export type AlarmStatus = "Raised" | "Acknowledged" | "Escalated" | "Cleared" | "Deleted";
export type Severity = "Critical" | "Major" | "Minor" | "Normal";
export interface Device {
  id: number;
  label: string;
  vendor: string;
  ipAddress: string;
  protocol: Protocol;
  status: "Up" | "Down";
  lastChecked: number;
  uptime: string;
  location: string;
  services: { name: string; port: string; status: "Up" | "Down" }[];
}
export interface Alarm {
  id: number;
  nodeId: number;
  nodeLabel: string;
  logMessage: string;
  severity: Severity;
  counter: number;
  firstEventTime: number;
  lastEventTime: number;
  ackUser: string | null;
  ackTime: number | null;
  status: AlarmStatus;
}
export interface MetricPoint {
  time: number;
  inbound: number;
  outbound: number;
  snmp: number;
  netconf: number;
  restconf: number;
}
export interface Snapshot {
  devices: Device[];
  alarms: Alarm[];
  metrics: MetricPoint[];
}
const initialTime = Date.now();
const minutesAgo = (n: number) => initialTime - n * 60000;
function initialDevices(): Device[] {
  return [
    {
      id: 1,
      label: "campus-router-01",
      vendor: "Cisco",
      ipAddress: "10.10.1.1",
      protocol: "SNMP",
      status: "Up",
      lastChecked: initialTime,
      uptime: "24d 16h 32m",
      location: "Main building · Core network",
      services: [
        { name: "SNMP", port: "UDP 161", status: "Up" },
        { name: "ICMP", port: "—", status: "Up" },
      ],
    },
    {
      id: 2,
      label: "campus-switch-01",
      vendor: "Juniper",
      ipAddress: "10.10.2.1",
      protocol: "NETCONF",
      status: "Down",
      lastChecked: initialTime,
      uptime: "—",
      location: "Engineering block · Distribution",
      services: [
        { name: "NETCONF", port: "TCP 830", status: "Down" },
        { name: "ICMP", port: "—", status: "Up" },
      ],
    },
    {
      id: 3,
      label: "campus-apctrl-01",
      vendor: "Aruba",
      ipAddress: "10.10.3.1",
      protocol: "RESTCONF",
      status: "Up",
      lastChecked: initialTime,
      uptime: "12d 08h 14m",
      location: "Library · Wireless network",
      services: [
        { name: "RESTCONF", port: "HTTPS 443", status: "Up" },
        { name: "ICMP", port: "—", status: "Up" },
      ],
    },
  ];
}
function initialAlarms(): Alarm[] {
  const rows: [number, number, string, Severity, AlarmStatus, number, number][] = [
    [1008, 2, "Service lost: NETCONF on campus-switch-01", "Critical", "Escalated", 4, 3],
    [1007, 1, "Packet loss above 5% on campus-router-01", "Major", "Acknowledged", 3, 12],
    [1006, 3, "RESTCONF response time above 200 ms", "Minor", "Raised", 2, 26],
    [1005, 2, "Interface ge-0/0/1 is down", "Critical", "Raised", 1, 38],
    [1004, 1, "SNMP polling retry threshold exceeded", "Major", "Acknowledged", 3, 54],
    [1003, 3, "RESTCONF service restored on campus-apctrl-01", "Normal", "Cleared", 1, 92],
    [1002, 1, "Interface utilization above 80%", "Minor", "Cleared", 2, 135],
    [1001, 3, "Wireless client count above threshold", "Minor", "Escalated", 5, 180],
  ];
  const devices = initialDevices();
  return rows.map(([id, nodeId, logMessage, severity, status, counter, age]) => ({
    id,
    nodeId,
    nodeLabel: devices.find((d) => d.id === nodeId)?.label ?? "",
    logMessage,
    severity,
    status,
    counter,
    firstEventTime: minutesAgo(age + 8),
    lastEventTime: minutesAgo(age),
    ackUser: status === "Acknowledged" || status === "Escalated" ? "admin" : null,
    ackTime: status === "Acknowledged" || status === "Escalated" ? minutesAgo(age + 2) : null,
  }));
}
let devices = initialDevices();
let alarms = initialAlarms();
let nextId = 1009;
const metrics: MetricPoint[] = Array.from({ length: 145 }, (_, i) => {
  const wave = Math.sin(i * 0.14);
  const detail = Math.sin(i * 1.8) * 8 + Math.cos(i * 0.73) * 6;
  return {
    time: initialTime - (144 - i) * 600000,
    inbound: Math.round(78 + wave * 24 + detail + (i > 60 && i < 100 ? 32 : 0)),
    outbound: Math.round(39 + wave * 12 + detail * 0.45),
    snmp: Math.round(12 + (wave + 1) * 4 + Math.abs(detail)),
    netconf: Math.round(42 + (wave + 1) * 13 + Math.abs(detail) * 2),
    restconf: Math.round(65 + (wave + 1) * 28 + Math.abs(detail) * 3),
  };
});
const copy = <T>(value: T): T => structuredClone(value);
export async function getDevices(): Promise<Device[]> {
  return copy(devices);
}
export async function getAlarms(): Promise<Alarm[]> {
  return copy(
    alarms.filter((a) => a.status !== "Deleted").sort((a, b) => b.lastEventTime - a.lastEventTime),
  );
}
export async function getMetrics(): Promise<MetricPoint[]> {
  return copy(metrics);
}
export async function getSnapshot(): Promise<Snapshot> {
  const [devices, alarms, metrics] = await Promise.all([getDevices(), getAlarms(), getMetrics()]);
  return { devices, alarms, metrics };
}
export const isActive = (alarm: Alarm) => alarm.status !== "Cleared" && alarm.status !== "Deleted";
export function actionReason(
  alarm: Alarm,
  action: "ack" | "escalate" | "clear" | "delete",
): string | null {
  if (action === "ack")
    return alarm.status === "Raised" ? null : "Only a raised alarm can be acknowledged.";
  if (action === "escalate")
    return alarm.status === "Raised" || alarm.status === "Acknowledged"
      ? null
      : "Only a raised or acknowledged alarm can be escalated.";
  if (action === "clear") return isActive(alarm) ? null : "This alarm is already cleared.";
  return alarm.status === "Cleared" ? null : "Clear the alarm before deleting it.";
}
async function transition(
  id: number,
  action: "ack" | "escalate" | "clear" | "delete",
  status: AlarmStatus,
): Promise<Alarm> {
  const alarm = alarms.find((a) => a.id === id);
  if (!alarm) throw new Error("Alarm not found. Refresh the list and try again.");
  const reason = actionReason(alarm, action);
  if (reason) throw new Error(reason);
  alarm.status = status;
  alarm.lastEventTime = Date.now();
  if (action === "ack" || (action === "escalate" && !alarm.ackTime)) {
    alarm.ackUser = "admin";
    alarm.ackTime = Date.now();
  }
  return copy(alarm);
}
export const ackAlarm = (id: number) => transition(id, "ack", "Acknowledged");
export const escalateAlarm = (id: number) => transition(id, "escalate", "Escalated");
export const clearAlarm = (id: number) => transition(id, "clear", "Cleared");
export const deleteAlarm = (id: number) => transition(id, "delete", "Deleted");
export async function simulateFailure(id: number): Promise<Alarm> {
  const device = devices.find((d) => d.id === id);
  if (!device) throw new Error("Device not found.");
  device.status = "Down";
  device.uptime = "—";
  device.lastChecked = Date.now();
  const service = device.services.find((s) => s.name === device.protocol);
  if (service) service.status = "Down";
  const message = `Service lost: ${device.protocol} on ${device.label}`;
  const existing = alarms.find((a) => a.nodeId === id && a.logMessage === message && isActive(a));
  if (existing) {
    existing.counter++;
    existing.lastEventTime = Date.now();
    return copy(existing);
  }
  const alarm: Alarm = {
    id: nextId++,
    nodeId: id,
    nodeLabel: device.label,
    logMessage: message,
    severity: "Critical",
    counter: 1,
    firstEventTime: Date.now(),
    lastEventTime: Date.now(),
    ackUser: null,
    ackTime: null,
    status: "Raised",
  };
  alarms.push(alarm);
  return copy(alarm);
}
export async function simulateRecovery(id: number): Promise<void> {
  const device = devices.find((d) => d.id === id);
  if (!device) throw new Error("Device not found.");
  device.status = "Up";
  device.uptime = "0d 00h 01m";
  device.lastChecked = Date.now();
  device.services.forEach((s) => {
    s.status = "Up";
  });
  alarms
    .filter((a) => a.nodeId === id && isActive(a))
    .forEach((a) => {
      a.status = "Cleared";
      a.lastEventTime = Date.now();
    });
}
/** Test isolation only; not used by the application. */
export function resetMockData() {
  devices = initialDevices();
  alarms = initialAlarms();
  nextId = 1009;
}
