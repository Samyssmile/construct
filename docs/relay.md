# Relay

Select a task to trace its incoming and outgoing dependencies. The paths lead to
the people responsible for the next steps. A pair of pause bars shows where work
has stalled. The three lines in the Finix mark repeat in the flags at milestones.

![Finix project plan with two branches. Sam's approval holds up Lea's work.](assets/relay/finix.png)

[Compact layout](assets/relay/compact.png) · [Dark appearance](assets/relay/dark.png)

## Try it

Run `npm ci`, `npm run build` and `npm run storybook` in the Construct checkout.
Open **Patterns → Relay Grammar → Relay / Finix**. Alternatively, start
`npx vite --host 127.0.0.1 --port 4173` and open
[the standalone example](http://127.0.0.1:4173/relay.demo.html).

1. Select **Inhaltspflege**. **Wartet auf** gives both prerequisites and their owners.
   Follow **Textfreigabe · Sam** to find the reason for the delay.
2. Check the last step. The status, outgoing connection and project count update
   together. Switch to **Board** to find the same record under **Erledigt**.
3. Choose **Nachfolger** to add a dependent task. Use **Bearbeiten** to change its
   owner, dates, status, GitHub issue or any combination of predecessors.
   Descendants are excluded to avoid cycles. Filter by owner, status or dependency.
4. Choose **Notiz bearbeiten** to try notectl. Notes retain their document structure
   when reopened. The overview shows the plain text.

This is an in-memory design specimen with a sample team, dates relative to the day of
opening, and four fixed status columns. Reloading resets it. Vite resolves the
example's optional editor import from the development dependency `@notectl/core`.
The stylesheet itself has no JavaScript, framework or font dependency.

## Integration

```css
@import '@neuravision/construct/foundations.css';
@import '@neuravision/construct/components/relay.css';
```

The full component bundle also includes Relay. Opt in at the composition boundary.

```html
<section class="ct-relay" aria-labelledby="job">
  <h2 class="ct-relay-title" id="job">Publication</h2>
  <button type="button" class="ct-relay-node" data-kind="milestone"
          data-state="pending" aria-pressed="false" aria-controls="job-detail">
    <span class="ct-relay-node__head">
      <span class="ct-relay-node__title">Publish</span>
      <span class="ct-relay-flag" aria-hidden="true"></span>
    </span>
    <span class="ct-relay-status">Open · Milestone</span>
    <span class="ct-relay-node__foot">Mira · After proof approval</span>
  </button>
  <div id="job-detail" hidden>Sam approves the proof before Mira can publish.</div>
</section>
```

The host updates `aria-pressed` and the detail region together. Use native buttons
for actions and a separate control for each additional operation. Connections have
text equivalents even when the map cannot be drawn.

| Public class | Contract |
| --- | --- |
| `ct-relay` | Theme, type, selection, focus and a named inline-size container |
| `ct-relay-mark` | Decorative three-track mark, sized with `--ct-relay-mark-size` |
| `ct-relay-title` | Fluid heading for the work in view |
| `ct-relay-action` | Native button with optional `--primary` and `--icon` modifiers, supports `disabled` and `aria-pressed` |
| `ct-relay-map` | Neutral canvas and positioning context. Set `data-vertical` for top and bottom contacts |
| `ct-relay-routes` | Decorative SVG underneath the controls, with `aria-hidden="true"` and `focusable="false"` |
| `ct-relay-route` | SVG path. Solid by default, dashed for `data-state="pending"`, dotted for `blocked`. Set `data-linked` for paths touching the current selection |
| `ct-relay-direction` | Optional SVG path after its route. Position an arrow or pause bars along the path |
| `ct-relay-node` | Native button. Set `data-state` to `done`, `active`, `blocked` or `pending`. Use `aria-pressed` for current selection and `disabled` for an unavailable action |
| `ct-relay-node__head`, `__title`, `__foot` | Group the title and optional type symbol in the header. Put owner and progress in the footer |
| `ct-relay-status` | Visible status text with an optional decorative symbol |
| `ct-relay-flag` | Decorative striped flag beside the title of a milestone. Include the type in the accessible name |

Set `data-in` or `data-out` on a node only at a connected end. Values
`active`, `blocked` and `pending` match the corresponding route. On a board, omit
both attributes. Keep the title first and the owner in the footer in both views.
The selection accent emphasizes connected paths. A blocked path keeps its
warning color and pause symbol even when selected.

## Layout and accessibility

The specimen in `examples/relay/` assigns a column to each dependency stage.
Date labels summarize each stage, so equal widths represent sequence and can span
different durations. On narrower screens the example moves dates onto the nodes,
turns the flow vertically and keeps the same DOM order. A wide graph with more
than two simultaneous nodes uses a text list in the compact layout. Large production
graphs may need additional routing and grouping.

Tab follows document order. Enter or Space selects a stop. A skip link reaches
the details. On small screens selection moves focus to the detail region, which
has a return button. Native dialogs support Escape and return focus. Changes are
announced through a status region. Keyboard and pointer users share the same
dependency controls.

The color roles resolve from primitive scales through `color.relay.*` to
`relay.*` component tokens. The pipeline checks text on surface, canvas, signal
and accent at 4.5:1 and the route track at 3:1. Test any additional pairings.
Motion preferences, system colors and all four theme scopes are supported.
Automated checks complement manual review with assistive technology and users.

## Finix delivery boundary

The design system owns appearance. The example owns the graph, filters, editing
and focus changes. Product work still includes persistent Laravel/MySQL resources,
the agent-facing REST API, access control, invitations, configurable boards and
YAML round trips. Model assignments, dependencies, steps, notes and links on one
record per node so the two views and the API can share the same changes.
