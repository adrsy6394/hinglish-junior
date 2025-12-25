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

const QuizGame: React.FC<Props> = ({ onTutorSpeak, onAddStar, onBack }) => {
  const [questionItem, setQuestionItem] = useState<WordItem | null>(null);
  const [questionText, setQuestionText] = useState<string>(''); // For UI Text
  const [options, setOptions] = useState<WordItem[]>([]);
  const [answered, setAnswered] = useState(false);

  const initQuiz = () => {
    setAnswered(false);
    const target = ALPHABET_CONTENT[Math.floor(Math.random() * ALPHABET_CONTENT.length)];
    setQuestionItem(target);

    // 3 Distractors
    const distractors = ALPHABET_CONTENT.filter(i => i.id !== target.id)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
    
    setOptions([target, ...distractors].sort(() => 0.5 - Math.random()));

    // Randomize Question Type
    const qType = Math.random() > 0.5 ? 'hindi_to_eng' : 'eng_to_hindi';
    
    if (qType === 'hindi_to_eng') {
        // UI shows Hinglish (easy to read)
        setQuestionText(`"${target.hindi}" ka English kya hai?`);
        // AI speaks Devanagari (better pronunciation)
        onTutorSpeak(`${target.hindi} का इंग्लिश क्या होता है?`);
    } else {
        // UI shows Hinglish
        setQuestionText(`"${target.word}" ko Hindi mein kya kehte hain?`);
        // AI speaks Devanagari
        onTutorSpeak(`${target.word} को हिंदी में क्या कहते हैं?`);
    }
  };

  useEffect(() => {
    initQuiz();
  }, []);

  const handleAnswer = async (item: WordItem) => {
    if (!questionItem || answered) return;
    setAnswered(true);

    if (item.id === questionItem.id) {
        onAddStar();
        confetti();
        // Feedback in Devanagari for better Hindi voice
        await onTutorSpeak("सही जवाब! Very Good.");
        initQuiz();
    } else {
        await onTutorSpeak("गलत जवाब. Try again!");
        setAnswered(false); // Allow retry
    }
  };

  if (!questionItem) return <div>Loading...</div>;

  return (
    <div className="flex flex-col h-full p-4 pb-32">
      <button onClick={onBack} className="self-start mb-4 p-2 bg-white rounded-full shadow-md text-gray-600 hover:bg-gray-50">
        <ArrowLeft className="w-6 h-6" />
      </button>

      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        <div className="bg-sky-100 p-6 rounded-3xl w-full text-center border-4 border-sky-300">
            <p className="text-xl text-gray-600 mb-2">Question:</p>
            <h3 className="text-3xl font-bold text-blue-900 animate-pulse">
                {questionText}
            </h3>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full">
            {options.map((opt) => (
                <button
                    key={opt.id}
                    onClick={() => handleAnswer(opt)}
                    className="bg-white p-4 rounded-2xl shadow-lg border-b-4 border-gray-200 active:border-b-0 active:translate-y-1 hover:bg-yellow-50 flex flex-col items-center transform transition-transform active:scale-95"
                >
                    <span className="text-5xl mb-2">{opt.image}</span>
                    <span className="text-xl font-bold text-gray-700">{opt.word}</span>
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default QuizGame;