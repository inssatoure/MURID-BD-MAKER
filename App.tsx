import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Composer } from './components/Composer';
import { ImageEditor } from './components/ImageEditor';
import { CharactersList } from './components/CharactersList';
import { EnvironmentsList } from './components/EnvironmentsList';
import { Storyboard } from './components/Storyboard';
import { ViewState, GeneratedImage, StylePreset, Character, Environment, ComicPage, ComicPanel } from './types';
import { INITIAL_CHARACTERS, INITIAL_ENVIRONMENTS, INITIAL_ACTIONS, INITIAL_STYLES, INITIAL_STORYBOARD } from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('composer');
  const [editingImage, setEditingImage] = useState<GeneratedImage | null>(null);
  const [styles, setStyles] = useState<StylePreset[]>(INITIAL_STYLES);
  const [activePanelPrompt, setActivePanelPrompt] = useState<string>('');
  
  // Manage state
  const [characters, setCharacters] = useState<Character[]>(INITIAL_CHARACTERS);
  const [environments, setEnvironments] = useState<Environment[]>(INITIAL_ENVIRONMENTS);
  const [storyboard, setStoryboard] = useState<ComicPage[]>(INITIAL_STORYBOARD);
  const [gallery, setGallery] = useState<GeneratedImage[]>([]);

  const handleEditRequest = (image: GeneratedImage) => {
    setEditingImage(image);
    setCurrentView('editor');
  };

  const handleAddStyle = (newStyle: StylePreset) => {
    setStyles(prev => [...prev, newStyle]);
  };

  const handleUpdateCharacter = (updatedChar: Character) => {
    setCharacters(prev => prev.map(c => c.id === updatedChar.id ? updatedChar : c));
  };

  const handleUpdateEnvironment = (updatedEnv: Environment) => {
      setEnvironments(prev => prev.map(e => e.id === updatedEnv.id ? updatedEnv : e));
  };

  const handleAddEnvironment = (newEnv: Environment) => {
      setEnvironments(prev => [...prev, newEnv]);
  };

  const handleImageGenerated = (newImage: GeneratedImage) => {
      setGallery(prev => [newImage, ...prev]);
  };

  const handleAssignImageToPanel = (panelId: string, imageId: string) => {
      setStoryboard(prevPages => prevPages.map(page => ({
          ...page,
          panels: page.panels.map(panel => 
              panel.id === panelId ? { ...panel, assignedImageId: imageId } : panel
          )
      })));
  };

  const handleGenerateForPanel = (panel: ComicPanel) => {
      const prompt = `SCENE DESCRIPTION: ${panel.description}\n\nCONTEXT/DIALOGUE: ${panel.dialogue || 'N/A'}`;
      setActivePanelPrompt(prompt);
      setCurrentView('composer');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'characters':
        return (
            <CharactersList 
                characters={characters} 
                onUpdateCharacter={handleUpdateCharacter}
            />
        );
      case 'environments':
        return (
            <EnvironmentsList 
                environments={environments}
                onUpdateEnvironment={handleUpdateEnvironment}
                onAddEnvironment={handleAddEnvironment}
            />
        );
      case 'composer':
        return (
          <Composer 
            characters={characters}
            environments={environments}
            actions={INITIAL_ACTIONS}
            styles={styles}
            initialPrompt={activePanelPrompt}
            onAddStyle={handleAddStyle}
            onEditImage={handleEditRequest}
            onImageGenerated={handleImageGenerated}
          />
        );
      case 'editor':
        return <ImageEditor initialImage={editingImage} />;
      case 'storyboard':
        return (
            <Storyboard 
                pages={storyboard}
                gallery={gallery}
                onAssignImage={handleAssignImageToPanel}
                onGenerateForPanel={handleGenerateForPanel}
            />
        );
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      <main className="flex-1 relative h-full overflow-hidden">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;