import { createFileRoute } from "@tanstack/react-router";
import { AboutScreen } from "@/features/monitoring/about";
export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About | Smart Campus" },
      {
        name: "description",
        content: "Understand the OpenNMS, Prometheus and Grafana campus monitoring architecture.",
      },
      { property: "og:title", content: "About | Smart Campus" },
      {
        property: "og:description",
        content: "Understand the OpenNMS, Prometheus and Grafana campus monitoring architecture.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutScreen,
});
