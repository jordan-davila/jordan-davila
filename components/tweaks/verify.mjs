import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

const ab = (...args) => execFileSync('agent-browser', ['--session', 'v26-bar', '--cdp', '9223', '--pin-tab', ...args], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 })
const result = JSON.parse(ab('eval', `(${async function () {
  const store = window.__nijimiTweakStore
  const root = document.querySelector('#nijimi-tweak-host').shadowRoot
  if (!window.__barMemory) throw Error('Tab-local storage isolation must be installed before verification')
  const storageBefore = Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('nijimi-tweaks')).map((k) => [k, window.__barNative.get.call(localStorage, k)]))
  const tick = () => new Promise((resolve) => setTimeout(resolve, 50))
  const check = (ok, label) => { if (!ok) throw Error(label); checks.push(label) }
  const checks = []
  const button = (name) => [...root.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === name || b.textContent.trim() === name)
  const search = root.querySelector('input[type=search]')
  const input = (el, value) => {
    const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value)
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true, composed: true }))
  }
  input(search, '')
  store.setUi({ changedOnly: false, open: true })
  await tick()
  check(root.querySelectorAll('[role=tab]').length === store.reg.sections.length, 'Every registry section has a tab')
  let rendered = 0
  for (const section of store.reg.sections) {
    root.getElementById('tw-tab-' + section.id).click()
    await tick()
    const expected = store.reg.list.filter((e) => e.section.id === section.id && store.isVisible(e))
    for (const entry of expected) check(Boolean(root.querySelector('[data-id="' + entry.control.id + '"]')), 'Renders ' + entry.control.id)
    rendered += expected.length
  }
  root.querySelector('[role=tab]').focus()
  root.querySelector('[role=tab]').dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, composed: true }))
  await tick()
  check(root.activeElement === root.querySelectorAll('[role=tab]')[store.reg.sections.length - 1], 'Tab End key focuses the last section')
  input(search, 'koi')
  await tick()
  check(root.querySelectorAll('[data-id]').length > 0 && root.querySelector('[role=tabpanel]').getAttribute('aria-label') === 'Search results', 'Search renders matching controls across sections')
  input(search, '')
  await tick()
  for (const mode of ['Left', 'Bottom', 'Float', 'Right']) {
    button('Dock position').click()
    await tick()
    button(mode).click()
    await tick()
    check(root.querySelector('.panel').dataset.dock === mode.toLowerCase(), 'Dock ' + mode)
    check(JSON.parse(localStorage.getItem('nijimi-tweaks-panel-v1')).dock === mode.toLowerCase(), 'Persists dock ' + mode)
  }
  button('Presets').click()
  await tick()
  check([...root.querySelectorAll('.tw-preset__name')].some((e) => e.textContent === 'Default v1'), 'Default v1 preset is present')
  check([...root.querySelectorAll('.tw-preset__name')].some((e) => e.textContent === 'Default v2'), 'Default v2 preset is present')
  check(root.querySelectorAll('.tw-slot').length === 2 && root.querySelector('[aria-label="Snapshot name"]') && root.querySelector('.tw-dice__heat'), 'A/B, snapshots and wildness are retained')
  const preset = root.querySelector('.tw-preset')
  const oldLoad = store.loadPreset
  let presetCalled = false
  store.loadPreset = () => { presetCalled = true }
  preset.click()
  store.loadPreset = oldLoad
  check(presetCalled, 'Preset button dispatches to the existing store')
  button('Presets').click()
  await tick()
  input(search, 'ease')
  await tick()
  button('Edit the curve').click()
  await tick()
  check(root.querySelectorAll('.tw-curve__handle').length === 2 && root.querySelector('[aria-label="Exact cubic-bezier value"]'), 'Ease editor has two keyboard handles and exact input')
  const oldCompare = store.compare
  const compareCalls = []
  store.compare = (on) => compareCalls.push(on)
  button('Hold to compare with defaults').dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, composed: true }))
  button('Hold to compare with defaults').dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true, composed: true }))
  check(compareCalls[0] === true && compareCalls[1] === false, 'Compare button holds and releases defaults')
  root.activeElement?.blur()
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', bubbles: true }))
  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'd', bubbles: true }))
  check(compareCalls[2] === true && compareCalls[3] === false, 'D shortcut holds and releases defaults')
  store.compare = oldCompare
  const oldCopy = store.copy
  const copied = []
  store.copy = async (text, label) => { copied.push({ text, label }) }
  button('Copy for Claude').click()
  button('CSS').click()
  button('Copy share link').click()
  await tick()
  check(copied.length === 3 && copied.some((v) => v.text.startsWith(':root')) && copied.some((v) => v.text.includes('#')), 'Claude, CSS and link exports produce payloads')
  store.copy = oldCopy
  const anchorClick = HTMLAnchorElement.prototype.click
  let downloaded = false
  HTMLAnchorElement.prototype.click = function () { downloaded = this.download === 'nijimi-tweaks.json' && this.href.startsWith('blob:') }
  button('Download JSON').click()
  HTMLAnchorElement.prototype.click = anchorClick
  check(downloaded, 'Download exports a JSON blob')
  button('Import JSON').click()
  await tick()
  check(Boolean(root.querySelector('[aria-label="JSON to load"]')), 'Import JSON editor opens')
  button('Cancel').click()
  input(search, '')
  await tick()
  const test = new store.constructor([{ id: 'qa', label: 'QA', groups: [{ id: 'all', label: 'All', controls: [
    { id: 'qa.range', label: 'Range', type: 'range', default: 1, min: 0, max: 10, step: 1 },
    { id: 'qa.toggle', label: 'Toggle', type: 'toggle', default: false },
    { id: 'qa.select', label: 'Select', type: 'select', default: 'a', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] },
    { id: 'qa.color', label: 'Color', type: 'color', default: '#ffffff' },
    { id: 'qa.ease', label: 'Ease', type: 'ease', default: [0, 0, 1, 1] },
  ] }] }])
  for (const [id, value] of [['qa.range', 4], ['qa.toggle', true], ['qa.select', 'b'], ['qa.color', '#112233'], ['qa.ease', [0.1, 0.2, 0.3, 1]]]) {
    test.set(id, value)
    check(JSON.stringify(test.get(id)) === JSON.stringify(value), 'Throwaway store sets ' + id)
  }
  test.undo()
  check(JSON.stringify(test.get('qa.ease')) === '[0,0,1,1]', 'Undo restores the throwaway ease')
  test.redo()
  check(JSON.stringify(test.get('qa.ease')) === '[0.1,0.2,0.3,1]', 'Redo restores the throwaway change')
  test.lock('qa.range', true)
  test.surprise('qa')
  check(test.get('qa.range') === 4, 'Surprise respects locked controls')
  test.storeSlot('a')
  test.set('qa.range', 8)
  test.storeSlot('b')
  test.useSlot('a')
  check(test.get('qa.range') === 4, 'A slot restores its value')
  test.flip()
  check(test.get('qa.range') === 8, 'X operation flips to B')
  test.saveSnapshot('QA snapshot')
  const snap = test.snapshots.find((s) => s.name === 'QA snapshot')
  test.set('qa.range', 2)
  test.loadSnapshot(snap.id)
  check(test.get('qa.range') === 8, 'Snapshot restores its values')
  test.loadPreset({ 'qa.range': 6 }, 'QA preset')
  check(test.get('qa.range') === 6 && test.count() === 1, 'Preset replaces the throwaway values')
  const originalRegistry = store.reg
  const originalValues = store.changed()
  const originalPast = [...store.past]
  const originalFuture = [...store.future]
  const originalLocks = new Set(store.locks)
  const qaSection = test.reg.sections[0]
  try {
    store.reg = { sections: [...originalRegistry.sections, qaSection], list: [...originalRegistry.list, ...test.reg.list], byId: new Map([...originalRegistry.byId, ...test.reg.byId]) }
    store.setUi({ open: true })
    await tick()
    root.getElementById('tw-tab-qa').click()
    await tick()
    const row = (id) => root.querySelector('[data-id="qa.' + id + '"]')
    input(row('range').querySelector('input[type=range]'), '500')
    await tick()
    check(store.get('qa.range') === 5, 'Slider DOM input updates throwaway control')
    row('toggle').querySelector('input').click()
    await tick()
    check(store.get('qa.toggle') === true, 'Toggle DOM input updates throwaway control')
    row('select').querySelector('[aria-label="Next Select"]').click()
    await tick()
    check(store.get('qa.select') === 'b', 'Select next arrow updates throwaway control')
    row('select').querySelector('[aria-label="Previous Select"]').click()
    await tick()
    check(store.get('qa.select') === 'a', 'Select previous arrow updates throwaway control')
    const hex = row('color').querySelector('.tw-hex')
    hex.focus()
    input(hex, '#123456')
    await tick()
    hex.blur()
    await tick()
    check(store.get('qa.color') === '#123456', 'Color hex DOM input updates throwaway control')
    row('ease').querySelector('.tw-ease__thumb').click()
    await tick()
    row('ease').querySelector('.tw-curve__handle').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }))
    await tick()
    check(store.get('qa.ease')[0] === 0.01, 'Ease handle keyboard updates throwaway control')
    button('Undo').click()
    await tick()
    check(store.get('qa.ease')[0] === 0, 'Undo button restores throwaway control')
    button('Redo').click()
    await tick()
    check(store.get('qa.ease')[0] === 0.01, 'Redo button restores throwaway control')
    row('range').querySelector('.tw-row__lock').click()
    await tick()
    check(store.isLocked('qa.range'), 'Lock button protects throwaway control')
    button('Surprise All').click()
    await tick()
    check(store.get('qa.range') === 5, 'Group surprise honors the DOM lock')
    button('Reset All').click()
    await tick()
    check(test.reg.list.every((e) => !store.isChanged(e.control.id)), 'Group reset resets only throwaway controls')
    root.querySelector('.sec-toggle').click()
    await tick()
    check(root.querySelector('.sec-body').hidden, 'Group collapse hides its controls')
    root.querySelector('.sec-toggle').click()
    await tick()
    check(!root.querySelector('.sec-body').hidden, 'Group expands again')
  } finally {
    store.replace(originalValues, false)
    store.reg = originalRegistry
    store.past = originalPast
    store.future = originalFuture
    store.locks = originalLocks
    store.setUi({ open: true })
    await tick()
  }
  await new Promise((resolve) => setTimeout(resolve, 300))
  const storageAfter = Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('nijimi-tweaks')).map((k) => [k, window.__barNative.get.call(localStorage, k)]))
  check(JSON.stringify(storageBefore) === JSON.stringify(storageAfter), 'All shared nijimi localStorage values remain byte-identical')
  root.querySelector('[role=tab]').click()
  return { passed: checks.length, sections: store.reg.sections.length, renderedControls: rendered, totalControls: store.reg.list.length, checks }
}.toString()})()`))
assert.ok(result.passed > 100)
process.stdout.write(JSON.stringify(result, null, 2) + '\n')
