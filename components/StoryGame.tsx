
import React, { useState, useEffect } from 'react';
import { STORIES } from '../data/stories';
import { Story } from '../types';
import { ArrowLeft, ArrowRight, PlayCircle, BookOpen } from 'lucide-react';

interface Props {
  onTutorSpeak: (msg: string) => Promise<void>;
  onBack: () => void;
}

const StoryGame: React.FC<Props> = ({ onTutorSpeak, onBack }) => {
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [lineIndex, setLineIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // When story or line changes, play audio if enabled
  useEffect(() => {
    if (selectedStory && isPlaying) {
      playCurrentLine();
    }
  }, [lineIndex, isPlaying, selectedStory]);

  const playCurrentLine = async () => {
    if (!selectedStory) return;
    const line = selectedStory.lines[lineIndex];
    
    // Construct the prompt: English first, pause logic handled by sentence structure, then Hindi
    // We send Hindi Devanagari to the AI for proper pronunciation
    const speakText = `${line.english} ... ${line.hindi}`;
    
    await onTutorSpeak(speakText);
  };

  const handleNext = () => {
    if (!selectedStory) return;
    if (lineIndex < selectedStory.lines.length - 1) {
      setLineIndex(prev => prev + 1);
      setIsPlaying(true);
    } else {
      // End of story
      onTutorSpeak("Story khatam! Kaisi lagi story?");
      setSelectedStory(null);
      setLineIndex(0);
      setIsPlaying(false);
    }
  };

  const handlePrev = () => {
    if (lineIndex > 0) {
      setLineIndex(prev => prev - 1);
      setIsPlaying(true);
    }
  };

  const selectStory = (story: Story) => {
    setSelectedStory(story);
    setLineIndex(0);
    setIsPlaying(true); // Auto start
    onTutorSpeak(`Chalo sunte hain story, ${story.title}.`);
  };

  // --- STORY SELECTION MENU ---
  if (!selectedStory) {
    return (
      <div className="flex flex-col h-full p-4 pb-32">
        <button onClick={onBack} className="self-start mb-4 p-2 bg-white rounded-full shadow-md text-gray-600 hover:bg-gray-50">
          <ArrowLeft className="w-6 h-6" />
        </button>
        
        <h2 className="text-3xl font-bold text-center text-purple-600 font-comic mb-6 animate-fade-in">
          Story Time! 📚
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 overflow-y-auto pb-20">
          {STORIES.map(story => (
            <button
              key={story.id}
              onClick={() => selectStory(story)}
              className="bg-white rounded-2xl shadow-lg border-b-4 border-purple-200 hover:border-purple-400 p-4 flex flex-col items-center justify-center gap-3 transition-transform hover:scale-105 active:scale-95"
            >
              <span className="text-5xl">{story.image}</span>
              <span className="font-bold text-center text-gray-700 leading-tight">{story.title}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // --- STORY READER MODE ---
  const currentLine = selectedStory.lines[lineIndex];
  const progress = ((lineIndex + 1) / selectedStory.lines.length) * 100;

  return (
    <div className="flex flex-col h-full p-2 pb-32 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 ">
        <button 
            onClick={() => { setSelectedStory(null); setIsPlaying(false); }} 
            className="p-2 bg-white rounded-full shadow text-gray-600"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1 mx-4 bg-gray-200 rounded-full h-3">
            <div className="bg-purple-500 h-3 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
        <span className="text-sm font-bold text-purple-600">
            {lineIndex + 1}/{selectedStory.lines.length}
        </span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full ">
        {/* Story Card */}
        <div className="bg-white w-full rounded-3xl shadow-2xl overflow-hidden border-4 border-purple-300 relative -mt-6">
            <div className="bg-purple-100 p-8 flex justify-center items-center">
                <span className="text-9xl animate-bounce-slight filter drop-shadow-md">
                    {selectedStory.image}
                </span>
            </div>
            
            <div className="p-6 text-center space-y-6">
                {/* English Text */}
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <p className="text-3xl font-black text-gray-800 font-comic leading-tight">
                        {currentLine.english}
                    </p>
                </div>

                {/* Hinglish/Meaning */}
                <div className="space-y-1 animate-pulse">
                    <p className="text-xl font-bold text-purple-600">
                        {currentLine.hinglish}
                    </p>
                    <p className="text-sm text-gray-400">
                        ({currentLine.hindi})
                    </p>
                </div>
            </div>

            {/* Replay Button overlaid on card */}
            <button 
                onClick={playCurrentLine}
                className="absolute top-4 right-4 bg-white/80 p-2 rounded-full shadow-sm hover:bg-white text-purple-600"
            >
                <PlayCircle className="w-8 h-8" />
            </button>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center gap-4 mt-6">
        <button 
            onClick={handlePrev}
            disabled={lineIndex === 0}
            className={`p-4 rounded-2xl font-bold shadow-lg transition-all ${lineIndex === 0 ? 'bg-gray-200 text-gray-400' : 'bg-white text-purple-600 hover:bg-purple-50'}`}
        >
            <ArrowLeft className="w-8 h-8" />
        </button>

        <button 
            onClick={handleNext}
            className="flex-1 bg-purple-500 text-white p-4 rounded-2xl font-bold text-xl shadow-lg hover:bg-purple-600 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
            {lineIndex === selectedStory.lines.length - 1 ? 'Finish' : 'Next'} <ArrowRight className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};

export default StoryGame;
