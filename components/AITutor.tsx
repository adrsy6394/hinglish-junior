import React, { useEffect, useState } from 'react';

interface AITutorProps {
  message?: string;
  isSpeaking: boolean; // Controlled by parent
}

const AITutor: React.FC<AITutorProps> = ({ message, isSpeaking }) => {
  const [currentEmotion, setCurrentEmotion] = useState<'happy' | 'idle'>('idle');

  useEffect(() => {
    if (isSpeaking) {
      setCurrentEmotion('happy');
    } else {
      const timer = setTimeout(() => setCurrentEmotion('idle'), 500);
      return () => clearTimeout(timer);
    }
  }, [isSpeaking]);

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col items-center animate-bounce-slight pointer-events-none">
      {/* Speech Bubble */}
      {isSpeaking && message && (
        <div className="bg-white border-2 border-sky-400 p-3 rounded-2xl rounded-bl-none shadow-lg mb-2 max-w-[200px] animate-fade-in">
          <p className="text-sm font-bold text-gray-700 leading-tight">
            {message}
          </p>
        </div>
      )}

      {/* Tutor Avatar */}
      <div className={`relative w-24 h-24 transition-transform duration-300 ${isSpeaking ? 'scale-110' : 'scale-100'}`}>
        <div className="absolute inset-0 bg-yellow-300 rounded-full border-4 border-white shadow-xl flex items-center justify-center overflow-hidden">
          {/* Simple CSS Face */}
          <div className="relative w-full h-full bg-gradient-to-b from-yellow-200 to-yellow-400">
             {/* Eyes */}
             <div className="absolute top-8 left-6 w-3 h-3 bg-black rounded-full animate-blink"></div>
             <div className="absolute top-8 right-6 w-3 h-3 bg-black rounded-full animate-blink"></div>
             
             {/* Glasses */}
             <div className="absolute top-6.5 left-3 w-16 h-6 border-2 border-black rounded-full opacity-60"></div>

             {/* Mouth */}
             <div className={`absolute bottom-5 left-15 transform -translate-x-1/2 transition-all duration-200
               ${isSpeaking ? 'w-6 h-4 bg-red-400 rounded-full animate-talk -mx-1 -my-1' : 'w-8 h-2 bg-black rounded-full'} 
               ${currentEmotion === 'happy' && !isSpeaking ? 'border-b-4 border-black bg-transparent h-4 rounded-b-full w-8' : ''}
             `}></div>
          </div>
        </div>
        {/* Badge */}
        <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">
          Teacher
        </div>
      </div>
    </div>
  );
};

export default AITutor;