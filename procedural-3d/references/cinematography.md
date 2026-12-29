# Camera direction and editing

For every shot state the fact it reveals, the feature the eye follows, the intended occlusion and the reason to cut. A compact example is “the clamp closes, the payload clears the parapet, a low view reveals the drop, a quiet interior shows the operator's response.”

For a tracked detail, [measure screen size and likely occlusion](sightlines.md) and inspect the worst moment in the film.

## The camera feels like a model viewer

|Aspect|Guidance|
|---|---|
|Symptom|A constant orbit shows every side but tells the viewer nothing new. A foreground edge cuts through the action.|
|Cause|The move has no editorial purpose and the path was designed without screen-space checks.|
|Technique|Pick the decisive frame first. Compose a still with room ahead of motion. Place start and end views that reveal a change of context. Project a few named landmarks through the move. Adjust eye and aim separately to preserve the intended screen path. Cut when the next scale or viewpoint answers a different question.|
|Why it works|Attention follows stable motion and new information. One moving foreground edge can show parallax without hiding the decisive event.|
|Verify|Inspect first, middle, last and maximum-occlusion frames at thumbnail size. Trace where the eye lands across the cut. Compare with a stationary camera.|
|Common mistakes|Orbiting at constant angular speed, easing to a stop at every cut, or letting camera and subject movements cancel all visible motion.|
|Skip or adapt|For a technical turntable the explicit goal may be uniform coverage. Lock the lens and emphasize stable angular speed.|

## A dramatic setting feels shallow

|Aspect|Guidance|
|---|---|
|Symptom|Long structures stack into a flat band and a large object appears pasted against the horizon.|
|Cause|The chosen eye position compresses depth. Changing field of view alone cannot change the perspective relationships at that point.|
|Technique|Keep the hero's image height roughly constant while moving the camera closer with a wider lens, then farther with a narrower one. Compare near overlap and apparent landmark size. Also try a low view through an opening and a high view across the footprint. Promote a diagnostic view to the edit if it conveys scale more clearly.|
|Why it works|Position changes depth ratios and occlusion. Lens choice restores framing. A low viewpoint can reveal clearance and support geometry hidden by the deck or roof.|
|Verify|Measure the projected size ratio between the subject and a known background object in each candidate. Choose the version whose depth and motion serve the shot.|
|Common mistakes|Changing only zoom, permanently sacrificing the old comparison camera or placing the near plane inside a wall.|
|Skip or adapt|For a map or diagram orthographic relationships may convey dimensions better. For a tight interior avoid aggressive wide-angle stretching.|

## A moving camera clips or jitters

|Aspect|Guidance|
|---|---|
|Symptom|A mounted camera vibrates independently of the passenger space. Frames between two good poses cross a wall or roll over.|
|Cause|Camera and host use different clocks or coordinate systems. A smooth path of points does not guarantee a swept volume with clearance.|
|Technique|Transform a local eye and local aim by the host's evaluated pose. Compute orientation from a stable frame, add small deterministic residual motion last, and sweep a camera envelope through the path. Include the near-plane corners. Subdivide near obstacles, turns and shot boundaries.|
|Why it works|The camera inherits the same articulation as the structure. Testing an envelope catches intersections that a center ray misses.|
|Verify|Freeze the host and inspect local camera motion. Restore it and sample neighboring frames around turns and entrances. Test narrow and wide aspect ratios.|
|Common mistakes|Applying host rotation twice, interpolating Euler angles across a wrap, relying solely on endpoint poses, or fixing penetration by shrinking the near plane.|
|Skip or adapt|For an independent chase camera preserve some world orientation. A rigid mount on a rotating part can make the horizon unusable.|

For a single eased move over normalized time u, a starting choice is u²(3−2u). It has zero endpoint speed. Use a curve with matched nonzero velocities when movement must carry through a cut. For a curved rail, ease distance along it instead of easing its raw parameter.

## Defocus hides the detail the shot promised

|Aspect|Guidance|
|---|---|
|Symptom|The focal pin or nearest face is soft while an unrelated center point is sharp. Bright halos bleed through edges.|
|Cause|The look target was reused as the focus distance. Post blur ignores depth discontinuities.|
|Technique|Name a focus landmark independently of aim. Compute positive axial depth by dotting its eye-relative vector with camera forward. Start with blur disabled. Add a capped blur varying with abs(1−focusDepth/viewDepth). Reject nearer samples while filtering distant pixels. Compare with a sharp render.|
|Why it works|Axial depth places the plane of focus where the action happens. Depth rejection reduces foreground color leaks.|
|Verify|Check the landmark, the nearest silhouette and a bright background across a short move. Scrub and check for focus hunting.|
|Common mistakes|Using Euclidean range off axis, raw depth-buffer values, or sharpening every surface to compensate for misplaced focus.|
|Skip or adapt|Disable for inspection modes and clear wide views. Screen-space blur cannot reconstruct surfaces hidden behind a foreground object.|
