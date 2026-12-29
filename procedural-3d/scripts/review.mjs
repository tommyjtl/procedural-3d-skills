#!/usr/bin/env node
// Run from the scene project. Requires its own playwright or playwright-core.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { isDeepStrictEqual as same } from 'node:util'

const [planFile, destination, previous] = process.argv.slice(2)
const requireHere = createRequire(path.resolve('package.json'))
const json = (name) => JSON.parse(fs.readFileSync(name, 'utf8'))
const check = (ok, reason) => {
  if (!ok) throw Error(reason)
}
const pixel = (n) => Number.isInteger(n) && n > 0
function validate(plan) {
  const { url, width, height, frames } = plan
  check(Boolean(url) !== Boolean(plan.study), 'Use either a local URL or a study module')
  const u = new URL(url || 'http://localhost')
  check(
    ['http:', 'https:'].includes(u.protocol) &&
      ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname) &&
      !u.username &&
      !u.password,
    'Use a local preview URL without credentials',
  )
  check(pixel(width) && pixel(height), 'Use positive integer width and height')
  check(Array.isArray(frames) && frames.length, 'Include at least one frame')
  if (plan.loopSeconds !== undefined)
    check(Number.isFinite(plan.loopSeconds) && plan.loopSeconds > 0, 'Use a positive loop period')
  if (plan.strictReplay) check(plan.replay !== false, 'Strict replay needs replay enabled')
  const ids = new Set()
  for (const f of frames) {
    check(
      typeof f.id === 'string' && /^[\w-]+$/.test(f.id) && !ids.has(f.id.toLowerCase()),
      'Choose unique file-safe frame ids',
    )
    ids.add(f.id.toLowerCase())
    check(
      Number.isFinite(f.time) && typeof f.view === 'string' && f.view.length,
      'Expected numeric time and named view',
    )
    if (f.crop !== undefined) {
      check(
        Array.isArray(f.crop) && f.crop.length === 4 && f.crop.every(Number.isInteger),
        'Invalid crop',
      )
      const [x, y, w, h] = f.crop
      check(
        x >= 0 && y >= 0 && pixel(w) && pixel(h) && x + w <= width && y + h <= height,
        'Crop outside frame ' + f.id,
      )
    }
  }
}

function launchOptions(chromium) {
  const executablePath = process.env.CHROME_PATH
  const installed = fs.existsSync(chromium.executablePath())
  return {
    headless: true,
    ...(executablePath
      ? { executablePath }
      : installed
        ? { executablePath: chromium.executablePath() }
        : { channel: 'chrome' }),
    args: [
      '--enable-gpu',
      '--force-color-profile=srgb',
      ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    ],
  }
}

async function inspect(page, f, loopSeconds) {
  const state = await page.evaluate(
    async ({ spec, period }) => {
      const got = await Promise.race([
        window.__p3d.frame(spec),
        new Promise((_, reject) => setTimeout(() => reject(Error('Frame timed out')), 60000)),
      ])
      const dt = Math.abs(got?.time - spec.time)
      const offset = period ? Math.abs(dt - period * Math.round(dt / period)) : dt
      if (!got || got.view !== spec.view || !Number.isFinite(got.time) || offset > 1e-5)
        throw Error(
          'Stale or missing frame receipt for ' + spec.id + '. Return the rendered time and view.',
        )
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return got
    },
    { spec: f, period: loopSeconds },
  )
  const png = await page.screenshot({ type: 'png', scale: 'css', caret: 'hide' })
  return { png, state, sha256: createHash('sha256').update(png).digest('hex') }
}

// Decode the saved image once per comparison. The scene never loads review images.
async function measure(board, image, crop, prior) {
  return board.evaluate(
    async ({ data, bounds, before }) => {
      const decode = async (src) => {
        const img = new Image()
        img.src = 'data:image/png;base64,' + src
        await img.decode()
        return img
      }
      const img = await decode(data)
      const [x, y, w, h] = bounds ?? [0, 0, img.width, img.height]
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      const pixels = (src) => {
        if (src.width !== img.width || src.height !== img.height)
          throw Error('Inconsistent image dimensions')
        ctx.drawImage(src, x, y, w, h, 0, 0, w, h)
        return ctx.getImageData(0, 0, w, h).data
      }
      const current = pixels(img)
      const detail = bounds ? canvas.toDataURL('image/png').split(',')[1] : null
      const other = before ? pixels(await decode(before)) : null
      let min = 255,
        max = 0,
        sum = 0,
        diff = 0,
        peak = 0,
        changed = 0,
        low = 0,
        high = 0
      for (let i = 0; i < current.length; i += 4) {
        const v = (54 * current[i] + 183 * current[i + 1] + 19 * current[i + 2]) / 256
        min = Math.min(min, v)
        max = Math.max(max, v)
        sum += v
        if (v < 8) low++
        if (v > 247) high++
        if (other) {
          const e = Math.max(
            Math.abs(current[i] - other[i]),
            Math.abs(current[i + 1] - other[i + 1]),
            Math.abs(current[i + 2] - other[i + 2]),
          )
          if (e > 0) changed++
          peak = Math.max(peak, e)
          diff += e
        }
      }
      return {
        detail,
        area: bounds ? 'crop' : 'frame',
        luma8: { min, mean: sum / (w * h), max, below8: low / (w * h), above247: high / (w * h) },
        change: other ? { pixels: changed, peak, meanMaxChannel: diff / (w * h) } : null,
      }
    },
    { data: image.toString('base64'), bounds: crop, before: prior?.toString('base64') },
  )
}

async function contact(board, out, tiles, hasPrevious, aspect) {
  // Split the sheet so images remain legible for viewers with automatic resizing.
  const w = Math.max(1, Math.min(512, Math.round(480 * aspect))),
    h = Math.max(1, Math.round(w / aspect))
  const cols = hasPrevious || tiles.length > 1 ? 2 : 1
  const perPage = 4 * cols
  for (let i = 0; i < tiles.length; i += perPage) {
    const part = tiles.slice(i, i + perPage)
    await board.setViewportSize({ width: cols * w, height: Math.ceil(part.length / cols) * (h + 28) })
    await board.evaluate(
      async ({ sources, w, h, cols }) => {
        document.body.style.cssText =
          'background:#151515;color:white;margin:0;display:grid;grid-template-columns:repeat(' +
          cols +
          ',1fr);font:14px monospace'
        document.body.replaceChildren()
        for (const [label, src] of sources) {
          const tile = document.createElement('div')
          const caption = document.createElement('div')
          caption.style.cssText = 'line-height:28px;padding-left:8px'
          caption.textContent = label
          const img = new Image(w, h)
          img.style.cssText = 'display:block;object-fit:contain'
          img.src = 'data:image/png;base64,' + src
          await img.decode()
          tile.append(caption, img)
          document.body.append(tile)
        }
      },
      { sources: part.map(([s, f]) => [s, fs.readFileSync(f).toString('base64')]), w, h, cols },
    )
    const name = 'sheet-' + (i / perPage + 1) + '.jpg'
    await board.screenshot({ path: path.join(out, name), quality: 93 })
    console.log('Open', path.join(out, name))
  }
}

async function run() {
  check(
    planFile && destination,
    'Usage: node scripts/review.mjs plan.json new-directory [previous-directory]',
  )
  const plan = json(planFile)
  validate(plan)
  const { width, height, url, frames } = plan
  const prev = previous ? json(path.join(previous, 'manifest.json')) : null
  if (prev) {
    check(prev.width === width && prev.height === height, 'Compare equal output dimensions')
    for (const f of frames)
      check(
        same(prev.frames.find((o) => o.spec.id === f.id)?.spec, f),
        'Unmatched capture settings for ' + f.id,
      )
  }
  let chromium
  for (const name of ['playwright-core', 'playwright']) {
    try {
      chromium = requireHere(name).chromium
      break
    } catch (e) {
      if (e.code !== 'MODULE_NOT_FOUND') throw e
    }
  }
  check(
    chromium,
    'Install playwright-core in the project and set CHROME_PATH or use Playwright with Chromium',
  )
  fs.mkdirSync(path.dirname(destination), { recursive: true })
  fs.mkdirSync(destination) // never overwrite a review
  const file = (name) => path.join(destination, name)
  const browser = await chromium.launch(launchOptions(chromium))
  const report = {
    width,
    height,
    loopSeconds: plan.loopSeconds,
    browser: browser.version(),
    frames: [],
    errors: [],
    warnings: [],
  }
  const tiles = []
  let board
  const save = () => fs.writeFileSync(file('manifest.json'), JSON.stringify(report, null, 2))
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
    board = await browser.newPage({ deviceScaleFactor: 1 })
    let rejectBoot
    const failedDuringBoot = new Promise((_, reject) => {
      rejectBoot = reject
    })
    function reportFault(message) {
      const reason = message.slice(0, 1200)
      if (!report.errors.includes(reason)) report.errors.push(reason)
      if (rejectBoot) rejectBoot(Error(reason))
    }
    // A fault can arrive before navigation resolves and before the wait is installed.
    failedDuringBoot.catch(() => {})
    page.on('console', (msg) => {
      if (
        msg.type() === 'error' &&
        msg.location().url?.endsWith('/favicon.ico') &&
        msg.text().includes('404')
      ) {
        report.warnings.push('Preview favicon is missing')
        return
      }
      const fault =
        /shader error|validate_status false|context lost|GL_(?:INVALID_\w+|OUT_OF_MEMORY)|WebGL:\s*(?:INVALID_\w+|OUT_OF_MEMORY)|incomplete framebuffer|vertex buffer is not big enough/i
      if (msg.type() === 'error' || (msg.type() === 'warning' && fault.test(msg.text())))
        reportFault(msg.text())
      else if (msg.type() === 'warning' && report.warnings.length < 30) {
        const warning = msg.text().slice(0, 480)
        if (!report.warnings.includes(warning)) report.warnings.push(warning)
      }
    })
    page.on('pageerror', (error) => reportFault(error.message))
    const target = plan.study
      ? await (await import('./study.mjs')).mountStudy(page, plan, requireHere)
      : url
    await page.goto(target, { waitUntil: 'load', timeout: 90000 })
    if (report.errors.length) throw Error(report.errors[0])
    await Promise.race([
      page.waitForFunction(() => typeof window.__p3d?.frame === 'function', null, { timeout: 60000 }),
      failedDuringBoot,
    ])
    rejectBoot = null
    await page.evaluate(() => document.fonts.ready.then(() => true))
    for (const spec of frames) {
      const { png, state, sha256 } = await inspect(page, spec, plan.loopSeconds)
      const name = 'frame-' + spec.id + '.png'
      fs.writeFileSync(file(name), png)
      const prior = previous && path.join(previous, name)
      if (prior) tiles.push(['Earlier / ' + spec.id, prior])
      tiles.push([(prior ? 'New / ' : '') + spec.id + '   ' + spec.time + 's', file(name)])
      const { detail, ...stats } = await measure(
        board,
        png,
        spec.crop,
        prior ? fs.readFileSync(prior) : null,
      )
      if (detail) fs.writeFileSync(file('crop-' + spec.id + '.png'), Buffer.from(detail, 'base64'))
      if (stats.luma8.max - stats.luma8.min < 1)
        report.warnings.push('Nearly uniform ' + stats.area + ' for ' + spec.id)
      if (prior) {
        const before = prev.frames.find((o) => o.spec.id === spec.id)
        const old = before.state
        if (before.sha256 === sha256 && !same(old?.checks, state.checks))
          report.warnings.push(
            spec.id +
              ' changed measurements with an identical image. Verify the landmarks and inspect a revealing view before claiming a visible fix.',
          )
        const different = [
          'revision',
          'eye',
          'aim',
          'target',
          'orientation',
          'fov',
          'seed',
          'quality',
          'buffer',
        ].filter((k) => old?.[k] !== undefined && state[k] !== undefined && !same(old[k], state[k]))
        if (different.length)
          report.warnings.push(spec.id + ' changed ' + different.join(', ') + '. Check comparability.')
      }
      if (state.checks !== undefined) {
        check(Array.isArray(state.checks), 'Frame checks must be an array')
        for (const c of state.checks) {
          check(
            c &&
              typeof c.name === 'string' &&
              c.name.trim() &&
              Number.isFinite(c.value) &&
              (c.min !== undefined || c.max !== undefined) &&
              (c.min === undefined || Number.isFinite(c.min)) &&
              (c.max === undefined || Number.isFinite(c.max)),
            'Expected a named, finite measurement and a min or max for ' + spec.id,
          )
          if (c.value < c.min || c.value > c.max)
            report.errors.push(
              spec.id +
                ' / ' +
                c.name +
                ' = ' +
                c.value +
                ' outside [' +
                (c.min ?? '-∞') +
                ', ' +
                (c.max ?? '∞') +
                ']',
            )
        }
      }
      report.frames.push({ spec, state, sha256, ...stats })
      if (!report.device) {
        report.device = await page.evaluate(() => {
          const canvas = [...document.querySelectorAll('canvas')].sort(
            (a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight,
          )[0]
          if (!canvas) return { renderer: 'unknown' }
          let gl
          try {
            gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
          } catch {
            /* transferred to a worker */
          }
          const ext = gl?.getExtension('WEBGL_debug_renderer_info')
          return {
            buffer: [gl?.drawingBufferWidth ?? canvas.width, gl?.drawingBufferHeight ?? canvas.height],
            display: [canvas.clientWidth, canvas.clientHeight],
            renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
          }
        })
        if (
          prev &&
          (report.browser !== prev.browser || report.device.renderer !== prev.device?.renderer)
        )
          report.warnings.push(
            'Browser or renderer changed. Re-capture the baseline in the same environment.',
          )
        const { buffer, display } = report.device
        if (buffer?.some((n, i) => n + 1 < display[i])) {
          const warning =
            'Canvas ' +
            buffer.join('×') +
            ' is stretched to ' +
            display.join('×') +
            '. Check renderer sizing or confirm deliberate scaling.'
          report.warnings.push(warning)
          console.warn(warning)
        }
      }
      save()
    }
    if (plan.replay !== false) {
      const first = frames[0]
      const { png, sha256 } = await inspect(page, first, plan.loopSeconds)
      const { change } = await measure(
        board,
        png,
        null,
        fs.readFileSync(file('frame-' + first.id + '.png')),
      )
      report.replay = { id: first.id, sha256, ...change }
      if (change.pixels) {
        fs.writeFileSync(file('replay.png'), png)
        report.warnings.push(
          'Replay differs at ' +
            change.pixels +
            ' pixels (maximum channel difference ' +
            change.peak +
            ')',
        )
        if (plan.strictReplay) report.errors.push('Strict replay failed')
      }
    }
    await contact(board, destination, tiles, !!previous, width / height)
    console.log(
      JSON.stringify({
        device: report.device,
        replay: report.replay,
        warnings: report.warnings,
        errors: report.errors,
      }),
    )
    if (report.errors.length) process.exitCode = 1
  } catch (e) {
    if (board && tiles.length) {
      try {
        await contact(board, destination, tiles, !!previous, width / height)
      } catch (sheetError) {
        report.warnings.push('Partial sheet unavailable: ' + sheetError.message)
      }
    }
    if (!report.errors.includes(e.message)) report.errors.push(e.message)
    throw e
  } finally {
    save()
    await browser.close()
  }
}
if (planFile === '--help' || planFile === '-h') {
  console.log(
    'node review.mjs plan.json new-directory [previous-directory]\nRun from the scene project. See references/browser-review.md and references/first-study.md.',
  )
} else {
  await run()
}
