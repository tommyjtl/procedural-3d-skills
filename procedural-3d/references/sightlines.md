# Measure what the camera can see

Use [sightline.mjs](../lib/sightline.mjs) to answer a narrow question. Does a feature stay inside the frame, how large is it, and do selected objects cross it during a move? The measurement is independent of the linkage or animation solver.

## Define a feature, a shot and its likely obstruction

Pick two world points on the **visible part**, for example the upper and lower edges of a moving clasp. Pose the subject and camera at the same time. Use the image dimensions of the active camera viewport, excluding any letterbox outside it. In the [one-file study](first-study.md) import the helper from `procedural-3d/sightline.mjs`. In an app use its actual local module path.

```js
import { sightline } from 'procedural-3d/sightline.mjs'

// Run inside the frame function after evaluating the pose.
scene.updateMatrixWorld(true)
camera.updateWorldMatrix(true, false)
const a = upperEdge.getWorldPosition(new T.Vector3())
const b = lowerEdge.getWorldPosition(new T.Vector3())
const trace = sightline(T, {
  camera, width: 1280, height: 720, a, b,
  blockers: [foregroundFrame, movingCover], samples: 7
})
return {
  trace,
  checks: [
    { name: "clasp inside the frame", value: trace.inFrameFraction, min: 1 },
    { name: "unblocked at the click", value: trace.clearFraction, min: 1 }
  ]
}
```

Set bounds only for the moments that need them. Intentional concealment during an approach can make a reveal work. To test one point, omit `b`. To project without raycasts, omit `blockers`. Update the camera's projection matrix after changing the lens or viewport.

- `spanPx` is the projected length before screen-edge clipping. `minimumInsetPx` is the smallest signed distance to the viewport edges. A negative margin means a point is outside. Both measurements become null when a sample is clipped by the depth range.
- `inFrameFraction` counts the share of sampled points inside the image. `clearFraction` counts the share both inside and clear of all listed blockers. It is null if no blocker list is given.
- `samples` contains screen positions, axial depths, status and the first blocking object's name when available. The tolerance near the landmark is in world units. Set it smaller than the separation you want to detect.

Use a short list of relevant opaque meshes. A raycast can be expensive on merged or instanced worlds. Avoid including the inspected object itself unless you deliberately want to test self-occlusion. Transparent glass, alpha cutouts, shader displacement, particles, bloom and defocus require **image inspection**. Five clear rays do not prove a clear image.

## Inspect the worst phase

Sample a whole turn or the full travel, including the shot boundaries. Save the lowest-visibility time, a typical time and their actual images. If a foreground structure cuts through the action, test a different time on the route, lateral eye position or lens at a similar subject size. Preserve the structure. Check the entire action again after final effects. Distinguish a camera fix, a corrected diagnostic and an actual physical change in the record.
