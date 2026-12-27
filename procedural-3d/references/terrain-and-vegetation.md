# Terrain, roots and living patterns

Give large forms, small variation, surface classification and population separate responsibilities. Keep a stable world query for every system that sits on the ground.

## Terrain looks like crumpled frosting

|Aspect|Guidance|
|---|---|
|Symptom|All ridges have the same round peaks and uniformly noisy slopes. Nothing directs the eye into depth.|
|Cause|Each octave perturbs every location equally. The scene has no geological structure at the scale of the camera.|
|Technique|Draw the drainage corridor and major masses first. Use distance to a winding centerline for a valley floor, shelves for shoulders and ridged fields on selected high slopes. Stretch coordinates along the local geological direction. Warp broad boundaries slowly. Apply fine displacement only where the mesh samples it.|
|Why it works|Large forms explain flow and erosion. Local direction and conditional roughness preserve quiet planes across scales.|
|Verify|Disable small octaves. The route and skyline should still read. Sweep a light obliquely, then inspect from above for radial repetition or straight edges.|
|Common mistakes|Raising noise amplitude to create cliffs, using world height alone as a snow rule, or displacing a sparse grid at high frequency.|
|Skip or adapt|An engineered terrace may require exact planes. A height field cannot represent overhangs. Use separate volumes for them.|

## A portal is blocked or a local edit scars the whole world

|Aspect|Guidance|
|---|---|
|Symptom|A decorated opening has a flat wall inside. A ruler-straight elevation change extends far past the feature.|
|Cause|The facade never removed the occluder. A falloff multiplies the target height before a global maximum, so zero influence still imposes a height floor.|
|Technique|Bound the operation along and across its footprint. Blend the original height toward the fully computed target. For a true opening trim intersecting faces, connect the rim to a lining and provide a continuous floor. Dress the join after clearance is proven.|
|Why it works|Zero weight now exactly preserves the previous field. A geometric aperture remains open from either side and in depth passes.|
|Verify|Subtract or compare old and new heights outside the footprint. Trace a swept clearance volume through the opening. Inspect ground, reverse and overhead views before placing props.|
|Common mistakes|Painting a dark entrance over a wall, cutting only the visible side, or hiding gaps with mist.|
|Skip or adapt|A shallow depression needs no hole. Use a solid or volumetric method for intersecting cavities.|

```text
u = 1 - smoothstep(innerAlong, outerAlong, abs(along))
v = 1 - smoothstep(innerAcross, outerAcross, abs(across))
target = max(oldHeight, desiredTop)
newHeight = mix(oldHeight, target, u * v)
```

Use increasing smoothstep edges. Test below the world origin, where clamping against zero often reveals the bug.

## Planted objects float, especially on steep ground

|Aspect|Guidance|
|---|---|
|Symptom|The computed ground height appears correct but roots hang over the drawn hillside. Gaps change with terrain resolution.|
|Cause|A noise function or bilinear patch disagrees with the actual tessellated surface.|
|Technique|Find the rendered cell and its actual diagonal. Interpolate the three displaced vertices of the containing triangle using barycentric weights. Place the base at the hit and embed only the root allowance. Reject excessive local slope. Bake a soft contact term for stationary roots.|
|Why it works|Rasterized terrain is piecewise planar. Continuity between object and mesh matters more than matching an unsampled analytic height.|
|Verify|Use exaggerated slopes and a low, grazing camera. Draw roots and triangle edges. Change terrain detail and confirm attachment remains stable.|
|Common mistakes|Assuming every cell has the same diagonal, ignoring shader displacement, orienting a gravity-seeking trunk directly along the slope normal, or shadowing a gap instead of fixing it.|
|Skip or adapt|For overhangs raycast the intended walkable surface or store a surface ID. Moving attachments need updated contact.|

A quick fixture has three corners at height zero and the opposite corner at height one. At the square center the low-to-low diagonal yields zero, the high-to-low diagonal through the raised corner yields one half, and bilinear interpolation gives one quarter. Check the actual index order.

## Vegetation forms a uniform carpet or paper cones

|Aspect|Guidance|
|---|---|
|Symptom|Every stand has the same spacing. A foreground tree looks like nested blades and a whole hillside changes shape together.|
|Cause|Independent uniform samples, a single crown profile and group-wide detail selection ignore ecological and view scales.|
|Technique|Use a slow density field for patches, then masks for water, exposure, open ground and clearance. Reject candidates inside neighbors' spacing radii using a spatial grid. Derive age, height, branch loss and crown width from stable per-candidate values. Near the lens fork drooping subbranches and give upper surfaces intermittent deposits. Preserve trunk and crown mass at distance.|
|Why it works|Correlated variation creates families with gaps. Stable candidates keep layout fixed when quality changes. Small near cells limit how much detailed geometry is promoted.|
|Verify|Compare plan, eye-level silhouette and a traversal across level boundaries. Tilt the camera upward to inspect undersides. Check draw counts when splitting cells.|
|Common mistakes|Re-seeding by frame, consuming one shared random stream after conditional rejections, changing tree positions per tier, or making all trees sway in phase.|
|Skip or adapt|A plantation may have deliberate rows. For distant cover prioritize grouped masses over individual needles.|

Generate a stable random value from the world seed, layer, cell, candidate index and attribute name. For cross-cell spacing, evaluate a border of neighboring candidates and resolve conflicts by a stable priority. Anchor sway to the base with a weight such as squared normalized height, then vary phase spatially.
