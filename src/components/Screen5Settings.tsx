import React, { useState } from 'react';
import { Child, DateFormat, LabelLayout, MealPlacement } from '../types';
import { formatLabelDate } from '../utils/date';
import {
  ArrowLeft,
  Check,
  Edit2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';

interface Screen5SettingsProps {
  childrenList: Child[];
  onUpdateChildren: (children: Child[]) => void;
  dateFormat: DateFormat;
  onChangeDateFormat: (fmt: DateFormat) => void;
  labelLayout: LabelLayout;
  onChangeLabelLayout: (layout: LabelLayout) => void;
  mealPlacement: MealPlacement;
  onChangeMealPlacement: (placement: MealPlacement) => void;
  selectedDateISO: string;
  onBack: () => void;
}


const DATE_FORMATS: { id: DateFormat; label: string }[] = [
  { id: 'MM/DD/YY', label: 'MM/DD/YY' },
  { id: 'M/D/YY', label: 'M/D/YY' },
  { id: 'MM/DD', label: 'MM/DD' },
  { id: 'MM-DD', label: 'MM-DD' },
  { id: 'MMM D', label: 'Month & Day' },
  { id: 'MMM Do', label: 'Month & Ordinal' },
];

const ACCENT_COLORS = [
  { name: 'Baby Blue', hex: '#0284C7' },
  { name: 'Blush Pink', hex: '#F43F5E' },
  { name: 'Lavender', hex: '#8B5CF6' },
  { name: 'Sage Green', hex: '#10B981' },
  { name: 'Warm Amber', hex: '#F59E0B' },
  { name: 'Coral Peach', hex: '#FB923C' },
  { name: 'Teal Ocean', hex: '#0D9488' },
  { name: 'Slate Indigo', hex: '#6366F1' },
];

const LABEL_LAYOUTS: { id: LabelLayout; title: string; subtitle: string }[] = [
  {
    id: 'split-header',
    title: 'Split Header',
    subtitle: 'Name on left · Date on right (more room for food)',
  },
  {
    id: 'stacked',
    title: 'Stacked',
    subtitle: 'Name on top line · Date underneath',
  },
  {
    id: 'centered',
    title: 'Centered',
    subtitle: 'Clean balanced center alignment',
  },
];

const MEAL_PLACEMENTS: { id: MealPlacement; title: string; subtitle: string }[] = [
  {
    id: 'bottom-right',
    title: 'Bottom Right Pill',
    subtitle: 'Solid black pill next to the food name',
  },
  {
    id: 'above-food',
    title: 'Above Food',
    subtitle: 'Small uppercase tag stacked right above the food',
  },
  {
    id: 'header-date',
    title: 'Header (Next to Date)',
    subtitle: 'Compact badge beside the date, full width for food',
  },
];

export const Screen5Settings: React.FC<Screen5SettingsProps> = ({
  childrenList,
  onUpdateChildren,
  dateFormat,
  onChangeDateFormat,
  labelLayout,
  onChangeLabelLayout,
  mealPlacement,
  onChangeMealPlacement,
  selectedDateISO,
  onBack,
}) => {
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editColor, setEditColor] = useState('#0284C7');

  const startEditChild = (child: Child) => {
    setEditingChild(child);
    setEditFirstName(child.firstName);
    setEditLastName(child.lastName);
    setEditColor(child.color);
  };

  const getAvatarSymbol = (name: string) => {
    const trimmed = name.trim();
    const numMatch = trimmed.match(/^Child\s+(\d+)$/i);
    if (numMatch) return numMatch[1];
    return trimmed.charAt(0).toUpperCase() || 'C';
  };

  const handleSaveChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChild || !editFirstName.trim()) return;

    const first = editFirstName.trim();
    const last = editLastName.trim();
    const updated = childrenList.map((ch) =>
      ch.id === editingChild.id
        ? {
            ...ch,
            firstName: first,
            lastName: last,
            fullName: last ? `${first} ${last}` : first,
            avatarLetter: getAvatarSymbol(first),
            color: editColor,
          }
        : ch
    );

    onUpdateChildren(updated);
    setEditingChild(null);
  };

  const handleAddNewChild = () => {
    const nextNum = childrenList.length + 1;
    const defaultLast = childrenList[0]?.lastName || 'LastName';
    const newChild: Child = {
      id: `child-${Date.now()}`,
      firstName: `Child ${nextNum}`,
      lastName: defaultLast,
      fullName: defaultLast ? `Child ${nextNum} ${defaultLast}` : `Child ${nextNum}`,
      color: ACCENT_COLORS[childrenList.length % ACCENT_COLORS.length].hex,
      avatarLetter: String(nextNum),
    };
    const updated = [...childrenList, newChild];
    onUpdateChildren(updated);
    startEditChild(newChild);
  };

  const handleRemoveChild = (id: string) => {
    if (childrenList.length <= 1) return;
    const updated = childrenList.filter((c) => c.id !== id);
    onUpdateChildren(updated);
    if (editingChild?.id === id) {
      setEditingChild(null);
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col bg-[#F7F7F5] text-neutral-900 font-sans">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-md px-5 py-3.5 border-b border-neutral-200/70 flex items-center gap-2.5 sticky top-0 z-20">
        <button
          onClick={onBack}
          className="p-1.5 -ml-1.5 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold text-neutral-900">Settings</h1>
      </div>

      {/* Settings Content */}
      <div className="flex-1 p-5 space-y-6">
        {/* Children Section */}
        <section>
          <div className="flex items-center justify-between mb-2 px-1">
            <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
              Children
            </h2>
            <button
              onClick={handleAddNewChild}
              className="text-xs text-neutral-600 hover:text-neutral-900 font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Child</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-2xs divide-y divide-neutral-100 overflow-hidden">
            {childrenList.map((ch) => (
              <div
                key={ch.id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-2xs"
                    style={{ backgroundColor: ch.color }}
                  >
                    {ch.avatarLetter}
                  </div>
                  <span className="text-sm font-semibold text-neutral-900 truncate">
                    {ch.fullName}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => startEditChild(ch)}
                    className="px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-xs font-medium text-neutral-700 flex items-center gap-1 transition-colors"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  {childrenList.length > 1 && (
                    <button
                      onClick={() => handleRemoveChild(ch.id)}
                      className="p-1.5 text-neutral-300 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      title="Remove child"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Inline Child Editor */}
          {editingChild && (
            <form
              onSubmit={handleSaveChild}
              className="mt-3 p-4 bg-white rounded-2xl border border-neutral-200/90 shadow-xs space-y-3.5 animate-in fade-in"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-neutral-800">
                  Edit Child Profile
                </span>
                <button
                  type="button"
                  onClick={() => setEditingChild(null)}
                  className="text-xs text-neutral-400 hover:text-neutral-700"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    placeholder="First name"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 rounded-xl border border-neutral-200 focus:bg-white focus:outline-hidden focus:border-neutral-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-neutral-400 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    placeholder="Last name"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 rounded-xl border border-neutral-200 focus:bg-white focus:outline-hidden focus:border-neutral-400"
                  />
                </div>
              </div>

              {/* 8 Curated Colors Palette */}
              <div className="pt-1">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-medium text-neutral-500">Color Theme</span>
                  <span className="text-[11px] text-neutral-400">
                    {ACCENT_COLORS.find((c) => c.hex.toLowerCase() === editColor.toLowerCase())?.name || ''}
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1.5">
                  {ACCENT_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setEditColor(c.hex)}
                      className={`h-7 rounded-xl border-2 transition-transform flex items-center justify-center ${
                        editColor.toLowerCase() === c.hex.toLowerCase()
                          ? 'border-neutral-900 scale-110 shadow-xs'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    >
                      {editColor.toLowerCase() === c.hex.toLowerCase() && (
                        <Check className="w-3 h-3 text-white drop-shadow-xs" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-xl"
              >
                Save Name & Color
              </button>
            </form>
          )}
        </section>

        {/* Label Layout Section */}
        <section>
          <div className="mb-2 px-1">
            <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
              Label Layout (Sticker Arrangement)
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-2xs divide-y divide-neutral-100 overflow-hidden">
            {LABEL_LAYOUTS.map((lay) => {
              const isSelected = labelLayout === lay.id;

              return (
                <button
                  key={lay.id}
                  type="button"
                  onClick={() => onChangeLabelLayout(lay.id)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-neutral-50/70 transition-colors"
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-sm font-semibold text-neutral-900 flex items-center gap-2">
                      <span>{lay.title}</span>
                      {lay.id === 'split-header' && (
                        <span className="text-[10px] font-bold bg-neutral-100 text-neutral-600 px-1.5 py-0.2 rounded">
                          Recommended
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-neutral-400 mt-0.5">{lay.subtitle}</div>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-neutral-900 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Meal Tag Position Section */}
        <section>
          <div className="mb-2 px-1">
            <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
              Meal Tag Position
            </h2>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-2xs divide-y divide-neutral-100 overflow-hidden">
            {MEAL_PLACEMENTS.map((opt) => {
              const isSelected = mealPlacement === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeMealPlacement(opt.id)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-neutral-50/70 transition-colors"
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-sm font-semibold text-neutral-900 flex items-center gap-2">
                      <span>{opt.title}</span>
                      {opt.id === 'bottom-right' && (
                        <span className="text-[10px] font-bold bg-neutral-100 text-neutral-600 px-1.5 py-0.2 rounded">
                          Recommended
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-neutral-400 mt-0.5">{opt.subtitle}</div>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-neutral-900 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Date Format Section (US Formats Only) */}
        <section>
          <div className="flex justify-between items-baseline mb-2 px-1">
            <h2 className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
              Date Format
            </h2>
            <span className="text-xs text-neutral-400">
              Preview: <strong className="text-neutral-700">{formatLabelDate(selectedDateISO, dateFormat)}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {DATE_FORMATS.map((fmt) => {
              const isSelected = dateFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onChangeDateFormat(fmt.id)}
                  className={`py-2.5 px-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-neutral-900 text-white border-neutral-900 font-semibold shadow-2xs'
                      : 'bg-white text-neutral-700 border-neutral-200/80 hover:border-neutral-300'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold">
                      {formatLabelDate(selectedDateISO, fmt.id)}
                    </div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        isSelected ? 'text-neutral-300' : 'text-neutral-400'
                      }`}
                    >
                      {fmt.label}
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </section>


        {/* App Refresh (bypasses GitHub Pages cache on iOS Home Screen app) */}
        <section className="pb-4">
          <button
            type="button"
            onClick={() => {
              const baseUrl = `${window.location.origin}${window.location.pathname}`;
              window.location.replace(`${baseUrl}?v=${Date.now()}`);
            }}
            className="w-full px-4 py-3 bg-white rounded-2xl border border-neutral-200/80 shadow-2xs flex items-center justify-between text-left hover:bg-neutral-50/70 active:scale-[0.99] transition-all"
          >
            <div>
              <div className="text-sm font-semibold text-neutral-900">Refresh App</div>
              <div className="text-xs text-neutral-400">
                Pull latest updates without losing your saved labels
              </div>
            </div>
            <RefreshCw className="w-4 h-4 text-neutral-400 shrink-0" />
          </button>
        </section>
      </div>
    </div>
  );
};
