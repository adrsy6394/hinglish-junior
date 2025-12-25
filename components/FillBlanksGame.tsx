import React, { useState, useEffect } from 'react';
import { ALPHABET_CONTENT, TUTOR_PHRASES } from '../data/content';
import { WordItem } from '../types';
import { ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  onTutorSpeak: (msg: string) => Promise<void>;
  onAddStar: () => void;
  onBack: () => void;
}

const FillBlanksGame: React.FC<Props> = ({ onTutorSpeak, onAddStar, onBack }) => {
  const [currentItem, setCurrentItem] = useState<WordItem | null>(null);
  const [letters, setLetters] = useState<(string | null)[]>([]);
  const [missingIndex, setMissingIndex] = useState<number>(0);
  const [options, setOptions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const initRound = () => {
    setFeedback(null);
    const item = ALPHABET_CONTENT[Math.floor(Math.random() * ALPHABET_CONTENT.length)];
    setCurrentItem(item);

    const wordUpper = item.word.toUpperCase();
    const wordArr = wordUpper.split('');
    
    // Determine missing letter (not the first one usually to make it harder, but for Class 1, random is fine)
    const missIdx = Math.floor(Math.random() * wordArr.length);
    setMissingIndex(missIdx);

    // Create display array
    const displayArr = [...wordArr];
    displayArr[missIdx] = null;
    setLetters(displayArr);

    // Options: Correct + 2 random letters
    const correctLetter = wordArr[missIdx];
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const distractors = [1, 2].map(() => {
        let l;
        do { l = alphabet[Math.floor(Math.random() * alphabet.length)]; } while (l === correctLetter);
        return l;
    });

    setOptions([correctLetter, ...distractors].sort(() => 0.5 - Math.random()));

    onTutorSpeak(`Complete the spelling for ${item.word}. Iska missing letter kaunsa hai?`);
  };

  useEffect(() => {
    initRound();
  }, []);

  const handleOptionClick = async (char: string) => {
    if (!currentItem || feedback) return;

    const correctChar = currentItem.word.toUpperCase()[missingIndex];

    if (char === correctChar) {
      setFeedback('correct');
      const newLetters = [...letters];
      newLetters[missingIndex] = char;
      setLetters(newLetters);
      onAddStar();
      confetti({ particleCount: 50, origin: { y: 0.7 } });
      
      // Wait for Tutor to finish
      await onTutorSpeak(`Good job! ${currentItem.word}.`);
      initRound();
    } else {
      setFeedback('wrong');
      // Wait for Tutor to finish
      await onTutorSpeak(`Oh no! ${char} sahi nahi hai. Try again.`);
      setFeedback(null);
    }
  };

  if (!currentItem) return <div>Loading...</div>;

  return (
    <div className="flex flex-col h-full p-4 pb-32">
      <button onClick={onBack} className="self-start mb-4 p-2 bg-white rounded-full shadow-md text-gray-600 hover:bg-gray-50">
        <ArrowLeft className="w-6 h-6" />
      </button>

      <div className="flex-1 flex flex-col items-center justify-center space-y-10">
        <div className="bg-white p-6 rounded-full shadow-lg text-8xl mb-4 border-4 border-yellow-200">
            {currentItem.image}
        </div>

        <div className="flex space-x-2">
            {letters.map((l, idx) => (
                <div key={idx} className={`
                    w-12 h-16 sm:w-16 sm:h-20 flex items-center justify-center text-4xl font-black rounded-lg shadow-inner
                    ${l ? 'bg-blue-100 text-blue-600 border-2 border-blue-200' : 'bg-gray-200 border-dashed border-4 border-gray-400'}
                `}>
                    {l || '?'}
                </div>
            ))}
        </div>

        <div className="text-center">
            <p className="text-xl font-bold text-gray-500">Hint: <span className="text-orange-500">{currentItem.hinglish}</span></p>
        </div>

        <div className="grid grid-cols-3 gap-4">
            {options.map((opt, idx) => (
                <button 
                    key={idx}
                    onClick={() => handleOptionClick(opt)}
                    className={`
                        w-20 h-20 bg-white rounded-2xl shadow-xl text-4xl font-bold text-gray-700
                        hover:bg-yellow-100 active:scale-95 transition-all
                        ${feedback === 'wrong' ? 'animate-shake' : ''}
                    `}
                >
                    {opt}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default FillBlanksGame;