<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep analytics aggregation in a browser-safe pure module so interest, engagement, and performance calculations can be tested without secrets.
- Extend the existing private analytics store without replacing its history; mirror business click events to the injected Lovable collector and let it own its automatic engagement/vital events.
- Collect portfolio telemetry only after guest entry, excluding owner-marked browsers and administrative paths; report error categories rather than visitor error text.
- Link health checks must use a fixed server-owned allowlist, authorize with the dashboard password, and classify blocked or throttled checks as unknown rather than broken.
- Personal tracked links use `?r=<code>` stored in page_views.ref_code; labels live in the service-role-only tracked_links table so visitors never see who a link was for.
