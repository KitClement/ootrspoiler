// Icon URL builders. Icons live in public/icons/{item,reward}/ as `<key>.png`
// (color) and `<key>-bw.png` (greyed). BASE_URL keeps paths correct under the
// GitHub Pages sub-path.

const BASE = import.meta.env.BASE_URL;

export function itemIconUrl(itemId: string, obtained: boolean): string {
  return `${BASE}icons/item/${itemId}${obtained ? "" : "-bw"}.png`;
}

export function rewardIconUrl(code: string, obtained = true): string {
  return `${BASE}icons/reward/${code}${obtained ? "" : "-bw"}.png`;
}
