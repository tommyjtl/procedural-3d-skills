# Start here

Give the agent the creative brief and the short prompt in `prompts/start.md`. All paths here are relative to the folder containing `SKILL.md`. No skill manager is required. Choose an original subject, proportions, palette and motion. The guide supplies a method.

## Tools to arrange

- An editor or coding agent, a local runtime and a renderer with geometry, material, camera and depth support. For a browser project a package manager, local server, Three.js and TypeScript are one suitable setup.
- A way to run the real target, log shader errors, freeze state, save screenshots and replay exact times. A browser controller such as Playwright is useful. Manual capture with recorded settings also works.
- An image viewer or authorized visual reviewer, a frame timer, render counters and reversible snapshots. Git is convenient. Use a video encoder only if a movie is requested.

## Lessons ranked by visible impact

1. Protect the subject contour. Move the camera or backdrop until its action is clear at a glance.
2. Establish scale with known dimensions, load-bearing contact and a low viewpoint before filling a landscape.
3. Give each depth band a distinct contrast range. Place highlights where they explain a surface or action.
4. Build the joints and openings that the lens can resolve. Check what hides them after scenery and effects arrive.
5. Keep a second view whose job is to disprove the first. A diagnostic angle may deserve a place in the edit.
6. Replay from unrelated states. Renderer history can survive a perfectly deterministic animation clock.

## Implementation sequence and review gates

|Stage|Produce|Advance when|
|---|---|---|
|Target|One lit object, depth and deterministic capture|The actual device path is known or recorded as unknown. Two identical requests reproduce the pose.|
|Layout|Matte subject, supports, occupied space, horizon|Subject and scale witness read in a small image. A reverse view shows contact.|
|Construction|One finished assembly and its motion|Side, end and joint studies agree through the range of travel.|
|Environment|Landforms, grouped scatter, material samples|Ground and overhead checks reveal no gaps or abrupt masks along the required route.|
|Light|Key, fill, environment, then air and finish|With effects disabled the form still reads. With them enabled the eye lands where intended.|
|Sequence|Motivated views and required controls|The opening, cuts and exits work in motion and seeking preserves the scene.|
|Refinement|Matched pairs, one fresh critique, repair and retest|The biggest distraction is gone in both the principal and adversarial view.|
|Release|Timed build and distribution test|The brief and final checklist pass, or unresolved gaps are explicitly reported.|

Adapt the gates to the brief. For a static subject replace mechanism tests with off-axis and grazing-light checks.

## Ten mistakes to avoid

1. Building a full world before rendering one frame.
2. Assuming an acceleration flag identifies the active GPU.
3. Changing the seed, lens and shading in one comparison.
4. Spending triangles on invisible seams while large edges stay razor sharp.
5. Spreading equal detail and contrast everywhere.
6. Attaching objects to a different surface than the one drawn.
7. Using fog or glow to hide geometry errors.
8. Animating connected parts with independent clocks.
9. Timing screenshot writes as frame rendering.
10. Calling an unviewed output polished.

## Working with a small model

Read the skill entry, one reference section and one checklist at a time. Keep a short project note containing the replay command, last good checkpoint, observed defect, one edit and its pass condition. If a patch fails twice, restore the good version and run a smaller diagnostic. After compaction reproduce the saved frame before changing code. For fuzzy visual judgments, send a matched image pair and one concrete question to a reviewer who can see it. Record the reply separately from the proposed cause.
