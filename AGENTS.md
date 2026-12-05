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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Imported music app architecture
- Keep the target TanStack versions and runtime configuration when importing source code; this preserves compatibility with hosting.
- Serve the supplied static catalog through paged, on-demand query loaders rather than bundling its master index; this bounds browser memory.
- Keep playback in the shared root-level audio provider and presentation state in the global player; this preserves playback across navigation and collapse.
- Preserve the repository app’s existing redirects and audio CDN URLs; this retains its current navigation and media behavior.
- Keep shell theme and scroll controls browser-only after hydration, storing only the device theme preference locally; this avoids SSR mismatch without changing catalog or playback persistence.
- Use the shared modal Sheet for side navigation and position scroll controls above either player state; this preserves keyboard focus and keeps playback controls reachable.
- Show global search only on pages without their own search form and use bottom navigation as the mobile search entry; this avoids duplicate search controls.
- Keep loop and playback speed in the shared audio provider, and size player clearance through a shared CSS height token; this preserves playback settings across navigation and keeps overlays above the controls.
- Map the volume slider to squared audio amplitude in the shared provider; this gives the loud end a more noticeable loudness adjustment without restarting playback.
- Generate the homepage's editorial payload with scripts/prepare-homepage.py and load discovery through bounded directory/artist queries; this keeps the supplied catalog out of the browser bundle and preserves its track identifiers.
- Label homepage countdowns as editorial selections unless measured chart data is available; this avoids presenting catalog order as live popularity rankings.
- Use the catalog host's attachment download endpoint in the shared download control, loading it in a hidden frame with a temporary "Downloading…" state and deriving its source song ID from the preserved track identifier; this avoids cross-origin fetch restrictions, new tabs, and playback interruption.
- Present the global player as an accessible full-screen dialog that minimises to a compact bar, keeping audio mounted outside the dialog; this allows browsing, keyboard dismissal, and uninterrupted playback.
- Song artwork uses the shared PlayArtwork control, which plays the track and requests the full-screen player via a window event; this keeps the player's open state inside the global player.
