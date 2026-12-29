# Living surfaces at more than one scale

Build one specimen in its intended light. Save four views of the same patch as you work — support structure, masses, fine silhouette and integrated light. These are diagnostic states. Show only the finished art in the delivered scene unless a breakdown was requested.

## Tree or branching form

For an evergreen try the [runnable construction study](conifer-study.md). The principles below also work for changing the silhouette or building a different species.

1. **Trace the support.** Extrude a tapered, slightly asymmetric trunk from a root flare. Split it into unequal limbs following light, weight, space and age. Carry taper through the forks. Root each child into its parent. Inspect the bare skeleton from below. Avoid branches that all start at one height, vanish into air or terminate at the center of a single ball.
2. **Sculpt connected masses.** Sketch crown volumes around the limb ends with offsets, lean, overlapping lobes and holes. Vary which side reaches furthest. Check the negative spaces against sky from the actual low view. For a conifer grow irregular whorls, drooping limbs, secondary forks, gaps and lifted tips. Keep a broken interior where light can pass.
3. **Convert volume to silhouette.** Use the masses as guides. Place groups of smaller sprays along branches and unevenly over the exposed shell. Make some protrude beyond it. For broad leaves, procedurally cut clusters on small oriented cards, or fold leaf pairs along midribs. For needles, fan tapered sprays on terminal twigs. From the side, avoid faces going edge-on together. Keep the middle dense enough for shade. Remove or shrink any proxy that reads as a solid sphere or skirt.
4. **Light the large form through the small pieces.** Mix individual normals toward a coherent lobe normal, for example the normalized gradient of an ellipsoid `(p - center) / (radii * radii)` in lobe space. Transform normals correctly for scale. Preserve local variation and a darker interior. Rotate the light. Check a readable light-side cap, shadowed core, gaps, thin backlit rims and a matching cast shadow. Avoid black card backs, alpha fringes and identical highlights.
5. **Accumulate and move by cause.** Put snow or dust on interrupted upper supports. Let branch tips break through, leave recesses exposed and vary deposits with slope, shelter and load. Displace a parent and its children together. Wind has a field moving across the canopy, a branch response and lighter tip flutter. Lock the base. Test the strongest gust in silhouette and check shadow motion.

Check the transition from masses to sprays with the camera pulled back. If a dense grove has become a field of bare poles, restore connected volumes at the branch scale. Widen the supported fans or add overlapping side growth while retaining holes around the tips. Inspect the final background through the moving foreground. A tree classified as distant from the route can be centimetres from a cutaway camera.

## From one blade to a meadow

Model the near blade as a strip with a spine, two edges that meet at the tip, curvature, a crease and a changing width. Bend along height, anchored at the actual ground. A tuft can distribute roots by increasing radius and a turning angle, with separate variation for length, lean and azimuth.

```text
turn = pi * (3 - sqrt(5))
angle = tuftOrientation + i * turn + smallJitter
radius = tuftRadius * sqrt((i + 0.5) / bladeCount)
root = center + radius * (cos(angle), sin(angle))
```

Reproject roots to the [drawn surface](terrain-and-vegetation.md) for sloping terrain. Scatter tufts with a larger density field. Let nearby traits correlate. At a path, gradually shorten the grass, leave broken bare margins, flatten some blades along traffic and carry the same wear field into soil color and small stones. Cut detail by projected size, keeping an understory or ground color where it drops out. Inspect at eye level, overhead and in a tracking shot. Look for grid rows, sliding roots, abrupt changes and crawling edges.

## Rock, weather and ground

- **Mass.** Start from a dominant bed and uneven satellites anchored into it. Choose a family of inclined bedding and fracture directions. Clip a rounded core with selected planes, split off a corner or offset a ledge. A useful implicit construction with negative inside is `max(coreSDF, dot(normal,p) - offset)` for a unit plane normal. Sample finely enough to resolve the cuts. Unequal planar faces and a strong silhouette should survive flat gray.
- **Surface.** Orient strata in the same frame as the cuts. Use coarse variation across related slabs, a few connected cracks finding edges, small chips and filtered grain. Use world- or object-space mapping appropriate to the motion. Check both a steep wall and a horizontal face for stretching.
- **Contact.** Sink the base and add compression, lodged fragments or a narrow damp band at the waterline. Drive moss, snow or sediment from a combination of upward orientation, moisture, shelter, elevation and disturbance. Break a soft boundary with finer variation. Reuse that mask for roughness, small growth and edge thickness where they matter.
- **Proof.** View the mask alone, untextured relief, then the composite. Temporarily remove the small noise. If the result becomes a smooth mound with painted splotches, work on the middle scale. If solid surfaces sparkle, filter at distance and check the light before adding detail.

## Effects with a history

For a moving emitter reconstruct the source transform at each particle's birth, then apply drift in world space as it ages. Use stable particle IDs, staggered lifetimes and separate coarse motion from local breakup. Keep density attached at the origin without a chain of evenly spaced beads. Test launch, overlap, expiration and playback across a wrap. For a loop match the emitter path, drift and noise phase too. Inspect the image with effects off, at peak density and at the interval between bursts. The important action needs a clear window.
