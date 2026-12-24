import { Child, DateFormat, FavoriteItem, LabelItem, LabelLayout, MealPlacement } from '../types';
import { DEFAULT_CHILDREN, DEFAULT_FAVORITES, DEFAULT_LABELS } from './mockData';
import { sortUnassignedDrinksFirst } from '../utils/labels';

const STORAGE_KEYS = {
  CHILDREN: 'little_labels_children_v2',
  FAVORITES: 'little_labels_favorites_v3',
  LABELS: 'little_labels_labels_v2',
  ACTIVE_CHILD: 'little_labels_active_child_v2',
  DATE_FORMAT: 'little_labels_date_format_v2',
  LABEL_LAYOUT: 'little_labels_layout_v2',
  MEAL_PLACEMENT: 'little_labels_meal_placement_v1',
  UNASSIGNED_SORTED: 'little_labels_unassigned_sorted_v1',
};

const LEGACY_CHILDREN_KEY = 'little_labels_children';

const VALID_DATE_FORMATS: DateFormat[] = [
  'MM/DD/YY',
  'M/D/YY',
  'MM/DD',
  'MM-DD',
  'MMM D',
  'MMM Do',
];

export const storage = {
  getChildren: (): Child[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CHILDREN) || localStorage.getItem(LEGACY_CHILDREN_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c: any, idx: number) => {
            // Migrate old sample placeholder names ("Alex Taylor" / "Sam Taylor") to generic "Child 1 LastName" / "Child 2 LastName"
            const isLegacySample =
              (c.firstName === 'Alex' && c.lastName === 'Taylor') ||
              (c.firstName === 'Sam' && c.lastName === 'Taylor');
            const firstName = isLegacySample ? `Child ${idx + 1}` : c.firstName;
            const lastName = isLegacySample ? 'LastName' : c.lastName || '';
            const fullName = isLegacySample
              ? `${firstName} ${lastName}`
              : c.fullName || firstName;
            const numMatch = String(firstName || '').trim().match(/^Child\s+(\d+)$/i);
            const avatarLetter = numMatch
              ? numMatch[1]
              : c.avatarLetter && !isLegacySample
              ? c.avatarLetter
              : (firstName || 'C').charAt(0).toUpperCase();

            return {
              id: c.id,
              firstName,
              lastName,
              fullName,
              color: c.color || '#0284C7',
              avatarLetter,
            };
          });
        }
      }
    } catch (e) {
      console.warn('Failed to load children from localStorage', e);
    }
    return DEFAULT_CHILDREN;
  },

  saveChildren: (children: Child[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHILDREN, JSON.stringify(children));
    } catch (e) {
      console.warn('Failed to save children to localStorage', e);
    }
  },

  getFavorites: (childrenList?: Child[]): FavoriteItem[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const fallbackChildId = childrenList?.[0]?.id || 'child-1';
          return parsed.map((f: any) => ({
            id: f.id,
            childId: f.childId || fallbackChildId,
            title: f.title,
            defaultOunces: typeof f.defaultOunces === 'number' ? f.defaultOunces : null,
            defaultMeal: f.defaultMeal ?? null,
          }));
        }
      }
    } catch (e) {
      console.warn('Failed to load favorites from localStorage', e);
    }
    return DEFAULT_FAVORITES;
  },

  saveFavorites: (favorites: FavoriteItem[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    } catch (e) {
      console.warn('Failed to save favorites to localStorage', e);
    }
  },

  getLabels: (): LabelItem[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LABELS);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          const alreadySorted = localStorage.getItem(STORAGE_KEYS.UNASSIGNED_SORTED) === '1';
          if (!alreadySorted) {
            localStorage.setItem(STORAGE_KEYS.UNASSIGNED_SORTED, '1');
            return sortUnassignedDrinksFirst(parsed);
          }
          return parsed;
        }
      }
      localStorage.setItem(STORAGE_KEYS.UNASSIGNED_SORTED, '1');
    } catch (e) {
      console.warn('Failed to load labels from localStorage', e);
    }
    return DEFAULT_LABELS;
  },

  saveLabels: (labels: LabelItem[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.LABELS, JSON.stringify(labels));
    } catch (e) {
      console.warn('Failed to save labels to localStorage', e);
    }
  },

  getActiveChildId: (): string | null => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_CHILD);
    } catch {
      return null;
    }
  },

  saveActiveChildId: (id: string): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CHILD, id);
    } catch (e) {
      console.warn('Failed to save active child id to localStorage', e);
    }
  },

  getDateFormat: (): DateFormat => {
    try {
      const fmt = localStorage.getItem(STORAGE_KEYS.DATE_FORMAT) as DateFormat | null;
      if (fmt && VALID_DATE_FORMATS.includes(fmt)) {
        return fmt;
      }
    } catch {
      // ignore
    }
    return 'MM/DD/YY';
  },

  saveDateFormat: (format: DateFormat): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.DATE_FORMAT, format);
    } catch (e) {
      console.warn('Failed to save date format', e);
    }
  },

  getLabelLayout: (): LabelLayout => {
    try {
      const l = localStorage.getItem(STORAGE_KEYS.LABEL_LAYOUT) as LabelLayout | null;
      if (l && ['split-header', 'stacked', 'centered'].includes(l)) {
        return l;
      }
    } catch {
      // ignore
    }
    return 'split-header';
  },

  saveLabelLayout: (layout: LabelLayout): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.LABEL_LAYOUT, layout);
    } catch (e) {
      console.warn('Failed to save label layout', e);
    }
  },

  getMealPlacement: (): MealPlacement => {
    try {
      const p = localStorage.getItem(STORAGE_KEYS.MEAL_PLACEMENT) as MealPlacement | null;
      if (p && ['bottom-right', 'above-food', 'header-date'].includes(p)) {
        return p;
      }
    } catch {
      // ignore
    }
    return 'bottom-right';
  },

  saveMealPlacement: (placement: MealPlacement): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEAL_PLACEMENT, placement);
    } catch (e) {
      console.warn('Failed to save meal placement', e);
    }
  },
};
