import React, { useRef, useCallback } from 'react';

interface SliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  displayValue?: (value: number) => string;
  onMouseDown?: () => void;
  onTouchStart?: () => void;
  onMouseUp?: () => void;
  onTouchEnd?: () => void;
  onMouseLeave?: () => void;
}

export const Slider: React.FC<SliderProps> = ({ label, min, max, step, value, onChange, unit = '', displayValue, ...interactionProps }) => {
  const sliderRef = useRef<HTMLDivElement>(null);
  const progress = ((value - min) / (max - min)) * 100;
  
  const handleInteraction = useCallback((e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
      if (!sliderRef.current) return;
      const rect = sliderRef.current.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const rawValue = min + percent * (max - min);
      const steppedValue = Math.round(rawValue / step) * step;
      onChange(parseFloat(steppedValue.toFixed(5)));
  }, [min, max, step, onChange]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
      interactionProps.onMouseDown?.();
      handleInteraction(e);
      const onMouseMove = (moveEvent: MouseEvent) => handleInteraction(moveEvent as any);
      const onMouseUp = () => {
          interactionProps.onMouseUp?.();
          document.removeEventListener('mousemove', onMouseMove);
          document.removeEventListener('mouseup', onMouseUp);
      };
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
  };
  
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
      interactionProps.onTouchStart?.();
      handleInteraction(e);
      const onTouchMove = (moveEvent: TouchEvent) => handleInteraction(moveEvent as any);
      const onTouchEnd = () => {
          interactionProps.onTouchEnd?.();
          document.removeEventListener('touchmove', onTouchMove);
          document.removeEventListener('touchend', onTouchEnd);
      };
      document.addEventListener('touchmove', onTouchMove);
      document.addEventListener('touchend', onTouchEnd);
  };

  return (
    <div className="flex-1 min-w-[150px]" {...interactionProps}>
      <div className="flex justify-between items-baseline mb-1">
        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</label>
        <span className="text-sm font-bold text-[#FFED8A]">
            {displayValue ? displayValue(value) : `${value.toFixed(step < 1 ? 2 : 0)}${unit}`}
        </span>
      </div>
      <div
        ref={sliderRef}
        className="w-full h-5 cursor-pointer flex items-center"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <svg width="100%" height="100%" viewBox="0 0 200 20" preserveAspectRatio="none">
          <line x1="10" y1="10" x2="190" y2="10" stroke="#003358" strokeWidth="2" strokeLinecap="round" />
          <line x1="10" y1="10" x2={10 + (progress / 100) * 180} y2="10" stroke="#FFD700" strokeWidth="4" strokeLinecap="round" />
          {Array.from({length: 11}).map((_, i) => (
            <line key={i} x1={10 + i * 18} y1="6" x2={10 + i * 18} y2="14" stroke={i*10 <= progress ? "#FFD700" : "#003358"} strokeWidth="1" />
          ))}
          <circle cx={10 + (progress / 100) * 180} cy="10" r="6" fill="#FFED8A" stroke="#00223B" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
};