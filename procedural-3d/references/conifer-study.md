# A conifer under three lenses

Use [conifer.mjs](../lib/conifer.mjs) for an evergreen with individually supported sprays, optional snow and a broken edge. It generates a new mesh from numbers. Use it as a construction study, or adapt the code when the brief allows helper code. For a different species or a stylized simplification, keep the useful rules and choose an appropriate form.

## First look

With the complete pack, [study mode](first-study.md) resolves this import. This is a whole sketch module.

```js
import { coniferGeometry } from 'procedural-3d/conifer.mjs'

export default function build({ THREE: T, scene }) {
  const material = new T.MeshStandardMaterial({
    vertexColors: true, side: T.DoubleSide, roughness: 0.93
  })
  const tree = new T.Mesh(coniferGeometry(T, {
    seed: 198, height: 12, radius: 2.5, snow: 0.73, detail: 'near'
  }), material)
  scene.add(tree)
}
```

Use an eye at `[3,4,16]` aimed at `[0,6,0]` with a 45° vertical field of view. Check below the crown from `[2.4,1.4,3]` toward `[0,4,0]`. Try the same two views with the snow off and a different seed.

**In an application**, copy `lib/conifer.mjs` into your project's source and import it by its actual relative path. The short import name above is provided only by the study runner. Pass your own Three.js namespace to avoid a second engine instance. No images, models or runtime dependencies besides Three.js are required. Retain the helper in any source distribution that references it.

## Author a family

The result is one non-indexed `BufferGeometry` with position, normal and linear vertex color. The base is at the origin, Y is up and a few roots extend below the base. There are no UVs. Keep the material double-sided for thin sprays. Use a separate instanced batch if other geometry has incompatible attributes.

|Input|Interpretation|
|---|---|
|`seed`|Stable integer per prototype. Controls the fork layout, missing branches, tilt direction and individual clusters.|
|`height`, `radius`|Nominal trunk height and crown reach in local units. Tips can extend beyond the radius. The default height is 12 and radius is 17.5% of height.|
|`crownBase`|Fraction of trunk below the first living branches. Vary from a low open-grown tree to a tall bare forest trunk. Keep it in [0, 0.9).|
|`droop`, `lean`|Downward bend relative to branch length and top displacement relative to height. Begin near 0.34 and 0.018.|
|`snow`|Coverage in [0,1]. Affects load, distribution and raised deposits on the upper surfaces. Defaults to 0.|
|`needles`, `bark`, `powder`|Three.js color inputs. Use muted local color and shape highlights with your light rig.|
|`detail`|Use `near` when individual forks resolve, `mid` for groups and `far` only for small silhouettes. The far version is visibly angular at close range.|

Start with a few distinct prototypes. Use the same seed and dimensions for each prototype's detail levels. Rotate and scale instances, vary crown base with competition and leave paths, rock shelves and openings. Reuse geometry and material per prototype. Avoid regenerating geometry per frame or per placed tree.

Before locking the tiers, [measure the visible area](screen-coverage.md) of individual trees in the actual cut. Start from the camera path, then spend the close detail budget on the copies that fill the frame. Include trees entering at the edge. The geometry exposes its seed and detail level in `geometry.userData.conifer`.

One measured 12-unit tree takes tens of thousands of triangles near, thousands at mid distance and hundreds at the horizon. Count the real cost with `geometry.attributes.position.count / 3`. Limit close detail to the few trees visible to the lens, split large stands into cullable patches and test a transition in motion. Each level preserves the main scaffold but has a distinct silhouette. Switch away from the focus region or use a short stable transition. Use [terrain contact](terrain-and-vegetation.md) to place trunks. A displaced scene or wind system must apply its own transforms consistently to shadow and reflection passes.
