import { beforeEach, describe, expect, it } from "vitest";
import {
  ackAlarm,
  actionReason,
  clearAlarm,
  deleteAlarm,
  escalateAlarm,
  getAlarms,
  getDevices,
  getMetrics,
  resetMockData,
  simulateFailure,
  simulateRecovery,
} from "./api";
beforeEach(resetMockData);
describe("Campus monitoring mock rules", () => {
  it("provides three devices using the three specified protocols", async () => {
    expect((await getDevices()).map((d) => [d.label, d.protocol])).toEqual([
      ["campus-router-01", "SNMP"],
      ["campus-switch-01", "NETCONF"],
      ["campus-apctrl-01", "RESTCONF"],
    ]);
    expect(await getAlarms()).toHaveLength(8);
  });
  it("provides 24 hours of traffic and response-time data", async () => {
    const points = await getMetrics();
    const first = points[0];
    const last = points.at(-1);
    if (!first || !last) throw new Error("Missing metric samples");
    expect(last.time - first.time).toBe(24 * 60 * 60 * 1000);
    expect(first.inbound).toBeGreaterThan(0);
    expect(first.restconf).toBeGreaterThan(0);
  });
  it("creates a raised critical alarm and marks a device down on failure", async () => {
    const alarm = await simulateFailure(1);
    expect(alarm.status).toBe("Raised");
    expect(alarm.severity).toBe("Critical");
    expect(alarm.logMessage).toBe("Service lost: SNMP on campus-router-01");
    expect((await getDevices()).find((d) => d.id === 1)?.status).toBe("Down");
  });
  it("progresses through Raised → Acknowledged → Escalated → Cleared → Deleted", async () => {
    const alarm = await simulateFailure(1);
    expect((await ackAlarm(alarm.id)).status).toBe("Acknowledged");
    expect((await escalateAlarm(alarm.id)).status).toBe("Escalated");
    expect((await clearAlarm(alarm.id)).status).toBe("Cleared");
    expect((await deleteAlarm(alarm.id)).status).toBe("Deleted");
    expect((await getAlarms()).some((a) => a.id === alarm.id)).toBe(false);
  });
  it("auto-clears active device alarms on recovery and restores its service", async () => {
    const alarm = await simulateFailure(1);
    await simulateRecovery(1);
    expect((await getAlarms()).find((a) => a.id === alarm.id)?.status).toBe("Cleared");
    const device = (await getDevices()).find((d) => d.id === 1);
    expect(device?.status).toBe("Up");
    expect(device?.services.every((s) => s.status === "Up")).toBe(true);
  });
  it("blocks actions that do not apply in the current state", async () => {
    const alarm = await simulateFailure(1);
    const acknowledged = await ackAlarm(alarm.id);
    expect(actionReason(acknowledged, "ack")).toBeTruthy();
    await expect(ackAlarm(alarm.id)).rejects.toThrow();
    const escalated = await escalateAlarm(alarm.id);
    expect(actionReason(escalated, "escalate")).toBeTruthy();
    await expect(deleteAlarm(alarm.id)).rejects.toThrow();
    const cleared = await clearAlarm(alarm.id);
    expect(actionReason(cleared, "clear")).toBeTruthy();
    await expect(escalateAlarm(alarm.id)).rejects.toThrow();
  });
  it("counts a repeated service failure rather than duplicating an active alarm", async () => {
    const first = await simulateFailure(1);
    const second = await simulateFailure(1);
    expect(second.id).toBe(first.id);
    expect(second.counter).toBe(2);
  });
});
