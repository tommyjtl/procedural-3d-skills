// Measure how much of each opaque object survives occlusion from a real camera.
// Use in an isolated review frame after setting all actors, before postprocessing.
export function opaqueCoverage(
  T,
  {
    scene,
    camera,
    renderer,
    select,
    width = 960,
    height = 540,
    inset = [0, 0, 0, 0],
    mask = false,
  },
) {
  if (
    !scene?.isScene ||
    !camera?.isCamera ||
    !renderer?.isWebGLRenderer ||
    typeof select !== 'function'
  )
    throw Error('Expected scene, camera, WebGL renderer and selection callback')
  if (!Array.isArray(inset)) throw Error('Invalid insets')
  const [left, top, right, bottom] = inset
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width * height > 16777216 ||
    inset.length !== 4 ||
    !inset.every((v) => Number.isInteger(v) && v >= 0) ||
    left + right >= width ||
    top + bottom >= height
  )
    throw Error('Invalid capture dimensions or insets')
  const pass = new T.Scene()
  pass.background = new T.Color(0)
  const rows = [],
    temporary = [],
    skip = {}
  const skipped = (key) => {
    skip[key] = (skip[key] || 0) + 1
  }
  const previous = renderer.getRenderTarget()
  const face = renderer.getActiveCubeFace()
  const mip = renderer.getActiveMipmapLevel()
  const clear = renderer.autoClear,
    depth = renderer.autoClearDepth
  const rt = new T.WebGLRenderTarget(width, height, {
    type: T.UnsignedByteType,
    colorSpace: T.NoColorSpace,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
    generateMipmaps: false,
    depthBuffer: true,
    samples: 0,
  })
  temporary.push(rt)
  const black = new Map()
  function material(side, id, instances = false) {
    if (!id && !instances && black.has(side)) return black.get(side)
    const material = new T.MeshBasicMaterial({
      side,
      toneMapped: false,
      fog: false,
      blending: T.NoBlending,
    })
    temporary.push(material)
    if (!instances) encode(id, material.color)
    if (!id && !instances) black.set(side, material)
    return material
  }
  function encode(id, color) {
    return color.setRGB((id & 255) / 255, ((id >> 8) & 255) / 255, ((id >> 16) & 255) / 255)
  }
  function tag(o, i) {
    const label = select(o, i)
    if (label == null || label === false) return 0
    if (typeof label !== 'string' || !label.length)
      throw Error('Select by returning a nonempty label or null')
    if (rows.length >= 0xffffff) throw Error('Too many selected instances')
    const id = rows.length + 1
    rows.push({ id, label, name: o.name, instance: i, pixels: 0, rect: null })
    return id
  }
  try {
    scene.updateMatrixWorld(true)
    camera.updateWorldMatrix(true, false)
    scene.traverseVisible((o) => {
      if (!o.isMesh || !camera.layers.test(o.layers) || !o.geometry?.attributes.position) return
      const m = o.material
      if (
        o.isSkinnedMesh ||
        o.isBatchedMesh ||
        o.geometry.isInstancedBufferGeometry ||
        o.morphTargetInfluences?.length
      )
        return skipped('deformed')
      if (Array.isArray(m)) return skipped('multiMaterial')
      if (!m?.visible || !m.depthWrite || !m.depthTest || m.transparent) return skipped('nonOpaque')
      if (
        m.isShaderMaterial ||
        m.alphaTest ||
        m.alphaHash ||
        m.displacementMap ||
        m.clippingPlanes?.length
      )
        return skipped('shaderOrCutout')
      let proxy
      if (o.isInstancedMesh) {
        if (!o.count) return
        const ids = Array.from({ length: o.count }, (_, i) => tag(o, i))
        const any = ids.some(Boolean)
        proxy = new T.InstancedMesh(o.geometry, material(m.side, 0, any), o.count)
        temporary.push(proxy)
        const pose = new T.Matrix4(),
          color = new T.Color()
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, pose)
          proxy.setMatrixAt(i, pose)
          if (any) proxy.setColorAt(i, encode(ids[i], color))
        }
      } else proxy = new T.Mesh(o.geometry, material(m.side, tag(o, null)))
      proxy.matrixAutoUpdate = false
      proxy.matrix.copy(o.matrixWorld)
      proxy.layers.mask = o.layers.mask
      proxy.renderOrder = o.renderOrder
      pass.add(proxy)
    })
    renderer.autoClear = renderer.autoClearDepth = true
    renderer.setRenderTarget(rt)
    renderer.render(pass, camera)
    const bytes = new Uint8Array(width * height * 4)
    renderer.readRenderTargetPixels(rt, 0, 0, width, height, bytes)
    const ids = mask ? new Uint32Array(width * height) : null
    for (let y = top; y < height - bottom; y++) {
      let p = 4 * ((height - 1 - y) * width + left)
      for (let x = left; x < width - right; x++, p += 4) {
        const id = bytes[p] | (bytes[p + 1] << 8) | (bytes[p + 2] << 16)
        if (!id) continue
        const row = rows[id - 1]
        if (!row) throw Error('Unknown object index in the coverage pass')
        row.pixels++
        if (mask) ids[y * width + x] = id
        const r = (row.rect ??= [x, y, x + 1, y + 1])
        r[0] = Math.min(x, r[0])
        r[2] = Math.max(x + 1, r[2])
        r[3] = y + 1
      }
    }
    return { width, height, inset, rows, skipped: skip, ...(mask ? { ids } : {}) }
  } finally {
    renderer.setRenderTarget(previous, face, mip)
    renderer.autoClear = clear
    renderer.autoClearDepth = depth
    for (const resource of temporary) resource.dispose()
  }
}
