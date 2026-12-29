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

const root = fileURLToPath(new URL('../',import.meta.url))
const script = join(root,'procedural-3d/scripts/review.mjs')
const run = promisify(execFile)

test('frame receipts, matched crops, replay and study mode', {timeout:180000}, async t => {
  const dir = mkdtempSync(join(root,'.test-review-'))
  const server = createServer((req,res)=>{
    res.setHeader('content-type','text/html')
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
        return {view,time:mode==='/wrap'?time%2:mode==='/stale'?0:time,
          checks:[{name:'clearance',value:mode==='/overlap'?-.1:.1,min:0}]}
      }}
      </script>`)
  })
  t.after(()=>{
    server.close()
    rmSync(dir,{recursive:true,force:true})
  })
  await new Promise((r,reject)=>server.once('error',reject).listen(0,'127.0.0.1',r))
  const base='http://127.0.0.1:'+server.address().port
  const plan={width:640,height:360,strictReplay:true,frames:[
    {view:'side',id:'open',time:0,crop:[50,40,30,20]},
    {view:'side',id:'close',time:2}
  ]}
  async function check(name,opts={}) {
    const args=[script,'plan.json',name]
    const doc=opts.doc??{...plan,url:base+'/'+name}
    writeFileSync(join(dir,'plan.json'),JSON.stringify(doc))
    if(opts.previous)args.push(opts.previous)
    const invoke=()=>run(process.execPath,args,{cwd:dir,timeout:60000})
    if(opts.error){
      await assert.rejects(invoke,e=>e.code!==0&&opts.error.test(e.stdout+e.stderr))
      return
    }
    await invoke()
    assert.ok(existsSync(join(dir,name,'sheet-1.jpg')))
    return JSON.parse(readFileSync(join(dir,name,'manifest.json'),'utf8'))
  }
  await t.test('an exact replay and known crop difference',async()=>{
    const a=await check('first')
    assert.equal(a.replay.pixels,0)
    const b=await check('edit',{previous:'first'})
    assert.equal(b.frames[0].change.pixels,600)
    assert.equal(b.frames[0].area,'crop')
    assert.ok(existsSync(join(dir,'edit','crop-open.png')))
  })
  await t.test('do not replace evidence or silently compare unlike states',async()=>{
    await check('first',{error:/EEXIST/})
    await check('unlike',{doc:{...plan,url:base,frames:[{...plan.frames[0],time:1}]},previous:'first',error:/Unmatched/})
    await check('crop',{doc:{...plan,url:base,frames:[{...plan.frames[0],crop:[1,1,640,360]}]},error:/outside frame/})
    await check('filename',{doc:{...plan,url:base,frames:[{...plan.frames[0],id:'../other'}]},error:/file-safe/})
    await check('remote',{doc:{...plan,url:'https://example.org/'},error:/local preview/})
  })
  await t.test('surface stale receipts, drift, renderer errors and negative clearance',async()=>{
    await check('history',{error:/Strict replay failed/})
    await check('stale',{error:/Stale or missing/})
    assert.ok(existsSync(join(dir,'stale','sheet-1.jpg')))
    await check('error',{error:/test shader error/})
    await check('overlap',{error:/clearance/})
    assert.ok(existsSync(join(dir,'overlap','frame-open.png')))
    const corrected=await check('markers',{previous:'overlap'})
    assert.ok(corrected.warnings.some(s=>s.includes('changed measurements with an identical image')))
  })
  await t.test('accept declared loop boundaries and flag unintentional scaling',async()=>{
    await check('wrap',{doc:{...plan,url:base+'/wrap',loopSeconds:2}})
    const tiny=await check('tiny')
    assert.deepEqual(tiny.device.buffer,[300,150])
    assert.deepEqual(tiny.device.display,[640,360])
    assert.ok(tiny.warnings.some(s=>s.includes('stretched')))
  })
  await t.test('run the study from the published instructions',async()=>{
    const doc=readFileSync(resolve(root,'procedural-3d/references/first-study.md'),'utf8')
    const example=language=>doc.split('```'+language+'\n')[1].split('\n```')[0]
    writeFileSync(join(dir,'sketch.mjs'),example('js'))
    const study=JSON.parse(example('json'))
    study.frames.push({...study.frames[0],id:'clay',clay:true})
    const r=await check('study',{doc:study})
    assert.equal(r.replay.pixels,0)
    assert.equal(r.frames.length,3)
    assert.ok(r.frames[0].state.checks[0].value>.08)
    assert.notEqual(r.frames[0].sha256,r.frames[2].sha256)
    assert.equal(r.errors.length,0)
  })
})
