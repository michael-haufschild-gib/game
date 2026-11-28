import { cutout, oval } from "../../../scenery/kit/contact-surfaces.js";

export const breadlineBurlap=cutout("M-9-18L-8-24L-2-21L6-24L8-19L4-14Q16-6 19 9L15 18L-1 20L-18 15Q-20 4-13-7Z");
export const breadlineWire=cutout("M-23-6L23-6L19 10L11 16L-12 15L-20 8Z");
export const kitchenDish=cutout("M-29-5Q-28 9-19 16L-10 20L7 21Q21 18 26 7L29-4Q7 1-29-5Z");
export const kitchenParchment=cutout("M-15-12L7-14L16-8L14 11L-6 13L-16 8Z");
export const supperLeft=cutout("M-82-11L-5-14L2-8L-2 14L2 30L-3 49L-13 54L-29 48L-47 55L-60 45L-77 48Z");
export const supperRight=cutout("M0-10L65-15L69-5L62 43L45 49L29 46L16 49L2 46L-2 26L3 15Z");
export const supperCatch=cutout("M-65-12L-25-8L8-5L40-4L66 0L70 9L38 8L6 9L-33 2L-60-3Z");
export const mouthsHead=cutout("M-31-2L-28-17L-21-33L-13-24L-3-32L7-24L21-23L18-14L30-7L31-1L26 4L7 2L-7 11L-22 7Z");
export const mouthsJaw=cutout("M-17-3L-7 1L9 1L23-4L24 2L17 8L-1 13L-15 7Z");
export const windowGlass=cutout("M-29-33L24-34L29-29L27 20L-24 31L-28 19Z");
export const tableTrencher=cutout("M-21-9L7-12L21-6L23 7L9 12L-18 8Z");
export const portionTin=cutout("M-13-12L-6-16L8-15L15-9L16 12L-16 13Z");
export const portionLeaf=cutout("M-18-16L14-19L20 9L-15 19Z");

export function dishDistance(q) {
  return Math.min(kitchenDish.distance(q),oval(q,0,-4,29,5.3));
}
