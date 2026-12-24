import { LabelItem, MealType } from '../types';

export const MEAL_ORDER: MealType[] = ['Breakfast', 'Lunch', 'Snack'];
export const SECTION_ORDER: Array<MealType | null> = [null, ...MEAL_ORDER];

export interface LabelGroup {
  meal: MealType | null;
  items: LabelItem[];
}

export function isValidMeal(meal?: MealType | null): meal is MealType {
  return meal === 'Breakfast' || meal === 'Lunch' || meal === 'Snack';
}

export function hasBottleOunces(item: LabelItem): boolean {
  return typeof item.ounces === 'number' && item.ounces > 0;
}

/**
 * One-time helper to place unassigned drinks (with ounces) ahead of other
 * untagged items while preserving relative order inside each group.
 */
export function sortUnassignedDrinksFirst(labels: LabelItem[]): LabelItem[] {
  const unassignedDrinks: LabelItem[] = [];
  const unassignedOther: LabelItem[] = [];
  const mealItems: LabelItem[] = [];

  for (const item of labels) {
    if (isValidMeal(item.meal)) {
      mealItems.push(item);
    } else if (hasBottleOunces(item)) {
      unassignedDrinks.push(item);
    } else {
      unassignedOther.push(item);
    }
  }

  return [...unassignedDrinks, ...unassignedOther, ...mealItems];
}

/**
 * Organizes labels into unlabeled items at the top, then Breakfast, Lunch, and Snack.
 * Preserves the exact order within each group so manual drag-and-drop ordering persists.
 * Empty groups are omitted.
 */
export function groupLabelsByMeal(labels: LabelItem[]): LabelGroup[] {
  const unassigned: LabelItem[] = [];
  const byMeal: Record<MealType, LabelItem[]> = {
    Breakfast: [],
    Lunch: [],
    Snack: [],
  };

  for (const item of labels) {
    if (isValidMeal(item.meal)) {
      byMeal[item.meal].push(item);
    } else {
      unassigned.push(item);
    }
  }

  const groups: LabelGroup[] = [];
  if (unassigned.length > 0) {
    groups.push({ meal: null, items: unassigned });
  }
  for (const meal of MEAL_ORDER) {
    if (byMeal[meal].length > 0) {
      groups.push({ meal, items: byMeal[meal] });
    }
  }
  return groups;
}

/**
 * Inserts a new label for a child. Unassigned drinks (with ounces) are placed
 * right after the child's existing unassigned drinks (or before other unassigned
 * items if none exist yet), while meal and non-drink items append normally.
 */
export function insertLabelItem(labels: LabelItem[], newItem: LabelItem): LabelItem[] {
  if (!isValidMeal(newItem.meal) && hasBottleOunces(newItem)) {
    let lastDrinkIdx = -1;
    let firstOtherUnassignedIdx = -1;

    for (let i = 0; i < labels.length; i++) {
      const curr = labels[i];
      if (curr.childId !== newItem.childId || isValidMeal(curr.meal)) continue;
      if (hasBottleOunces(curr)) {
        lastDrinkIdx = i;
      } else if (firstOtherUnassignedIdx === -1) {
        firstOtherUnassignedIdx = i;
      }
    }

    const updated = [...labels];
    if (lastDrinkIdx !== -1) {
      updated.splice(lastDrinkIdx + 1, 0, newItem);
      return updated;
    }
    if (firstOtherUnassignedIdx !== -1) {
      updated.splice(firstOtherUnassignedIdx, 0, newItem);
      return updated;
    }
  }

  return [...labels, newItem];
}

/**
 * Moves a child's label to the specified meal group (or null for the top unlabeled
 * section) and insertion index within that group's non-dragged items.
 * Blank Name-only / Name & Date stickers always remain unassigned (meal: null).
 * Other children's labels are left completely untouched.
 */
export function reorderChildLabel(
  labels: LabelItem[],
  childId: string,
  activeId: string,
  targetMeal: MealType | null,
  targetIndex: number
): LabelItem[] {
  const childLabels: LabelItem[] = [];
  const otherLabels: LabelItem[] = [];

  for (const item of labels) {
    if (item.childId === childId) {
      childLabels.push(item);
    } else {
      otherLabels.push(item);
    }
  }

  const dragged = childLabels.find((item) => item.id === activeId);
  if (!dragged) return labels;

  const isBlank = dragged.contents.trim().length === 0;
  const nextMeal: MealType | null = isBlank ? null : targetMeal;
  const updatedDragged: LabelItem = { ...dragged, meal: nextMeal };

  const buckets: Record<'unassigned' | MealType, LabelItem[]> = {
    unassigned: [],
    Breakfast: [],
    Lunch: [],
    Snack: [],
  };

  for (const item of childLabels) {
    if (item.id === activeId) continue;
    const key = isValidMeal(item.meal) ? item.meal : 'unassigned';
    buckets[key].push(item);
  }

  const targetKey = nextMeal ?? 'unassigned';
  const targetBucket = buckets[targetKey];
  const clampedIndex = Math.max(0, Math.min(targetIndex, targetBucket.length));
  targetBucket.splice(clampedIndex, 0, updatedDragged);

  const reorderedChild = [
    ...buckets.unassigned,
    ...buckets.Breakfast,
    ...buckets.Lunch,
    ...buckets.Snack,
  ];

  return [...otherLabels, ...reorderedChild];
}
