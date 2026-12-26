/** An element's box from the space's top-left corner. `loose` boxes do not travel with the space (a fixed header) and are measured every frame. */
export type TrackedBox = { el: HTMLElement; l: number; t: number; r: number; b: number; loose: boolean; ox: number; oy: number; known: boolean }

/** Boxes of page elements relative to the koi's space. The page moves as one sheet, so a box is measured once and then only checked, a few per frame; when one turns out to have moved, all of them are measured again. */
export function createBoxes(perFrame = 6) {
  let list: TrackedBox[] = []
  const byElement = new Map<Element, TrackedBox>()
  let cursor = 0, stale = true

  // True when the box is not where it was, seen from the space.
  const measure = (box: TrackedBox, space: DOMRect): boolean => {
    const r = box.el.getBoundingClientRect()
    const l = r.left - space.left, t = r.top - space.top, right = r.right - space.left, b = r.bottom - space.top
    const moved = box.known && (Math.abs(l - box.l) > 0.5 || Math.abs(t - box.t) > 0.5 || Math.abs(right - box.r) > 0.5 || Math.abs(b - box.b) > 0.5)
    box.l = l; box.t = t; box.r = right; box.b = b
    return moved
  }

  return {
    get list(): readonly TrackedBox[] { return list },
    /** Measure everything again on the next update. */
    invalidate(): void { stale = true },
    /** Take the elements to follow. Boxes of elements that stay are kept. */
    sync(elements: readonly HTMLElement[]): void {
      if (elements.length === list.length && elements.every((el, i) => list[i].el === el)) return
      const next = elements.map((el) => byElement.get(el) ?? { el, l: 0, t: 0, r: 0, b: 0, loose: !!el.closest('[data-site-header]'), ox: 0, oy: 0, known: false })
      byElement.clear()
      for (const box of next) byElement.set(box.el, box)
      list = next
    },
    /** Bring the boxes up to date for a frame whose space sits at `space`. */
    update(space: DOMRect): void {
      let again = stale
      stale = false
      for (const box of list) if (box.loose || !box.known) { measure(box, space); box.known = true; box.ox = space.left; box.oy = space.top }
      for (let i = 0; !again && i < Math.min(perFrame, list.length); i++) {
        const box = list[cursor++ % list.length]
        if (box.loose) continue
        // Moved while the space moved: it does not travel with it. Moved while the space stood still: the layout changed.
        const travelled = Math.abs(space.left - box.ox) + Math.abs(space.top - box.oy) > 1
        if (!measure(box, space)) { box.ox = space.left; box.oy = space.top; continue }
        if (travelled) box.loose = true
        again = true
      }
      if (again) for (const box of list) { measure(box, space); box.ox = space.left; box.oy = space.top }
    },
  }
}
