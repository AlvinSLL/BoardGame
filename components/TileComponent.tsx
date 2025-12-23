import React from 'react';
import { Tile, Player } from '../types';
import { Anchor, Trophy, Gift, Bomb, ChevronsRight, ChevronsLeft } from 'lucide-react';

interface TileProps {
  tile: Tile;
  playersOnTile: Player[];
}

export const TileComponent: React.FC<TileProps> = ({ tile, playersOnTile }) => {
  
  // Define Island Styles based on Type
  const getVisuals = () => {
    switch (tile.type) {
      case 'start': 
        return {
          bg: 'bg-blue-100',
          border: 'border-blue-400',
          icon: <Anchor className="w-6 h-6 md:w-8 md:h-8 text-blue-600 drop-shadow-sm" />,
        };
      case 'treasure': // The Finish Line
        return {
          bg: 'bg-gradient-to-b from-yellow-200 to-yellow-400',
          border: 'border-yellow-600',
          icon: <Trophy className="w-8 h-8 md:w-10 md:h-10 text-yellow-800 drop-shadow-md animate-bounce-small" />,
        };
      case 'chest': // Bonus Event
        return {
          bg: 'bg-gold-400',
          border: 'border-yellow-700',
          icon: <Gift className="w-6 h-6 md:w-8 md:h-8 text-yellow-900 drop-shadow-sm animate-pulse" />,
        };
      case 'bomb': // Penalty Event
        return {
          bg: 'bg-gray-800',
          border: 'border-black',
          icon: <Bomb className="w-6 h-6 md:w-8 md:h-8 text-red-500 drop-shadow-sm animate-shake" />,
        };
      case 'advance_2': 
        return {
          bg: 'bg-green-200',
          border: 'border-green-600',
          icon: (
            <div className="flex flex-col items-center">
              <ChevronsRight className="w-6 h-6 md:w-8 md:h-8 text-green-700 drop-shadow-sm" />
              <span className="font-black text-[10px] md:text-xs text-green-800 bg-green-300/80 px-1 rounded -mt-1">+2</span>
            </div>
          ),
        };
      case 'back_2': 
        return {
          bg: 'bg-red-200',
          border: 'border-red-600',
          icon: (
             <div className="flex flex-col items-center">
               <ChevronsLeft className="w-6 h-6 md:w-8 md:h-8 text-red-700 drop-shadow-sm" />
               <span className="font-black text-[10px] md:text-xs text-red-800 bg-red-300/80 px-1 rounded -mt-1">-2</span>
            </div>
          ),
        };
      default: // Normal
        return {
          bg: 'bg-[#f4e4bc]', // Sand color
          border: 'border-[#d4a373]',
          icon: null,
        };
    }
  };

  const v = getVisuals();

  return (
    <div 
      className={`
        aspect-square w-full
        relative 
        flex flex-col items-center justify-center 
        rounded-xl md:rounded-2xl
        transition-all duration-300 transform
        ${v.bg} ${v.border} border-opacity-80
        border-b-[4px] border-r-2 border-l-2 border-t-2
        shadow-cartoon
        hover:-translate-y-1 hover:brightness-110
      `}
    >
      {/* Tile ID Bubble */}
      <span 
        className="absolute top-1 left-1 md:top-2 md:left-2 bg-white/70 rounded-full px-1.5 py-0.5 text-[10px] md:text-xs font-black text-wood-800 z-0 leading-none"
      >
        {tile.id}
      </span>

      {/* Center Icon */}
      <div className="z-0 pointer-events-none opacity-90">
        {v.icon}
      </div>

      {/* Players Grid - Staggered */}
      {playersOnTile.length > 0 && (
        <div className="absolute inset-0 z-10 p-2 flex items-center justify-center">
          <div className={`grid gap-1 w-full h-full items-center justify-items-center ${
             playersOnTile.length === 1 ? 'place-content-center' :
             playersOnTile.length <= 4 ? 'grid-cols-2 grid-rows-2' : 
             'grid-cols-3 grid-rows-2'
          }`}>
            {playersOnTile.map(p => (
              <div 
                key={p.id}
                className={`
                  relative flex items-center justify-center
                  rounded-full 
                  bg-white 
                  shadow-md
                  transform transition-all
                  animate-jump
                  z-20
                  w-6 h-6 md:w-8 md:h-8 text-xs md:text-sm
                  border-2
                `}
                style={{
                  borderColor: p.color.replace('bg-', '') === 'red-500' ? '#ef4444' : 
                               p.color.replace('bg-', '') === 'blue-500' ? '#3b82f6' : 
                               p.color.replace('bg-', '') === 'green-500' ? '#22c55e' : 
                               p.color.replace('bg-', '') === 'purple-500' ? '#a855f7' : '#f97316'
                }}
                title={p.name}
              >
                {p.emoji}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};