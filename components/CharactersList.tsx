import React, { useState, useRef, useEffect } from 'react';
import { Character } from '../types';
import { User, Shield, Upload, Save, X, Edit2, Image as ImageIcon, Trash2 } from 'lucide-react';

interface CharactersListProps {
    characters: Character[];
    onUpdateCharacter: (char: Character) => void;
}

interface CharacterCardProps {
    char: Character;
    isEditing: boolean;
    onEditStart: () => void;
    onEditCancel: () => void;
    onSave: (updated: Character) => void;
    onUpload: (pose: string, file: File) => void;
    onRemoveImage: (pose: string) => void;
}

const POSES = [
    { id: 'default', label: 'Portrait' },
    { id: 'standing', label: 'Debout' },
    { id: 'sitting', label: 'Assis' },
    { id: 'praying', label: 'Prière' },
    { id: 'talking', label: 'Parlant' },
    { id: 'walking', label: 'Marche' }
];

const CharacterCard: React.FC<CharacterCardProps> = ({ char, isEditing, onEditStart, onEditCancel, onSave, onUpload, onRemoveImage }) => {
    const [editForm, setEditForm] = useState(char);
    const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

    useEffect(() => {
        setEditForm(char);
    }, [char]);

    const handleSave = () => {
        onSave(editForm);
    };

    const handleFileChange = (pose: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onUpload(pose, file);
        }
    };

    const mainImage = char.referenceImages['default'] || Object.values(char.referenceImages)[0] || null;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition flex flex-col h-full">
            {/* Header / Main Avatar */}
            <div className="h-32 bg-touba-dark relative flex items-center px-6 gap-4">
                 <div className="w-20 h-20 rounded-full border-4 border-white bg-touba-cream flex-shrink-0 overflow-hidden flex items-center justify-center shadow-lg">
                    {mainImage ? (
                        <img src={mainImage} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-2xl font-bold text-touba-brown">{char.name.charAt(0)}</span>
                    )}
                 </div>
                 <div className="text-white pt-2">
                     <h3 className="text-xl font-bold font-serif leading-tight">{char.name}</h3>
                     <p className="text-xs text-gray-300 opacity-80">{char.fullName}</p>
                 </div>
                 
                 {!isEditing && (
                    <button onClick={onEditStart} className="absolute top-4 right-4 text-gray-400 hover:text-white transition">
                        <Edit2 size={16} />
                    </button>
                 )}
            </div>

            {/* Content Area */}
            <div className="p-6 flex-1 flex flex-col">
                {isEditing ? (
                    <div className="space-y-4 flex-1">
                         {/* Edit Form */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Nom</label>
                            <input 
                                className="w-full border-b border-gray-300 py-1 focus:outline-none focus:border-touba-brown"
                                value={editForm.name}
                                onChange={e => setEditForm({...editForm, name: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Description / Prompt</label>
                            <textarea 
                                className="w-full border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-touba-brown h-32"
                                value={editForm.basePrompt}
                                onChange={e => setEditForm({...editForm, basePrompt: e.target.value})}
                            />
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button onClick={onEditCancel} className="p-2 text-gray-400 hover:text-red-500"><X size={20}/></button>
                            <button onClick={handleSave} className="p-2 text-green-600 hover:text-green-700 bg-green-50 rounded-full"><Save size={20}/></button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Reference Images Grid */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <ImageIcon size={14} className="text-touba-brown"/>
                                <span className="text-xs font-bold uppercase text-gray-500">Références Visuelles</span>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {POSES.map(pose => (
                                    <div key={pose.id} className="relative group aspect-square bg-gray-100 rounded-lg border border-gray-200 overflow-hidden">
                                        {char.referenceImages[pose.id] ? (
                                            <>
                                                <img 
                                                    src={char.referenceImages[pose.id]} 
                                                    alt={pose.label} 
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-2">
                                                     <button 
                                                        onClick={() => onRemoveImage(pose.id)}
                                                        className="text-white hover:text-red-400"
                                                        title="Supprimer"
                                                     >
                                                         <Trash2 size={16} />
                                                     </button>
                                                </div>
                                            </>
                                        ) : (
                                            <div 
                                                className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition"
                                                onClick={() => fileInputRefs.current[pose.id]?.click()}
                                            >
                                                <Upload size={16} className="text-gray-400 mb-1"/>
                                                <span className="text-[10px] text-gray-500 text-center px-1 leading-tight">{pose.label}</span>
                                            </div>
                                        )}
                                        {/* Label overlay for existing images */}
                                        {char.referenceImages[pose.id] && (
                                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[9px] text-center py-0.5">
                                                {pose.label}
                                            </div>
                                        )}
                                        
                                        <input 
                                            type="file" 
                                            ref={el => fileInputRefs.current[pose.id] = el}
                                            className="hidden" 
                                            accept="image/*"
                                            onChange={(e) => handleFileChange(pose.id, e)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Text Info */}
                        <div className="space-y-2">
                            <div className="text-xs font-semibold uppercase text-gray-400">Tenue par défaut</div>
                            <p className="text-sm text-gray-700 line-clamp-2">{char.defaultClothing}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export const CharactersList: React.FC<CharactersListProps> = ({ characters, onUpdateCharacter }) => {
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleFileUpload = (char: Character, pose: string, file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const updatedImages = { ...char.referenceImages, [pose]: base64 };
        onUpdateCharacter({ ...char, referenceImages: updatedImages });
      };
      reader.readAsDataURL(file);
  };

  const handleRemoveImage = (char: Character, pose: string) => {
      const updatedImages = { ...char.referenceImages };
      delete updatedImages[pose];
      onUpdateCharacter({ ...char, referenceImages: updatedImages });
  }

  return (
    <div className="p-8 bg-gray-50 h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h2 className="text-3xl font-serif text-gray-800">Personnages & Références</h2>
            <p className="text-gray-500 mt-1">Gérez les poses clés (Debout, Assis, Prière...) pour guider l'IA.</p>
        </div>
        <button className="bg-touba-brown text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition">
          + Nouveau Personnage
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
        {characters.map((char) => (
            <CharacterCard 
                key={char.id} 
                char={char} 
                isEditing={editingId === char.id}
                onEditStart={() => setEditingId(char.id)}
                onEditCancel={() => setEditingId(null)}
                onSave={(updated) => {
                    onUpdateCharacter(updated);
                    setEditingId(null);
                }}
                onUpload={(pose, file) => handleFileUpload(char, pose, file)}
                onRemoveImage={(pose) => handleRemoveImage(char, pose)}
            />
        ))}
      </div>
    </div>
  );
};