export type DateFormat =
  | 'MM/DD/YY'
  | 'M/D/YY'
  | 'MM/DD'
  | 'MM-DD'
  | 'MMM D'
  | 'MMM Do';

export type LabelLayout = 'split-header' | 'stacked' | 'centered';

export type MealPlacement = 'bottom-right' | 'above-food' | 'header-date';

export type MealType = 'Breakfast' | 'Lunch' | 'Snack';

export interface LabelItem {
  id: string;
  childId: string;
  contents: string;
  ounces?: number | null;
  meal?: MealType | null;
  includeDate?: boolean;
}

export interface Child {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  color: string;
  avatarLetter: string;
}

export interface FavoriteItem {
  id: string;
  childId: string;
  title: string;
  defaultOunces?: number | null;
  defaultMeal?: MealType | null;
}

export type ScreenId = 'daily' | 'favorites' | 'preview' | 'settings';
