import { createFileRoute } from "@tanstack/react-router";
import { OverviewScreen } from "@/features/monitoring/overview";
import { monitoringOptions, LoadingScreen } from "@/features/monitoring/shared";
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(monitoringOptions),
  pendingComponent: LoadingScreen,
  head: () => ({
    meta: [
      { title: "Network Overview | Smart Campus" },
      {
        name: "description",
        content:
          "Campus network health, active alarms and interface traffic in one monitoring dashboard.",
      },
      { property: "og:title", content: "Network Overview | Smart Campus" },
      {
        property: "og:description",
        content:
          "Campus network health, active alarms and interface traffic in one monitoring dashboard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OverviewScreen,
});
