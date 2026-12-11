/** Het K-monogram als SVG-pad op een raster van 84 × 80. Eén bron voor logo, venster en codeweergave. */
export const K_PATH = "M0 0H24V30L52 0H81L46 37L84 80H55L30 50L24 56V80H0Z";
export const K_VIEWBOX = "0 0 84 80";

/** Hoekpunten van de K, voor de codeweergave. */
export const K_POINTS: readonly [number, number][] = [
  [0, 0], [24, 0], [24, 30], [52, 0], [81, 0], [46, 37],
  [84, 80], [55, 80], [30, 50], [24, 56], [24, 80], [0, 80],
];

/** Dezelfde vorm als CSS-polygon in procenten, om beeld in de K te knippen. */
export const K_CLIP_PATH = `polygon(${K_POINTS.map(([x, y]) => `${+((x / 84) * 100).toFixed(2)}% ${+((y / 80) * 100).toFixed(2)}%`).join(", ")})`;
