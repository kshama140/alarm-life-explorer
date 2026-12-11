<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Monitoring frontend architecture

- Keep all monitoring reads and mutations in `src/features/monitoring/api.ts`; the in-memory demo can be replaced by real OpenNMS and Prometheus calls.
- Use one shared React Query monitoring snapshot and invalidate it after actions; every screen shows consistent device and alarm state.
- Use five typed TanStack leaf routes and URL-selected detail panels; device and alarm links stay shareable and keyboard accessible.
- Keep dashboard styling in the semantic-token CSS design system; flat layouts avoid generic component-library appearance.
- Render the session-only mock workspace behind ClientOnly; server and browser mock instances cannot safely share live timestamps and mutable state.
- Keep Recharts Line elements direct children of the chart, not wrapped in fragments; the chart must discover each data series to calculate axes and render curves.
