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

/** A strip's three parts along its length (its picture as tall as the page's box, `scale` page px a picture px): the ends
 * keep their shape, the middle stretches; a box shorter than its ends shrinks them to meet. */
export function ends(picture: number, page: number, left: number, right: number, scale: number): { from: [number, number]; to: [number, number] }[] {
  const l = Math.round(picture * left);
  const r = Math.round(picture * right);
  const k = Math.min(scale, page / (l + r));
  return [
    { from: [0, l], to: [0, l * k] },
    { from: [l, picture - l - r], to: [l * k, page - (l + r) * k] },
    { from: [picture - r, r], to: [page - r * k, r * k] },
  ];
}
