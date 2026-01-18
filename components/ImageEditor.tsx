import React, { useState, useRef } from 'react';
import { GeneratedImage } from '../types';
import { editImage } from '../services/geminiService';
import { Loader2, ArrowRight, Upload, Wand2 } from 'lucide-react';

interface ImageEditorProps {
  initialImage: GeneratedImage | null;
}

export const ImageEditor: React.FC<ImageEditorProps> = ({ initialImage }) => {
  const [currentImage, setCurrentImage] = useState<string | null>(initialImage?.data || null);
  const [editPrompt, setEditPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [history, setHistory] = useState<string[]>(initialImage?.data ? [initialImage.data] : []);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setCurrentImage(base64);
        setHistory([base64]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!currentImage || !editPrompt) return;

    setIsProcessing(true);
    try {
      const newImageData = await editImage(currentImage, editPrompt);
      setCurrentImage(newImageData);
      setHistory(prev => [...prev, newImageData]);
      setEditPrompt('');
    } catch (error) {
      alert("Erreur lors de l'édition: " + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUndo = () => {
    if (history.length > 1) {
      const newHistory = history.slice(0, -1);
      setHistory(newHistory);
      setCurrentImage(newHistory[newHistory.length - 1]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-100">
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Wand2 className="text-touba-brown"/>
                Éditeur IA (Gemini 2.5)
            </h2>
            <span className="text-sm text-gray-500 border-l pl-4 border-gray-300">
                Utilisez des prompts pour modifier l'image
            </span>
        </div>
        <div className="flex space-x-3">
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 flex items-center gap-2"
            >
                <Upload size={16} />
                Charger Image
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileUpload}
            />
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Canvas Area */}
        <div className="flex-1 bg-gray-200 p-8 flex items-center justify-center overflow-auto relative">
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
               {/* Pattern or grid could go here */}
           </div>
           
           {currentImage ? (
               <img 
                 src={currentImage} 
                 alt="Editing Target" 
                 className="max-h-full max-w-full shadow-2xl border-4 border-white"
               />
           ) : (
               <div className="text-center text-gray-500">
                   <p className="text-lg">Aucune image sélectionnée</p>
                   <p className="text-sm">Chargez une image ou générez-en une dans le Studio</p>
               </div>
           )}
        </div>

        {/* Right Controls */}
        <div className="w-80 bg-white border-l border-gray-200 p-6 flex flex-col shadow-lg z-10">
            <div className="flex-1 space-y-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Instruction d'édition</label>
                    <textarea 
                        className="w-full p-3 border border-gray-300 rounded-lg h-32 resize-none focus:ring-2 focus:ring-touba-brown focus:outline-none"
                        placeholder="Ex: Add a vintage filter, make the sky stormier, remove the tree..."
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                        Décrivez ce que vous voulez changer. Gemini 2.5 Flash Image reconstruira l'image.
                    </p>
                </div>

                <div className="pt-4 border-t border-gray-100">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Historique</h3>
                    <div className="text-sm text-gray-500">
                        Version {history.length}
                    </div>
                    <button 
                        onClick={handleUndo}
                        disabled={history.length <= 1}
                        className="mt-2 text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                        Annuler la dernière modification
                    </button>
                </div>
            </div>

            <button 
                onClick={handleEdit}
                disabled={isProcessing || !currentImage || !editPrompt}
                className="w-full py-3 bg-touba-dark text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
            >
                {isProcessing ? (
                    <Loader2 className="animate-spin" size={20} />
                ) : (
                    <ArrowRight size={20} />
                )}
                <span>Appliquer les changements</span>
            </button>
        </div>
      </div>
    </div>
  );
};
