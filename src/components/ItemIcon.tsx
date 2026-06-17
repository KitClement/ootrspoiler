import { useState } from "react";
import { itemIconUrl } from "../data/icons";
import { itemInitials, itemName } from "../data/items";

/**
 * Renders an item's icon (color when obtained, greyed when not). Falls back to
 * an initials badge if the image is missing.
 */
export function ItemIcon({
  itemId,
  obtained,
  size = 28,
  title,
}: {
  itemId: string;
  obtained: boolean;
  size?: number;
  title?: string;
}) {
  const [failed, setFailed] = useState(false);
  const label = title ?? itemName(itemId);

  if (failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded bg-slate-700 text-[10px] font-bold ${
          obtained ? "text-slate-100" : "text-slate-500"
        }`}
        style={{ width: size, height: size }}
        title={label}
      >
        {itemInitials(itemId)}
      </div>
    );
  }

  return (
    <img
      src={itemIconUrl(itemId, obtained)}
      alt={label}
      title={label}
      width={size}
      height={size}
      className="shrink-0 select-none"
      style={{ imageRendering: "pixelated" }}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}
