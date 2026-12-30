import { JSDOM } from 'jsdom'
import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const out = path.join(here, '.smoke.bundle.mjs')

await build({
  entryPoints: [path.join(here, 'smoke.jsx')],
  bundle: true,
  outfile: out,
  format: 'esm',
  platform: 'browser',
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
  logLevel: 'error',
})

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost:4173/',
  pretendToBeVisual: true,
})

const { window } = dom
window.scrollTo = () => {}
window.alert = () => {}
window.HTMLMediaElement.prototype.play = function () { return Promise.resolve() }
window.HTMLMediaElement.prototype.pause = function () {}

const define = (key, value) => {
  try { Object.defineProperty(globalThis, key, { value, configurable: true, writable: true }) }
  catch { globalThis[key] = value }
}

for (const key of [
  'window', 'document', 'navigator', 'localStorage', 'HTMLElement', 'HTMLInputElement',
  'HTMLTextAreaElement', 'HTMLSelectElement', 'HTMLDivElement', 'HTMLButtonElement',
  'HTMLImageElement', 'HTMLVideoElement', 'Event', 'MouseEvent', 'KeyboardEvent',
  'Node', 'Element', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame',
  'CustomEvent', 'MutationObserver', 'DocumentFragment', 'SVGElement',
]) {
  if (key in window) define(key, window[key])
}
define('requestAnimationFrame', cb => setTimeout(() => cb(Date.now()), 0))
define('cancelAnimationFrame', id => clearTimeout(id))

const mod = await import(pathToFileURL(out).href)
await mod.default
