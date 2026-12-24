import React, { useState, useEffect, useMemo } from 'react';
import { LabelItem, LabelLayout, MealPlacement } from '../types';
import { ThermalLabel } from './ThermalLabel';
import { printLabelsAsPdf } from '../utils/labelPdf';
import { groupLabelsByMeal } from '../utils/labels';
import { ArrowLeft, Printer, CheckCircle, AlertCircle, Check } from 'lucide-react';

interface Screen4PrintPreviewProps {
  labels: LabelItem[];
  onBack: () => void;
  activeChildFirstName: string;
  activeChildFullName: string;
  activeChildColor: string;
  activeChildAvatar: string;
  formattedDate: string;
  labelLayout: LabelLayout;
  mealPlacement: MealPlacement;
}

export const Screen4PrintPreview: React.FC<Screen4PrintPreviewProps> = ({
  labels,
  onBack,
  activeChildFirstName,
  activeChildFullName,
  activeChildColor,
  activeChildAvatar,
  formattedDate,
  labelLayout,
  mealPlacement,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(() => labels.map((l) => l.id));
  const [printBanner, setPrintBanner] = useState<string | null>(null);

  // Keep selection synced if labels list changes
  useEffect(() => {
    setSelectedIds(labels.map((l) => l.id));
  }, [labels]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const labelGroups = useMemo(() => groupLabelsByMeal(labels), [labels]);
  const orderedLabels = useMemo(
    () => labelGroups.flatMap((group) => group.items),
    [labelGroups]
  );

  const selectedLabels = useMemo(
    () => orderedLabels.filter((item) => selectedSet.has(item.id)),
    [orderedLabels, selectedSet]
  );

  const allSelected = labels.length > 0 && selectedLabels.length === labels.length;

  const toggleLabel = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(labels.map((l) => l.id));
    }
  };

  const handlePrintSelected = async () => {
    if (selectedLabels.length === 0) return;
    const count = selectedLabels.length;
    const noun = count === 1 ? 'label' : 'labels';

    const result = await printLabelsAsPdf(
      selectedLabels,
      activeChildFullName,
      formattedDate,
      labelLayout,
      mealPlacement
    );

    if (result === 'cancelled') return;

    const message =
      result === 'printed'
        ? `Print dialog opened for ${count} ${noun}`
        : result === 'opened'
          ? `Opened 62×29mm PDF for ${count} ${noun}`
          : `Ready to print ${count} ${noun} (62×29mm PDF)`;

    setPrintBanner(message);
    setTimeout(() => setPrintBanner(null), 3500);
  };

  const printButtonText =
    selectedLabels.length === 0
      ? 'Select Labels to Print'
      : allSelected
        ? `Print ${selectedLabels.length} ${selectedLabels.length === 1 ? 'Label' : 'Labels'}`
        : `Print ${selectedLabels.length} of ${labels.length} Labels`;

  return (
    <div className="w-full min-h-screen print:min-h-0 flex flex-col print:block bg-[#F7F7F5] print:bg-white text-neutral-900 font-sans">
      {/* Top Header */}
      <div className="print:hidden bg-white/90 backdrop-blur-md px-5 py-3.5 border-b border-neutral-200/70 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onBack}
            className="p-1.5 -ml-1.5 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-bold text-neutral-900 leading-tight">
              Print Preview
            </h1>
            <p className="text-xs text-neutral-400">
              {activeChildFirstName} · {formattedDate}
            </p>
          </div>
        </div>
      </div>

      {/* Confirmation Banner */}
      {printBanner && (
        <div className="print:hidden bg-emerald-600 text-white px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold animate-in fade-in">
          <CheckCircle className="w-4 h-4" />
          <span>{printBanner}</span>
        </div>
      )}

      {/* Interactive On-Screen Preview (Hidden during Print) */}
      <div className="print:hidden flex-1 p-5 flex flex-col items-center gap-4">
        {/* Child Confirmation & Select All Bar */}
        <div className="w-full max-w-[280px] flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <div
              className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white shadow-2xs"
              style={{ backgroundColor: activeChildColor }}
            >
              {activeChildAvatar}
            </div>
            <span className="text-xs font-semibold text-neutral-800">
              {activeChildFullName}
            </span>
          </div>

          {labels.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs font-semibold transition-opacity hover:opacity-80"
              style={{ color: activeChildColor }}
            >
              {allSelected ? 'Deselect All' : 'Select All'}
            </button>
          )}
        </div>

        {labels.length > 0 && (
          <p className="text-[11px] text-neutral-400 -mt-2 w-full max-w-[280px] px-1">
            Tap any label to include or skip it ({selectedLabels.length} of {labels.length} selected)
          </p>
        )}

        <div className="flex flex-col items-center gap-5 w-full">
          {labelGroups.map((group) => (
            <section
              key={group.meal ?? 'unassigned'}
              className="flex flex-col items-center gap-3.5 w-full"
            >
              {group.meal && (
                <div className="w-full max-w-[280px] flex items-center gap-2 px-1 -mb-1">
                  <h2 className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    {group.meal}
                  </h2>
                  <span className="text-[11px] text-neutral-400 font-medium">
                    ({group.items.length})
                  </span>
                </div>
              )}

              {group.items.map((item) => {
                const isSelected = selectedSet.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleLabel(item.id)}
                    aria-pressed={isSelected}
                    className={`relative rounded-xl text-left transition-all active:scale-[0.985] focus:outline-none ${
                      isSelected ? 'opacity-100' : 'opacity-40 grayscale-[20%]'
                    }`}
                  >
                    <ThermalLabel
                      label={item}
                      childFullName={activeChildFullName}
                      formattedDate={formattedDate}
                      layout={labelLayout}
                      mealPlacement={mealPlacement}
                    />

                    {/* Selection Indicator Badge */}
                    <span
                      className={`absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center border-2 border-[#F7F7F5] shadow-xs transition-colors ${
                        isSelected ? 'text-white' : 'bg-white text-transparent ring-1 ring-neutral-300'
                      }`}
                      style={isSelected ? { backgroundColor: activeChildColor } : undefined}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  </button>
                );
              })}
            </section>
          ))}

          {labels.length === 0 && (
            <div className="py-16 text-center text-neutral-400">
              <AlertCircle className="w-7 h-7 mx-auto mb-2 opacity-40" />
              <p className="text-xs">No labels queued for {activeChildFirstName}.</p>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Print-Only Sheet (Renders ONLY Selected Labels, 1 Per Page) */}
      <div className="hidden print:block thermal-label-sheet">
        {selectedLabels.map((item) => (
          <div key={item.id} className="thermal-label-page">
            <ThermalLabel
              label={item}
              childFullName={activeChildFullName}
              formattedDate={formattedDate}
              layout={labelLayout}
              mealPlacement={mealPlacement}
            />
          </div>
        ))}
      </div>

      {/* Bottom Sticky Action Bar: Print Button with Child's Hue */}
      <div className="print:hidden bg-white/90 backdrop-blur-md px-5 py-4 border-t border-neutral-200/70 sticky bottom-0 z-20">
        <button
          onClick={handlePrintSelected}
          disabled={selectedLabels.length === 0}
          className={`w-full py-3.5 rounded-full text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 ${
            selectedLabels.length === 0
              ? 'opacity-40 cursor-not-allowed bg-neutral-300'
              : 'hover:opacity-95'
          }`}
          style={{ backgroundColor: selectedLabels.length === 0 ? undefined : activeChildColor }}
        >
          <Printer className="w-4 h-4" />
          <span>{printButtonText}</span>
        </button>
      </div>
    </div>
  );
};
