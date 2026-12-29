// Seeded conifer in local metres, Y up. No mesh, shader or global state is shared.
// The same seed chooses the same branch scaffold at all three detail levels.
export function coniferGeometry(T, options = {}) {
  const {
    seed = 1,
    height = 12,
    radius = height * 0.175,
    crownBase = 0.17,
    snow = 0,
    droop = 0.34,
    lean = 0.018,
    detail = 'near',
    needles = 0x244838,
    bark = 0x544135,
    powder = 0xe4eff9,
  } = options
  if (
    ![height, radius, crownBase, snow, droop, lean].every(Number.isFinite) ||
    !(height > 0 && radius > 0 && crownBase >= 0 && crownBase < 0.9 && snow >= 0 && snow <= 1) ||
    !Number.isSafeInteger(seed) ||
    !['near', 'mid', 'far'].includes(detail)
  )
    throw Error('Invalid conifer dimensions, coverage, seed or detail level')

  const positions = [],
    colors = [],
    normals = []
  const V = T.Vector3,
    TAU = Math.PI * 2,
    up = new V(0, 1, 0)
  const green = new T.Color(needles),
    wood = new T.Color(bark),
    white = new T.Color(powder)
  const near = detail === 'near',
    far = detail === 'far'
  const shade = (c, s) => c.clone().multiplyScalar(s)
  const along = (a, b, t) => a.clone().lerp(b, t)
  function rand(id, channel = 0) {
    let n = seed ^ Math.imul(id + 1, 0x9e3779b1) ^ Math.imul(channel + 1, 0x85ebca6b)
    n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
    n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296
  }
  function face(a, b, c, color, normal, soft) {
    const e1 = new V().subVectors(b, a),
      e2 = new V().subVectors(c, a)
    if (e1.cross(e2).dot(normal) < 0) {
      ;[b, c] = [c, b]
      e1.negate()
      if (soft) [soft[1], soft[2]] = [soft[2], soft[1]]
    }
    e1.normalize()
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
    for (let i = 0; i < 3; i++) {
      colors.push(color.r, color.g, color.b)
      const n = soft?.[i] ?? e1
      normals.push(n.x, n.y, n.z)
    }
  }
  function stem(a, b, ra, rb, n, color) {
    const dir = new V().subVectors(b, a).normalize()
    const side = new V().crossVectors(dir, Math.abs(dir.y) > 0.95 ? new V(1, 0, 0) : up).normalize()
    const back = new V().crossVectors(dir, side)
    const spoke = (i) =>
      side
        .clone()
        .multiplyScalar(Math.cos((TAU * i) / n))
        .addScaledVector(back, Math.sin((TAU * i) / n))
    let prev = spoke(0),
      lo = a.clone().addScaledVector(prev, ra),
      hi = b.clone().addScaledVector(prev, rb)
    for (let i = 1; i <= n; i++) {
      const v = spoke(i),
        x = a.clone().addScaledVector(v, ra),
        y = b.clone().addScaledVector(v, rb)
      const normal = v.clone().add(prev)
      const tint = shade(color, 0.82 + 0.18 * rand(i, n))
      face(lo, x, y, tint, normal)
      face(lo, y, hi, tint, normal)
      prev = v
      lo = x
      hi = y
    }
  }
  // A rounded patch at the top of the spray. The lip sinks back into the needles.
  function mantle(edge, peak, width, id, coverage) {
    const height = width * (0.18 + 0.36 * coverage)
    const amount = 0.74 + 0.29 * coverage
    const top = peak.clone().addScaledVector(up, height)
    const rim = [],
      soft = []
    for (let i = 0; i < 4; i++) {
      const a = edge[i],
        b = edge[(i + 1) % 4]
      for (const t of [0, 0.32 + 0.36 * rand(id, 210 + i)]) {
        const q = along(a, b, t)
        const extent = (i === 2 && t === 0 ? 0.8 : 0.94) + 0.15 * rand(id, 230 + rim.length)
        const p = along(peak, q, Math.min(1.08, amount * extent))
        p.y += width * (0.07 * rand(id, 241 + rim.length) - 0.09)
        const side = new V().subVectors(p, peak)
        side.y = 0
        side
          .normalize()
          .addScaledVector(up, 0.54 + 0.26 * rand(id, 250 + rim.length))
          .normalize()
        rim.push(p)
        soft.push(side)
      }
    }
    const snowColor = shade(white, 0.72 + 0.26 * rand(id, 21))
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length
      face(rim[i], rim[j], top, snowColor, up, [soft[i], soft[j], up])
    }
  }
  // A folded spray with a dark underside and an uneven ridge of supported snow.
  function spray(a, b, width, id, c, coverage, fine) {
    const side = new V().subVectors(b, a).cross(up).normalize()
    const p = along(a, b, 0.38).addScaledVector(up, width * 0.2)
    const left = along(a, b, 0.38 + 0.19 * rand(id, 3))
      .addScaledVector(side, -width)
      .addScaledVector(up, -width * 0.36)
    const right = along(a, b, 0.26 + 0.24 * rand(id, 4))
      .addScaledVector(side, width * 0.91)
      .addScaledVector(up, -width * 0.21)
    const peak = p.clone().addScaledVector(up, width * 0.32)
    const bottom = p.clone().addScaledVector(up, -width * 0.6)
    const edge = [a, left, b, right]
    const top = coverage > 0.05 ? c.clone().lerp(white, 0.06 * coverage) : c
    for (let i = 0; i < 4; i++) {
      const u = edge[i],
        v = edge[(i + 1) % 4]
      face(u, v, peak, shade(top, 0.86 + 0.22 * rand(id, 7 + i)), up)
      face(u, v, bottom, shade(c, 0.52 + 0.16 * rand(id, 11 + i)), new V(0, -1, 0))
    }
    if (coverage > 0.05 && fine) {
      mantle(edge, peak, width, id, coverage)
    } else if (coverage > 0.05) {
      const depth = width * (0.09 + 0.19 * coverage)
      const cap = peak.clone().addScaledVector(up, depth)
      const blanket = shade(white, 0.68 + 0.28 * rand(id, 21))
      const rim = edge.map((q, i) => {
        const spread = (i === 2 ? 0.63 : 0.76) + 0.2 * coverage - 0.15 * rand(id, 32 + i)
        return along(peak, q, spread).addScaledVector(up, -depth * 0.08)
      })
      for (let i = 0; i < 4; i++) face(rim[i], rim[(i + 1) % 4], cap, blanket, up)
    }
    if (!fine) {
      // Two drooping tips keep the folded sides from reading as a diamond.
      for (const [i, q] of [left, right].entries()) {
        const point = along(q, b, 0.64 + 0.34 * rand(id, 125 + i))
          .addScaledVector(side, (i ? 1 : -1) * width * 0.27)
          .addScaledVector(up, -width * 0.83)
        face(q, along(q, b, 0.34), point, shade(c, 0.87), up)
        const outer = along(q, b, 0.92).addScaledVector(up, -width * 1.1)
        face(along(q, b, 0.32), along(q, b, 0.71), outer, shade(c, 0.71), up)
      }
      return
    }
    // Small fans share a twig axis, with different lengths on opposite edges.
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1,
        f = Math.floor(i / 2)
      const t = 0.05 + 0.145 * f + 0.078 * rand(id, 45 + i)
      const w = width * (0.9 - 0.09 * f)
      const start = along(a, b, t).addScaledVector(side, s * w * 0.31)
      const shoulder = along(a, b, t + 0.14)
        .addScaledVector(side, s * w * 0.9)
        .addScaledVector(up, -w * 0.09)
      const end = along(a, b, t + 0.28 + 0.14 * rand(id, i + 56))
        .addScaledVector(side, s * w * (1.06 + 0.54 * rand(id, i + 66)))
        .addScaledVector(up, -w * (0.22 + 0.94 * rand(id, 76 + i)))
      const tint =
        coverage > 0.5 && rand(id, i + 86) < coverage * 0.46
          ? shade(white, 0.66)
          : shade(c, 0.78 + 0.57 * rand(id, 96 + i))
      face(start, shoulder, end, tint, up)
      const fork = along(shoulder, end, 0.63)
      const tip = along(start, end, 0.95)
        .addScaledVector(side, s * w * 0.43)
        .addScaledVector(up, -w * 0.43)
      const glint = shade(c, 0.63 + 0.66 * rand(id, i + 141))
      face(shoulder, fork, tip, glint, side.clone().multiplyScalar(s).add(up))
    }
  }

  const drift = TAU * rand(7, 22)
  function bole(u) {
    const sway = lean * height * u * u
    return new V(
      sway * Math.cos(drift) + height * 0.004 * u * Math.sin(7 * u + drift),
      height * u,
      sway * Math.sin(drift),
    )
  }
  const r0 = height * (0.011 + 0.004 * rand(8))
  const trunkSegments = near ? 7 : far ? 1 : 3
  for (let i = 0; i < trunkSegments; i++) {
    const u = i / trunkSegments,
      v = (i + 1) / trunkSegments
    const r = (t) => r0 * (0.045 + 0.955 * (1 - t) ** 0.86) * (t === 0 ? 1.17 : 1)
    stem(bole(u), bole(v), r(u), r(v), near ? 8 : far ? 3 : 5, wood)
  }
  // Open roots run into the soil rather than sitting on a flat trunk cylinder.
  if (!far) {
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.42 * rand(i, 316)) * TAU) / 6
      const reach = r0 * (1.75 + 1.4 * rand(i, 321))
      const tip = new V(Math.cos(a) * reach, -r0 * 0.17, Math.sin(a) * reach)
      stem(
        bole(0.028 + 0.027 * rand(i, 322)),
        tip,
        r0 * 0.59,
        r0 * 0.18,
        near ? 5 : 3,
        shade(wood, 0.8 + 0.41 * rand(i, 323)),
      )
    }
  }
  if (near) {
    // Lower branch stubs interrupt the bare bole. Derive attachment from the trunk.
    for (let i = 0; i < Math.floor(36 * crownBase); i++) {
      const h = crownBase * (0.35 + 0.61 * rand(i, 307))
      const a = i * 2.4 + rand(i, 311)
      const stub = height * (0.017 + 0.047 * rand(i, 315))
      const origin = bole(h)
      const end = origin
        .clone()
        .addScaledVector(new V(Math.sin(a), -0.34 + 0.68 * rand(i, 317), Math.cos(a)), stub)
      stem(origin, end, r0 * 0.24, r0 * 0.072, 5, shade(wood, 0.64 + rand(i, 321) * 0.32))
    }
  }
  const whorls = 16 + Math.floor(5 * rand(5, 4))
  const bearing = rand(3, 11) * TAU
  const brokenSector = TAU * rand(2, 7)
  for (let j = 0; j < whorls; j++) {
    const u = j / whorls
    const count = Math.floor(6.2 + 3.4 * rand(j, 111) - u * 2.8)
    for (let k = 0; k < count; k++) {
      const id = 100 + j * 20 + k
      if (rand(id, 0) < 0.08 + 0.13 * (1 - u) ** 3) continue
      const z = (j + 0.14 + 0.65 * rand(id, 1)) / whorls
      const h = crownBase + (1 - crownBase) * z
      const a = bearing + j * 2.39996 + (TAU * (k + 0.33 * rand(id, 2))) / count
      const ray = new V(Math.cos(a), 0, Math.sin(a)),
        side = new V(-ray.z, 0, ray.x)
      const base = bole(h)
      const exposure = 1 - 0.25 * Math.max(0, Math.cos(a - brokenSector)) ** 5
      const len = radius * (0.1 + 0.9 * (1 - z) ** 0.72) * (0.74 + 0.47 * rand(id, 3)) * exposure
      const bend = (rand(id, 4) - 0.5) * len * 0.38
      const fall = (droop + 0.12 * snow) * (0.62 + 0.62 * rand(id, 5)) * (1 - z * 0.86)
      const lift = 0.08 + 0.27 * z + 0.08 * rand(id, 6)
      const spine = (t) =>
        base
          .clone()
          .addScaledVector(ray, t * len)
          .addScaledVector(side, bend * t * t)
          .addScaledVector(up, len * (lift * t - fall * (1.48 * t - 0.48 * t * t) + 0.08 * t ** 5))
      const tint = shade(green, (0.56 + 0.62 * rand(id, 7)) * (0.78 + 0.32 * z))
      const cover = (no) =>
        snow > 0 && rand(id, no) < Math.min(0.98, snow * (1.02 + 0.28 * z))
          ? Math.min(1, snow * (0.52 + 0.9 * rand(id, no + 19)))
          : 0
      if (far) {
        const root = spine(0),
          tip = spine(1),
          mid = spine(0.35),
          w = len * 0.43
        const l = mid
          .clone()
          .addScaledVector(side, w)
          .addScaledVector(up, -w * 0.39)
        const r = mid
          .clone()
          .addScaledVector(side, -w)
          .addScaledVector(up, -w * 0.47)
        const cap = tint.clone().lerp(white, cover(290) * 0.28)
        face(root, l, tip, cap, up)
        face(root, tip, r, tint, up)
        continue
      }
      if (near) {
        stem(base, spine(0.52), 0.024 * len, 0.011 * len, 4, wood)
        stem(spine(0.52), spine(0.87), 0.011 * len, 0.004 * len, 3, wood)
      }
      const density = near ? 4 + Math.floor(rand(id, 16) * 3) : 1
      spray(
        spine(near ? 0.12 : 0.015),
        spine(1),
        len * (near ? 0.145 : 0.235),
        id,
        tint,
        cover(119),
        near,
      )
      for (let i = 0; i < density; i++) {
        for (const s of [-1, 1]) {
          const code = id * 200 + i * 2 + s
          const t = near
            ? 0.13 + (0.69 * (i + 0.12 + 0.64 * rand(code, 121))) / density
            : 0.12 + 0.42 * rand(code, 121)
          const spread = len * (0.3 - 0.145 * t) * (0.76 + 0.64 * rand(code, 122))
          const end = spine(t + (1 - t) * (0.3 + 0.24 * rand(code, 123)))
            .addScaledVector(side, s * spread)
            .addScaledVector(up, -spread * (0.22 + 0.87 * rand(code, 124)))
          const width = spread * (near ? 0.5 : 0.58)
          spray(
            spine(t),
            end,
            width,
            code,
            shade(tint, 0.73 + 0.5 * rand(code, 125)),
            cover(128 + i * 2 + s),
            near,
          )
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.userData.conifer = { seed, detail, height, radius }
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
  return geo
}
