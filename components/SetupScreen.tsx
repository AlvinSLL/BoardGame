import React, { useState, useEffect } from 'react';
import { GameSettings, Player, EMOJI_OPTIONS, TEAM_COLORS, EventConfig, PenaltyMode } from '../types';
import { Settings, Users, Grid3X3, ArrowRight, Anchor, Gift, Bomb, ChevronsRight, ChevronsLeft, AlertTriangle, AlertOctagon, X, Save } from 'lucide-react';

interface SetupScreenProps {
  onStartGame: (settings: GameSettings) => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onStartGame }) => {
  const [gridSize, setGridSize] = useState<number>(30);
  const [teamCount, setTeamCount] = useState<number>(2);
  const [teams, setTeams] = useState<Player[]>([
    { id: 0, name: 'Team Alpha', emoji: '🦁', position: 0, color: TEAM_COLORS[0], isFinished: false, prevPosition: 0 },
    { id: 1, name: 'Team Beta', emoji: '🐯', position: 0, color: TEAM_COLORS[1], isFinished: false, prevPosition: 0 },
  ]);
  
  // Event Counts State
  const [eventConfig, setEventConfig] = useState<EventConfig>({
    bomb: 3,
    chest: 3,
    advance: 2,
    back: 2,
  });

  const [penaltyMode, setPenaltyMode] = useState<PenaltyMode>('revert');
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);

  // Calculate Max Events (Grid Size - Start - Finish)
  const maxEvents = gridSize - 2;
  const currentTotalEvents = eventConfig.bomb + eventConfig.chest + eventConfig.advance + eventConfig.back;
  const isOverLimit = currentTotalEvents > maxEvents;

  // Clamp events if grid size decreases
  useEffect(() => {
    if (currentTotalEvents > maxEvents) {
      setEventConfig({
        bomb: Math.floor(maxEvents * 0.1) || 1,
        chest: Math.floor(maxEvents * 0.15) || 1,
        advance: Math.floor(maxEvents * 0.05) || 1,
        back: Math.floor(maxEvents * 0.05) || 1,
      });
    }
  }, [gridSize]);

  const handleTeamCountChange = (count: number) => {
    setTeamCount(count);
    const newTeams = [...teams];
    if (count > newTeams.length) {
      for (let i = newTeams.length; i < count; i++) {
        newTeams.push({
          id: i,
          name: `Team ${String.fromCharCode(65 + i)}`, 
          emoji: EMOJI_OPTIONS[i % EMOJI_OPTIONS.length],
          position: 0,
          prevPosition: 0,
          color: TEAM_COLORS[i % TEAM_COLORS.length],
          isFinished: false,
        });
      }
    } else {
      newTeams.splice(count);
    }
    setTeams(newTeams);
  };

  const updateTeam = (id: number, field: keyof Player, value: string) => {
    setTeams(teams.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const updateEventCount = (key: keyof EventConfig, delta: number) => {
    setEventConfig(prev => {
      const newValue = Math.max(0, prev[key] + delta);
      return { ...prev, [key]: newValue };
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 font-sans">
      <div className="bg-wood-100 rounded-[2rem] shadow-2xl border-4 md:border-[10px] border-wood-600 w-[95%] max-w-6xl h-[92vh] overflow-hidden relative flex flex-col">
        
        {/* Decorative bolts */}
        <div className="absolute top-3 left-3 w-4 h-4 rounded-full bg-wood-400 border-2 border-wood-800 pointer-events-none"></div>
        <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-wood-400 border-2 border-wood-800 pointer-events-none"></div>
        <div className="absolute bottom-3 left-3 w-4 h-4 rounded-full bg-wood-400 border-2 border-wood-800 pointer-events-none"></div>
        <div className="absolute bottom-3 right-3 w-4 h-4 rounded-full bg-wood-400 border-2 border-wood-800 pointer-events-none"></div>

        {/* Header */}
        <div className="bg-wood-800 p-5 md:p-6 text-center border-b-[6px] border-wood-900 shrink-0">
          <h1 className="text-3xl md:text-5xl font-black text-amber-400 flex items-center justify-center gap-4 drop-shadow-lg tracking-wide uppercase">
            <Anchor className="w-8 h-8 md:w-12 md:h-12" />
            Game Setup
          </h1>
        </div>

        <div className="p-6 md:p-8 space-y-6 flex-1 overflow-y-auto custom-scrollbar flex flex-col justify-between">
          
          <div className="space-y-6">
            {/* Top Row: Map Size & Teams side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              
              {/* Grid Size Selection */}
              <div className="bg-wood-200/40 p-5 rounded-3xl border-2 border-wood-300 shadow-inner">
                <label className="block text-xl md:text-2xl font-black text-wood-900 mb-4 flex items-center gap-3">
                  <Grid3X3 className="w-8 h-8 text-wood-800" /> Map Size
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {[20, 30, 50].map(size => (
                    <button
                      key={size}
                      onClick={() => setGridSize(size)}
                      className={`
                        py-5 rounded-2xl border-b-[6px] font-black text-2xl md:text-3xl transition-all
                        ${gridSize === size
                          ? 'bg-amber-400 border-amber-700 text-wood-900 shadow-md transform scale-105'
                          : 'bg-white border-gray-300 text-gray-400 hover:bg-gray-50'
                        }
                      `}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Team Count Selection */}
              <div className="bg-wood-200/40 p-5 rounded-3xl border-2 border-wood-300 shadow-inner">
                <label className="block text-xl md:text-2xl font-black text-wood-900 mb-4 flex items-center gap-3">
                  <Users className="w-8 h-8 text-wood-800" /> Teams
                </label>
                <div className="flex gap-4">
                  {[2, 3, 4, 5].map(count => (
                    <button
                      key={count}
                      onClick={() => handleTeamCountChange(count)}
                      className={`
                        flex-1 py-5 rounded-2xl border-b-[6px] font-black text-2xl md:text-3xl transition-all
                        ${teamCount === count
                          ? 'bg-amber-400 border-amber-700 text-wood-900 shadow-md transform scale-105'
                          : 'bg-white border-gray-300 text-gray-400 hover:bg-gray-50'
                        }
                      `}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Team Customization */}
            <div className="bg-wood-200/50 p-5 rounded-3xl border-2 border-wood-300 shadow-inner">
              <label className="block text-xl md:text-2xl font-black text-wood-900 mb-4">Captain's Log</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {teams.map((team) => (
                  <div key={team.id} className="flex items-center gap-3 bg-white p-3 rounded-2xl border-b-4 border-gray-200 shadow-sm transition-transform hover:scale-[1.01]">
                    
                    {/* Emoji Selector */}
                    <select
                      className="text-4xl p-1 bg-transparent rounded-lg cursor-pointer hover:bg-gray-100 transition appearance-none focus:ring-4 ring-amber-200 shrink-0"
                      value={team.emoji}
                      onChange={(e) => updateTeam(team.id, 'emoji', e.target.value)}
                    >
                      {EMOJI_OPTIONS.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>

                    {/* Combined Name Input & Color Wrapper */}
                    <div className="flex-1 flex items-center bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-2 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-200 transition-all">
                        <input
                          type="text"
                          className="flex-1 min-w-0 bg-transparent border-none p-0 text-xl md:text-2xl font-bold text-wood-900 focus:ring-0 placeholder-gray-400"
                          value={team.name}
                          onChange={(e) => updateTeam(team.id, 'name', e.target.value)}
                          maxLength={12}
                          placeholder="Team Name"
                        />
                        <div className={`w-8 h-8 md:w-9 md:h-9 rounded-full ${team.color} border-4 border-white ring-1 ring-gray-200 shrink-0 ml-3 shadow-sm`} title="Team Color"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-5 pt-4">
             {/* Customize Events Button */}
            <button
              onClick={() => setShowSettingsModal(true)}
              className="flex-1 py-6 bg-wood-200 text-wood-900 rounded-3xl font-black text-xl border-b-8 border-wood-400 hover:bg-wood-300 hover:border-wood-500 active:border-b-0 active:translate-y-2 flex items-center justify-center gap-3 transition-all"
            >
               <Settings className="w-8 h-8" /> Rules & Events
            </button>

            {/* Start Button */}
            <button
              onClick={() => onStartGame({ gridSize, teamCount, teams, eventConfig, penaltyMode })}
              disabled={isOverLimit}
              className={`
                flex-[2] py-6 rounded-3xl 
                text-3xl font-black uppercase tracking-wider
                shadow-xl
                flex items-center justify-center gap-4
                transition-all
                ${isOverLimit 
                  ? 'bg-gray-400 text-gray-200 border-b-8 border-gray-500 cursor-not-allowed opacity-70'
                  : 'bg-green-500 text-white border-b-8 border-green-700 active:border-b-0 active:translate-y-2 hover:bg-green-400 hover:brightness-110'
                }
              `}
            >
              Start Game <ArrowRight strokeWidth={5} className="w-8 h-8" />
            </button>
          </div>

        </div>
      </div>

      {/* Customize Events Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-wood-100 rounded-[2.5rem] border-8 border-wood-600 max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-pop">
            <div className="bg-wood-800 p-6 flex justify-between items-center border-b-4 border-wood-900 shrink-0">
               <h2 className="text-3xl font-black text-amber-400 flex items-center gap-3">
                 <Settings className="w-8 h-8" /> Game Rules
               </h2>
               <button onClick={() => setShowSettingsModal(false)} className="text-white hover:bg-wood-700 p-2 rounded-full transition-colors">
                 <X className="w-8 h-8" />
               </button>
            </div>
            
            <div className="p-8 overflow-y-auto custom-scrollbar space-y-8">
              
              {/* Event Configuration */}
              <div className="space-y-4">
                <label className="block text-2xl font-black text-wood-900 flex items-center justify-between">
                  <span>Event Tiles Count</span>
                  <span className={`text-lg px-3 py-1 rounded-lg ${isOverLimit ? 'text-red-600 bg-red-100 animate-pulse' : 'text-wood-800 bg-wood-200'}`}>
                    Used: {currentTotalEvents} / {maxEvents}
                  </span>
                </label>
                
                <div className="grid grid-cols-1 gap-4">
                  {/* Event Counters */}
                  <div className="flex items-center justify-between bg-white p-4 rounded-2xl border-b-4 border-gray-200">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-yellow-100 rounded-xl"><Gift className="w-8 h-8 text-yellow-600" /></div>
                      <span className="font-bold text-xl text-gray-700">Rewards (Chest)</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button onClick={() => updateEventCount('chest', -1)} className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-gray-300 font-black text-2xl hover:bg-gray-200 text-gray-600">-</button>
                      <span className="font-black w-8 text-center text-2xl">{eventConfig.chest}</span>
                      <button onClick={() => updateEventCount('chest', 1)} className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-gray-300 font-black text-2xl hover:bg-gray-200 text-gray-600">+</button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-white p-4 rounded-2xl border-b-4 border-gray-200">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-red-100 rounded-xl"><Bomb className="w-8 h-8 text-red-600" /></div>
                      <span className="font-bold text-xl text-gray-700">Bombs</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button onClick={() => updateEventCount('bomb', -1)} className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-gray-300 font-black text-2xl hover:bg-gray-200 text-gray-600">-</button>
                      <span className="font-black w-8 text-center text-2xl">{eventConfig.bomb}</span>
                      <button onClick={() => updateEventCount('bomb', 1)} className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-gray-300 font-black text-2xl hover:bg-gray-200 text-gray-600">+</button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-white p-4 rounded-2xl border-b-4 border-gray-200">
                    <div className="flex items-center gap-4">
                       <div className="p-2 bg-green-100 rounded-xl"><ChevronsRight className="w-8 h-8 text-green-600" /></div>
                      <span className="font-bold text-xl text-gray-700">Forward (+2)</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button onClick={() => updateEventCount('advance', -1)} className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-gray-300 font-black text-2xl hover:bg-gray-200 text-gray-600">-</button>
                      <span className="font-black w-8 text-center text-2xl">{eventConfig.advance}</span>
                      <button onClick={() => updateEventCount('advance', 1)} className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-gray-300 font-black text-2xl hover:bg-gray-200 text-gray-600">+</button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-white p-4 rounded-2xl border-b-4 border-gray-200">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-red-100 rounded-xl"><ChevronsLeft className="w-8 h-8 text-red-500" /></div>
                      <span className="font-bold text-xl text-gray-700">Back (-2)</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button onClick={() => updateEventCount('back', -1)} className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-gray-300 font-black text-2xl hover:bg-gray-200 text-gray-600">-</button>
                      <span className="font-black w-8 text-center text-2xl">{eventConfig.back}</span>
                      <button onClick={() => updateEventCount('back', 1)} className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-gray-300 font-black text-2xl hover:bg-gray-200 text-gray-600">+</button>
                    </div>
                  </div>
                </div>
                
                {isOverLimit && (
                  <div className="mt-3 text-red-600 text-lg font-bold flex items-center gap-2 bg-red-100 p-3 rounded-xl border border-red-300">
                    <AlertTriangle className="w-6 h-6" />
                    Too many events! Max is {maxEvents}.
                  </div>
                )}
              </div>

              {/* Penalty Mode Selection */}
              <div className="bg-red-50 p-6 rounded-3xl border-2 border-red-200">
                <label className="block text-2xl font-black text-red-900 mb-4 flex items-center gap-3">
                  <AlertOctagon className="w-8 h-8 text-red-600" /> Wrong Answer Penalty
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={() => setPenaltyMode('back_1')}
                    className={`
                      p-5 rounded-2xl border-4 text-left transition-all
                      ${penaltyMode === 'back_1' 
                        ? 'bg-red-100 border-red-500 ring-2 ring-red-200 text-red-900' 
                        : 'bg-white border-transparent text-gray-500 hover:bg-gray-50'}
                    `}
                  >
                    <div className="font-black text-xl">A. Move Back 1</div>
                    <div className="text-base font-medium opacity-80 mt-1">Simple step back.</div>
                  </button>
                  
                  <button
                    onClick={() => setPenaltyMode('revert')}
                    className={`
                      p-5 rounded-2xl border-4 text-left transition-all
                      ${penaltyMode === 'revert' 
                        ? 'bg-red-100 border-red-500 ring-2 ring-red-200 text-red-900' 
                        : 'bg-white border-transparent text-gray-500 hover:bg-gray-50'}
                    `}
                  >
                    <div className="font-black text-xl">B. Revert Move</div>
                    <div className="text-base font-medium opacity-80 mt-1">Undo the entire turn.</div>
                  </button>
                </div>
              </div>

            </div>

            <div className="p-6 bg-wood-200 border-t-4 border-wood-400 shrink-0">
               <button 
                onClick={() => setShowSettingsModal(false)}
                className="w-full bg-wood-800 text-white py-4 rounded-2xl font-black text-xl flex items-center justify-center gap-3 hover:bg-wood-700 transition shadow-lg active:scale-[0.98]"
               >
                 <Save className="w-6 h-6" /> Save & Close
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};