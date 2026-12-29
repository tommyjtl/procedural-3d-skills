// Geometric evidence only. Supply two world points and *explicit* opaque blockers.
// Call after posing the scene and updating world and projection matrices.
export function sightline(
  T,
  { camera, width, height, a, b = a, blockers, samples = 5, tolerance = 1e-4 },
) {
  if (!camera?.isPerspectiveCamera && !camera?.isOrthographicCamera)
    throw Error('Use a perspective or orthographic camera')
  if (
    ![width, height].every((n) => Number.isFinite(n) && n > 0) ||
    !Number.isInteger(samples) ||
    samples < 2 ||
    !Number.isFinite(tolerance) ||
    tolerance < 0
  )
    throw Error('Check viewport, samples and distance tolerance')
  if (![a, b].every((v) => v?.isVector3 && v.toArray().every(Number.isFinite)))
    throw Error('Expected finite world-space Vector3 landmarks')
  if (blockers !== undefined && !Array.isArray(blockers))
    throw Error('Supply a list of possible blockers')
  const raycaster = new T.Raycaster()
  raycaster.layers.mask = camera.layers.mask
  const uv = new T.Vector2()
  const pt = new T.Vector3()
  const observed = []
  let visible = 0,
    inside = 0,
    minInset = Infinity
  const n = a.equals(b) ? 1 : samples
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1)
    pt.lerpVectors(a, b, u)
    const depth = -pt.clone().applyMatrix4(camera.matrixWorldInverse).z
    const ndc = pt.clone().project(camera)
    if (!ndc.toArray().every(Number.isFinite) || depth < camera.near || depth > camera.far) {
      observed.push({ u, depth, xy: null, status: 'clipped' })
      continue
    }
    const x = width * (1 + ndc.x) * 0.5,
      y = height * (1 - ndc.y) * 0.5
    const margin = Math.min(x, width - x, y, height - y)
    minInset = Math.min(minInset, margin)
    const record = { u, depth, xy: [x, y], status: 'out of frame' }
    observed.push(record)
    if (margin < 0) continue
    inside++
    record.status = 'in frame'
    if (blockers === undefined) continue
    raycaster.setFromCamera(uv.set(ndc.x, ndc.y), camera)
    const distance = raycaster.ray.origin.distanceTo(pt)
    raycaster.near = camera.isOrthographicCamera ? camera.near : (distance * camera.near) / depth
    raycaster.far = Math.max(0, distance - tolerance)
    const hit = raycaster.intersectObjects(blockers, true).find((h) => {
      for (let o = h.object; o; o = o.parent) if (!o.visible) return false
      const mat = Array.isArray(h.object.material)
        ? h.object.material[h.face?.materialIndex]
        : h.object.material
      return mat?.visible !== false
    })
    if (hit) {
      record.status = 'blocked'
      record.by = hit.object.name || hit.object.type
    } else {
      record.status = 'clear'
      visible++
    }
  }
  const start = observed[0].xy,
    end = observed[n - 1].xy
  return {
    spanPx: start && end ? Math.hypot(start[0] - end[0], start[1] - end[1]) : null,
    minimumInsetPx: observed.every((v) => v.xy) ? minInset : null,
    inFrameFraction: inside / n,
    clearFraction: blockers === undefined ? null : visible / n,
    samples: observed,
  }
}
