import React, { useEffect, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isPointer, setIsPointer] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) {
      setIsMobile(true);
      return;
    }

    const onMouseMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      if (target) {
        const isClickable = !!target.closest('button, a, input, textarea, [role="button"], .interactive-hotspot');
        setIsPointer(isClickable);
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  if (isMobile) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div
        className={`fixed rounded-full transition-transform duration-75 ease-out -translate-x-1/2 -translate-y-1/2 flex items-center justify-center ${
          isPointer
            ? 'w-7 h-7 bg-rose-400/20 border border-rose-400/60 backdrop-blur-xs scale-115'
            : 'w-4 h-4 bg-cozy-caramel/20 border border-cozy-caramel/50'
        }`}
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
        }}
      >
        <span className="w-1 h-1 rounded-full bg-chocolate-800/70" />
      </div>
    </div>
  );
};
