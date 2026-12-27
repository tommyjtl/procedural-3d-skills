# Geometry that survives a second angle

Model the relationships that remain visible when a light moves. Start with a unit drawing in words. Identify the base, outer envelope, section thickness, attachment faces, moving pivots and clearance volumes.

## An object looks assembled from stock primitives

|Aspect|Guidance|
|---|---|
|Symptom|A housing ends in a perfectly sharp edge. Tubes disappear into a box and fasteners float over a flat face.|
|Cause|Primary volume exists but manufacturing transitions and joining surfaces are missing.|
|Technique|Draw a section through the part. For a pump, form the shell, shoulder, inset gasket, flange and inner return as a connected profile. Revolve a round profile or sweep a section along a stable frame. Put bolt heads on the flange's actual seating plane. Give pipes collars where they enter.|
|Why it works|Small changes of slope create moving highlights and occlusion lines. Seating and wall thickness imply how the part carries load.|
|Verify|View an untextured gray model under a grazing light. Orbit to the underside and inspect the negative space around each attachment.|
|Common mistakes|Coincident caps, smoothing across a hard crease, putting all seams in albedo, or rounding every edge equally.|
|Skip or adapt|For distant parts whose outline and glints never resolve, bake the transition into a material or simplify the profile.|

## Detail consumes the budget without changing the picture

|Aspect|Guidance|
|---|---|
|Symptom|Counts rise rapidly while the full-frame before and after look the same. Narrow grooves flicker.|
|Cause|Geometry was budgeted in world units without considering viewing distance and field of view.|
|Technique|Estimate projected width in the closest intended shot. Preserve silhouette, holes, joints and stable glints. Represent small relief with filtered normal or roughness variation. Merge unresolved repetition into a broader tonal band.|
|Why it works|This spends samples on features the camera can separate. An important subpixel glint may still need a filtered representation.|
|Verify|Compare at the actual output resolution and in motion. Measure triangle and draw deltas separately. Recheck the closest allowed interactive view.|
|Common mistakes|Using Euclidean distance for depth far off axis, forgetting device pixel ratio, or switching whole objects based on one bolt.|
|Skip or adapt|Orthographic projection needs the view's world height instead of perspective depth. In macro inspection use a separate high-detail tier.|

For a small feature parallel to the image plane, let H be drawing-buffer height in pixels, f the vertical field of view in radians, z positive view depth and w feature width.

```text
pixels ≈ H * w / (2 * z * tan(f / 2))
```

For a tilted bar, project its two endpoints and measure the screen gap. A detail that covers several pixels in one view may disappear in another. No universal pixel cutoff protects every silhouette.

## Rigid parts drift apart or move as one block

|Aspect|Guidance|
|---|---|
|Symptom|A hinge detaches, a piston rotates around its center, or a bracket lies inside a neighboring panel.|
|Cause|World transforms, pivots and batching boundaries disagree.|
|Technique|Store named attachment frames in each part's local coordinates. Express motion about the hinge frame. Derive neighboring parts from the same pair of sockets. Merge by rigid parent, compatible material and spatial cell. Keep animated children separate.|
|Why it works|A local-frame contract survives changes of pose, placement and parent motion.|
|Verify|Display socket axes. Compare both copies of a shared pin in world space at extremes and intermediate poses. Inspect built geometry after batching.|
|Common mistakes|Baking world transforms and applying them again, using nonuniform parent scale for a mechanism, or merging a moving lid into its frame.|
|Skip or adapt|For a deforming surface use skinning or a deformation field. For wholly static scenery remove unnecessary joint nodes.|

## Swept sections twist, pinch or flash

|Aspect|Guidance|
|---|---|
|Symptom|A ribbon flips at an inflection, an elbow kinks, or a long highlight breaks at a seam.|
|Cause|A fixed up vector becomes parallel to the tangent, samples crowd in parameter space, or seam normals disagree.|
|Technique|Sample by distance. Parallel-transport the previous normal by the shortest rotation between successive unit tangents. Project it perpendicular to the new tangent and normalize. Build the binormal by cross product. Reject duplicate samples and subdivide near reversals. For a closed path distribute residual roll around the loop.|
|Why it works|The transported frame carries orientation across zero curvature. A shared profile and compatible seam normals keep the surface continuous.|
|Verify|Render a colored stripe along one side. Follow it through inflections, near-vertical sections and any closure. Check face winding and tangent continuity.|
|Common mistakes|Normalizing a zero cross product, ignoring reversals, treating a UV split as a hard edge or averaging intentional creases.|
|Skip or adapt|For a gently graded path that must stay upright, use an explicitly leveled frame and design any bank separately.|
