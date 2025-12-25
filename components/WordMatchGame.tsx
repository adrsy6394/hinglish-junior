import React, { useState, useEffect } from 'react';
import { ALPHABET_CONTENT, TUTOR_PHRASES } from '../data/content';
import { WordItem } from '../types';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  onTutorSpeak: (msg: string) => Promise<void>; // Updated signature
  onAddStar: () => void;
  onBack: () => void;
}

const WordMatchGame: React.FC<Props> = ({ onTutorSpeak, onAddStar, onBack }) => {
  const [targetItem, setTargetItem] = useState<WordItem | null>(null);
  const [options, setOptions] = useState<WordItem[]>([]);
  const [message, setMessage] = useState<string>('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const startNewRound = () => {
    setIsCorrect(null);
    setMessage('');
    
    // Pick a random target
    const randomTarget = ALPHABET_CONTENT[Math.floor(Math.random() * ALPHABET_CONTENT.length)];
    setTargetItem(randomTarget);

    // Pick 3 distractors
    const distractors = ALPHABET_CONTENT
      .filter(i => i.id !== randomTarget.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    
    // Shuffle options
    setOptions([randomTarget, ...distractors].sort(() => 0.5 - Math.random()));

    // Tutor prompt (fire and forget for initial prompt)
    setTimeout(() => {
        onTutorSpeak(`Can you find the ${randomTarget.word}? ${randomTarget.hinglish} kahan hai?`);
    }, 500);
  };

  useEffect(() => {
    startNewRound();
  }, []);

  const handleOptionClick = async (item: WordItem) => {
    if (!targetItem || isCorrect === true) return;

    if (item.id === targetItem.id) {
      // Correct
      setIsCorrect(true);
      setMessage('Yay! Correct!');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      onAddStar();
      
      // Wait for the tutor to finish speaking BEFORE starting new round
      await onTutorSpeak(`${TUTOR_PHRASES.correct} Ye hai ${targetItem.word}. ${targetItem.sentence}`);
      
      startNewRound();
    } else {
      // Incorrect
      setIsCorrect(false);
      await onTutorSpeak(`Oops! Ye ${item.word} hai. Hamein ${targetItem.word} dhundna hai. Try again!`);
      setIsCorrect(null);
    }
  };

  if (!targetItem) return <div>Loading...</div>;

  return (
    <div className="flex flex-col h-full p-4 pb-32">
      <button onClick={onBack} className="self-start mb-4 p-2 bg-white rounded-full shadow-md text-gray-600 hover:bg-gray-50">
        <ArrowLeft className="w-6 h-6" />
      </button>

      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        <h2 className="text-2xl font-bold text-center text-gray-700">Find the <span className="text-blue-600 text-3xl">{targetItem.word}</span></h2>
        
        {/* Hint Text */}
        <p className="text-xl text-orange-500 font-bold animate-pulse">
           ({targetItem.hindi})
        </p>

        <div className="grid grid-cols-2 gap-6 w-full max-w-md">
          {options.map((item) => (
            <button
              key={item.id}
              onClick={() => handleOptionClick(item)}
              className={`
                aspect-square rounded-3xl shadow-xl flex items-center justify-center text-6xl transition-all transform
                ${isCorrect === true && item.id === targetItem.id ? 'bg-green-100 border-4 border-green-500 scale-110' : 'bg-white hover:scale-105 active:scale-95'}
                ${isCorrect === false && item.id !== targetItem.id ? 'opacity-50' : ''}
              `}
            >
               {item.image}
            </button>
          ))}
        </div>

        {isCorrect === true && (
          <div className="text-green-600 font-bold text-2xl flex items-center animate-bounce">
            <CheckCircle className="w-8 h-8 mr-2" /> Correct!
          </div>
        )}
        {isCorrect === false && (
          <div className="text-red-500 font-bold text-2xl flex items-center animate-shake">
            <XCircle className="w-8 h-8 mr-2" /> Try Again!
          </div>
        )}
      </div>
    </div>
  );
};

export default WordMatchGame;