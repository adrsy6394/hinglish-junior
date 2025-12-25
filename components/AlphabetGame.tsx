import React, { useState } from 'react';
import { ALPHABET_CONTENT } from '../data/content';
import { Volume2, ArrowLeft, ArrowRight, Grid } from 'lucide-react';

const AlphabetGame = ({ onTutorSpeak, onBack }) => {
  const [selectedLetter, setSelectedLetter] = useState(null);

  const playLetterAudio = (item) => {
    const speakText = `${item.id.toUpperCase()} for ${item.word}. ${item.sentence}. Repeat karo, ${item.word}.`;
    onTutorSpeak(speakText);
  };

  const handleLetterClick = (item) => {
    setSelectedLetter(item);
    playLetterAudio(item);
  };

  const navigateLetter = (direction) => {
    if (!selectedLetter) return;

    const currentIndex = ALPHABET_CONTENT.findIndex(
      (item) => item.id === selectedLetter.id
    );

    const nextIndex =
      direction === 'next' ? currentIndex + 1 : currentIndex - 1;

    if (nextIndex >= 0 && nextIndex < ALPHABET_CONTENT.length) {
      const nextItem = ALPHABET_CONTENT[nextIndex];
      setSelectedLetter(nextItem);
      playLetterAudio(nextItem);
    }
  };

  const currentIndex = selectedLetter
    ? ALPHABET_CONTENT.findIndex((i) => i.id === selectedLetter.id)
    : -1;

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < ALPHABET_CONTENT.length - 1;

  return (
    <div className="flex flex-col min-h-screen px-3 sm:px-4 md:px-6 pb-28 sm:pb-32 lg:-my-14">

      {/* Top Bar */}
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <button
          onClick={onBack}
          className="p-2 sm:p-3 bg-white rounded-full shadow-md hover:bg-gray-100"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-600 font-comic">
          {selectedLetter ? 'Learn & Play' : 'Alphabet Fun!'}
        </h2>

        <div className="w-10 sm:w-12"></div>
      </div>

      {/* Selected Letter View */}
      {selectedLetter ? (
        <div className="flex flex-col items-center flex-1 w-full max-w-md mx-auto animate-fade-in">

          {/* Card */}
          <div className="
            bg-white
            w-full
            p-2 sm:p-6 md:p-1 
            rounded-2xl sm:rounded-3xl
            shadow-2xl
            border-4 border-yellow-300
            flex flex-col items-center
            gap-3 
            relative
            mb-5 space-y-1
          ">
            <div className="absolute top-0 left-0 w-full h-5 bg-yellow-300 rounded-t-2xl"></div>

            {/* Letter */}
            <span className="
              text-6xl sm:text-7xl md:text-8xl lg:text-9xl
              font-black
              text-blue-500
            ">
              {selectedLetter.id.toUpperCase()}
            </span>

            {/* Emoji */}
            <div
              onClick={() => playLetterAudio(selectedLetter)}
              className="
                text-5xl sm:text-6xl md:text-7xl lg:text-8xl
                cursor-pointer
                transition-transform hover:scale-110
              "
            >
              {selectedLetter.image}
            </div>

            {/* Word Info */}
            <div className="text-center w-full space-y-1">
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-black">
                {selectedLetter.word}
              </h3>

              <div className="h-1 w-2/3 mx-auto bg-gray-100 rounded-full my-2"></div>

              <p className="text-xl sm:text-2xl md:text-3xl text-orange-600 font-bold">
                {selectedLetter.hindi}
              </p>

              <p className="text-sm sm:text-base md:text-lg text-gray-400">
                ({selectedLetter.hinglish})
              </p>
            </div>

            {/* Sound Button */}
            <button
              onClick={() => playLetterAudio(selectedLetter)}
              className="
                mt-3 sm:mt-5
                p-3 
                bg-sky-400
                text-white
                rounded-full
                shadow-lg
                hover:bg-sky-500
                active:scale-95
              "
            >
              <Volume2 className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row gap-3 w-full ">

            <button
              disabled={!hasPrev}
              onClick={() => navigateLetter('prev')}
              className={`
                p-4 rounded-xl shadow-md flex justify-center sm:mb-6
                ${hasPrev
                  ? 'bg-white text-blue-500 hover:bg-blue-50'
                  : 'opacity-0 pointer-events-none'}
              `}
            >
              <ArrowLeft className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>

            <button
              onClick={() => setSelectedLetter(null)}
              className="
                flex-1 py-1 
                bg-red-100 text-red-500
                rounded-xl font-bold
                flex flex-col items-center gap-1 md:mb-6 sm:mb-5
              "
            >
              <Grid className="w-5 h-5" />
              <span className="text-xs">LIST</span>
            </button>

            <button
              disabled={!hasNext}
              onClick={() => navigateLetter('next')}
              className={`
                flex-1 py-2 sm:py-4  md:mb-6
                rounded-xl font-bold text-lg
                flex items-center sm:mb-5 justify-center gap-2
                ${hasNext
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-gray-300 text-gray-500'}
              `}
            >
              Next <ArrowRight className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>
          </div>
        </div>
      ) : (
        /* Alphabet Grid */
        <div className="
          grid
          grid-cols-3
          sm:grid-cols-4
          md:grid-cols-5
          lg:grid-cols-6
          gap-3 sm:gap-4
          overflow-y-auto
          pb-20
        ">
          {ALPHABET_CONTENT.map((item) => (
            <button
              key={item.id}
              onClick={() => handleLetterClick(item)}
              className="
                aspect-square
                bg-white
                rounded-2xl
                shadow-md
                border-b-4 border-blue-200
                flex flex-col items-center justify-center
                hover:border-blue-400
                active:translate-y-1
                transition-all
              "
            >
              <span className="text-3xl sm:text-4xl font-black text-blue-500">
                {item.id.toUpperCase()}
              </span>
              <span className="text-2xl sm:text-3xl mt-1">
                {item.image}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AlphabetGame;
