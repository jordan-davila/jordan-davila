/** The DOM media a bleed plate reveals, set by `InkMedia` for its box. It stands alone so that pages with footage do not load the engine to register it. */
export const plateMedia = new WeakMap<Element, HTMLVideoElement | HTMLImageElement>()
