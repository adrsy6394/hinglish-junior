
export enum GameMode {
  MENU = 'MENU',
  ALPHABET = 'ALPHABET',
  MATCHING = 'MATCHING',
  FILL_BLANKS = 'FILL_BLANKS',
  QUIZ = 'QUIZ',
  STORY = 'STORY',
}

export interface WordItem {
  id: string;
  word: string; // English
  hindi: string; // Hindi Script
  hinglish: string; // Phonetic Hindi
  image: string; // Emoji or URL
  sentence: string; // Context sentence for the tutor
}

export interface StoryLine {
  english: string;
  hinglish: string; // For display
  hindi: string; // For Audio (Devanagari)
}

export interface Story {
  id: string;
  title: string;
  image: string;
  lines: StoryLine[];
}

export interface GameState {
  currentMode: GameMode;
  stars: number;
  level: number;
  isAudioEnabled: boolean;
}

export interface AudioConfig {
  voiceName: string;
  rate: number;
  pitch: number;
}
