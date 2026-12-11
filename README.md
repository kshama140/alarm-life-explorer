# Smart Campus Network Monitoring System

A university network-monitoring frontend with Overview, Devices, Alarms, Metrics, and About screens. Uses React, TypeScript, Vite, TanStack Start, semantic-token CSS, Lucide icons, and Recharts. No live backend is connected.

## Run

```sh
npm install
npm run dev
```

Run tests with `npm test`. Lifecycle tests are in `src/features/monitoring/api.test.ts`.

## Demonstration

1. Open Devices and simulate a failure on campus-router-01.
2. Open Alarms and select the new critical service-loss alarm.
3. Acknowledge, then escalate it. Invalid actions are disabled with explanations.
4. Return to Devices and simulate recovery. The device returns to Up and its active alarms automatically become Cleared.
5. Open the cleared alarm to delete it, or inspect the Overview counts and Metrics time ranges.

## Connecting real APIs

All data access lives in `src/features/monitoring/api.ts`. Replace `getDevices`, `getAlarms`, `getMetrics`, and the alarm mutation functions with real calls while preserving their exported contracts. Components use one React Query snapshot and invalidate it after each mutation.

Map OpenNMS `/opennms/rest/nodes` and `/opennms/rest/alarms` responses to Device and Alarm types. Alarm fields follow OpenNMS names: id, nodeLabel, logMessage, severity, counter, firstEventTime, lastEventTime, ackUser, ackTime, and status. Normalize OpenNMS numeric severities and acknowledgement/clear fields to the UI labels. Fetch metric range queries from Prometheus `/api/v1/query_range`, mapping sample timestamps to milliseconds. Route credentials and authenticated calls through a secure server proxy; never put passwords or private tokens in browser code. Confirm the alarm action endpoints and metric names for your installation before connecting. Grafana is explained in About; the frontend renders these charts directly.

Mock failure/recovery functions are demonstration-only and should be removed or disabled when connected to production. No backend setup or integration is included in this task.

## Assumptions

- Cisco, Juniper, and Aruba vendors, locations, private IP addresses, the operator `admin`, and uptime values are illustrative.
- Initial state: two devices up, one NETCONF device down, eight alarms, six active and two active critical alarms.
- Data is shared in memory while navigating and resets on a full page reload. Refresh re-reads the current mock state.
- A repeated active service failure increments its event count. Recovery clears every active alarm for that device in this simplified demo; real recovery should clear only correlated alarms.
- Acknowledgement applies only to Raised; escalation to Raised or Acknowledged; manual clearing to any active state; deletion only to Cleared. Manual clearing does not repair a device.
- Historical metrics contain 24 hours of 10-minute samples and do not change during device simulations. NETCONF session and RESTCONF response times use milliseconds; traffic uses Mbps.
- The provided TanStack Start routing is retained within the React/Vite stack. This frontend uses no live services.
