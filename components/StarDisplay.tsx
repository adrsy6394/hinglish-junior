import React from 'react';
import { Star } from 'lucide-react';

interface StarDisplayProps {
  count: number;
}

const StarDisplay: React.FC<StarDisplayProps> = ({ count }) => {
  return (
    <div className="fixed top-4 right-4 z-50 flex items-center bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border-2 border-yellow-400">
      <Star className="w-6 h-6 text-yellow-500 fill-yellow-500 animate-pulse mr-2" />
      <span className="text-xl font-bold text-yellow-600">{count}</span>
    </div>
  );
};

export default StarDisplay;