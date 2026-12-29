# Capture a browser scene

Use the project's existing capture tooling when it can freeze, reproduce and compare frames. Otherwise use [review.mjs](../scripts/review.mjs). It runs from the **scene project** with Node and that project's Playwright or playwright-core. An installed Chrome, Playwright Chromium or a local executable selected by `CHROME_PATH` works. If reading the pack via the web, get the script from the same revision, inspect it and keep it inside the project. No external service or API key is needed.

For a new project without an app, start with a [one-file study](first-study.md). Both modes support the optional measured checks shown there.

## Expose a very small hook

When a local review flag is set, stop the presentation loop, hide the interface immediately and expose `window.__p3d.frame(spec)` after the scene is ready. The hook must apply the entire requested state, including defaults, and draw once. Return plain data. Adapt these application functions to the project.

```js
if (new URLSearchParams(location.search).has("review")) {
  stopPlayback()
  hideInterfaceImmediately()
  window.__p3d = {
    async frame(spec) {
      await prepareWorld(spec.seed ?? initialSeed)
      selectView(spec.view)
      evaluateAt(spec.time)  // pose, camera, effect ages and focus
      drawFrame()             // include shadows and auxiliary passes
      return {
        time: timeline.renderedTime, view: activeView.id, revision: THREE.REVISION,
        eye: camera.position.toArray(), fov: camera.fov,
        calls: renderer.info.render.calls, triangles: renderer.info.render.triangles
      }
    }
  }
}
```

Report the time and view actually drawn. In capture mode remove the loader and hide all overlays without fades, including after user inactivity. Check the first image for residual text or controls. Returning the inputs blindly defeats stale-frame detection. For a fixed-step engine request representable timestamps. Add resolved seed, buffer size, view matrices, world-space joint residuals or projected landmarks to the receipt as needed. For multiple passes, reset the render counters once at frame start and sum all submissions. Keep controls disconnected from wall time while capturing.

## Record comparable states

Start a local preview and save a small `plan.json`. Each id is a unique file stem. The example's crop is [left, top, width, height] in output pixels. Choose bounds that actually surround your feature. Optional fields on a frame are passed through to your hook.

```json
{
  "url": "http://127.0.0.1:5173/?review",
  "width": 1280,
  "height": 720,
  "frames": [
    { "id": "action", "time": 1.25, "view": "film", "crop": [380, 180, 440, 360] },
    { "id": "reverse", "time": 1.25, "view": "reverse" },
    { "id": "exit", "time": 3.6, "view": "film" }
  ]
}
```

```sh
node skills/procedural-3d/scripts/review.mjs plan.json review/01
# After an edit, keep the plan fixed
node skills/procedural-3d/scripts/review.mjs plan.json review/02 review/01
```

**Open** `sheet-1.jpg` and any following sheets, then `frame-*.png` or `crop-*.png` for close inspection. When a previous directory is supplied, each row pairs an earlier view on the left with the new one on the right. A new directory is required. Reframed shots can share a time but cannot prove a surface improvement. Compare actual camera receipts too. Keep the same renderer and library versions for controlled changes. The browser, GPU, engine revision, transforms and internal render size can each affect the comparison. Use the previous directory even after a failed measurement if its matching frames were recorded. If measurements change but the image stays identical, identify whether you corrected a test, changed hidden geometry or failed to draw the new state. A test correction is distinct from a visible repair. Freeze the test and render a view that would reveal the fault.

For a wrapping timeline, set top-level `"loopSeconds": 12` for a 12-second loop. The tool then accepts a reported time of zero for a request at exactly 12. This checks equivalent phase. It cannot detect a discontinuity from 11.99 to zero. Inspect both sides of the seam.

Serious WebGL warnings such as invalid draw operations count as errors. Other warnings are recorded separately. The manifest records browser, detected WebGL renderer of the largest displayed canvas where available, receipts, errors, warnings, approximate display luma and changed pixels. Difference and luma statistics cover the named crop if supplied. `below8` and `above247` are fractions of near-black and near-white display pixels. Compare the same area across lighting passes. A dark silhouette or a bright window can be intentional. A separate replay test repeats the **whole first frame** at the end, including a cold first draw. Set top-level `"strictReplay": true` to fail on any changed RGB pixel, or `"replay": false` for deliberately nonrepeatable work. Otherwise a difference produces a warning and a replay image. A uniform area is a warning only. A canvas stretched above its drawing buffer also triggers a warning. If you see a 300 × 150 buffer inside a large viewport, check renderer size at boot and resize. A full-size CSS canvas or postprocessing target can hide an unsized renderer. For Three.js, set the renderer pixel ratio and call `renderer.setSize(width, height, false)` as well as sizing the composer. Update camera projection and dependent targets in the same step. Inspect the cause. A precise frame match says nothing about beauty, attachment or smooth movement.

## Test motion separately

Use a short plan of adjacent frames at the delivery cadence around the fastest change, each cut and the loop seam. For a moving part also sample evenly through one full period. Space them by `period / samples`, then include the repeated phase. Use unique ids. Look at the contact sheet in time order, pause on the worst phase and compare it with the baseline at the same instant. A smooth sequence can still slip relative to the ground. Compare travel with rotation or track the actual attachment transforms.

Do timing in the playing app with captures disabled. Screenshot throughput includes readback, compression and disk writes.
