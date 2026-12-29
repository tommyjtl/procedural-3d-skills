# Motion from constraints

Pick the independent coordinates first. For a crane those could be base angle, boom elevation and cable payout. Compute the rest from joint and length constraints. Write down the coordinate frame and units of every attachment.

## A moving assembly surges along a smooth curve

|Aspect|Guidance|
|---|---|
|Symptom|An object accelerates near short segments or a wheel slips along the surface.|
|Cause|Uniform curve parameter increments rarely mean uniform distance. Wheel angle is being integrated on a different clock.|
|Technique|Sample the path, accumulate chord lengths and store parameter against distance. Subdivide bends until distance error is acceptable. At time t compute total travel s from the speed law. Locate its bracket by binary search, interpolate the parameter and evaluate the path. For pure rolling derive rotation from s divided by effective radius, with sign from local axes.|
|Why it works|The body and rotating parts share a measurable quantity. Random access no longer depends on frame count.|
|Verify|Mark a point on the rim and a world distance of one circumference. Test constant travel over straight and curved sections, including reverse and pauses. Compare transforms at the same time under different frame cadences.|
|Common mistakes|Feeding metres into a normalized parameter, using visual flange radius, accumulating angle during pause or wrapping distance before computing rotations.|
|Skip or adapt|For intentional slip, skids or independently powered rollers model relative speed explicitly. A centerline approximation cannot give exact contact on both sides of a tight turn.|

For varying speed, use an analytic integral or a cumulative time-to-distance table. For a two-support body sample the contact path at the front and rear, align the body with their chord, and align swiveling supports with their own tangents. If rigid spacing matters, solve for the rear path distance that preserves the chord length. A fixed arc offset shortens the chord in bends.

## Test the moving contact

A wheel going the wrong way can return to the right orientation after a full turn. Measure the velocity of one point where the moving surface meets its support. On a stationary rail, a rolling tread is briefly still at the bottom. The center moves at vehicle speed. A reversed tread slides at about twice that speed.

Use [contact.mjs](../lib/contact.mjs) with the **placed transforms** of the rigid part. In a [study](first-study.md) use the import below. In an application copy the helper and use the actual relative path. For a vertical wheel on a level track, with the wheel origin at the axle, Y up and measurements in world units, try this in an isolated check.

```js
import { contactMotion } from 'procedural-3d/contact.mjs'

function measure(T, wheel, pose, time, rollingRadius) {
  const dt = 0.0001
  const sample = t => {
    pose(t)
    wheel.updateWorldMatrix(true, false)
    return wheel.matrixWorld.clone()
  }
  const before = sample(time - dt)
  const after = sample(time + dt)
  const at = sample(time)
  const normal = new T.Vector3(0, 1, 0)
  const point = new T.Vector3().setFromMatrixPosition(at)
    .addScaledVector(normal, -rollingRadius)
  return contactMotion(T, { before, at, after, dt, point, normal })
}
```

Use the rolling radius at the support, excluding any flange. For another rigid part, supply its actual contact point and surface normal in world space. The helper maps that point into the part at the middle pose and follows the **same material point** to both neighboring poses. For a moving support pass its local surface velocity in world axes as `surfaceVelocity`.

- `slipSpeed` is the relative speed in the contact plane. `normalSpeed` measures separation along the supplied normal. Both use distance per second.
- `alongTravel` projects slip onto the tangential travel of the object origin and divides by that travel speed. For a wheel, expect about 0 for rolling, 1 for a locked wheel skidding, and 2 for a reversed spin. It is null if the origin has negligible relative speed. Inspect `slipSpeed` for sideways sliding too.
- Sample within a continuous move and halve the step to check convergence. Use a time step small compared with a revolution. Avoid cuts and discontinuities. A rigid transform omits tire deformation and shader motion. Test surface contact distance separately. A low speed alone cannot detect a hovering object.

## The solver passes while the mechanism looks impossible

A rigid constraint can hold perfectly when two solid parts intersect. Compare adjacent envelopes with flanges and projecting hardware included. Check side offsets, attachments, the contact plane and stroke limits. Sweep the full operating range, then inspect the closest approach in a side and end view. On curved paths test rigid wheelbases separately from the centerline. Derive your test points from the placed meshes or their independent transforms. [An instrumented study](first-study.md) shows how to test a relationship and verify that the test can fail.

## A rod detaches or changes length during the stroke

|Aspect|Guidance|
|---|---|
|Symptom|Endpoints align at rest but slide apart around quarter-turn. The linkage flips near an extreme.|
|Cause|Visually related parts use independent sine waves or inconsistent local spaces. A distance constraint was implicit.|
|Technique|Compute pin locations first. Transform both into the same frame. For a slider on the x axis and a crank pin (x,y) connected by length L, the slider coordinate is x ± sqrt(L²−y²). Pick the branch matching the assembly. Position the rod between endpoints, with orientation atan2 of their difference in the motion plane.|
|Why it works|The triangle enforces length throughout a stroke. Independent sinusoidal displacement only approximates the solution.|
|Verify|Sample a complete cycle including both dead centers. Plot maximum absolute length residual and pin separation. Examine a side strip and a view down the shaft for collisions.|
|Common mistakes|Taking the absolute value of an impossible radicand, replacing a fixed-length rod by a stretching mesh, or rotating about the midpoint when the mesh origin is at the pin.|
|Skip or adapt|A flexible cable or deforming hose needs its own sag or strain model. Mechanisms with multiple closed loops may need numerical constraints.|

For a second pivot fixed at B and a driven pin at A, intersect two circles with radii r and s. With d = length(B−A), a = (r²−s²+d²)/(2d) and u = (B−A)/d, the joint is A + a u ± sqrt(r²−a²) perpendicular(u). Reject zero distance and unreachable lengths. Clamp only tiny negative roundoff. Store a consistent assembly branch for direct seeking.

## Seeking changes the motion

|Aspect|Guidance|
|---|---|
|Symptom|A frame reached by scrubbing differs from continuous playback. Pausing freezes the main subject while weather still moves.|
|Cause|Secondary motion consumes wall time, an order-sensitive random stream or an unstored integrator state.|
|Technique|Use one simulation time for all layers. Give events stable integer birth IDs and derive random attributes from seed plus ID. Reconstruct the visible age range at a requested time. For history-dependent physics use fixed steps with snapshots containing state and random cursors.|
|Why it works|The state becomes a function of declared inputs. Changing frame cadence or skipping unseen events cannot silently redirect the simulation.|
|Verify|Compare transforms and first rendered frames after direct, forward, reverse and unrelated seeks. If transforms match and pixels differ, inspect rendering history. Test a loop boundary.|
|Common mistakes|Calling a random function from a draw callback, reseeding only the primary object, or updating damping once per displayed frame.|
|Skip or adapt|A live user-driven simulation can legitimately depend on history. For reproducible tests record its input stream and reset point.|

```text
age = requestedTime - eventBirth
p = emitterAt(eventBirth) + inheritedVelocity * age + drift(age)
phase = travel / effectiveRadius + phaseOffset
```

Use a bounded, continuous age envelope. When emission follows a mechanism, derive event timing from unwrapped phase crossings so speed changes affect both.
