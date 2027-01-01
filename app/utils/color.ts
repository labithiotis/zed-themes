export type ColorHex = `#${string}`;

export const isValidColor = (color: unknown): color is ColorHex =>
  typeof color === 'string' && /^#(?:[0-9a-fA-F]{3,4}){1,2}$/.test(color);
