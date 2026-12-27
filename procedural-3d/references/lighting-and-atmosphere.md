# Light, air and exposure

Lock camera, exposure, color transforms and time. Inspect the key alone, sky or bounce alone, combined light, then atmosphere and final output. Preserve a no-effects comparison.

## Daylight feels flat or shadows become black holes

|Aspect|Guidance|
|---|---|
|Symptom|Every face is equally bright, or only the sunny side survives. Dark edges disappear against the background.|
|Cause|Uniform ambient fill erases orientation, or insufficient indirect and environment light leaves shadowed forms unmodeled.|
|Technique|Select a key direction by watching which important planes it separates. Add a cooler sky hemisphere and a dimmer ground contribution appropriate to the surroundings. Put a broad reflected shape where the focal bevel can see it. Use a restrained local fill on moving detail only if the background stays quiet.|
|Why it works|Directional differences describe volume. The eye reads a narrow change at an edge even when most of the object remains dark.|
|Verify|Inspect a grayscale thumbnail and a shadow-side crop. The action should be separable without turning every recess gray. Toggle local fill to check for an unexplained moving hotspot.|
|Common mistakes|Using uniform lights from all directions, driving exposure from a small lamp, or buying separation with a bright outline on every asset.|
|Skip or adapt|For a deliberate silhouette, preserve shape and a grounded base while allowing interior detail to disappear.|

## Distant land competes with the subject

|Aspect|Guidance|
|---|---|
|Symptom|Ridges have foreground contrast, or one thick fog color erases every object equally.|
|Cause|Density is set by guesswork, range is measured in the wrong units, or all haze is applied as a final screen tint.|
|Technique|Choose a near reference that must remain clear and a far one whose contrast should fall. Solve an initial extinction coefficient from the far reference. Use linear distance and mix in air light before tone mapping. Add a denser low layer by sampling world height along the sightline. Derive the haze tint from the lit horizon.|
|Why it works|Transmittance attenuates contrast progressively. A low layer separates valleys while high silhouettes can retain directional light.|
|Verify|Compare near, middle and far crops with haze off and on. Check lateral and high views. Rotate the camera to detect depth tied to the screen. Recheck every time preset for stray warm terms.|
|Common mistakes|Using raw depth-buffer values as metres, applying fog twice, or forcing an orange peak highlight at night.|
|Skip or adapt|In clear interiors rely first on overlap and material contrast. For localized thick volumes integrate density through the actual occupied region.|

For constant extinction σ in inverse scene units and distance d, transmittance T = exp(−σd). If a feature at distance D should retain fraction r of its contrast, start with σ = −ln(r)/D for 0 < r < 1. Use C = T·surface + (1−T)·air in linear light. For variable extinction accumulate optical depth as the sum of σᵢ times segment length before exponentiation.

## Glowing objects blow out or look pasted on

|Aspect|Guidance|
|---|---|
|Symptom|Large white blobs replace lamp housings. Snow or pale walls glow as strongly as a source. A beam passes through a solid obstacle.|
|Cause|Bloom replaces direct light, highlight extraction happens after clipping, or participating media ignore depth.|
|Technique|Separate the luminous aperture, local spill and visible air. Set exposure for surrounding midtones first. Extract only the bright range of a linear high-dynamic-range buffer with a soft knee. Blur a smaller buffer horizontally then vertically. Add a controlled amount before the final curve. Limit the beam to the intersection of the camera ray, light cone and visible scene depth.|
|Why it works|Spill anchors the source to surfaces. Coarse blur cheaply models low-frequency scatter. Depth bounds keep opaque surfaces in front.|
|Verify|Switch bloom off. The source and its pool should still read. Switch it back on and count visible housing edges. Pass an occluder through the beam.|
|Common mistakes|Blurring the full image, crushing shadow color in a second display conversion, or adding a uniform transparent cone without distance attenuation.|
|Skip or adapt|On clear dry days a visible beam may have no physical motivation. Omit bloom for technical color inspection.|

## Shadows crawl or objects hover

|Aspect|Guidance|
|---|---|
|Symptom|Contact detaches at the base. Static edges move during a slow camera translation.|
|Cause|An oversized, freely moving light frustum wastes resolution. Bias or broad occlusion substitutes for contact geometry.|
|Technique|Fit the directional shadow region to required casters and receivers. Snap its center in light space to increments of coverage width divided by map resolution on each axis. Tune depth and normal bias against both sides of a thin test part. Add short-range occlusion or a bounded contact term under fixed props.|
|Why it works|Stable light texels reduce swimming. A narrow contact gradient conveys weight without covering broad planes in dirt.|
|Verify|Track past stationary corners and pause above a foot. Inspect the same receiver inside and outside the shadow region. Look for detached shadows, acne and boundary jumps.|
|Common mistakes|Snapping in world axes, changing coverage continuously, baking shadows under moving objects, or using occlusion to mask floating geometry.|
|Skip or adapt|For a very large moving viewpoint use multiple overlapping ranges or another coverage strategy. A local shadow region cannot serve the whole world.|
