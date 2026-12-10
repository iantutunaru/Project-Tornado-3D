// The kit plates' nine-slice sums (src/ui/plates.ts), apart from the page so they are tested without one.
/** One axis's three slices, `[from, size]` in the picture and on the page, the corners keeping their size; a box
 * smaller than its two corners shrinks them to fit. */
export function slices(picture: number, page: number, cut: number, edge: number): { from: [number, number]; to: [number, number] }[] {
  const e = Math.min(edge, page / 2);
  return [
    { from: [0, cut], to: [0, e] },
    { from: [cut, picture - 2 * cut], to: [e, page - 2 * e] },
    { from: [picture - cut, cut], to: [page - e, e] },
  ];
}
