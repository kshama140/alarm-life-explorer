import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AlarmsScreen } from "@/features/monitoring/alarms";
import { monitoringOptions, LoadingScreen } from "@/features/monitoring/shared";
export const Route = createFileRoute("/alarms")({
  validateSearch: z.object({
    alarm: z.coerce.number().int().positive().optional().catch(undefined),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(monitoringOptions),
  pendingComponent: LoadingScreen,
  head: () => ({
    meta: [
      { title: "Alarms | Smart Campus" },
      { name: "description", content: "Filter campus network alarms and manage their lifecycle." },
      { property: "og:title", content: "Alarms | Smart Campus" },
      {
        property: "og:description",
        content: "Filter campus network alarms and manage their lifecycle.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AlarmsPage,
});
function AlarmsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <AlarmsScreen
      selectedId={search.alarm ?? null}
      onSelect={(id) => {
        void navigate({ search: id === null ? {} : { alarm: id } });
      }}
    />
  );
}
