import React, { useState } from 'react';
import { VISUAL_ASSETS } from '../data/visualAssets';

export const LaundryCanvasBackground: React.FC = () => {
  const [backdropError, setBackdropError] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-sky-50"
    >
      {!backdropError && (
        <img
          src={VISUAL_ASSETS.laundryBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setBackdropError(true)}
          className="w-full h-full object-cover opacity-30 scale-[1.02]"
        />
      )}

      {/* Airy laundry-fresh light blue & pure white scrim ensuring WCAG AA readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(240, 249, 255, 0.82) 0%, rgba(255, 255, 255, 0.78) 45%, rgba(224, 242, 254, 0.86) 100%)',
        }}
      />

      {/* Subtle sunlit soap-bubble & linen-wave geometric highlights */}
      <svg
        className="absolute -top-24 -right-24 w-[480px] h-[480px] text-sky-200/55"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="240" cy="140" r="110" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="240" cy="140" r="78" fill="rgba(255,255,255,0.45)" stroke="currentColor" strokeWidth="1" />
        <circle cx="120" cy="240" r="46" fill="rgba(224,242,254,0.45)" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="315" cy="275" r="28" fill="rgba(255,255,255,0.5)" stroke="currentColor" strokeWidth="1" />
      </svg>

      <svg
        className="absolute -bottom-24 -left-24 w-[440px] h-[440px] text-sky-200/50"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="150" cy="250" r="120" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="150" cy="250" r="84" fill="rgba(255,255,255,0.42)" stroke="currentColor" strokeWidth="1" />
        <circle cx="290" cy="180" r="38" fill="rgba(224,242,254,0.45)" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  );
};
