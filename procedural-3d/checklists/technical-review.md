# Technical review

Record the observed value or failing case beside each applicable check.

## Scene

- [ ] One documented unit scale, handedness, up axis, local forward and transform order.
- [ ] Travel and joint poses derive from declared state. Test limits, reversals, pauses and loop boundaries.
- [ ] Seeds and random streams are stable by layer and object. Density or quality edits leave unrelated placement alone.
- [ ] Ground queries match rendered triangles. Clearances include the moving envelope, near plane and alternate aspect ratios.
- [ ] Mesh normals, winding, UV seams, material domains and shadow casters survive an off-axis view.

## Runtime

- [ ] Log the actual backend and adapter or mark them unknown. Confirm the intended color target and sampleable depth path.
- [ ] Cold reload with error capture. Test plain and instanced variants. Reject missing shader programs even if a canvas appears.
- [ ] Check WebGL warnings as well as exceptions. Use the [geometry audit](../references/common-failures.md#an-entire-population-or-layer-fails-to-draw) on generated Three.js meshes. A rejected draw can leave a plausible frame with a whole layer missing. Verify index ranges against every active attribute, item sizes, finite values and instance capacities, especially after a branch skips one attribute or adds a cap.
- [ ] Verify one final display transform. Test with atmosphere, post and auxiliary passes individually disabled.
- [ ] Auxiliary passes restore light flags, visibility, clipping, targets, viewport and detail. Check first-frame replays after unrelated seeks.
- [ ] UI hiding, manual movement, resize, preset changes and rebuilds preserve timing and expected state.
- [ ] Time normal playback separately from capture. Record sample count, output and internal pixels, mean and p95 intervals, calls, triangles, pass coverage and submission times.
- [ ] Repeat a warmed traversal through every mode. Compare resource counts at the same endpoint. Explain retained growth or report what was unmeasured.
- [ ] Compare the optimized frame and neighboring times with the last accepted version. Test the cheapest supported setting.

For failures start with [triage](../references/common-failures.md).
