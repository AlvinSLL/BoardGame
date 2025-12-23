import React from 'react';

interface DiceProps {
  value: number;
  isRolling: boolean;
  onClick: () => void;
  disabled: boolean;
}

export const Dice: React.FC<DiceProps> = ({ value, isRolling, onClick, disabled }) => {
  const dots = {
    1: ['justify-center items-center'],
    2: ['justify-start items-start', 'justify-end items-end'],
    3: ['justify-start items-start', 'justify-center items-center', 'justify-end items-end'],
    4: ['justify-start items-start', 'justify-end items-start', 'justify-start items-end', 'justify-end items-end'],
    5: ['justify-start items-start', 'justify-end items-start', 'justify-center items-center', 'justify-start items-end', 'justify-end items-end'],
    6: ['justify-start items-start', 'justify-end items-start', 'justify-start items-center', 'justify-end items-center', 'justify-start items-end', 'justify-end items-end'],
  };

  const currentDots = dots[value as keyof typeof dots] || dots[1];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative w-24 h-24 bg-white rounded-xl shadow-[0_4px_0_#ccc] border-2 border-gray-200
        grid grid-cols-3 grid-rows-3 p-3 gap-1
        transform transition-all active:translate-y-1 active:shadow-none
        ${isRolling ? 'animate-shake' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-1 hover:shadow-[0_6px_0_#ccc] cursor-pointer'}
      `}
    >
      {/* Render dots based on value. This maps the 3x3 grid conceptually */}
      <div className="col-span-3 row-span-3 relative w-full h-full">
         {/* We use absolute positioning inside for standard dice layouts or flex tricks, 
             but grid is easier. Actually, let's just use specific absolute positions for the classic look. */}
         {getDotPositions(value).map((pos, idx) => (
           <span key={idx} className={`absolute w-3.5 h-3.5 bg-black rounded-full ${pos}`} />
         ))}
      </div>
    </button>
  );
};

// Helper to position dots absolutely for cleaner code than grid hacking
const getDotPositions = (val: number): string[] => {
  const tl = 'top-0 left-0';
  const tr = 'top-0 right-0';
  const ml = 'top-1/2 left-0 -translate-y-1/2';
  const mc = 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
  const mr = 'top-1/2 right-0 -translate-y-1/2';
  const bl = 'bottom-0 left-0';
  const br = 'bottom-0 right-0';

  switch (val) {
    case 1: return [mc];
    case 2: return [tl, br];
    case 3: return [tl, mc, br];
    case 4: return [tl, tr, bl, br];
    case 5: return [tl, tr, mc, bl, br];
    case 6: return [tl, tr, ml, mr, bl, br];
    default: return [mc];
  }
};
