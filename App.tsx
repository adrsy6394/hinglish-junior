import React, { useState, useEffect } from 'react';
import AITutor from './components/AITutor';
import StarDisplay from './components/StarDisplay';
import { GameMode } from './types';
import AlphabetGame from './components/AlphabetGame';
import WordMatchGame from './components/WordMatchGame';
import FillBlanksGame from './components/FillBlanksGame';
import QuizGame from './components/QuizGame';
import StoryGame from './components/StoryGame';
import { Play, BookOpen, Puzzle, HelpCircle, GraduationCap, BookHeart } from 'lucide-react';
import { initAudio, playSound } from './services/ttsService';

function App() {
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.MENU);
  const [stars, setStars] = useState(0);
  const [tutorMessage, setTutorMessage] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioInitialized, setAudioInitialized] = useState(false);

  // This function is now Async. It resolves when the audio finishes.
  const handleTutorSpeak = async (msg: string) => {
    setTutorMessage(msg);
    setIsSpeaking(true); // Start animation
    await playSound(msg, true); // Wait for audio to finish
    setIsSpeaking(false); // Stop animation
  };

  const handleAddStar = () => {
    setStars(s => s + 1);
  };

  const handleStart = () => {
    initAudio();
    setAudioInitialized(true);
    // Fire and forget for the intro
    handleTutorSpeak("Hello! Welcome to Hinglish Junior. Choose a game to start!");
  };

  useEffect(() => {
    // Initial welcome handled by start button
  }, []);

  const renderGame = () => {
    switch (gameMode) {
      case GameMode.ALPHABET:
        return <AlphabetGame onTutorSpeak={handleTutorSpeak} onBack={() => setGameMode(GameMode.MENU)} />;
      case GameMode.MATCHING:
        return <WordMatchGame onTutorSpeak={handleTutorSpeak} onAddStar={handleAddStar} onBack={() => setGameMode(GameMode.MENU)} />;
      case GameMode.FILL_BLANKS:
        return <FillBlanksGame onTutorSpeak={handleTutorSpeak} onAddStar={handleAddStar} onBack={() => setGameMode(GameMode.MENU)} />;
      case GameMode.QUIZ:
        return <QuizGame onTutorSpeak={handleTutorSpeak} onAddStar={handleAddStar} onBack={() => setGameMode(GameMode.MENU)} />;
      case GameMode.STORY:
        return <StoryGame onTutorSpeak={handleTutorSpeak} onBack={() => setGameMode(GameMode.MENU)} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full p-6 space-y-6 animate-fade-in">
             <h1 className="text-4xl sm:text-5xl font-black text-center text-blue-600 drop-shadow-sm font-comic tracking-wide wiggle">
              Hinglish Junior
            </h1>
            <p className="text-gray-500 font-bold text-lg">Fun English for Kids!</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md pb-20 overflow-y-auto">
              <MenuButton 
                title="ABC Learning" 
                icon={<BookOpen className="w-8 h-8" />} 
                color="bg-green-400" 
                onClick={() => { setGameMode(GameMode.ALPHABET); handleTutorSpeak("Chalo ABC seekhte hain!"); }} 
              />
              <MenuButton 
                title="Word Match" 
                icon={<Puzzle className="w-8 h-8" />} 
                color="bg-orange-400" 
                onClick={() => { setGameMode(GameMode.MATCHING); handleTutorSpeak("Let's play matching game!"); }} 
              />
              <MenuButton 
                title="Stories" 
                icon={<BookHeart className="w-8 h-8" />} 
                color="bg-pink-500" 
                onClick={() => { setGameMode(GameMode.STORY); handleTutorSpeak("Kahani sunte hain!"); }} 
              />
              <MenuButton 
                title="Spelling" 
                icon={<GraduationCap className="w-8 h-8" />} 
                color="bg-purple-400" 
                onClick={() => { setGameMode(GameMode.FILL_BLANKS); handleTutorSpeak("Can you spell the words?"); }} 
              />
               <MenuButton 
                title="Fun Quiz" 
                icon={<HelpCircle className="w-8 h-8" />} 
                color="bg-sky-400" 
                onClick={() => { setGameMode(GameMode.QUIZ); handleTutorSpeak("Quiz time! Are you ready?"); }} 
              />
            </div>
          </div>
        );
    }
  };

  if (!audioInitialized) {
    return (
      <div className="h-screen w-screen bg-yellow-300 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl flex flex-col items-center space-y-6 max-w-sm w-full text-center">
          <div className="text-6xl animate-bounce">🦁</div>
          <h1 className="text-3xl font-bold text-blue-600">Hinglish Junior</h1>
          <p className="text-gray-600">Tap Start to enable AI Tutor Voice</p>
          <button 
            onClick={handleStart}
            className="w-full py-4 bg-blue-500 text-white rounded-full font-bold text-xl shadow-lg active:scale-95 transition-transform flex items-center justify-center"
          >
            <Play className="mr-2 fill-current" /> START
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#fdf6e3] relative font-comic">
      <StarDisplay count={stars} />
      
      <main className="h-full w-full max-w-3xl mx-auto pt-16">
        {renderGame()}
      </main>

      {/* Visual only now */}
      <AITutor message={tutorMessage} isSpeaking={isSpeaking} />
    </div>
  );
}

const MenuButton: React.FC<{ title: string; icon: React.ReactNode; color: string; onClick: () => void }> = ({ title, icon, color, onClick }) => (
  <button 
    onClick={onClick}
    className={`${color} w-full p-6 rounded-3xl shadow-lg hover:brightness-110 active:scale-95 transition-all text-white flex flex-col items-center justify-center border-b-4 border-black/10`}
  >
    <div className="bg-white/20 p-3 rounded-full mb-2">
      {icon}
    </div>
    <span className="text-2xl font-bold shadow-black drop-shadow-md">{title}</span>
  </button>
);

export default App;