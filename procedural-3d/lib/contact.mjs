// Use one material point on a moving rigid part. Sample on either side of a contact event.
// Assumes a stationary surface unless its world velocity is supplied.
export function contactMotion(
  T,
  { before, at, after, dt, point, normal, surfaceVelocity = new T.Vector3() },
) {
  if (
    ![before, at, after].every(
      (m) =>
        m?.isMatrix4 &&
        m.elements.every(Number.isFinite) &&
        m.elements[3] === 0 &&
        m.elements[7] === 0 &&
        m.elements[11] === 0 &&
        m.elements[15] === 1 &&
        Number.isFinite(m.determinant()) &&
        m.determinant() !== 0,
    ) ||
    ![point, normal, surfaceVelocity].every(
      (p) => p?.isVector3 && p.toArray().every(Number.isFinite),
    ) ||
    !Number.isFinite(dt) ||
    dt <= 0 ||
    !Number.isFinite(normal.lengthSq()) ||
    normal.lengthSq() === 0
  )
    throw Error('Provide three invertible world transforms, a positive time step, point and normal')
  const n = normal.clone().normalize()
  const local = point.clone().applyMatrix4(at.clone().invert())
  const relativeVelocity = (p) =>
    p
      .clone()
      .applyMatrix4(after)
      .sub(p.clone().applyMatrix4(before))
      .multiplyScalar(0.5 / dt)
      .sub(surfaceVelocity)
  const velocity = relativeVelocity(local)
  const normalSpeed = velocity.dot(n)
  const slip = velocity.clone().addScaledVector(n, -normalSpeed)
  const origin = relativeVelocity(new T.Vector3()).projectOnPlane(n)
  const speed = origin.length()
  return {
    relativeVelocity: velocity.toArray(),
    normalSpeed,
    slipSpeed: slip.length(),
    originSpeed: speed,
    alongTravel: speed > 1e-8 ? slip.dot(origin) / (speed * speed) : null,
  }
}
