import React from 'react';
import { LabelItem, LabelLayout } from '../types';

interface ThermalLabelProps {
  label: LabelItem;
  childFullName: string;
  formattedDate: string;
  layout?: LabelLayout;
  scale?: number;
}

export const ThermalLabel: React.FC<ThermalLabelProps> = ({
  label,
  childFullName,
  formattedDate,
  layout = 'split-header',
  scale = 1,
}) => {
  // Brother DK-1209 & 62mm continuous rolls: 2.4" × 1.1" (62mm × 29mm)
  const baseWidth = 280;
  const baseHeight = 146;
  const trimmedContents = label.contents.trim();
  const isNameOnlyOrDate = trimmedContents.length === 0;
  const showDate = label.includeDate !== false;
  const mealText = !isNameOnlyOrDate && label.meal ? label.meal : null;

  return (
    <div
      style={{
        width: `${baseWidth * scale}px`,
        height: `${baseHeight * scale}px`,
      }}
      className="thermal-label-card bg-white text-black rounded-xl shadow-xs border border-neutral-300/90 px-4 py-3 flex flex-col justify-between font-thermal select-none overflow-hidden"
    >
      {/* Name only or Name & Date only label (diapers, wipes, bags, clothes) */}
      {isNameOnlyOrDate ? (
        <div
          className={`my-auto ${
            showDate ? 'print:pt-[3.5mm] space-y-1.5 print:space-y-1' : 'print:pt-[5.5mm]'
          } text-center`}
        >
          <div
            className={`font-extrabold ${
              showDate ? 'text-[18px] print:text-[13pt]' : 'text-[21px] print:text-[15pt]'
            } tracking-wide uppercase leading-tight text-black truncate`}
          >
            {childFullName || 'FIRST LAST'}
          </div>
          {showDate && (
            <div className="text-[13px] print:text-[9.5pt] font-semibold text-neutral-700 print:text-black font-mono">
              {formattedDate}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Layout 1: Split Header (Date on Right, bottom-right inverted meal pill) */}
          {layout === 'split-header' && (
            <>
              <div className="border-b border-black/15 print:border-black/40 pb-1.5 print:pb-1 flex items-baseline justify-between gap-2">
                <span className="font-extrabold text-[15px] print:text-[10.5pt] tracking-wide uppercase leading-tight text-black truncate">
                  {childFullName || 'FIRST LAST'}
                </span>
                {showDate && (
                  <span className="text-[12px] print:text-[8.5pt] font-semibold text-neutral-700 print:text-black shrink-0 font-mono">
                    {formattedDate}
                  </span>
                )}
              </div>

              <div className="pt-1 print:pt-[3mm] my-auto flex items-center justify-between gap-2">
                <p className="min-w-0 font-bold text-[16px] print:text-[12pt] leading-tight text-black line-clamp-2 break-words">
                  {trimmedContents}
                  {label.ounces ? (
                    <span className="font-semibold text-neutral-900 print:text-black">
                      {' '}
                      — {label.ounces} oz
                    </span>
                  ) : null}
                </p>
                {mealText && (
                  <span className="shrink-0 bg-black text-white text-[9.5px] print:text-[6.8pt] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full leading-tight">
                    {mealText}
                  </span>
                )}
              </div>
            </>
          )}

          {/* Layout 2: Stacked (Date under Name, bottom-right inverted meal pill) */}
          {layout === 'stacked' && (
            <>
              <div className="border-b border-black/15 print:border-black/40 pb-1.5 print:pb-1">
                <div className="font-extrabold text-[15px] print:text-[10.5pt] tracking-wide uppercase leading-tight text-black truncate">
                  {childFullName || 'FIRST LAST'}
                </div>
                {showDate && (
                  <div className="text-[12px] print:text-[8.5pt] font-semibold text-neutral-700 print:text-black mt-0.5 leading-none">
                    {formattedDate}
                  </div>
                )}
              </div>

              <div className="pt-1 print:pt-[2mm] my-auto flex items-center justify-between gap-2">
                <p className="min-w-0 font-bold text-[16px] print:text-[11.5pt] leading-tight text-black line-clamp-2 break-words">
                  {trimmedContents}
                  {label.ounces ? (
                    <span className="font-semibold text-neutral-900 print:text-black">
                      {' '}
                      — {label.ounces} oz
                    </span>
                  ) : null}
                </p>
                {mealText && (
                  <span className="shrink-0 bg-black text-white text-[9.5px] print:text-[6.8pt] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full leading-tight">
                    {mealText}
                  </span>
                )}
              </div>
            </>
          )}

          {/* Layout 3: Centered (compact black meal pill inline with date) */}
          {layout === 'centered' && (
            <div className="my-auto print:pt-[1.5mm] text-center space-y-1 print:space-y-1">
              <div className="font-extrabold text-[15px] print:text-[10.5pt] tracking-wide uppercase leading-tight text-black truncate">
                {childFullName || 'FIRST LAST'}
              </div>
              {(mealText || showDate) && (
                <div className="flex items-center justify-center gap-1.5">
                  {mealText && (
                    <span className="bg-black text-white text-[8.5px] print:text-[6.2pt] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full leading-none">
                      {mealText}
                    </span>
                  )}
                  {showDate && (
                    <span className="text-[11px] print:text-[8pt] font-semibold text-neutral-600 print:text-black font-mono">
                      {formattedDate}
                    </span>
                  )}
                </div>
              )}
              <div className="pt-1 print:pt-[2mm] border-t border-black/10 print:border-black/30">
                <p className="font-bold text-[15px] print:text-[11pt] leading-tight text-black line-clamp-2 break-words">
                  {trimmedContents}
                  {label.ounces ? (
                    <span className="font-semibold text-neutral-900 print:text-black">
                      {' '}
                      — {label.ounces} oz
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
