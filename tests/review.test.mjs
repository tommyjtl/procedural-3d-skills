// Run from the repository root with three and playwright-core available to Node.
// The same local Chrome selection as the skill applies, including CHROME_PATH.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { promisify } from 'node:util'
import { execFile } from 'node:child_process'

const root = fileURLToPath(new URL('../', import.meta.url))
const script = join(root, 'procedural-3d/scripts/review.mjs')
const run = promisify(execFile)

test('frame receipts, matched crops, replay and study mode', { timeout: 180000 }, async (t) => {
  const dir = mkdtempSync(join(root, '.test-review-'))
  const server = createServer((req, res) => {
    res.setHeader('content-type', 'text/html')
    res.end(`<!doctype html><link rel="icon" href="data:,">
      <style>body{margin:0;background:black}canvas{display:block;width:640px;height:360px}</style>
      <canvas width="640" height="360"></canvas><script>
      const canvas=document.querySelector('canvas'), mode=location.pathname
      if(mode==='/tiny'){canvas.width=300;canvas.height=150}
      const ctx=canvas.getContext('2d')
      let count=0
      window.__p3d={frame({view,time}) {
        ctx.fillStyle='#333';ctx.fillRect(0,0,640,360)
        ctx.fillStyle=mode==='/edit'?'#f33':'#33f'
        ctx.fillRect(50+(mode==='/history'?count++:0),40,30,20)
        if(mode==='/error') console.error('test shader error')
        if(mode==='/gl')console.warn('GL_INVALID_OPERATION: glDrawElements: Vertex buffer is not big enough for the draw call.')
        if(mode==='/note')console.warn('Deprecated setting, using standard shadow map instead.')
        return {view,time:mode==='/wrap'?time%2:mode==='/stale'?0:time,
          checks:[{name:'clearance',value:mode==='/overlap'?-.1:.1,min:0}]}
      }}
      </script>`)
  })
  t.after(() => {
    server.close()
    rmSync(dir, { recursive: true, force: true })
  })
  await new Promise((r, reject) => server.once('error', reject).listen(0, '127.0.0.1', r))
  const base = 'http://127.0.0.1:' + server.address().port
  const plan = {
    width: 640,
    height: 360,
    strictReplay: true,
    frames: [
      { view: 'side', id: 'open', time: 0, crop: [50, 40, 30, 20] },
      { view: 'side', id: 'close', time: 2 },
    ],
  }
  async function check(name, opts = {}) {
    const args = [script, 'plan.json', name]
    const doc = opts.doc ?? { ...plan, url: base + '/' + name }
    writeFileSync(join(dir, 'plan.json'), JSON.stringify(doc))
    if (opts.previous) args.push(opts.previous)
    const invoke = () => run(process.execPath, args, { cwd: dir, timeout: 60000 })
    if (opts.error) {
      await assert.rejects(invoke, (e) => e.code !== 0 && opts.error.test(e.stdout + e.stderr))
      return
    }
    await invoke()
    assert.ok(existsSync(join(dir, name, 'sheet-1.jpg')))
    return JSON.parse(readFileSync(join(dir, name, 'manifest.json'), 'utf8'))
  }
  await t.test('an exact replay and known crop difference', async () => {
    const a = await check('first')
    assert.equal(a.replay.pixels, 0)
    const b = await check('edit', { previous: 'first' })
    assert.equal(b.frames[0].change.pixels, 600)
    assert.equal(b.frames[0].area, 'crop')
    assert.ok(existsSync(join(dir, 'edit', 'crop-open.png')))
  })
  await t.test('do not replace evidence or silently compare unlike states', async () => {
    await check('first', { error: /EEXIST/ })
    await check('unlike', {
      doc: { ...plan, url: base, frames: [{ ...plan.frames[0], time: 1 }] },
      previous: 'first',
      error: /Unmatched/,
    })
    await check('crop', {
      doc: { ...plan, url: base, frames: [{ ...plan.frames[0], crop: [1, 1, 640, 360] }] },
      error: /outside frame/,
    })
    await check('filename', {
      doc: { ...plan, url: base, frames: [{ ...plan.frames[0], id: '../other' }] },
      error: /file-safe/,
    })
    await check('remote', { doc: { ...plan, url: 'https://example.org/' }, error: /local preview/ })
  })
  await t.test(
    'surface stale receipts, drift, renderer errors and negative clearance',
    async () => {
      await check('history', { error: /Strict replay failed/ })
      await check('stale', { error: /Stale or missing/ })
      assert.ok(existsSync(join(dir, 'stale', 'sheet-1.jpg')))
      await check('error', { error: /test shader error/ })
      await check('gl', { error: /GL_INVALID_OPERATION/ })
      const note = await check('note')
      assert.equal(note.warnings.filter((s) => s.includes('Deprecated')).length, 1)
      await check('overlap', { error: /clearance/ })
      assert.ok(existsSync(join(dir, 'overlap', 'frame-open.png')))
      const corrected = await check('markers', { previous: 'overlap' })
      assert.ok(
        corrected.warnings.some((s) => s.includes('changed measurements with an identical image')),
      )
    },
  )
  await t.test('accept declared loop boundaries and flag unintentional scaling', async () => {
    await check('wrap', { doc: { ...plan, url: base + '/wrap', loopSeconds: 2 } })
    const tiny = await check('tiny')
    assert.deepEqual(tiny.device.buffer, [300, 150])
    assert.deepEqual(tiny.device.display, [640, 360])
    assert.ok(tiny.warnings.some((s) => s.includes('stretched')))
  })
  await t.test('run the study from the published instructions', async () => {
    const doc = readFileSync(resolve(root, 'procedural-3d/references/first-study.md'), 'utf8')
    const example = (language) => doc.split('```' + language + '\n')[1].split('\n```')[0]
    writeFileSync(join(dir, 'sketch.mjs'), example('js'))
    const study = JSON.parse(example('json'))
    study.frames.push({ ...study.frames[0], id: 'clay', clay: true })
    const r = await check('study', { doc: study })
    assert.equal(r.replay.pixels, 0)
    assert.equal(r.frames.length, 3)
    assert.ok(r.frames[0].state.revision)
    assert.ok(r.frames[0].state.checks[0].value > 0.08)
    assert.notEqual(r.frames[0].sha256, r.frames[2].sha256)
    assert.equal(r.errors.length, 0)
    const guide = readFileSync(resolve(root, 'procedural-3d/references/conifer-study.md'), 'utf8')
    writeFileSync(join(dir, 'tree.mjs'), guide.split('```js\n')[1].split('\n```')[0])
    const tree = await check('tree', {
      doc: {
        study: 'tree.mjs',
        width: 720,
        height: 405,
        frames: [{ id: 'wide', time: 0, view: 'wide', eye: [3, 4, 16], aim: [0, 6, 0], fov: 45 }],
      },
    })
    assert.ok(tree.frames[0].state.triangles > 0)
    assert.ok(tree.frames[0].luma8.max - tree.frames[0].luma8.min > 50)
  })
  await t.test('count visible pixels per instance and restore the original view', async () => {
    const doc = readFileSync(resolve(root, 'procedural-3d/references/screen-coverage.md'), 'utf8')
    const example = doc.split('```js\n')[1].split('\n```')[0]
    const code = `
export default function build({ THREE:T, scene, renderer, camera }) {
  const ortho = new T.OrthographicCamera(-2,2,1,-1,0.1,20)
  ortho.position.z=5
  const items=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial(),260)
  items.userData.tier='group'
  items.name='panels'
  const matrix=new T.Matrix4()
  for(let i=0;i<items.count;i++) {
    items.setMatrixAt(i,matrix.makeTranslation(i===0?-1:i===259?1:10,0,0))
    items.setColorAt(i,new T.Color(0x385dd0))
  }
  const blocker=new T.Mesh(new T.PlaneGeometry(.5,1),new T.MeshBasicMaterial())
  blocker.position.set(-1.25,0,1)
  const glass=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,opacity:.1}))
  glass.position.set(1,0,1)
  const tiny=new T.Mesh(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial())
  tiny.position.set(0,0,.5)
  tiny.name='single'
  tiny.userData.tier='single'
  const hidden=blocker.clone()
  hidden.visible=false
  hidden.position.x=1
  scene.add(items,blocker,glass,hidden,tiny)
  const previous=new T.WebGLRenderTarget(12,12)
  const before=items.instanceColor
  return spec=>{
    renderer.setRenderTarget(previous)
    renderer.autoClear=false
    const input={scene,camera:ortho,renderer,width:240,height:120,mask:true,
      select:o=>o.userData.tier}
    const result=opaqueCoverage(T,input)
    const crop=opaqueCoverage(T,{...input,inset:[0,0,60,0]})
    const documented=largestCopies(T,scene,camera,renderer)
    let rejected=0
    for(const edit of [{inset:[0,0,500,0]},{height:0},{select:()=>true},
        {width:1e9}]) {
      try { opaqueCoverage(T,{...input,...edit}) } catch { rejected++ }
    }
    const restored=renderer.getRenderTarget()===previous && !renderer.autoClear &&
      items.instanceColor===before && items.parent===scene && tiny.parent===scene
    renderer.setRenderTarget(null)
    renderer.autoClear=true
    return {first:result.rows[0],last:result.rows[259],single:result.rows[260],
      invisible:result.rows[10],pixel:result.ids[60*240+181],
      cropped:crop.rows[259].pixels,skipped:result.skipped,
      documented:documented.largest.map(o=>o.instance),restored,rejected}
  }
}`
    writeFileSync(join(dir, 'coverage.mjs'), example + '\n' + code)
    const r = await check('layers', {
      doc: {
        study: 'coverage.mjs',
        width: 640,
        height: 360,
        strictReplay: true,
        frames: [{ id: 'front', time: 0, view: 'front', eye: [0, 0, 5], aim: [0, 0, 0] }],
      },
    })
    const state = r.frames[0].state
    assert.equal(state.first.pixels, 1800)
    assert.deepEqual(state.first.rect, [60, 30, 90, 90])
    assert.equal(state.last.pixels, 3600)
    assert.equal(state.last.instance, 259)
    assert.equal(state.pixel, 260)
    assert.equal(state.skipped.nonOpaque, 1)
    assert.equal(state.invisible.pixels, 0)
    assert.equal(state.invisible.rect, null)
    assert.equal(state.single.instance, null)
    assert.equal(state.single.pixels, 900)
    assert.equal(state.cropped, 1800)
    assert.equal(state.restored, true)
    assert.equal(state.rejected, 4)
    assert.deepEqual(state.documented, [259, 0, null])
    assert.equal(r.replay.pixels, 0)
  })
})

test('conifer variants are deterministic, finite and cheaper at distance', async () => {
  const T = await import('three')
  const { coniferGeometry } = await import('../procedural-3d/lib/conifer.mjs')
  for (const seed of [0, 18, 198, 10321]) {
    const options = { seed, height: 12, snow: 0.75 }
    const counts = []
    for (const detail of ['far', 'mid', 'near']) {
      const geo = coniferGeometry(T, { ...options, detail })
      assert.equal(geo.userData.conifer.detail, detail)
      assert.equal(geo.userData.conifer.seed, seed)
      const { position, normal, color } = geo.attributes
      assert.equal(position.count, color.count)
      assert.equal(normal.count, position.count)
      assert.equal(position.count % 3, 0)
      assert.ok(position.count > 0 && position.array.every(Number.isFinite))
      assert.ok(color.array.every((c) => Number.isFinite(c) && c >= 0))
      const v = new T.Vector3()
      for (let i = 0; i < normal.count; i++)
        assert.ok(Math.abs(v.fromBufferAttribute(normal, i).length() - 1) < 1e-5)
      assert.ok(geo.boundingBox.min.y <= 0.01 && geo.boundingBox.max.y >= 11.9)
      counts.push(position.count)
      geo.dispose()
    }
    assert.ok(counts[2] > counts[1] && counts[1] > counts[0])
  }
  const pos = (o) => coniferGeometry(T, o).attributes.position.array
  assert.deepEqual(pos({ seed: 23 }), pos({ seed: 23 }))
  assert.notDeepEqual(pos({ seed: 23 }), pos({ seed: 24 }))
  assert.notDeepEqual(pos({ seed: 23 }), pos({ seed: 23, snow: 1 }))
  assert.throws(() => coniferGeometry(T, { height: -1 }))
  assert.throws(() => coniferGeometry(T, { snow: 2 }))
})

test('projected span, clipping and blocked lines of sight', async () => {
  const T = await import('three')
  const { sightline } = await import('../procedural-3d/lib/sightline.mjs')
  const c = new T.PerspectiveCamera(90, 2, 1, 30)
  c.position.set(0, 0, 5)
  c.updateMatrixWorld()
  const a = new T.Vector3(-1, 0, 0),
    b = new T.Vector3(1, 0, 0)
  const input = { camera: c, width: 1000, height: 500, a, b }
  const shot = sightline(T, input)
  assert.ok(Math.abs(shot.spanPx - 100) < 1e-7)
  assert.equal(shot.minimumInsetPx, 250)
  assert.equal(shot.clearFraction, null)
  const post = new T.Mesh(new T.BoxGeometry(0.12, 4, 0.15), new T.MeshBasicMaterial())
  post.name = 'post'
  post.position.z = 2
  post.updateMatrixWorld()
  const blocked = sightline(T, { ...input, blockers: [post] })
  assert.equal(blocked.clearFraction, 0.8)
  assert.equal(blocked.samples[2].by, 'post')
  post.visible = false
  assert.equal(sightline(T, { ...input, blockers: [post] }).clearFraction, 1)
  post.visible = true
  post.position.z = -2
  post.updateMatrixWorld()
  assert.equal(sightline(T, { ...input, blockers: [post] }).clearFraction, 1)
  post.position.z = 4.7
  post.updateMatrixWorld()
  assert.equal(sightline(T, { ...input, blockers: [post] }).clearFraction, 1)
  const clipped = sightline(T, { ...input, b: new T.Vector3(0, 1, 6) })
  assert.equal(clipped.spanPx, null)
  assert.ok(clipped.inFrameFraction < 1)
  const ortho = new T.OrthographicCamera(-2, 2, 1, -1, 0.1, 50)
  ortho.position.z = 7
  ortho.updateMatrixWorld()
  const side = sightline(T, { ...input, camera: ortho, blockers: [post] })
  assert.equal(side.spanPx, 500)
  assert.equal(side.clearFraction, 0.8)
  assert.equal(sightline(T, { ...input, camera: ortho, b: a }).samples.length, 1)
  assert.ok(sightline(T, { ...input, camera: ortho, b: new T.Vector3(3, 0, 0) }).minimumInsetPx < 0)
})

test('find invalid indices, truncated UVs and instance capacity on the built scene', async () => {
  const T = await import('three')
  const { auditGeometry } = await import('../procedural-3d/lib/geometry-audit.mjs')
  const scene = new T.Scene()
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2))
  geo.setIndex([0, 1, 2])
  const mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial(), 2)
  mesh.name = 'specimen'
  scene.add(mesh)
  assert.deepEqual(auditGeometry(scene).issues, [])
  geo.setIndex([0, 1, 2, 0, 1, 3])
  assert.deepEqual(
    auditGeometry(scene).issues.map((i) => i.attribute),
    ['position', 'uv'],
  )
  geo.setDrawRange(0, 3)
  assert.deepEqual(auditGeometry(scene).issues, [])
  geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0], 2))
  mesh.count = 3
  geo.attributes.position.setY(1, NaN)
  const errors = auditGeometry(scene).issues
  assert.equal(errors.length, 3)
  assert.ok(errors.every((e) => e.object.includes('specimen')))
  assert.ok(errors.some((e) => e.attribute === 'instanceMatrix'))
  assert.ok(errors.some((e) => e.problem.includes('Non-finite')))
  mesh.count = 2
  geo.attributes.position.setY(1, 0)
  geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2))
  assert.deepEqual(auditGeometry(scene).issues, [])
  geo.dispose()
  mesh.material.dispose()
  mesh.dispose()
})

test('placed contact distinguishes rolling, skidding, reversed and stationary wheels', async () => {
  const T = await import('three')
  const { contactMotion } = await import('../procedural-3d/lib/contact.mjs')
  const check = (speed, factor, yaw, belt = 0) => {
    const group = new T.Group()
    const wheel = new T.Group()
    group.add(wheel)
    group.rotation.y = yaw
    group.position.set(-4, 0, 0.9)
    const radius = 0.77
    const dt = 0.0001
    function pose(time) {
      wheel.position.set(time * speed, radius, 0)
      wheel.rotation.z = 0.78 - (time * (speed - belt) * factor) / radius
      wheel.updateWorldMatrix(true, false)
      return wheel.matrixWorld.clone()
    }
    const before = pose(0.8 - dt),
      at = pose(0.8),
      after = pose(0.8 + dt)
    const normal = new T.Vector3(0, 4, 0)
    const point = new T.Vector3().setFromMatrixPosition(at)
    point.y = 0
    const surfaceVelocity = new T.Vector3(belt, 0, 0).applyQuaternion(group.quaternion)
    const args = { before, at, after, dt, point, normal, surfaceVelocity }
    const saved = at.clone()
    const r = contactMotion(T, args)
    assert.ok(at.equals(saved) && normal.y === 4 && point.y === 0)
    assert.ok(Math.abs(r.normalSpeed) < 1e-7)
    assert.ok(Math.abs(r.slipSpeed - Math.abs((speed - belt) * (1 - factor))) < 1e-5)
    for (const bad of [
      { dt: 0 },
      { normal: new T.Vector3() },
      { at: new T.Matrix4().makeScale(1, 0, 1) },
    ])
      assert.throws(() => contactMotion(T, { ...args, ...bad }))
    return r.alongTravel
  }
  for (const yaw of [0, Math.PI / 2, 1.08]) {
    for (const speed of [5.4, -7.2]) {
      assert.ok(Math.abs(check(speed, 1, yaw)) < 1e-6)
      assert.ok(Math.abs(check(speed, 0, yaw) - 1) < 1e-6)
      assert.ok(Math.abs(check(speed, -1, yaw) - 2) < 1e-6)
      assert.ok(Math.abs(check(speed, 1, yaw, 1.7)) < 1e-6)
    }
  }
  assert.equal(check(0, 0, 0), null)
})
