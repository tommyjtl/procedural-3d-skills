# Put close detail where the camera sees it

A fixed number of expensive copies per region can put a coarse silhouette across the foreground, even with many detailed objects nearby. Inspect the largest visible instances along the **final camera move**, including the edges of the shot. Use this for repeated objects, articulated parts or a focal point behind several layers.

## Find the expensive mistakes

1. Save the normal frame. For a quick test give each detail level a different flat color, keep the rest opaque and dark, and inspect the same view. Include the hidden side of a turn, entrances and exits. If a simplified object dominates, identify that particular instance.
2. For many objects, use [coverage.mjs](../lib/coverage.mjs) in a separate Three.js review pass. This counts pixels left after depth testing. It handles opaque meshes and individual copies in an InstancedMesh. Run it **after** posing the scene and setting the projection. Keep the viewport aspect ratio. A smaller buffer makes the test cheaper.
3. Across several poses, rank copies by their largest visible area and how long they stay prominent. Preserve important thin edges and the main action even if they occupy little area. Reassign detailed prototypes to the visible copies. Keep the same seed, pose, scale and grounding. Use stable assignments through a shot to avoid popping.
4. Reopen the normal frame, compare the silhouettes, check adjacent frames and inspect cost with effects restored. If an upgrade obscures the subject, change the staging or density. Count the visible gain against render time and memory. A large area identifies where to look. It cannot tell you whether the result is beautiful.

## Run the check

In a [study](first-study.md) use the import below. In an application, copy the helper into the project and use the actual relative import. Pass the project's own Three.js namespace.

```js
import { opaqueCoverage } from 'procedural-3d/coverage.mjs'

// Call in a review frame, outside the live animation loop.
export function largestCopies(T, scene, camera, renderer) {
  const result = opaqueCoverage(T, {
    scene, camera, renderer, width: 960, height: 540,
    select(mesh, instance) {
      // Use names, your own metadata or a lookup by instance.
      return mesh.geometry.userData.conifer?.detail ?? mesh.userData.tier ?? null
    }
  })
  const largest = result.rows.filter(r => r.pixels > 0)
    .sort((a, b) => b.pixels - a.pixels).slice(0, 8)
  return { largest, skipped: result.skipped }
}
```

Return a nonempty label to select an object. Other supported opaque meshes still block it. Each selected row has a label, object name, instance index (null for an ordinary mesh), pixel count and a visible bounding rectangle. Give each batch a unique name. Keep your own stable instance identifier across rebuilds. The rectangle uses a top-left origin and exclusive right and bottom edges. A fully hidden selection gets zero pixels and a null rectangle.

Use `inset: [left, top, right, bottom]` for masked borders, in test pixels. Optional `mask: true` returns a row-major `ids` array. Zero denotes the background or an unselected object. Other values index `rows[id - 1]`. Save a colored copy outside the measurement record if needed.

## Limits

The helper draws an isolated, flat scene into a temporary WebGL target and reads it back synchronously. It changes render statistics. Use a normal single viewport, outside XR and render callbacks. It skips transparent surfaces, cutouts, shader materials, skinning, morphs, multi-material meshes and other unsupported cases. Review `skipped` before trusting a zero or an apparent gap. Custom vertex changes, clipping, overlays, depth tricks, reflections and postprocessing can all change visibility. Validate against the real image. For tiny features or specified obstacles, use [point and segment checks](sightlines.md) too.
