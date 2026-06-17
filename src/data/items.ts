// Master registry of every trackable item. `id` is stable and used for chip ids,
// persistence, and (later) icon lookup under src/assets/items/<id>.png.

export type ItemCategory = "song" | "equipment" | "boss" | "misc";

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  /** Optional icon path; falls back to initials until the user supplies art. */
  icon?: string;
}

function def(
  id: string,
  name: string,
  category: ItemCategory,
): [string, ItemDef] {
  return [id, { id, name, category }];
}

export const ITEMS: Record<string, ItemDef> = Object.fromEntries([
  // Boss / win condition
  def("magic", "Magic Meter", "boss"),
  def("bow", "Bow", "boss"),
  def("light-arrows", "Light Arrows", "boss"),

  // Equipment / progressive
  def("bomb-bag", "Bomb Bag", "equipment"),
  def("bombchu", "Bombchu", "equipment"),
  def("boomerang", "Boomerang", "equipment"),
  def("slingshot", "Slingshot", "equipment"),
  def("hookshot", "Hookshot", "equipment"),
  def("longshot", "Longshot", "equipment"),
  def("second-hookshot", "2nd Hookshot", "equipment"),
  def("strength-1", "Strength I (Goron Bracelet)", "equipment"),
  def("strength-2", "Strength II (Silver Gauntlets)", "equipment"),
  def("strength-3", "Strength III (Gold Gauntlets)", "equipment"),
  def("hammer", "Megaton Hammer", "equipment"),
  def("iron-boots", "Iron Boots", "equipment"),
  def("hover-boots", "Hover Boots", "equipment"),
  def("silver-scale", "Silver Scale", "equipment"),
  def("gold-scale", "Gold Scale", "equipment"),
  def("mirror-shield", "Mirror Shield", "equipment"),
  def("kokiri-sword", "Kokiri Sword", "equipment"),
  def("fire-arrows", "Fire Arrows", "equipment"),
  def("blue-fire-arrow", "Blue Fire Arrow", "equipment"),
  def("dins-fire", "Din's Fire", "equipment"),
  def("farores-wind", "Farore's Wind", "equipment"),
  def("lens-of-truth", "Lens of Truth", "equipment"),
  def("goron-tunic", "Goron Tunic", "equipment"),
  def("zora-tunic", "Zora Tunic", "equipment"),
  def("wallet", "Wallet", "equipment"),

  // Songs
  def("zeldas-lullaby", "Zelda's Lullaby", "song"),
  def("eponas-song", "Epona's Song", "song"),
  def("sarias-song", "Saria's Song", "song"),
  def("suns-song", "Sun's Song", "song"),
  def("song-of-time", "Song of Time", "song"),
  def("song-of-storms", "Song of Storms", "song"),
  def("minuet-of-forest", "Minuet of Forest", "song"),
  def("bolero-of-fire", "Bolero of Fire", "song"),
  def("serenade-of-water", "Serenade of Water", "song"),
  def("requiem-of-spirit", "Requiem of Spirit", "song"),
  def("nocturne-of-shadow", "Nocturne of Shadow", "song"),
  def("prelude-of-light", "Prelude of Light", "song"),

  // Misc
  def("rutos-letter", "Ruto's Letter", "misc"),
  def("bottle", "Bottle", "misc"),
  def("big-poe-bottle", "Big Poe (Bottle)", "misc"),
  def("trade-item", "Trade Item", "misc"),
]);

export function itemName(id: string): string {
  return ITEMS[id]?.name ?? id;
}

/** Two-letter initials used as a placeholder icon until real art is supplied. */
export function itemInitials(id: string): string {
  const name = itemName(id);
  const words = name.replace(/[()'.]/g, "").split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
