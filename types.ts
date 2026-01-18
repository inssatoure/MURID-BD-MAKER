export interface Character {
  id: string;
  name: string;
  fullName: string;
  importance: 'principal' | 'secondary' | 'background';
  skinTone: string;
  defaultClothing: string;
  forbidden: string[];
  basePrompt: string;
  referenceImages: Record<string, string>; // key: pose (e.g., 'default', 'standing'), value: base64
}

export interface Environment {
  id: string;
  name: string;
  category: 'village' | 'city' | 'nature' | 'interior';
  description: string;
  palette: {
    dominant: string;
    secondary: string;
  };
  basePrompt: string;
  referenceImages: Record<string, string>; // key: angle (e.g., 'wide', 'aerial'), value: base64
}

export interface Action {
  id: string;
  name: string;
  description: string;
  promptAddition: string;
}

export interface StylePreset {
  id: string;
  name: string;
  prompt: string;
}

export interface Scene {
  page: number;
  panel: number;
  title: string;
  characterId?: string;
  environmentId?: string;
  actionId?: string;
  customPrompt: string;
  generatedImage?: string; // base64
  status: 'draft' | 'completed';
}

export interface ComicPanel {
  id: string;
  panelNumber: number;
  description: string; // The visual description
  dialogue?: string; // Bubbles
  assignedImageId?: string; // ID from Gallery
}

export interface ComicPage {
  id: string;
  pageNumber: number;
  title?: string;
  panels: ComicPanel[];
}

export type ViewState = 'characters' | 'environments' | 'composer' | 'storyboard' | 'editor';

export interface GeneratedImage {
  id: string;
  data: string; // base64
  prompt: string;
  timestamp: number;
}