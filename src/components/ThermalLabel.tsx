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

  return (
    <div
      style={{
        width: `${baseWidth * scale}px`,
        height: `${baseHeight * scale}px`,
      }}
      className="thermal-label-card bg-white text-black rounded-xl shadow-xs border border-neutral-300/90 px-4 py-3 flex flex-col justify-between font-thermal select-none overflow-hidden"
    >
      {/* Layout 1: Split Header (Date on Right — clean line, maximizes content space) */}
      {layout === 'split-header' && (
        <>
          <div className="border-b border-black/15 print:border-black/40 pb-1.5 print:pb-1 flex items-baseline justify-between gap-2">
            <span className="font-extrabold text-[15px] print:text-[10.5pt] tracking-wide uppercase leading-tight text-black truncate">
              {childFullName || 'FIRST LAST'}
            </span>
            <span className="text-[12px] print:text-[8.5pt] font-semibold text-neutral-700 print:text-black shrink-0 font-mono">
              {formattedDate}
            </span>
          </div>

          <div className="pt-1 print:pt-[4mm] my-auto flex items-baseline justify-between gap-2">
            <p className="font-bold text-[17px] print:text-[12.5pt] leading-snug text-black truncate">
              {label.contents}
              {label.ounces ? (
                <span className="font-semibold text-neutral-900 print:text-black"> — {label.ounces} oz</span>
              ) : null}
            </p>
          </div>
        </>
      )}

      {/* Layout 2: Stacked (Date under Name) */}
      {layout === 'stacked' && (
        <>
          <div className="border-b border-black/15 print:border-black/40 pb-1.5 print:pb-1">
            <div className="font-extrabold text-[15px] print:text-[10.5pt] tracking-wide uppercase leading-tight text-black truncate">
              {childFullName || 'FIRST LAST'}
            </div>
            <div className="text-[12px] print:text-[8.5pt] font-semibold text-neutral-700 print:text-black mt-0.5 leading-none">
              {formattedDate}
            </div>
          </div>

          <div className="pt-1 print:pt-[3mm] my-auto flex items-baseline justify-between gap-2">
            <p className="font-bold text-[17px] print:text-[12.5pt] leading-snug text-black truncate">
              {label.contents}
              {label.ounces ? (
                <span className="font-semibold text-neutral-900 print:text-black"> — {label.ounces} oz</span>
              ) : null}
            </p>
          </div>
        </>
      )}

      {/* Layout 3: Centered */}
      {layout === 'centered' && (
        <div className="my-auto print:pt-[1.5mm] text-center space-y-1 print:space-y-1">
          <div className="font-extrabold text-[15px] print:text-[10.5pt] tracking-wide uppercase leading-tight text-black truncate">
            {childFullName || 'FIRST LAST'}
          </div>
          <div className="text-[11px] print:text-[8pt] font-semibold text-neutral-600 print:text-black">
            {formattedDate}
          </div>
          <div className="pt-1 print:pt-[2mm] border-t border-black/10 print:border-black/30">
            <p className="font-bold text-[16px] print:text-[12pt] leading-snug text-black truncate">
              {label.contents}
              {label.ounces ? (
                <span className="font-semibold text-neutral-900 print:text-black"> — {label.ounces} oz</span>
              ) : null}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
