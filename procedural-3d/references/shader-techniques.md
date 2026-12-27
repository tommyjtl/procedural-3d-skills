# Choosing and debugging render passes

Select the backend from the user's requirements and a small compatibility experiment. Keep procedural scene data and simulation independent of renderer-specific bindings. Pin library revisions for shader integrations.

## A rendering feature works in isolation but fails in the capture target

|Aspect|Guidance|
|---|---|
|Symptom|Missing depth, black postprocessing, unsupported materials, or different appearance in headless capture.|
|Cause|The feature path was assumed from the API name. Formats, samples, texture filtering and shader customization depend on the actual renderer.|
|Technique|Before production, draw one textured object with depth, the intended custom shading, a bright value above display white and a transparent edge. Render to the proposed target, sample it and save a frame in the real browser. Compare the simplest direct path. Record adapter, backend and compile logs.|
|Why it works|One vertical slice exercises the interfaces that become expensive to replace later.|
|Verify|Confirm depth order, unclipped source data, one output transform and matching headful and automated composition. If supporting two paths, run the fixture on both.|
|Common mistakes|Equating WebGL2 with software, assuming a renderer flag proves native acceleration, or maintaining two untested implementations.|
|Skip or adapt|If backend choice is mandatory, keep it and adapt the technique. For a preference, direct GLSL control can favor WebGL2. A compute-heavy design or a required node graph can favor WebGPU and TSL. Neither choice proves speed.|

## One material disappears while the rest of the image renders

|Aspect|Guidance|
|---|---|
|Symptom|The canvas and ready indicator look healthy, yet terrain or instances vanish. A console warning precedes invalid draws.|
|Cause|Compilation failed in one variant, a source insertion swallowed a directive, or a vertex attribute is absent in instanced draws.|
|Technique|Make capture fail on shader and page errors. Print the expanded source with numbered lines around the first error. Replace the fragment stage with constant color, then restore inputs one at a time. Assert each insertion anchor occurs exactly as expected. Put preprocessor directives on their own lines. Distinguish program cache keys for distinct source variants.|
|Why it works|Finding the first broken interface avoids chasing secondary errors. A constant output separates geometry and visibility problems from shading.|
|Verify|Exercise instanced and plain variants, shadows, fog and each quality path after a cold reload. Check that the affected object appears in color and depth.|
|Common mistakes|Trusting type checks, swallowing console output, hot-reloading during a capture, or globally changing a shared shader chunk on every reseed.|
|Skip or adapt|For node systems inspect generated stages, graph bindings and pipeline diagnostics instead of patching shader strings.|

## Reflections change after a camera jump

|Aspect|Guidance|
|---|---|
|Symptom|The same frame differs only on a shiny floor or water. Rendering it twice seems to fix it.|
|Cause|An offscreen pass inherited stale transforms, shadows, clipping, visibility, temporal buffers or detail decisions from the preceding view.|
|Technique|For a plane, reflect the eye, forward and up vectors, clip geometry on the submerged side and project the reflected color into the surface. Update matrices after camera changes. Hide the reflector during the pass. Explicitly choose caster state for that view. Restore every modified state even on failure. Use coarser silhouettes and lower resolution only where visually justified.|
|Why it works|A planar reflection is another view of the scene. A complete state boundary makes its result independent of who rendered last.|
|Verify|Compare a direct seek to B with A→B and C→B. Include a camera that skips reflection. Save both the auxiliary target and the final frame on the first draw at B. If the target differs, check the reflected camera and pass state. If only the final frame differs, isolate the surface shader, compositing and temporal history.|
|Common mistakes|Only saving the render target, forgetting the viewport or light flags, sampling the current output, mirroring viewer-relative particles, or changing the main-view LOD permanently.|
|Skip or adapt|Rough surfaces and small projected areas may need only a filtered environment approximation. Nonplanar surfaces require another reflection model.|

```text
saved = snapshot(changedState)
try
    installAuxiliaryCameraAndClip()
    installPassVisibilityAndLightPolicy()
    renderToAuxiliaryTarget()
finally
    restore(saved)
renderMainView()
```

For a unit plane normal n and plane dot(n,p)+b=0, reflect a point by subtracting 2n(dot(n,p)+b). For directions omit b. Check the handedness and clipping convention of the chosen renderer.

## Effects show squares, detached puffs or harsh seams

|Aspect|Guidance|
|---|---|
|Symptom|A plume starts in midair, covers the action, repeats its pattern or cuts sharply against geometry.|
|Cause|Spawn positions use the current emitter for old particles. Flat opacity, synchronized ages and missing depth fade expose the primitive.|
|Technique|Evaluate the emitter at birth time. Keep young particles close, separate initial velocity from wind drift, vary projected shape and density, then fade with age. For allowed particles, combine radial falloff with band-limited noise. Use scene depth to soften intersections. Reserve one clear interval per action cycle.|
|Why it works|Younger samples maintain contact while older ones reveal travel. Controlled opacity preserves occlusion cues and focal detail.|
|Verify|Compare a backlit view, an off-axis close-up, an on/off pair and a short strip at the fastest motion. Look for a visible mouth-to-plume gap and watch hard silhouettes behind it.|
|Common mistakes|Fading every particle to zero just as it leaves the source, sorting only once, writing depth for translucent edges, or using the effect to hide disconnected joints.|
|Skip or adapt|If the brief requires a solid volume from every angle, use a density field and bounded integration. Never use a flat effect as a substitute for required physical scenery.|
