import { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { useChips, type RouteItem } from "../state/useChips";
import { useTracker, type Section } from "../state/store";
import { ItemChip } from "./ItemChip";
import { NoteChip } from "./NoteChip";
import { itemName } from "../data/items";

type Items = Record<Section, string[]>;

const SECTION_TITLES: Record<Section, string> = {
  required: "Required",
  sometimes: "Sometimes",
};

function findContainer(id: string, items: Items): Section | undefined {
  if (id === "required" || id === "sometimes") return id;
  return (["required", "sometimes"] as Section[]).find((s) =>
    items[s].includes(id),
  );
}

function SectionColumn({
  section,
  chipIds,
  chipMap,
}: {
  section: Section;
  chipIds: string[];
  chipMap: Map<string, RouteItem>;
}) {
  const { setNodeRef } = useDroppable({ id: section });
  return (
    <div className="flex-1 min-w-[280px]">
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-400">
        {SECTION_TITLES[section]}{" "}
        <span className="text-slate-600">({chipIds.length})</span>
      </h3>
      <SortableContext items={chipIds} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className="flex flex-col gap-1.5 rounded-lg border border-dashed border-slate-700/70 p-2 min-h-[60px]"
        >
          {chipIds.length === 0 && (
            <p className="px-1 py-2 text-xs text-slate-600">
              {section === "required"
                ? "Enter a layout and rewards above to populate required items."
                : "Conditional items will appear here."}
            </p>
          )}
          {chipIds.map((id) => {
            const chip = chipMap.get(id);
            if (!chip) return null;
            return chip.kind === "note" ? (
              <NoteChip key={id} chip={chip} />
            ) : (
              <ItemChip key={id} chip={chip} />
            );
          })}
        </div>
      </SortableContext>
    </div>
  );
}

export function RouteBoard() {
  const chips = useChips();
  const applyOrder = useTracker((s) => s.applyOrder);

  const chipMap = useMemo(() => {
    const m = new Map<string, RouteItem>();
    [...chips.required, ...chips.sometimes].forEach((c) => m.set(c.chipId, c));
    return m;
  }, [chips]);

  const derived: Items = useMemo(
    () => ({
      required: chips.required.map((c) => c.chipId),
      sometimes: chips.sometimes.map((c) => c.chipId),
    }),
    [chips],
  );

  // Local copy driven during drags; resynced from derived when the chip *set* changes.
  const [items, setItems] = useState<Items>(derived);
  const signature = derived.required.join(",") + "|" + derived.sometimes.join(",");
  const lastSignature = useRef(signature);
  useEffect(() => {
    if (lastSignature.current !== signature) {
      lastSignature.current = signature;
      setItems(derived);
    }
  }, [signature, derived]);

  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragStart = (e: DragStartEvent) =>
    setActiveId(String(e.active.id));

  const handleDragOver = (e: DragOverEvent) => {
    const { active, over } = e;
    if (!over) return;
    const activeC = findContainer(String(active.id), items);
    const overC = findContainer(String(over.id), items);
    if (!activeC || !overC || activeC === overC) return;

    setItems((prev) => {
      const activeArr = prev[activeC];
      const overArr = prev[overC];
      const overIndex =
        String(over.id) === overC ? overArr.length : overArr.indexOf(String(over.id));
      const insertAt = overIndex >= 0 ? overIndex : overArr.length;
      return {
        ...prev,
        [activeC]: activeArr.filter((id) => id !== String(active.id)),
        [overC]: [
          ...overArr.slice(0, insertAt),
          String(active.id),
          ...overArr.slice(insertAt),
        ],
      };
    });
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const activeC = findContainer(String(active.id), items);
    const overC = findContainer(String(over.id), items);
    if (!activeC || !overC) return;

    let next = items;
    if (activeC === overC) {
      const arr = items[activeC];
      const oldIndex = arr.indexOf(String(active.id));
      const newIndex =
        String(over.id) === overC ? arr.length - 1 : arr.indexOf(String(over.id));
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        next = { ...items, [activeC]: arrayMove(arr, oldIndex, newIndex) };
        setItems(next);
      }
    }
    // Commit both sections' order + membership to the store.
    lastSignature.current =
      next.required.join(",") + "|" + next.sometimes.join(",");
    applyOrder(next.required, next.sometimes);
  };

  const activeChip = activeId ? chipMap.get(activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-wrap gap-4">
        <SectionColumn
          section="required"
          chipIds={items.required}
          chipMap={chipMap}
        />
        <SectionColumn
          section="sometimes"
          chipIds={items.sometimes}
          chipMap={chipMap}
        />
      </div>
      <DragOverlay>
        {activeChip ? (
          <div className="rounded-lg border border-sky-500 bg-slate-800 px-3 py-2 text-sm text-slate-100 shadow-lg">
            {activeChip.kind === "note"
              ? activeChip.text || "Note"
              : itemName(activeChip.itemId)}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
