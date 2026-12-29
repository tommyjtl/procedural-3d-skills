// Check CPU-side Three.js buffers after building the scene. No render or mutation.
// Reports risks in *all* attached meshes, including hidden levels and debug views.
export function auditGeometry(root, { finite = true } = {}) {
  const issues = []
  const cache = new Map()
  let objects = 0
  root.traverse((object) => {
    const g = object.geometry
    if (!g?.isBufferGeometry) return
    objects++
    const path = []
    for (let p = object; p; p = p.parent) path.push(p.name || p.type + ' #' + p.id)
    const label = path.reverse().join(' / ')
    const issue = (attribute, problem) =>
      issues.push({ object: label, geometry: g.name || g.id, attribute, problem })
    const attrs = g.attributes
    if (!cache.has(g)) {
      const n = attrs.position?.count
      let largest = -1
      if (g.index) {
        const idx = g.index
        if (idx.itemSize !== 1) issue('index', 'Expected one index per element')
        const range = g.drawRange
        const first = Math.max(0, range.start)
        const end = Math.min(idx.count, first + range.count)
        for (let j = first; j < end; j++) {
          const v = idx.getX(j)
          if (!Number.isSafeInteger(v) || v < 0) {
            issue('index', 'Invalid index at element ' + j)
            break
          }
          if (v > largest) largest = v
        }
      } else if (n !== undefined) {
        largest = Math.min(n, g.drawRange.start + g.drawRange.count) - 1
      }
      const checked = new Set()
      for (const [name, a] of Object.entries(attrs)) {
        if (!Number.isInteger(a.count) || !Number.isInteger(a.itemSize) || a.itemSize < 1) {
          issue(name, 'Invalid item size or incomplete attribute tuple')
          continue
        }
        if (!a.isInstancedBufferAttribute && !a.data?.isInstancedInterleavedBuffer && a.count <= largest)
          issue(
            name,
            'Draw references vertex ' + largest + ' with only ' + a.count + ' attribute records',
          )
        const array = a.array
        if (finite && array && !checked.has(array)) {
          checked.add(array)
          const bad = array.findIndex((x) => !Number.isFinite(x))
          if (bad !== -1) issue(name, 'Non-finite value at buffer offset ' + bad)
        }
      }
      cache.set(g, largest)
    }
    const count = object.isInstancedMesh
      ? object.count
      : g.isInstancedBufferGeometry
        ? g.instanceCount
        : 0
    if (count > 0 && Number.isFinite(count)) {
      const instanceBuffers = {
        ...attrs,
        instanceMatrix: object.instanceMatrix,
        instanceColor: object.instanceColor,
      }
      for (const [name, a] of Object.entries(instanceBuffers)) {
        if (!a) continue
        const buffer = a.data?.isInstancedInterleavedBuffer ? a.data : a
        if (!buffer.isInstancedBufferAttribute && !buffer.isInstancedInterleavedBuffer) continue
        const capacity = buffer.count * (buffer.meshPerAttribute ?? 1)
        if (capacity < count) issue(name, 'Requested ' + count + ' instances with capacity ' + capacity)
      }
    }
  })
  return { objects, geometries: cache.size, issues }
}
