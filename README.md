# Procedural 3D Skills

Give a coding agent a short creative brief. The [procedural-3d skill](procedural-3d/SKILL.md) helps it design the shot, build original geometry, inspect actual renders and repair what breaks on screen.

```text
Create a {scene}.

Before writing any implementation code, read the skills from https://github.com/tommyjtl/procedural-3d-skills

Use the procedural-3d skill throughout development. Work exclusively within this project directory.
```

Replace `{scene}` with the subject and action. Include the runtime, duration, essential view or asset restrictions when they matter. A static asset needs no film brief.

## Start here

Read [SKILL.md](procedural-3d/SKILL.md) first. Open each reference when the problem comes up. For a local copy, put the complete `procedural-3d/` folder under `skills/` in the project and replace the URL with `./skills/procedural-3d/SKILL.md`.

If you have only the URL, you can put a fresh copy in an unused directory inside the project.

```sh
git clone --depth 1 https://github.com/tommyjtl/procedural-3d-skills.git .procedural-3d-skills
```

The entry point is now `.procedural-3d-skills/procedural-3d/SKILL.md`. Adjust example paths to match. Keep `scripts/` and `lib/` with the guide. A web search can resolve an unfamiliar construction detail, but the skill works without a search service. To judge the art, the agent or a reviewer needs to see the rendered images.

## Guides and tools

- [First prompt and resume prompt](procedural-3d/prompts/start.md)
- [Get a first render without a server](procedural-3d/references/first-study.md)
- [How to design a part for the camera](procedural-3d/references/close-work.md)
- [How to build foliage and eroded surfaces](procedural-3d/references/living-surfaces.md)
- [Check a generated mesh for invalid buffers](procedural-3d/references/common-failures.md#an-entire-population-or-layer-fails-to-draw)
- [Camera visibility and occlusion checks](procedural-3d/references/sightlines.md)
- [Measure sliding at a moving contact](procedural-3d/references/mechanical-animation.md#test-the-moving-contact)
- [Visible area per mesh and instance](procedural-3d/references/screen-coverage.md)
- [Seeded conifer geometry with three detail levels](procedural-3d/references/conifer-study.md)
- [Browser captures and matched comparisons](procedural-3d/references/browser-review.md) with an optional [Node script](procedural-3d/scripts/review.mjs)
- [Workflow for a longer build](procedural-3d/HANDOFF.md)
- [An art direction pass for a working scene](procedural-3d/prompts/second-look.md)
- [Visual review](procedural-3d/references/visual-feedback-loop.md) and [delivery](procedural-3d/checklists/final-delivery.md)

Inspect the results at the intended display size. The capture tool detects replay differences, stale receipts and browser errors. It cannot decide whether an image is convincing.

## Check the capture tools

For contributors, the browser tests use Node, Three.js, Playwright Core and local Chrome. Run from the repository root. Set `CHROME_PATH` if Chrome is installed at a custom path.

```sh
npm install --no-save --no-package-lock three playwright-core
node --test tests/review.test.mjs
```

The tests exercise capture, mismatched inputs, error handling, replay, geometry and the runnable studies in the guides.
