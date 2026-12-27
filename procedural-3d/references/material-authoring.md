# Surface construction

For each material write the substrate, finish, wear mechanism, real feature size and brightest expected reflection. Build a curved coupon and a flat coupon in the actual lights. Evaluate from the closest and farthest intended views.

## Steel, enamel and rubber all look like plastic

|Aspect|Guidance|
|---|---|
|Symptom|Different base colors produce nearly identical highlights. Metal turns black when the key moves.|
|Cause|Roughness, metallic response and reflected surroundings carry little information. The surface cannot reflect a bright shape that does not exist.|
|Technique|Test neutral base colors under a broad sky, a bright strip and a darker ground. Exposed conductor uses metallic response. Ordinary paint, rubber and oxide are dielectrics. Mask through worn paint to the substrate. Vary roughness by finish and use a bevel where a real edge catches light.|
|Why it works|Specular lobe width describes polish. Moving environment bands reveal curvature. A chipped surface changes several channels together.|
|Verify|Rotate only the light or reflection field. Metal should pick up the band, rough rubber should spread it and paint should keep a body color. Inspect exposure before changing albedo.|
|Common mistakes|Making all painted metal metallic, compensating black reflections with white paint, or assigning the same roughness to every batch.|
|Skip or adapt|An unlit graphic treatment may use authored tones. For translucent layers or clear coat use an appropriate layered response.|

## Noise looks sprayed on

|Aspect|Guidance|
|---|---|
|Symptom|The same speckles cover exposed tops, recesses and handles. Zooming in reveals no plausible history.|
|Cause|One scalar noise drives every channel everywhere without a physical cause.|
|Technique|Author broad exposure, medium process marks and fine grain separately. Form masks from orientation, concavity, height, wear paths and runoff. Modulate boundaries with noise. Draw scratches in the direction of contact, grain along the stock and pitting in sheltered moisture traps. Mix substrate and finish through the same damage mask.|
|Why it works|Correlated masks explain why damage occurs. Independent finer frequencies avoid copying the color pattern into the highlights.|
|Verify|Display each mask alone. On a worn grip, marks should cluster on the contact arc. Sweep a light. Fine texture should change reflection without turning into dark ink.|
|Common mistakes|Baking a fixed light direction into color, treating every convex edge as equally worn, or representing subtractive chips as raised bumps.|
|Skip or adapt|For freshly made parts restrict process marks. Subpixel damage usually belongs in filtered roughness.|

Example for a wet stone landing. With normalized world normal n and up vector g, pool potential rises with max(0, dot(n,g)) and local depression. Subtract drainage paths. At high potential darken porous diffuse color slightly, reduce roughness and soften fine normals. Recheck glints at a grazing angle. The same mask on vertical faces would imply implausible pools.

## Textures slide, stretch or shimmer

|Aspect|Guidance|
|---|---|
|Symptom|Wood drifts when the object moves. Cliff texture smears on vertical faces or a repeated edge sparkles at distance.|
|Cause|Mapping coordinates are tied to the wrong frame, projections degenerate or the pattern exceeds pixel bandwidth.|
|Technique|Use object coordinates or UVs for attached marks, world coordinates for continuous static ground. Project onto three planes for arbitrary rock. Weight each sample by the corresponding absolute normal component raised to a positive power, normalized by the sum. Reorient each projected normal into a common frame before mixing. For generated maps build mip levels and pad atlas borders. Fade procedural octaves once the pixel footprint spans a period.|
|Why it works|The coordinate frame controls attachment. Normal weights select the least stretched projection. Band limiting suppresses frequencies the image cannot sample.|
|Verify|Attach a distinctive scratch, move the asset and orbit separately. Check seams under glancing light, then compare a moving distant shot with and without the highest octave.|
|Common mistakes|Gamma-decoding roughness or normal maps, blending normals still in unrelated tangent bases, phase drift at cell boundaries, or mip bleed between atlas islands.|
|Skip or adapt|Use deliberate UVs for readable type, directional cuts or repeating woven motifs. Triplanar evaluation may cost more than its benefit on distant objects.|

## Lit windows become flat orange panels

|Aspect|Guidance|
|---|---|
|Symptom|The entire pane has the lamp's brightness and the room vanishes behind it.|
|Cause|A large emissive overlay replaces depth and suppresses the luminance hierarchy.|
|Technique|Set the glass to transmit a visible interior. Recess a small bright emitter, a shade, a darker frame and one deeper object on different planes. Fade condensation inward from cool edges. Vary blinds by occupancy. Disable exterior-only glow proxies inside.|
|Why it works|Parallax and occlusion reveal depth. A small bright source surrounded by lower luminance reads as light.|
|Verify|Track past two windows, then look back from within. Keep the lamp readable and the brightest specular glints localized. Test both day and dark conditions.|
|Common mistakes|Using bloom to light furniture, drawing transparent surfaces in unstable order or putting a second opaque wall behind the glass.|
|Skip or adapt|At distances where a window is a few samples across, a filtered emissive patch with a correct average intensity may suffice if allowed.|
