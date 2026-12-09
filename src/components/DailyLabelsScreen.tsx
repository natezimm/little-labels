import React, { useRef } from 'react';
import { Child, LabelItem, FavoriteItem } from '../types';
import {
  Plus,
  Minus,
  Trash2,
  Printer,
  Calendar,
  Copy,
  Settings,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  addDaysISO,
  getFriendlyDateLabel,
  getTodayISO,
  getTomorrowISO,
} from '../utils/date';

interface DailyLabelsScreenProps {
  childrenList: Child[];
  activeChild: Child;
  onSelectChild: (c: Child) => void;
  selectedDateISO: string;
  formattedDate: string;
  onChangeDateISO: (iso: string) => void;
  labels: LabelItem[];
  allLabelsCountByChild: Record<string, number>;
  favorites: FavoriteItem[];
  onAddFromFavorite: (fav: FavoriteItem) => void;
  onAddNameDateOnly: () => void;
  onAddNameOnly: () => void;
  onToggleDate: (id: string) => void;
  onDuplicateLabel: (id: string) => void;
  onRemoveLabel: (id: string) => void;
  onUpdateOunces: (id: string, nextOunces: number | null) => void;
  onOpenAddModal: () => void;
  onOpenEditModal: (label: LabelItem) => void;
  onGoToPreview: () => void;
  onGoToFavorites: () => void;
  onGoToSettings: () => void;
}

export const DailyLabelsScreen: React.FC<DailyLabelsScreenProps> = ({
  childrenList,
  activeChild,
  onSelectChild,
  selectedDateISO,
  formattedDate,
  onChangeDateISO,
  labels,
  allLabelsCountByChild,
  favorites,
  onAddFromFavorite,
  onAddNameDateOnly,
  onAddNameOnly,
  onToggleDate,
  onDuplicateLabel,
  onRemoveLabel,
  onUpdateOunces,
  onOpenAddModal,
  onOpenEditModal,
  onGoToPreview,
  onGoToFavorites,
  onGoToSettings,
}) => {
  const dateInputRef = useRef<HTMLInputElement>(null);
  const todayISO = getTodayISO();
  const tomorrowISO = getTomorrowISO();
  const isToday = selectedDateISO === todayISO;
  const isTomorrow = selectedDateISO === tomorrowISO;



  // Soft pastel styles based on child's accent color
  const isPink =
    activeChild.color.toLowerCase() === '#f43f5e' ||
    activeChild.color.toLowerCase() === '#ec4899';
  const isBlue =
    activeChild.color.toLowerCase() === '#0284c7' ||
    activeChild.color.toLowerCase() === '#3b82f6';

  const childAccentBg = isBlue ? 'bg-sky-50' : isPink ? 'bg-rose-50' : 'bg-neutral-100';
  const childAccentText = isBlue ? 'text-sky-900' : isPink ? 'text-rose-950' : 'text-neutral-800';
  const childAccentBorder = isBlue ? 'border-sky-200/80' : isPink ? 'border-rose-200/80' : 'border-neutral-200';

  const getChildTabStyle = (ch: Child, isActive: boolean) => {
    const chIsPink =
      ch.color.toLowerCase() === '#f43f5e' || ch.color.toLowerCase() === '#ec4899';
    const chIsBlue =
      ch.color.toLowerCase() === '#0284c7' || ch.color.toLowerCase() === '#3b82f6';

    if (isActive) {
      if (chIsBlue) {
        return 'bg-sky-50/90 border-sky-300/80 text-sky-950 shadow-2xs ring-1 ring-sky-200/60';
      }
      if (chIsPink) {
        return 'bg-rose-50/90 border-rose-300/80 text-rose-950 shadow-2xs ring-1 ring-rose-200/60';
      }
      return 'bg-white border-neutral-300 text-neutral-900 shadow-2xs';
    }

    return 'bg-neutral-100/70 border-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700';
  };

  const renderLabelRow = (item: LabelItem) => {
    const hasOunces = typeof item.ounces === 'number' && item.ounces > 0;
    const isBlankName = item.contents.trim().length === 0;
    const showDate = item.includeDate !== false;

    return (
      <div
        key={item.id}
        className="px-3.5 py-2.5 flex items-center justify-between hover:bg-neutral-50/60 transition-colors gap-2"
      >
        {/* Item Title & Optional Meal / Date Badges */}
        <button
          type="button"
          onClick={() => onOpenEditModal(item)}
          className="min-w-0 flex-1 text-left py-0.5 focus:outline-hidden flex items-center gap-2"
        >
          <span
            className={`text-[14px] leading-snug truncate ${
              isBlankName
                ? 'font-medium text-neutral-500 italic'
                : 'font-semibold text-neutral-900'
            }`}
          >
            {isBlankName ? (showDate ? 'Name & Date' : 'Name only') : item.contents}
          </span>
          {!isBlankName && item.meal && (
            <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-600 border border-neutral-200/70">
              {item.meal}
            </span>
          )}
          {!isBlankName && !showDate && (
            <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-400">
              No Date
            </span>
          )}
        </button>

        {/* Right Controls: Inline Date Toggle (for Name-only/Name&Date), 1 oz Stepper, Duplicate, Delete */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isBlankName && (
            <button
              type="button"
              onClick={() => onToggleDate(item.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-all active:scale-95 ${
                showDate
                  ? 'bg-neutral-100 border-neutral-200/80 text-neutral-700 hover:bg-neutral-200/70'
                  : 'bg-white border-neutral-200 text-neutral-400 hover:text-neutral-700'
              }`}
              title={showDate ? 'Tap to hide date (Name only)' : 'Tap to show date (Name & Date)'}
            >
              {showDate ? 'Date: On' : 'Date: Off'}
            </button>
          )}
          {hasOunces ? (
            <div className="flex items-center bg-neutral-100/90 rounded-lg p-0.5 border border-neutral-200/60">
              <button
                type="button"
                onClick={() =>
                  onUpdateOunces(item.id, Math.max(1, (item.ounces || 6) - 1))
                }
                className="w-6 h-6 flex items-center justify-center text-neutral-600 hover:text-neutral-900 bg-white rounded-md shadow-2xs active:scale-90 transition-transform"
                title="Decrease 1 oz"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-xs font-semibold px-2 text-neutral-800 min-w-[46px] text-center tabular-nums">
                {item.ounces} oz
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateOunces(item.id, Math.min(24, (item.ounces || 6) + 1))
                }
                className="w-6 h-6 flex items-center justify-center text-neutral-600 hover:text-neutral-900 bg-white rounded-md shadow-2xs active:scale-90 transition-transform"
                title="Increase 1 oz"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : null}

          {/* Duplicate Symbol */}
          <button
            type="button"
            onClick={() => onDuplicateLabel(item.id)}
            className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-lg active:scale-95 transition-all"
            title="Duplicate"
          >
            <Copy className="w-4 h-4" />
          </button>

          {/* Remove */}
          <button
            type="button"
            onClick={() => onRemoveLabel(item.id)}
            className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Remove"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen flex flex-col bg-[#F7F7F5] text-neutral-900 font-sans">
      {/* Clean iOS Header */}
      <header className="bg-white/90 backdrop-blur-md px-5 pt-4 pb-3 border-b border-neutral-200/60 sticky top-0 z-20">
        <div className="flex justify-between items-center mb-3.5">
          {/* Option 1: Peeling Corner Sticker Wordmark */}
          <div
            className="relative inline-flex items-center bg-white border border-neutral-200/90 rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.04)] pl-3.5 pr-8 py-2 -rotate-[0.5deg] hover:rotate-0 transition-transform duration-200 select-none group overflow-hidden"
            title={`${activeChild.fullName} · Little Labels`}
          >
            {/* Exposed colored backing under the peeled corner */}
            <div
              className="absolute top-0 right-0 w-[22px] h-[22px] transition-colors duration-300"
              style={{
                backgroundColor: activeChild.color,
                clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
              }}
            >
              {/* Subtle depth gradient along the diagonal crease */}
              <div className="absolute inset-0 bg-gradient-to-br from-black/15 via-transparent to-transparent" />
            </div>

            {/* Folded corner flap curling over the sticker */}
            <svg
              className="absolute top-0 right-0 w-[22px] h-[22px] pointer-events-none drop-shadow-[-1.5px_1.5px_2px_rgba(0,0,0,0.18)] transition-transform duration-200 group-hover:scale-105"
              viewBox="0 0 22 22"
              fill="none"
            >
              <defs>
                <linearGradient id="header-peel-flap-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="70%" stopColor="#f3f4f6" />
                  <stop offset="100%" stopColor="#d1d5db" />
                </linearGradient>
              </defs>
              <polygon
                points="0,0 0,22 22,22"
                fill="url(#header-peel-flap-grad)"
                stroke="#e5e7eb"
                strokeWidth="0.5"
              />
              <line
                x1="0"
                y1="0"
                x2="22"
                y2="22"
                stroke="rgba(255,255,255,0.85)"
                strokeWidth="0.75"
              />
            </svg>

            {/* Sticker wordmark */}
            <h1 className="font-brand text-[20px] font-bold tracking-tight text-neutral-900 leading-none py-0.5">
              Little Labels
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenAddModal}
              className="h-8 px-3 rounded-full text-white text-xs font-semibold flex items-center gap-1 shadow-2xs active:scale-95 transition-all"
              style={{ backgroundColor: activeChild.color }}
              title="New Label"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
            <button
              onClick={onGoToSettings}
              className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200/80 flex items-center justify-center text-neutral-600 transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Child Switcher (Baby Blue & Blush Pink accents) */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {childrenList.map((ch) => {
            const isActive = ch.id === activeChild.id;
            const count = allLabelsCountByChild[ch.id] || 0;

            return (
              <button
                key={ch.id}
                onClick={() => onSelectChild(ch)}
                className={`py-2 px-3 rounded-xl flex items-center gap-2.5 border transition-all ${getChildTabStyle(
                  ch,
                  isActive
                )}`}
              >
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 shadow-2xs"
                  style={{ backgroundColor: ch.color }}
                >
                  {ch.avatarLetter}
                </div>
                <span className="text-[13px] font-semibold truncate">{ch.firstName}</span>
                <span
                  className={`ml-auto text-[11px] font-medium px-1.5 py-0.2 rounded-full ${
                    isActive
                      ? 'bg-white/90 text-neutral-800'
                      : 'bg-neutral-200/70 text-neutral-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Date Selector Bar */}
        <div className="flex items-center justify-between bg-neutral-100/80 rounded-xl p-1 border border-neutral-200/50">
          {/* Quick Today / Tomorrow Segmented Toggle */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeDateISO(todayISO)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                isToday
                  ? 'bg-white text-neutral-900 shadow-2xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => onChangeDateISO(tomorrowISO)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                isTomorrow
                  ? 'bg-white text-neutral-900 shadow-2xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Tomorrow
            </button>
          </div>

          {/* Date Picker & Day Steppers */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onChangeDateISO(addDaysISO(selectedDateISO, -1))}
              className="p-1 text-neutral-400 hover:text-neutral-700 rounded-md hover:bg-white/60 transition-colors"
              title="Previous day"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (dateInputRef.current?.showPicker) {
                    dateInputRef.current.showPicker();
                  } else {
                    dateInputRef.current?.focus();
                  }
                }}
                className="px-2 py-1 rounded-lg hover:bg-white/70 text-xs font-semibold text-neutral-800 flex items-center gap-1.5 transition-colors"
                title="Choose date"
              >
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                <span>{formattedDate}</span>
              </button>
              <input
                ref={dateInputRef}
                type="date"
                value={selectedDateISO}
                onChange={(e) => {
                  if (e.target.value) onChangeDateISO(e.target.value);
                }}
                className="sr-only"
              />
            </div>

            <button
              type="button"
              onClick={() => onChangeDateISO(addDaysISO(selectedDateISO, 1))}
              className="p-1 text-neutral-400 hover:text-neutral-700 rounded-md hover:bg-white/60 transition-colors"
              title="Next day"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 px-5 py-4 space-y-5">
        {/* Child's Own Quick Add Favorites */}
        <section>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-neutral-400">
                Quick Add
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${childAccentBg} ${childAccentText} ${childAccentBorder}`}
              >
                {activeChild.firstName}’s items
              </span>
            </div>
            <button
              onClick={onGoToFavorites}
              className="text-xs text-neutral-500 hover:text-neutral-900 flex items-center gap-1 font-medium transition-colors"
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>Edit Saved</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {favorites.map((fav) => (
              <button
                key={fav.id}
                onClick={() => onAddFromFavorite(fav)}
                className="px-3 py-1.5 rounded-xl bg-white border border-neutral-200/80 hover:border-neutral-300 text-[13px] font-medium text-neutral-800 shadow-2xs flex items-center gap-1.5 active:scale-95 transition-all group"
              >
                <Plus
                  className="w-3.5 h-3.5 transition-colors"
                  style={{ color: activeChild.color }}
                />
                <span>{fav.title}</span>
                {fav.defaultMeal && (
                  <span className="text-[11px] text-neutral-400 font-normal">
                    {fav.defaultMeal}
                  </span>
                )}
                {fav.defaultOunces ? (
                  <span className="text-xs text-neutral-400 font-normal">
                    {fav.defaultOunces} oz
                  </span>
                ) : null}
              </button>
            ))}

            {/* Built-in 1-tap Name & Date and Name Only stickers (diapers, wipes, clothes, bags) */}
            <button
              type="button"
              onClick={onAddNameDateOnly}
              className="px-3 py-1.5 rounded-xl bg-white/70 border border-dashed border-neutral-300 hover:border-neutral-400 hover:bg-white text-[13px] font-medium text-neutral-600 shadow-2xs flex items-center gap-1.5 active:scale-95 transition-all"
              title="Add a Name & Date label"
            >
              <Plus
                className="w-3.5 h-3.5"
                style={{ color: activeChild.color }}
              />
              <span>Name & Date</span>
            </button>
            <button
              type="button"
              onClick={onAddNameOnly}
              className="px-3 py-1.5 rounded-xl bg-white/70 border border-dashed border-neutral-300 hover:border-neutral-400 hover:bg-white text-[13px] font-medium text-neutral-600 shadow-2xs flex items-center gap-1.5 active:scale-95 transition-all"
              title="Add a Name only label (no date)"
            >
              <Plus
                className="w-3.5 h-3.5"
                style={{ color: activeChild.color }}
              />
              <span>Name Only</span>
            </button>

            {favorites.length === 0 && (
              <button
                onClick={onGoToFavorites}
                className="text-xs text-neutral-400 py-2 hover:text-neutral-700 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add saved items for {activeChild.firstName}...</span>
              </button>
            )}
          </div>
        </section>

        {/* Unified Labels List */}
        {labels.length > 0 && (
          <section>
            <div className="flex justify-between items-baseline mb-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  Labels
                </h2>
                <span className="text-[11px] text-neutral-400 font-medium">
                  ({labels.length})
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-2xs divide-y divide-neutral-100 overflow-hidden">
              {labels.map(renderLabelRow)}
            </div>
          </section>
        )}

        {/* Empty State */}
        {labels.length === 0 && (
          <div className="py-14 px-4 text-center bg-white rounded-2xl border border-neutral-200/80 shadow-2xs">
            <p className="text-sm text-neutral-500 font-semibold">
              No labels for {activeChild.firstName} yet
            </p>
            <p className="text-xs text-neutral-400 mt-1">
              Tap any item in Quick Add above or tap + New to create one.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Sticky Action Bar: Primary Print Button with Child's Hue */}
      <div className="bg-white/90 backdrop-blur-md px-5 py-3.5 border-t border-neutral-200/70 sticky bottom-0 z-20 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: activeChild.color }}
          />
          <div>
            <span className="text-sm font-semibold text-neutral-900 block leading-tight">
              {labels.length} {labels.length === 1 ? 'Label' : 'Labels'}
            </span>
            <span className="text-xs text-neutral-400">
              {activeChild.fullName} · {formattedDate}
            </span>
          </div>
        </div>

        <button
          onClick={onGoToPreview}
          disabled={labels.length === 0}
          className={`px-6 py-2.5 rounded-full text-xs font-semibold text-white flex items-center gap-2 shadow-sm transition-all active:scale-95 ${
            labels.length === 0 ? 'opacity-40 cursor-not-allowed bg-neutral-300' : 'hover:opacity-95'
          }`}
          style={{ backgroundColor: labels.length === 0 ? undefined : activeChild.color }}
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Preview & Print</span>
        </button>
      </div>
    </div>
  );
};
