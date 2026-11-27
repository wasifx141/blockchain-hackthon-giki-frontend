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

## Project rules
- Signed-in app pages live under the pathless `src/routes/_workspace.tsx` layout (sidebar + top bar); why: one shared shell for Dashboard, Chat, Deployments, History, Settings.
- App data is sample data in `src/lib/mock-data.ts` until a backend is added; why: frontend-only first build.
- Colors only via tokens in `src/styles.css` (black & gold soft-glass theme: `glass` and `bg-aura` utilities, `ink` tokens for dark code panels); why: consistent design system.
- Animations for cinematic features (e.g. /simulate) use framer-motion; why: smooth spring/count/particle motion beyond CSS keyframes.
- Theme: dark is default; `.light` class on <html> overrides tokens, persisted in localStorage "cp-theme" with an inline head script; why: no flash and no SSR mismatch.
- Docs content lives in `src/lib/docs-content.ts` as typed blocks rendered by `/docs/$slug`; why: one renderer, easy to add pages.
