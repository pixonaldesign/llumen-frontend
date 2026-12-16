# Rules for coding agents

These apply to every agent working in this repo, whichever tool runs it. Read the full rule before touching the area it covers.

- **No native resize grip, ever.** The browser's default corner drag marker must never appear on a text area or anything else. Resizable text fields use `ResizableTextarea` (`src/ui/ResizableTextarea.tsx`): the edit view's corner arc, on hover, while the window is focused. Full rule: `.cursor/rules/text-area-resize.mdc`.
- **Scrollbars sit on the container edge.** Full rule: `.cursor/rules/scrollbars.mdc`.
- **Performance without losing fidelity.** Full rule: `.cursor/rules/performance.mdc`; reasons in `CONTRIBUTING.md`.

Run `npm test`, `npm run lint` and `npm run build` before handing work back. `tests/designRules.test.ts` enforces the design rules that can be checked automatically.
