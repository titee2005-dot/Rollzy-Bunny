/** Mutable per-frame scene values shared between World (writer), ScenicCanvas, and FX (reader). */
export const frame = {
  night: 0,
  tunnel: 0,
  progress: 0,
  distance: 0,
  season: "spring",
  seasonFrom: "spring",
  seasonTo: "spring",
  seasonT: 0,
  particle: "sakura",
  sky: {
    top: "#a7b6e8",
    mid: "#f5c2d9",
    bottom: "#fff1e4",
    light: "#fff7ec",
    sun: 0.32,
  },
};
