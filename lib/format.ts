/** Zero-padded index, e.g. 7 -> "07". */
export function pad(index: number): string {
  return String(index).padStart(2, '0')
}
