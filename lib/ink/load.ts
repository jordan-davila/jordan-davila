/** What loads when. The first screen comes first; when all of it is in, the page ahead of it up to `ahead` viewports; the rest (`INK_TUNING.near`, and `lead` seconds of travel more at speed) only once the visitor scrolls. `coarse` is the share of the drawn pixels a painting's copy must cover on a dense screen. */
export const INK_LOAD = { ahead: 1, lead: 0.6, coarse: 0.87 }
