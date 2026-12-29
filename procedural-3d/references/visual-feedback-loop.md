# A repeatable visual improvement loop

Use the smallest review that can reject a bad edit. Expand coverage at milestones. Keep the brief, reversible source checkpoint and images together in the new project's own review area.

For browser work the [capture guide and script](browser-review.md) implement this workflow with a small scene hook.

## 1. Make a frame reproducible

Provide a development control surface for readiness, absolute time, pause, seed, view, lens, environment, quality, UI visibility, explicit draw and stats. A command line, URL or in-process test fixture works. Freeze camera smoothing, random jitter, exposure adaptation and simulation during comparisons, or reset and advance them from a declared starting state.

```text
for case in reviewSet
    select build, seed, backend and output size
    wait for the requested world revision and resources
    stop wall-clock updates and hide interface
    set quality, lighting, view, lens and simulation time
    evaluate pose, camera, effects, shadow and auxiliary passes
    draw once and wait for the matching frame ID
    fail on page errors, shader errors or stale frame ID
    save lossless frame, actual matrices, state and counters
    open the result
```

If seed changes reload the world, reconnect before applying the remaining settings. Keep a first-frame test separate from any warmed image. Use a stable build without live reload. Save a lossless master for comparisons and a smaller sheet for triage. Avoid replacing earlier captures. Record revision, output and internal size, renderer identity, color settings, seed, time, view, quality, pass flags and any missing fields.

## 2. Choose views by the errors they can catch

|View|Question|
|---|---|
|Principal composition, plus a wider view|What reads first and what gives scale?|
|Three-quarter, silhouette and reverse|Does the construction survive around the back?|
|Closest joint or surface|Do anchors meet and highlights describe the material?|
|Ground and overhead|Where are seams, floating roots, artificial borders or blocked paths?|
|Inside or underneath|Do thickness, support and parallax survive?|
|Reflection or effect-heavy angle|What is duplicated, clipped or history-dependent?|

Adapt to the subject. For a floating observatory include a waterline horizon, a docking clearance view and an interior sightline past a moving shutter. Keep the old camera ID when improving a lens by creating a separate candidate ID. Mark differently framed comparisons as editorial, not controlled.

Capture a few evenly spaced points for coverage and short runs of adjacent frames at display cadence near fast motion, contact, cuts, transparencies and LOD boundaries. Sweep a full mechanism period. Compare B directly, A→B and C→B, including a view that disables a pass. Inspect difference regions at full resolution. Exact comparisons require the same deterministic environment. For cross-device comparisons separate isolated rounding noise from coherent outlines or moving patches.

## 3. Look before diagnosing

Open the whole frame at thumbnail size. State the first two shapes you notice. Then inspect a native-size crop of the disputed region, a second angle and neighboring frames. Log the observed symptom before the suspected cause. A pixel difference locates change. Only inspection can establish whether it helped.

Use the [visual checklist](../checklists/visual-review.md) for category scores. Add a subject-specific test, such as “the cable stays tangent to the drum while the load reverses.” Give the [art critic](../prompts/visual-critic.md) images without code or prior conclusions. Give the [engineering reviewer](../prompts/graphics-reviewer.md) the replay inputs and diagnostic evidence separately. If independent review is unavailable, shuffle the pairs and do a second self-review. Identify it honestly.

## A better hero hides a regression

|Aspect|Guidance|
|---|---|
|Symptom|The favored still improves while another view clips or a previously clear action disappears.|
|Cause|Review selects the winner from changed inputs or optimizes only one frame.|
|Technique|Sort failures by visibility, importance to the brief, time on screen and confidence in a cheap test. Fix missing geometry and broken contact first. Next fix silhouette, light, motion, then secondary finish. Save a top-five list or fewer if fewer defects are evident. Change one cause. Compare matched baseline, candidate and a protected view.|
|Why it works|An explicit counterexample prevents a localized win from masking a larger loss.|
|Verify|Accept, revise or revert with a named image region, a temporal result and a timing delta when relevant. Reopen the last accepted version before replacing it.|
|Common mistakes|Choosing by average score, presenting a new lens as a material gain, using a more favorable seed or keeping an expensive edit invisible in every required view.|
|Skip or adapt|For a deliberate recomposition compare both edits on their own terms, then freeze a new baseline and retain the old one.|

Example decision record

```text
Case        Hatch opening, side study, same light and seed
Observed    Silhouette merges with a dark column during the lift
Hypothesis  Projection overlap rather than insufficient exposure
Trial       Shift the test camera laterally, leave exposure alone
Expected    A continuous strip of sky between hatch and column
Protect     Keep the payload and the pivot visible from below
Decision    Keep only after checking the full lift and the low view
```

## The agent forgets what was tested

|Aspect|Guidance|
|---|---|
|Symptom|After compaction the agent changes units, rebuilds working systems or repeats an expensive failed trial.|
|Cause|Decisions, repro settings and failed alternatives lived only in the chat.|
|Technique|Write a short state note after each accepted or rejected pass. Preserve the original brief separately. Include the next experiment and what would falsify it. Keep high-volume logs and images on disk. Reopen only the relevant pair on resume.|
|Why it works|A reproducible checkpoint is smaller and more reliable than an expanding narrative.|
|Verify|Start a fresh context using the note. It should be able to reproduce the accepted view, identify the last rejected change and choose the next test.|
|Common mistakes|Storing only a task list, assuming a screenshot is accessible in the next context or changing the environment before reproducing the baseline.|
|Skip or adapt|For a single tiny correction one decision entry is enough. Never discard a user's changed requirements during compression.|

```text
Goal and constraints / updated user decisions
Units, axes, time source, module owners and attachment contracts
Last accepted revision / run and capture recipes / environment
Evidence paths / visible improvement / protected view
Rejected trial and reason / unresolved risks
Next single edit / expected change / rollback point
```

## Refinement never converges

|Aspect|Guidance|
|---|---|
|Symptom|Passes add cost while the same two defects survive, or the agent declares victory when the program compiles.|
|Cause|The definition of done lacks perceptual and functional tests.|
|Technique|List the non-negotiable outputs. Require an inspected principal frame, correct scale and contact, no distracting break in required motion, passing interaction and delivery checks, and measurements against the stated target. Run a dedicated regression pass after the initial full scene. Stop optional polish when repeated matched tests show no audience-visible gain worth the cost.|
|Why it works|Acceptance is tied to what the viewer can see and what the user can run.|
|Verify|From a fresh launch, show the best and weakest required frames, replay the hardest segment and account for each unmet requirement. Separate accepted tradeoffs from open blockers.|
|Common mistakes|Stopping at a score threshold, inventing a mandatory number of passes, or treating an unobserved property as a pass.|
|Skip or adapt|If a user requires further passes or a hard failure remains, keep working on those. When a needed capability is unavailable, report the gap and supply the exact pending test.|

## 4. Limited vision or context

Use one crop pair with identical bounds and a small locator thumbnail. Ask a binary question plus “unclear.” For a text-only model, test visible bounds, depth ordering, pin residual, coverage and frame deltas, then send readable images to an authorized viewer if available. A histogram cannot tell you whether a scene is moving or beautiful. Keep the aesthetic verdict pending when nobody has seen the frames.
