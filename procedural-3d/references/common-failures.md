# Failure triage

Pick the closest visible symptom. First preserve a failing frame. Bypass one layer at a time in reverse order from the display back to geometry. Restore each layer after testing it. Treat the cause column as a hypothesis until the prediction holds.

|First observation|Smallest discriminating test|Next reference|
|---|---|---|
|Looks like primitive shapes|Neutral material, grazing key, second angle|[Geometry](procedural-geometry.md)|
|Feels tiny|Lower eye, expose a familiar support, remove blur|[Art direction](art-direction.md)|
|Scenery looks sprayed on|Inspect population masks from above|[Terrain](terrain-and-vegetation.md)|
|Black metal|Rotate a broad reflection source|[Materials](material-authoring.md)|
|Muddy distance|Compare flat silhouette and haze bypass|[Lighting](lighting-and-atmosphere.md)|
|Only one material disappears|Check first compiler error and flat output|[Shader techniques](shader-techniques.md)|
|A reflection changes after a seek or camera jump|Compare the first reflected image and the final composite from different histories|[Shader techniques](shader-techniques.md)|
|Joint comes apart|Display both endpoints in world coordinates|[Mechanics](mechanical-animation.md)|
|Sharp still, unpleasant move|Inspect a short strip without shake or blur|[Cinematography](cinematography.md)|
|Hitch at one angle|Tag shadow, mirror and detail counts separately|[Performance](performance.md)|
|Looks different after a restart|Compare manifests before judging images|[Visual loop](visual-feedback-loop.md)|

## An entire population or layer fails to draw

A landscape can still have a skyline after a draw fails. Check console warnings for invalid WebGL operations. Preserve object names on merged geometry and instance batches. For Three.js, run the [geometry audit](../lib/geometry-audit.mjs) once after construction, when the intended instance counts are set. In an application, import by the actual local path. The example uses the [study runner](first-study.md) import name.

```js
import { auditGeometry } from 'procedural-3d/geometry-audit.mjs'

const scan = auditGeometry(scene)
if (scan.issues.length) throw Error(JSON.stringify(scan.issues.slice(0, 6)))
```

The report identifies the object, geometry and suspect attribute. Compare the largest referenced index in the draw range with the record count of each per-vertex buffer. The last valid index is count minus one. Check the first and last row of a grid, seam closure, extra caps, and optional branches that append a position but omit the corresponding normal, color or UV. Do the same for instance capacity. Fix the generator before changing light, exposure or fog. Confirm the formerly missing layer in a fresh render.

This is a CPU-side inspection of Three.js buffer attributes plus instance counts. It also examines hidden children and may flag unused attributes. It does not validate custom GPU storage, draw groups, materials, deformed output or appearance. For very large debug builds, pass `{finite:false}` to skip the full numeric scan. Run the complete check at a milestone.

## Flicker could be depth fighting, aliasing or simulation jitter

|Aspect|Guidance|
|---|---|
|Symptom|Fine strips flash as the camera moves or a surface alternates between two colors.|
|Cause|Nearly coincident triangles compete in depth, tiny patterns undersample, or transforms advance inconsistently.|
|Technique|Pause simulation and move only the camera. Hide one overlapping layer. Replace the surface pattern with a constant. Then lock the camera and move only the object. If overlap is implicated, share one surface or separate it physically. For undersampling, filter or simplify. For motion, log transforms at the same time.|
|Why it works|Each isolation removes a different path from world state to the pixel.|
|Verify|Compare a slow pan and a fixed-camera motion strip. Inspect depth and object IDs where the colors alternated.|
|Common mistakes|Using polygon offset on everything, setting the near plane arbitrarily close, blurring a transform error or diagnosing from one JPEG.|
|Skip or adapt|Intentional interference patterns require signal-aware filtering. Preserve the effect within the desired viewing range.|

## A render looks milky or unexpectedly dark after postprocessing

|Aspect|Guidance|
|---|---|
|Symptom|An intermediate looks plausible but the final frame changes midtones dramatically. Colored edges clip.|
|Cause|Color textures were decoded twice, data maps were decoded as colors, fog changed color domain, or two stages both apply the display curve.|
|Technique|Track the color space and numeric range at every boundary. Decode color once, keep normals and scalar maps as data, light and composite in linear space, then apply the intended display transform once. Test a gray ramp and over-range highlights before restoring effects.|
|Why it works|Linear mixing preserves predictable energy relationships. A known ramp exposes incorrect encodings without judging subject matter.|
|Verify|Trace a middle gray value to output through direct and offscreen paths with identical final transforms. Verify highlights survive until the intended compression stage.|
|Common mistakes|Retuning every light to hide a pipeline error, or comparing raw linear samples directly to display-encoded byte values.|
|Skip or adapt|For deliberately display-space styling, label and isolate the stage. Do not decode a signal already supplied linear.|

## Geometry clips only between reviewed poses

|Aspect|Guidance|
|---|---|
|Symptom|A clean pair of endpoints hides an intervening obstruction or an open seam.|
|Cause|Rendered surface, camera envelope and path sampling do not share a continuous clearance test.|
|Technique|Bisect the interval to find the first bad pose. Draw camera frustum corners and swept bounds. Disable a suspect occluder briefly, then retest against the rendered surface. Repair the path, opening or object placement according to which contract is broken.|
|Why it works|The earliest failing pose usually exposes a simple boundary crossing before many surfaces overlap.|
|Verify|Replay the bracket forward and backward at the output cadence and at intermediate substeps. Recheck alternate aspect ratios and any allowed path variations.|
|Common mistakes|Deleting a required obstacle from all views, testing only a center ray or moving the camera so the missing surface is behind the viewer.|
|Skip or adapt|Motivated foreground wipes can obscure a subject. They still need a clear entry and exit and should not reveal backfaces.|

## The captured frame is stale or blank

|Aspect|Guidance|
|---|---|
|Symptom|The build runs interactively but automated images repeat, miss a pass or show only the background.|
|Cause|Capture races resource upload, a world reload or buffer presentation. Inactive tabs and software fallback can change scheduling.|
|Technique|Log requested and rendered IDs, active adapter, errors and actual buffer dimensions. Render on demand after resources and camera matrices settle. Read the intended target before it is discarded or capture the presented page after a matching frame acknowledgement. Repeat on a static build if the dev server reloads.|
|Why it works|A matching revision and frame ID establish that the requested world was drawn. Diagnostics separate a readback race from a shader failure.|
|Verify|Request clearly different poses in alternation. Check subject visibility and returned state, then require the repeated pose to match.|
|Common mistakes|Waiting an arbitrary timeout, forcing a GPU flag and assuming success, or enabling expensive preserved buffers in normal playback by default.|
|Skip or adapt|For asynchronous pipelines use a completion signal appropriate to the backend. Keep synchronous readbacks out of performance measurements.|
