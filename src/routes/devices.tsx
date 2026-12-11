import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { DevicesScreen } from "@/features/monitoring/devices";
import { monitoringOptions, LoadingScreen } from "@/features/monitoring/shared";
export const Route = createFileRoute("/devices")({
  validateSearch: z.object({
    device: z.coerce.number().int().positive().optional().catch(undefined),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(monitoringOptions),
  pendingComponent: LoadingScreen,
  head: () => ({
    meta: [
      { title: "Devices | Smart Campus" },
      { name: "description", content: "Monitor campus device health, protocols and services." },
      { property: "og:title", content: "Devices | Smart Campus" },
      {
        property: "og:description",
        content: "Monitor campus device health, protocols and services.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DevicesPage,
});
function DevicesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <DevicesScreen
      selectedId={search.device ?? null}
      onSelect={(id) => {
        void navigate({ search: id === null ? {} : { device: id } });
      }}
    />
  );
}
