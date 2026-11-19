export type Dock = 'right' | 'left' | 'bottom' | 'float'
type Layout = { dock: Dock; height: number; x: number; y: number }
const KEY = 'nijimi-tweaks-panel-v1'

/** Restores the four-mode panel layout without changing the existing store's preferences. */
export function readLayout(fallback: Dock): Layout {
  const defaults: Layout = { dock: fallback, height: 360, x: 80, y: 80 }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Layout>
    return {
      dock:
        saved.dock && ['left', 'right', 'bottom', 'float'].includes(saved.dock)
          ? saved.dock
          : fallback,
      height: Number.isFinite(saved.height)
        ? Math.max(250, Math.min(innerHeight - 24, saved.height!))
        : defaults.height,
      x: Number.isFinite(saved.x) ? Math.max(0, Math.min(innerWidth - 300, saved.x!)) : defaults.x,
      y: Number.isFinite(saved.y) ? Math.max(0, Math.min(innerHeight - 80, saved.y!)) : defaults.y,
    }
  } catch {
    return defaults
  }
}

/** Saves only an explicit layout interaction, never on mount. */
export function saveLayout(patch: Partial<Layout>, fallback: Dock) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readLayout(fallback), ...patch }))
  } catch {}
}
