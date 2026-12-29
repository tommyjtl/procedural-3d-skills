# Procedural 3D Skills

Give a coding agent a short creative brief. The [procedural-3d skill](procedural-3d/SKILL.md) helps it design the shot, build original geometry, inspect actual renders and repair what breaks on screen.

```text
Create a {scene}.

Before writing any implementation code, read the skills from https://github.com/tommyjtl/procedural-3d-skills

Use the procedural-3d skill throughout development. Work exclusively within this project directory.
```

Replace `{scene}` with the subject and action. Include the runtime, duration, essential view or asset restrictions when they matter. A static asset needs no film brief.

## Using a local copy

Copy the complete `procedural-3d/` folder into the project's `skills/` directory and replace the URL with `./skills/procedural-3d/SKILL.md`. Agents reading this repository should start at [SKILL.md](procedural-3d/SKILL.md) and follow references as needed. For the optional studies, keep `scripts/` and `lib/` together in the skill folder. An agent working from the URL can clone the repository into an unused subfolder of the current project and use that copy. The skill has no mandatory external services. If available, a reference search can resolve an unfamiliar construction detail. Keep fetched material out of code-generated scenes.

- [First prompt and resume prompt](procedural-3d/prompts/start.md)
- [Get a first render without a server](procedural-3d/references/first-study.md)
- [How to design a part for the camera](procedural-3d/references/close-work.md)
- [How to build foliage and eroded surfaces](procedural-3d/references/living-surfaces.md)
- [Check a generated mesh for invalid buffers](procedural-3d/references/common-failures.md#an-entire-population-or-layer-fails-to-draw)
- [Camera visibility and occlusion checks](procedural-3d/references/sightlines.md)
- [Seeded conifer geometry with three detail levels](procedural-3d/references/conifer-study.md)
- [Browser captures and matched comparisons](procedural-3d/references/browser-review.md) with an optional [Node script](procedural-3d/scripts/review.mjs)
- [Workflow for a longer build](procedural-3d/HANDOFF.md)
- [An art direction pass for a working scene](procedural-3d/prompts/second-look.md)
- [Visual review](procedural-3d/references/visual-feedback-loop.md) and [delivery](procedural-3d/checklists/final-delivery.md)

Inspect the results at the intended display size. The tool detects replay differences, stale receipts and browser errors. It cannot decide whether an image is convincing.

## Check the capture tools

For contributors, the browser tests use Node, Three.js, Playwright Core and local Chrome. Run from the repository root. Set `CHROME_PATH` if Chrome is installed at a custom path.

```sh
npm install --no-save --no-package-lock three playwright-core
node --test tests/review.test.mjs
```

The tests exercise capture, mismatched inputs, error handling, replay, geometry and the runnable studies in the guides.
