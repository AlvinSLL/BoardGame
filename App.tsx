import React, { useState } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { GameScreen } from './components/GameScreen';
import { GameSettings } from './types';

const App: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [gameSettings, setGameSettings] = useState<GameSettings | null>(null);

  const handleStartGame = (settings: GameSettings) => {
    setGameSettings(settings);
    setIsPlaying(true);
  };

  const handleRestart = () => {
    setIsPlaying(false);
    setGameSettings(null);
  };

  return (
    <div className="w-full h-full font-sans text-gray-800">
      {!isPlaying || !gameSettings ? (
        <SetupScreen onStartGame={handleStartGame} />
      ) : (
        <GameScreen settings={gameSettings} onRestart={handleRestart} />
      )}
    </div>
  );
};

export default App;
