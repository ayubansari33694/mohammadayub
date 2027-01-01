import type { HomeImages } from "./shape";

/** The small picture of each project in the menu and the project list. */
export const thumbsOf = (img: HomeImages): Record<string, string> => ({
  "safar-nama": img.safar2,
  "as-sakinah": img.sakinah,
  "story-behind-history": img.history,
  mystrick: img.mystrick,
  "attar-lagbe": img.attar,
  sundus: img.sundus,
});
