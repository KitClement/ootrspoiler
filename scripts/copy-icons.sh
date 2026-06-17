#!/usr/bin/env bash
# Copies the subset of Resources icons the app uses into public/icons/, named by
# item id / reward code, with color + bw variants. Re-runnable.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/Resources"
ITEM_OUT="$ROOT/public/icons/item"
REWARD_OUT="$ROOT/public/icons/reward"
mkdir -p "$ITEM_OUT" "$REWARD_OUT"

copy() { # <srcbase> <destpath>
  local s="$SRC/$1.png"
  if [[ -f "$s" ]]; then cp "$s" "$2"; else echo "MISSING: $1" >&2; fi
}

# id  colorfile  bwfile
items=$(cat <<'EOF'
magic magic_32x32 magic-bw_32x32
bow bow_32x32 bow-bw_32x32
light-arrows light-arrows_32x32 light-arrows-bw_32x32
bomb-bag bombs_32x32 bombs-bw_32x32
bombchu bomb-chu_32x32 bomb-chu-bw_32x32
boomerang boomerang_32x32 boomerang-bw_32x32
slingshot slingshot_32x32 slingshot-bw_32x32
hookshot hookshot_32x32 hookshot-bw_32x32
longshot longshot_32x32 hookshot-bw_32x32
second-hookshot hookshot_32x32 hookshot-bw_32x32
strength-1 3DS/OoT3D_Goron_Bracelet_Icon 3DS/OoT3D_Goron_Bracelet_Icon_bw
strength-2 3DS/OoT3D_Silver_Gauntlets_Icon 3DS/OoT3D_Silver_Gauntlets_Icon_bw
strength-3 3DS/OoT3D_Golden_Gauntlets_Icon 3DS/OoT3D_Golden_Gauntlets_Icon_bw
hammer hammer_32x32 hammer-bw_32x32
iron-boots iron-boots_32x32 iron-boots-bw_32x32
hover-boots hover-boots_32x32 hover-boots-bw_32x32
silver-scale 3DS/OoT3D_Silver_Scale_Icon 3DS/OoT3D_Silver_Scale_Icon_bw
gold-scale 3DS/OoT3D_Golden_Scale_Icon 3DS/OoT3D_Golden_Scale_Icon_bw
mirror-shield mirror-shield_32x32 mirror-shield-bw_32x32
kokiri-sword kokiri-sword_32x32 kokiri-sword-bw_32x32
fire-arrows fire-arrows_32x32 fire-arrows-bw_32x32
blue-fire-arrow ice-arrows_32x32 ice-arrows-bw_32x32
dins-fire dins-fire_32x32 dins-fire-bw_32x32
farores-wind farores-wind_32x32 farores-wind-bw_32x32
lens-of-truth lens_32x32 lens-bw_32x32
goron-tunic goron-tunic_32x32 goron-tunic-bw_32x32
zora-tunic zora-tunic_32x32 zora-tunic-bw_32x32
wallet wallet2_32x32 wallet-bw_32x32
zeldas-lullaby zeldas-lullaby_32x32 zeldas-lullaby-bw_32x32
eponas-song epona_32x32 epona-bw_32x32
sarias-song saria_32x32 saria-bw_32x32
suns-song suns-song_32x32 suns-song-bw_32x32
song-of-time song-of-time_32x32 song-of-time-bw_32x32
song-of-storms song-of-storms_32x32 song-of-storms-bw_32x32
minuet-of-forest minuet_32x32 minuet-bw_32x32
bolero-of-fire bolero_32x32 bolero-bw_32x32
serenade-of-water serenade_32x32 serenade-bw_32x32
requiem-of-spirit requiem_32x32 requiem-bw_32x32
nocturne-of-shadow nocturne_32x32 nocturne-bw_32x32
prelude-of-light prelude_32x32 prelude-bw_32x32
rutos-letter bottle-rutos-letter_32x32 bottle-rutos-letter-bw_32x32
bottle bottle-empty_32x32 bottle-empty-bw_32x32
big-poe-bottle bottle-big-poe_32x32 bottle-empty-bw_32x32
trade-item claim-check_32x32 claim-check_32x32
EOF
)

# code colorfile bwfile  (medallions colored by area; stone is generic)
rewards=$(cat <<'EOF'
fo green-medallion_32x32 green-medallion-bw_32x32
fi red-medallion_32x32 red-medallion-bw_32x32
wa blue-medallion_32x32 blue-medallion-bw_32x32
sh purple-medallion_32x32 purple-medallion-bw_32x32
sp orange-medallion_32x32 orange-medallion-bw_32x32
li yellow-medallion_32x32 yellow-medallion-bw_32x32
st kokiri-stone_32x32 kokiri-stone-bw_32x32
EOF
)

while read -r id color bw; do
  [[ -z "$id" ]] && continue
  copy "$color" "$ITEM_OUT/$id.png"
  copy "$bw" "$ITEM_OUT/$id-bw.png"
done <<< "$items"

while read -r code color bw; do
  [[ -z "$code" ]] && continue
  copy "$color" "$REWARD_OUT/$code.png"
  copy "$bw" "$REWARD_OUT/$code-bw.png"
done <<< "$rewards"

echo "Done. Item icons: $(ls "$ITEM_OUT" | wc -l), reward icons: $(ls "$REWARD_OUT" | wc -l)"
