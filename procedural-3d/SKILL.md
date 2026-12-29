---
name: procedural-3d
description: Create, art-direct and refine original procedural 3D assets, environments and cinematic animation. Use when code must generate geometry, materials, lighting, effects or motion, especially in real-time browser scenes.
---

# Procedural 3D

Build the work and judge the rendered result. Treat the user's brief, chosen medium and constraints as authoritative. For an open brief choose an original design, a coherent visual style and a useful way to view it. For a procedural brief generate the visible assets in code. Keep references out of the runtime. Work inside the project. Never seek an existing solution to this brief.

## Before modeling

1. Name the one thing the viewer must see happening, the cue that tells them its scale, and the mood. Design a decisive still, the closest promised view and a second angle that could expose the illusion. For a film, sketch what changes on screen during each shot. For one asset, define how its profile changes as it turns.
2. Read [Building for the lens](references/close-work.md) before detailing the subject. Use [living surfaces](references/living-surfaces.md) for vegetation, eroded forms or scatter. If a construction fact matters and is unclear, use the [reference method](references/research.md). Skip research if unnecessary or unavailable.
3. Choose units, axes, contact surfaces, seed and one clock. Arrange repeatable capture **before** building a whole world. In a browser use [the review tool](references/browser-review.md) or existing equivalent tooling. For a large project use the [handoff](HANDOFF.md).

## Work from images

- **Block out.** Render simple masses, a ground contact, key light and depth in the actual target. Open the image. Try an alternative eye position at a similar subject size. Keep the more legible composition.
- **Finish a representative part.** At the nearest actual crop, build one complete join or organic cluster. Show how loads transfer, what overlaps, what is open and where the material changes. View it from the back and in grazing light. Correct the shape before repeating it.
- **Integrate.** Build out the world. Stage a specific sign of use or life where it can be seen. Connect the lighting, materials and effects to conditions in the scene. Watch the action with everything enabled. Does the designed detail survive the final angle, focus, distance, light and motion?
- **Direct a second pass after the whole piece works.** Open a contact sheet of the real edit, including cuts and exits. Choose its weakest moment. Look closer at that frame and at the best frame. Name the largest visibly unfinished area in each. Identify an omission even if the code already implements every noun in the brief. See [the review method](references/visual-feedback-loop.md).
- **Repair and compare.** For the most damaging issue predict a visible change, save the source and baseline, change one cause and recapture the same state plus a view to protect. Open both. Keep the better result. Repeat for obvious failures, including holes, intersections, unlit forms, generic repeated shapes and unreadable action. Revisit a polished shot after adding effects. An invisible improvement merits a different shot or a cheaper implementation.

Keep a short record of decisions, replay inputs and the next failure to test. Stop when the promised action and detail survive the required views, delivery checks pass and further matched tests have little visible value. If images cannot be seen, save them, check geometry and replay numerically, and state exactly which visual judgments remain open.

## Open only what helps the current decision

|Symptom or task|Reference|
|---|---|
|Subject merges with backdrop or looks miniature|[Art direction](references/art-direction.md)|
|Primitive forms, swept profiles, costly geometry|[Geometry](references/procedural-geometry.md)|
|Floating roots, terrain, holes and planting|[Terrain](references/terrain-and-vegetation.md)|
|Plastic or sliding finishes|[Materials](references/material-authoring.md)|
|Flat shadows, sky, glow or mist|[Lighting](references/lighting-and-atmosphere.md)|
|Custom effects or broken render passes|[Shaders](references/shader-techniques.md)|
|Detached parts, speed or replay|[Motion](references/mechanical-animation.md)|
|Lens, framing, continuity or focus|[Cinematography](references/cinematography.md)|
|Pacing, cost and quality tiers|[Performance](references/performance.md)|
|Unclear cause|[Failure triage](references/common-failures.md)|

Use the [visual](checklists/visual-review.md), [technical](checklists/technical-review.md) and [delivery](checklists/final-delivery.md) checks. Where authorized, request independent [art](prompts/visual-critic.md) or [engineering](prompts/graphics-reviewer.md) review. Report a runnable result, the most useful evidence and honest limits.
