// Optional first-look mode for review.mjs. Playwright fulfills the module requests
// in memory. No open port, installation, scaffold or generated project files.
import fs from 'node:fs'
import path from 'node:path'

const html = `<!doctype html>
<meta charset="utf-8">
<link rel="icon" href="data:,">
<style>body{margin:0;overflow:hidden}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"./three.module.js"}}</script>
<script type="module">
import * as THREE from 'three'
import build from './study.mjs'
const renderer = new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(innerWidth,innerHeight)
renderer.toneMapping=THREE.ACESFilmicToneMapping
document.body.appendChild(renderer.domElement)
const scene=new THREE.Scene()
scene.background=new THREE.Color(0x9aabba)
const camera=new THREE.PerspectiveCamera(40,innerWidth/innerHeight,0.03,5000)
const sky=new THREE.HemisphereLight(0xebf3ff,0x847268,1.45)
const key=new THREE.DirectionalLight(0xffe2ba,2.25)
key.position.set(-4,6,3)
scene.add(sky,key)
const update = await build({THREE,scene,camera,renderer,key,sky})
window.__p3d={
  async frame(spec) {
    camera.position.fromArray(spec.eye)
    camera.up.set(0,1,0)
    camera.fov=spec.fov??40
    camera.lookAt(...spec.aim)
    camera.updateProjectionMatrix()
    const measurements=typeof update==='function' ? await update(spec) : {}
    renderer.render(scene,camera)
    return {time:spec.time,view:spec.view,eye:camera.position.toArray(),
      orientation:camera.quaternion.toArray(),fov:camera.fov,
      calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...measurements}
  }
}
</script>`

export async function mountStudy(page, plan, projectRequire) {
  const root=fs.realpathSync(process.cwd())
  const source=fs.realpathSync(plan.study)
  const rel=path.relative(root,source)
  if (path.isAbsolute(rel) || rel.startsWith('..'+path.sep) || !/\.[cm]?js$/i.test(source))
    throw Error('Choose a local ES module in the scene project')
  for (const spec of plan.frames) {
    for(const p of [spec.eye,spec.aim]) {
      if (!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))
        throw Error('Each study camera needs eye and aim arrays of three coordinates')
    }
    if (spec.eye.every((v,i)=>v===spec.aim[i])) throw Error('Camera eye coincides with aim in '+spec.id)
    if (spec.fov!==undefined && !(typeof spec.fov==='number' && spec.fov>0 && spec.fov<180))
      throw Error('Use a vertical field of view between 0 and 180 degrees')
  }
  const dir=path.dirname(projectRequire.resolve('three'))
  const files = new Map([['/study.mjs',source],['/three.module.js',path.join(dir,'three.module.js')]])
  if (fs.existsSync(path.join(dir,'three.core.js'))) files.set('/three.core.js',path.join(dir,'three.core.js'))
  const origin='http://study.localhost'
  await page.route('**/*',async route=>{
    const {origin:from,pathname}=new URL(route.request().url())
    if (from!==origin) return route.abort()
    if (pathname==='/') return route.fulfill({contentType:'text/html',body:html})
    if (!files.has(pathname)) return route.fulfill({status:404,body:'Use one self-contained module with three'})
    return route.fulfill({path:files.get(pathname),contentType:'application/javascript'})
  })
  return origin+'/'
}
