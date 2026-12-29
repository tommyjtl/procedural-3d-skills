# Get a difficult view on screen first

When a browser project has no renderer yet, use the study mode of [review.mjs](../scripts/review.mjs) with [study.mjs](../scripts/study.mjs). It runs a single project module in Chromium through Playwright's in-memory request handler. It uses the project's Three.js, a perspective camera, a sky light and a directional light. You design every shape. This is a quick way to compare two compositions before writing the rest of an app.

From the project directory, use installed `three` and `playwright-core` or `playwright`. Set `CHROME_PATH` if local Chrome or Playwright Chromium cannot be found. Keep both scripts together. If your project already renders, use the [browser workflow](browser-review.md) directly.

## Make the study small

Choose the one image most likely to fail. Write a short, self-contained ES module inside the project. In the example, two beams must sit beside each other with a visible slot. Substitute the shapes, dimensions and spatial relationship from **your** brief.

```js
// sketch.mjs
export default function build({ THREE: T, scene, key }) {
  const width = 1.6
  const pieces = [-1, 1].map(side => {
    const mesh = new T.Mesh(
      new T.BoxGeometry(width, 0.28, 3),
      new T.MeshStandardMaterial({ color: 0x7d4333, roughness: 0.65 })
    )
    mesh.position.set(0.86 * side, 0.5, 0)
    scene.add(mesh)
    return mesh
  })
  return spec => {
    key.position.fromArray(spec.sun ?? [-4, 6, 3])
    const [a, b] = pieces.map(m => new T.Box3().setFromObject(m))
    return { checks: [{ name: "clear slot (m)", value: b.min.x - a.max.x, min: 0.08 }] }
  }
}
```

The function receives `THREE, scene, renderer, camera, sky, key`. It can return a per-frame function that updates the objects from `spec.time` and returns a plain measurement object. The sketch may import from `three`. Write it without other imports or resources. Avoid accumulating state from previous frames. Put mutable dimensions in the module and keep the plan stable for before/after captures.

```json
{
  "study": "sketch.mjs",
  "width": 960,
  "height": 540,
  "frames": [
    { "id": "low", "time": 0, "view": "low", "eye": [1.8, 1.7, 5], "aim": [0, 0.5, 0], "fov": 38 },
    { "id": "back", "time": 0, "view": "back", "eye": [-1, 3.6, -4], "aim": [0, 0.5, 0], "fov": 38 }
  ]
}
```

Save the JSON as `study.json`. Run from the **scene project** and adjust the path to the pack if needed.

```sh
node skills/procedural-3d/scripts/review.mjs study.json review/study-01
```

Open `review/study-01/sheet-1.jpg`. Find an accidental tangent, wrong proportion, missing contact or weak silhouette. Adjust the design and run again with a new directory and the earlier directory as the last argument. Compare the images. Take the winning shape, dimension or eye position into the real scene, then recheck it there.

## Measure a relationship that a flattering image might hide

Either mode accepts a `checks` array on each frame receipt. Supply a nonempty name, a finite number and at least one inclusive bound (`min`, `max` or both). A failed bound exits nonzero after saving the evidence. The value is your measurement. The script does not infer contact from pixels.

- Measure a rod endpoint from the rendered transform and compare it to its intended socket in world space. Measure the maximum error over a full turn, including the independently moving second end.
- For neighboring wheels in the same plane, subtract the **two outer radii with flanges** from the axle spacing. A zero gap can still read as a tangent. Check actual rail contact and the projection in the filmed shot as separate conditions.
- For a fixed camera looking through a moving opening, measure the share of rays through the opening that reach the exterior. Cross-check visually because a transparent or decorative mesh can mislead a simple raycast.
- For plants, sample a few roots under the coarsest and finest terrain. Compare each foot against its actual support triangle. Inspect the most exposed root and the steepest slope from below.

Axis-aligned bounds work for the unrotated box example. On tilted or irregular objects use real landmarks or surface queries. A passed bound on a proxy proves only that proxy.
