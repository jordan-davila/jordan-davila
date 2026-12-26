/** Marks everything in view as night: the page and its footer stand on a dark ground from the first paint (`pages.css`), so the koi, the paintings and the header turn to paper white on it. */
export function NightGround() {
  return <div className="night-page" data-koi-night="" aria-hidden="true" />
}
