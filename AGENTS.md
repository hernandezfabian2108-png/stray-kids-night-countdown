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

<!-- AGENT-MEMORY:BEGIN -->
- Keep the migrated calendar in TanStack file routes with shared snow, lights, and radio in the root layout so music survives navigation.
- Preserve the source's device-local game progress; it is not a hosted account or database feature.
- Import downloaded media through asset JSON pointers and use their URL fields so binaries stay outside the repository.
- Use the Button native variant for imported game controls to preserve their original dimensions and CSS while retaining the shared control component.
- Preserve the target's pinned framework dependencies and runtime bootstrap during source migrations to keep published execution compatible.
- Keep day 10 shop state in its experience and product rules in a browser-safe module; pointer events and keyboard arrows share bounded sticker positions for touch and mouse parity.
- Keep day 11 interaction zones and firework outlines in a browser-safe module, use perfect-freehand for sand strokes, and dispose local beach audio on exit so shared radio playback stays untouched.
<!-- AGENT-MEMORY:END -->
- Keep day 14 binder rules (pages, inks, sleeves, bounds, validation) in a browser-safe module and its vector art in a separate art module; persist the binder on this device and share pointer gestures across touch and mouse to preserve the calendar's local progress model.
- Keep day 15 poem text in a generated data module separate from the library rules (books, shelves, pagination, progress) and from its vector art; pagination is row-budgeted and page type scales with page width so every verse fits on any screen.
- Keep day 16 coverage rules (grid, brush, threshold, copy) in a browser-safe module and the canvas engine inside its effect, reading canvas colours from CSS tokens, so the finale logic stays testable and the drawing never runs during SSR.
- Keep day 17 artwork texts and corridor rules (stops, neighbours, coverflow pose) in a browser-safe module and map painting images by id in the experience, so content stays testable and image pointers stay out of the rules.
