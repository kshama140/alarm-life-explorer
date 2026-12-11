import { createFileRoute } from "@tanstack/react-router";
import { MetricsScreen } from "@/features/monitoring/metrics";
import { monitoringOptions, LoadingScreen } from "@/features/monitoring/shared";
export const Route = createFileRoute("/metrics")({
  loader: ({ context }) => context.queryClient.ensureQueryData(monitoringOptions),
  pendingComponent: LoadingScreen,
  head: () => ({
    meta: [
      { title: "Metrics | Smart Campus" },
      {
        name: "description",
        content: "Campus interface traffic, NETCONF session times and RESTCONF response times.",
      },
      { property: "og:title", content: "Metrics | Smart Campus" },
      {
        property: "og:description",
        content: "Campus interface traffic, NETCONF session times and RESTCONF response times.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MetricsScreen,
});
