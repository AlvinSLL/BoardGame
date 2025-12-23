import React, { useState, useEffect } from 'react';
import { GameSettings, Player, Tile, TileType } from '../types';
import { generateBoard } from '../utils';
import { TileComponent } from './TileComponent';
import { Dice } from './Dice';
import { soundManager } from '../audio';
import { Trophy, RotateCcw, Volume2, VolumeX, Menu, Map as MapIcon, X, CheckCircle, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GameScreenProps {
  settings: GameSettings;
  onRestart: () => void;
}

interface ChallengeModalState {
  isOpen: boolean;
  tile: Tile | null;
  playerId: number | null;
}

export const GameScreen: React.FC<GameScreenProps> = ({ settings, onRestart }) => {
  // --- State ---
  const [board] = useState<Tile[]>(() => generateBoard(settings.gridSize, settings.eventConfig));
  const [players, setPlayers] = useState<Player[]>(
    settings.teams.map(p => ({ ...p, prevPosition: 0 }))
  );
  const [currentTurn, setCurrentTurn] = useState<number>(0);
  const [diceValue, setDiceValue] = useState<number>(1);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [movingPlayerId, setMovingPlayerId] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showMobileStats, setShowMobileStats] = useState<boolean>(false);
  const [wrongFlash, setWrongFlash] = useState<boolean>(false);
  const [challenge, setChallenge] = useState<ChallengeModalState>({ isOpen: false, tile: null, playerId: null });

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    soundManager.setMuted(newMuted);
  };

  // --- Logic ---
  const handleRollDice = async () => {
    if (isRolling || movingPlayerId !== null || gameOver || challenge.isOpen) return;

    setIsRolling(true);
    const currentPlayer = players[currentTurn];
    
    let rolls = 0;
    const interval = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
      soundManager.play('roll');
      rolls++;
      if (rolls > 8) {
        clearInterval(interval);
        finalizeRoll(currentPlayer);
      }
    }, 100);
  };

  const finalizeRoll = (player: Player) => {
    const finalValue = Math.floor(Math.random() * 6) + 1;
    setDiceValue(finalValue);
    setIsRolling(false);
    soundManager.play('move');
    startPlayerMovement(player.id, finalValue);
  };

  const startPlayerMovement = async (playerId: number, steps: number) => {
    setPlayers(prev => prev.map(p => 
      p.id === playerId ? { ...p, prevPosition: p.position } : p
    ));
    const finalPos = await animateStepByStep(playerId, steps);
    await handleStomp(playerId, finalPos);
    checkTileEvent(playerId);
  };

  const handleStomp = async (attackerId: number, landPos: number) => {
    if (landPos === 0) return;
    const victims = players.filter(p => p.id !== attackerId && p.position === landPos && !p.isFinished);

    if (victims.length > 0) {
      soundManager.play('penalty');
      await new Promise(resolve => setTimeout(resolve, 400));
      setPlayers(prev => prev.map(p => {
        if (victims.some(v => v.id === p.id)) {
          return { ...p, position: Math.max(0, p.position - 1) };
        }
        return p;
      }));
      await new Promise(resolve => setTimeout(resolve, 400));
    }
  };

  const animateStepByStep = async (playerId: number, steps: number): Promise<number> => {
    setMovingPlayerId(playerId);
    const playerIndex = players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) { setMovingPlayerId(null); return 0; }

    let currentPos = players[playerIndex].position;
    const direction = steps > 0 ? 1 : -1;
    const totalSteps = Math.abs(steps);

    if (steps === 0) return currentPos;

    for (let i = 0; i < totalSteps; i++) {
      await new Promise(resolve => setTimeout(resolve, 300));
      currentPos += direction;
      if (currentPos < 0) currentPos = 0;
      if (currentPos >= settings.gridSize) currentPos = settings.gridSize - 1;

      setPlayers(prev => prev.map(p => p.id !== playerId ? p : { ...p, position: currentPos }));
      soundManager.play('move');

      if ((currentPos === 0 && direction < 0) || (currentPos === settings.gridSize - 1 && direction > 0)) break;
    }
    
    await new Promise(resolve => setTimeout(resolve, 100));
    return currentPos;
  };

  const checkTileEvent = (playerId: number) => {
    setPlayers(latestPlayers => {
      const player = latestPlayers.find(p => p.id === playerId);
      if (!player) return latestPlayers;
      const tile = board[player.position];

      if (tile.type === 'treasure') {
        setTimeout(() => {
          setGameOver(true);
          soundManager.play('win');
          confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 }, colors: ['#FFD700', '#FFA500', '#FF4500'] });
          setMovingPlayerId(null);
        }, 100);
        return latestPlayers;
      }

      setTimeout(() => {
        setChallenge({ isOpen: true, tile: tile, playerId: playerId });
        setMovingPlayerId(null);
      }, 300);

      return latestPlayers;
    });
  };

  const handleChallengeResponse = async (isCorrect: boolean) => {
    const { playerId, tile } = challenge;
    setChallenge({ isOpen: false, tile: null, playerId: null });

    if (playerId === null || !tile) return;
    const player = players.find(p => p.id === playerId);
    if (!player) return;

    if (isCorrect) {
      soundManager.play('success');
      if (['chest', 'bomb', 'advance_2', 'back_2'].includes(tile.type)) {
         setTimeout(() => applyEventEffect(playerId, tile.type), 500);
      } else {
        setMovingPlayerId(null);
        nextTurn();
      }
    } else {
      setWrongFlash(true);
      soundManager.play('penalty');
      setTimeout(() => setWrongFlash(false), 500);

      let stepsBack = 0;
      if (settings.penaltyMode === 'revert') {
         stepsBack = player.prevPosition - player.position;
      } else {
         stepsBack = player.position > 0 ? -1 : 0;
      }

      setTimeout(async () => {
         await animateStepByStep(playerId, stepsBack);
         setMovingPlayerId(null);
         nextTurn();
      }, 600);
    }
  };

  const applyEventEffect = async (playerId: number, type: TileType) => {
    switch (type) {
      case 'chest': soundManager.play('win'); break;
      case 'bomb': soundManager.play('penalty'); await animateStepByStep(playerId, -1); break;
      case 'advance_2': soundManager.play('success'); await animateStepByStep(playerId, 2); break;
      case 'back_2': soundManager.play('penalty'); await animateStepByStep(playerId, -2); break;
    }
    setMovingPlayerId(null);
    nextTurn();
  };

  const nextTurn = () => {
    if (gameOver) return;
    setCurrentTurn(prev => (prev + 1) % players.length);
  };

  const currentPlayer = players[currentTurn];
  const getModalPlayerName = () => {
    if (challenge.playerId === null) return "Player";
    const p = players.find(p => p.id === challenge.playerId);
    return p ? p.name : "Player";
  };

  // Helper to get neat grid classes based on map size
  const getGridClass = () => {
    const size = settings.gridSize;
    // Map Size 20: 4x5 (Mobile), 5x4 (Desktop) - Perfect Rectangle
    if (size === 20) return "grid-cols-4 md:grid-cols-5";
    // Map Size 30: 5x6 (Mobile), 6x5 (Desktop) - Perfect Rectangle
    if (size === 30) return "grid-cols-5 md:grid-cols-6";
    // Map Size 50: 5x10 (Mobile), 10x5 (Desktop) - Perfect Rectangle
    if (size === 50) return "grid-cols-5 md:grid-cols-10";
    
    // Fallback logic for other sizes if added later
    return "grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8";
  };

  return (
    <div className={`flex flex-col h-full w-full overflow-hidden relative font-sans transition-colors duration-300 ${wrongFlash ? 'bg-red-400' : ''}`}>
      
      {wrongFlash && <div className="absolute inset-0 z-[60] bg-red-500/30 animate-pulse pointer-events-none mix-blend-multiply" />}

      {/* --- TOP BAR --- */}
      <header className="bg-wood-texture text-wood-100 p-2 md:p-3 flex justify-between items-center shadow-lg z-30 shrink-0 border-b-4 border-wood-900 h-14 md:h-16">
        <h2 className="font-black text-base md:text-2xl flex items-center gap-2 drop-shadow-md tracking-wide">
          <MapIcon className="w-5 h-5 md:w-6 md:h-6 text-gold-400" />
          <span className="truncate">Treasure Adventure</span>
        </h2>
        <div className="flex items-center gap-2 md:gap-3">
           <button 
            onClick={toggleMute} 
            className="p-1.5 md:p-2 bg-wood-600 rounded-lg border-b-2 md:border-b-4 border-wood-900 active:border-b-0 active:translate-y-1 transition hover:bg-wood-500"
          >
            {isMuted ? <VolumeX className="w-4 h-4 md:w-5 md:h-5 text-red-300" /> : <Volume2 className="w-4 h-4 md:w-5 md:h-5" />}
          </button>
          <button 
            onClick={onRestart} 
            className="p-1.5 md:p-2 bg-red-600 rounded-lg border-b-2 md:border-b-4 border-red-900 active:border-b-0 active:translate-y-1 transition hover:bg-red-500 text-white" 
          >
            <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          {/* Status Toggle for Desktop/Tablet mainly, on mobile stats are hidden by default */}
          <button 
            className="lg:hidden p-1.5 md:p-2 bg-wood-600 rounded-lg border-b-2 md:border-b-4 border-wood-900"
            onClick={() => setShowMobileStats(!showMobileStats)}
          >
            <Menu className="w-4 h-4 md:w-6 md:h-6" />
          </button>
        </div>
      </header>

      {/* --- MAIN LAYOUT --- */}
      <div className="flex flex-1 overflow-hidden flex-col lg:flex-row relative">
        
        {/* --- LEFT: GAME BOARD (Adaptive) --- */}
        <div className="flex-1 bg-blue-400/30 relative overflow-y-auto custom-scrollbar p-2 lg:p-6 shadow-inner flex flex-col">
          <div className={`
            grid 
            ${getGridClass()}
            gap-3 md:gap-4 lg:gap-5 
            pb-10
            w-full
            my-auto
          `}>
            {board.map((tile) => (
              <TileComponent 
                key={tile.id} 
                tile={tile} 
                playersOnTile={players.filter(p => p.position === tile.id - 1)}
              />
            ))}
          </div>
        </div>

        {/* --- RIGHT: CONTROL PANEL (Sidebar on Desktop, Bottom/Modal on Mobile) --- */}
        <div className={`
          flex flex-col 
          lg:w-[clamp(280px,25vw,360px)] lg:border-l-8 lg:border-wood-600 lg:bg-wood-100 lg:relative lg:z-auto
          z-40
          bg-wood-100
        `}>
          
          {/* Team Status - Hidden on Mobile unless toggled, Always visible on Desktop */}
          <div className={`
            flex-1 overflow-y-auto bg-wood-200 lg:bg-transparent
            ${showMobileStats ? 'fixed inset-0 top-14 z-50 p-4 animate-in fade-in slide-in-from-right' : 'hidden lg:block lg:p-4'}
          `}>
             {showMobileStats && (
               <div className="flex justify-between items-center mb-4 lg:hidden">
                 <h3 className="text-xl font-black text-wood-900">Team Status</h3>
                 <button onClick={() => setShowMobileStats(false)} className="p-2 bg-red-500 text-white rounded-full"><X /></button>
               </div>
             )}
             
             <h3 className="hidden lg:flex text-sm font-black text-wood-900 uppercase tracking-widest mb-3 items-center gap-2 shrink-0">
               <Trophy className="w-4 h-4" /> Captain's Log
             </h3>

             <div className="space-y-2 lg:space-y-3">
              {players.map((p, idx) => (
                <div 
                  key={p.id} 
                  className={`
                    flex items-center justify-between p-2 lg:p-3 rounded-xl border-b-4 transition-all
                    ${currentTurn === idx 
                      ? 'bg-white border-amber-400 shadow-md ring-2 ring-amber-200' 
                      : 'bg-wood-100/80 border-wood-300'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl lg:text-3xl">{p.emoji}</span>
                    <div>
                      <div className="font-bold text-sm lg:text-base leading-tight text-wood-900">{p.name}</div>
                      <div className="text-xs font-bold text-wood-600">Tile {p.position + 1}</div>
                    </div>
                  </div>
                  {currentTurn === idx && !gameOver && (
                    <div className="w-2 h-2 lg:w-3 lg:h-3 rounded-full bg-green-500 animate-pulse"></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Controls - Fixed at bottom on Mobile, Bottom of Sidebar on Desktop */}
          <div className="p-3 lg:p-5 bg-wood-200 border-t-4 border-wood-400 shrink-0 shadow-[0_-4px_10px_rgba(0,0,0,0.1)] z-40">
            {gameOver ? (
              <button 
                onClick={onRestart}
                className="w-full bg-gradient-to-r from-wood-800 to-wood-900 text-white px-6 py-4 rounded-xl font-black text-xl shadow-cartoon active:translate-y-1 transition"
              >
                Play Again 🔄
              </button>
            ) : (
              <div className="flex flex-col gap-2 lg:gap-4">
                <div className="flex items-center justify-between px-2 bg-white/50 rounded-lg p-1">
                  <span className="text-xs font-bold text-wood-600 uppercase">Current Turn</span>
                  <span className={`text-sm lg:text-lg font-black ${currentPlayer.color.replace('bg-', 'text-')}`}>
                    {currentPlayer.name}
                  </span>
                </div>

                <div className="flex items-center gap-2 lg:gap-4 w-full">
                  <div className="shrink-0 transform scale-75 lg:scale-100 origin-left">
                     <Dice 
                      value={diceValue} 
                      isRolling={isRolling} 
                      onClick={handleRollDice} 
                      disabled={isRolling || movingPlayerId !== null || challenge.isOpen}
                    />
                  </div>
                  
                  <button 
                    onClick={handleRollDice}
                    disabled={isRolling || movingPlayerId !== null || challenge.isOpen}
                    className="
                      flex-1 h-16 lg:h-24 
                      bg-amber-500 text-white 
                      rounded-xl lg:rounded-2xl
                      font-black text-xl lg:text-2xl tracking-widest 
                      border-b-[6px] lg:border-b-8 border-amber-700
                      shadow-xl
                      active:border-b-0 active:translate-y-2
                      hover:brightness-110 
                      disabled:opacity-50 disabled:cursor-not-allowed disabled:border-b-4
                      transition-all
                      flex flex-col items-center justify-center
                    "
                  >
                    {movingPlayerId !== null ? (
                      <span className="text-sm animate-pulse">MOVING...</span>
                    ) : (
                      <>
                        ROLL
                        {isRolling && <span className="text-[10px] lg:text-xs font-normal opacity-90 animate-pulse tracking-normal">Rolling...</span>}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- CHALLENGE MODAL (Fixed Overlay) --- */}
      {challenge.isOpen && challenge.tile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-wood-100 rounded-3xl border-8 border-wood-600 max-w-md w-full shadow-2xl overflow-hidden transform animate-pop">
            <div className="bg-wood-800 p-4 text-center border-b-4 border-wood-900">
              <h2 className="text-xl md:text-2xl font-black text-amber-400 uppercase tracking-widest drop-shadow-md">
                Teacher Confirmation
              </h2>
            </div>
            <div className="p-6 text-center space-y-6">
              
              <div className="bg-white/50 p-4 rounded-xl border-2 border-wood-300">
                <p className="text-gray-600 text-sm mb-2 font-bold uppercase">Question</p>
                <p className="text-lg md:text-xl font-bold text-wood-900 leading-tight">
                  Did <span className="text-blue-600 font-black">{getModalPlayerName()}</span> answer correctly?
                </p>
              </div>

               <div className="text-base md:text-lg font-bold text-wood-900">
                Landed on: <span className="text-purple-700 uppercase">{challenge.tile.description || challenge.tile.type}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleChallengeResponse(false)}
                  className="
                    flex flex-col items-center justify-center p-3 md:p-4 rounded-xl
                    bg-red-100 border-4 border-red-400 text-red-800
                    hover:bg-red-200 active:scale-95 transition
                  "
                >
                  <XCircle className="w-8 h-8 md:w-10 md:h-10 mb-2" />
                  <span className="font-black text-base md:text-lg">WRONG</span>
                  <span className="text-[10px] md:text-xs font-bold opacity-70">
                    ({settings.penaltyMode === 'revert' ? 'Revert Move' : 'Back 1'})
                  </span>
                </button>

                <button
                  onClick={() => handleChallengeResponse(true)}
                  className="
                    flex flex-col items-center justify-center p-3 md:p-4 rounded-xl
                    bg-green-100 border-4 border-green-500 text-green-800
                    hover:bg-green-200 active:scale-95 transition
                  "
                >
                  <CheckCircle className="w-8 h-8 md:w-10 md:h-10 mb-2" />
                  <span className="font-black text-base md:text-lg">CORRECT</span>
                  <span className="text-[10px] md:text-xs font-bold opacity-70">(Confirm Move)</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};