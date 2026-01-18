import React, { useState, useRef, useEffect } from 'react';
import { Environment } from '../types';
import { Mountain, Upload, Save, X, Edit2, Image as ImageIcon, Trash2, Code, Plus } from 'lucide-react';

interface EnvironmentsListProps {
    environments: Environment[];
    onUpdateEnvironment: (env: Environment) => void;
    onAddEnvironment: (env: Environment) => void;
}

interface EnvironmentCardProps {
    env: Environment;
    isEditing: boolean;
    onEditStart: () => void;
    onEditCancel: () => void;
    onSave: (updated: Environment) => void;
    onUpload: (angle: string, file: File) => void;
    onRemoveImage: (angle: string) => void;
}

const ANGLES = [
    { id: 'default', label: 'Vue Standard' },
    { id: 'wide', label: 'Plan Large' },
    { id: 'aerial', label: 'Vue Aérienne' },
    { id: 'close_up', label: 'Détail' },
    { id: 'interior', label: 'Intérieur' },
    { id: 'low_angle', label: 'Contre-Plongée' }
];

const EnvironmentCard: React.FC<EnvironmentCardProps> = ({ env, isEditing, onEditStart, onEditCancel, onSave, onUpload, onRemoveImage }) => {
    const [editForm, setEditForm] = useState(env);
    const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

    useEffect(() => {
        setEditForm(env);
    }, [env]);

    const handleSave = () => {
        onSave(editForm);
    };

    const handleFileChange = (angle: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onUpload(angle, file);
        }
    };

    const mainImage = env.referenceImages['default'] || Object.values(env.referenceImages)[0] || null;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition flex flex-col h-full">
            {/* Header / Main Image */}
            <div className="h-32 bg-gray-800 relative flex items-center px-6 gap-4 overflow-hidden">
                {mainImage && (
                    <img src={mainImage} alt="bg" className="absolute inset-0 w-full h-full object-cover opacity-40"/>
                )}
                 <div className="relative z-10 w-16 h-16 rounded-lg border-2 border-white bg-gray-700 flex-shrink-0 flex items-center justify-center shadow-lg">
                    {mainImage ? (
                        <img src={mainImage} alt="Thumb" className="w-full h-full object-cover rounded-md" />
                    ) : (
                        <Mountain size={24} className="text-gray-400"/>
                    )}
                 </div>
                 <div className="text-white pt-2 relative z-10">
                     <h3 className="text-lg font-bold font-serif leading-tight">{env.name}</h3>
                     <p className="text-xs text-gray-300 opacity-80">{env.category}</p>
                 </div>
                 
                 {!isEditing && (
                    <button onClick={onEditStart} className="absolute top-4 right-4 text-gray-400 hover:text-white transition z-20 bg-black/20 p-1 rounded-full">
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
                            <label className="text-xs font-bold text-gray-500 uppercase">Catégorie</label>
                            <select 
                                className="w-full border-b border-gray-300 py-1 focus:outline-none focus:border-touba-brown bg-transparent"
                                value={editForm.category}
                                onChange={e => setEditForm({...editForm, category: e.target.value as any})}
                            >
                                <option value="village">Village</option>
                                <option value="city">Ville</option>
                                <option value="nature">Nature / Désert</option>
                                <option value="interior">Intérieur</option>
                            </select>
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
                                <ImageIcon size={14} className="text-gray-500"/>
                                <span className="text-xs font-bold uppercase text-gray-500">Angles & Vues</span>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {ANGLES.map(angle => (
                                    <div key={angle.id} className="relative group aspect-square bg-gray-100 rounded-lg border border-gray-200 overflow-hidden">
                                        {env.referenceImages[angle.id] ? (
                                            <>
                                                <img 
                                                    src={env.referenceImages[angle.id]} 
                                                    alt={angle.label} 
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-2">
                                                     <button 
                                                        onClick={() => onRemoveImage(angle.id)}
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
                                                onClick={() => fileInputRefs.current[angle.id]?.click()}
                                            >
                                                <Upload size={16} className="text-gray-400 mb-1"/>
                                                <span className="text-[9px] text-gray-500 text-center px-1 leading-tight">{angle.label}</span>
                                            </div>
                                        )}
                                        {/* Label overlay for existing images */}
                                        {env.referenceImages[angle.id] && (
                                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[9px] text-center py-0.5">
                                                {angle.label}
                                            </div>
                                        )}
                                        
                                        <input 
                                            type="file" 
                                            ref={el => fileInputRefs.current[angle.id] = el}
                                            className="hidden" 
                                            accept="image/*"
                                            onChange={(e) => handleFileChange(angle.id, e)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Text Info */}
                        <div className="space-y-2">
                            <div className="text-xs font-semibold uppercase text-gray-400">Palette</div>
                            <div className="flex gap-2">
                                <div className="w-8 h-8 rounded-full shadow-sm border border-gray-200" style={{backgroundColor: env.palette.dominant}} title="Dominant"></div>
                                <div className="w-8 h-8 rounded-full shadow-sm border border-gray-200" style={{backgroundColor: env.palette.secondary}} title="Secondaire"></div>
                            </div>
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{env.description}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export const EnvironmentsList: React.FC<EnvironmentsListProps> = ({ environments, onUpdateEnvironment, onAddEnvironment }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState('');

  const handleFileUpload = (env: Environment, angle: string, file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const updatedImages = { ...env.referenceImages, [angle]: base64 };
        onUpdateEnvironment({ ...env, referenceImages: updatedImages });
      };
      reader.readAsDataURL(file);
  };

  const handleRemoveImage = (env: Environment, angle: string) => {
      const updatedImages = { ...env.referenceImages };
      delete updatedImages[angle];
      onUpdateEnvironment({ ...env, referenceImages: updatedImages });
  };

  const handleAddNew = () => {
      const newEnv: Environment = {
          id: `ENV_${Date.now()}`,
          name: "Nouvel Environnement",
          category: 'nature',
          description: "Description de l'environnement...",
          palette: { dominant: '#ffffff', secondary: '#000000' },
          basePrompt: "Un paysage magnifique...",
          referenceImages: {}
      };
      onAddEnvironment(newEnv);
      setEditingId(newEnv.id);
  };

  const handleImportJson = () => {
      try {
          const parsed = JSON.parse(jsonInput);
          // Handle both single object and array of objects
          const inputs = Array.isArray(parsed) ? parsed : [parsed];
          
          inputs.forEach(item => {
               const newEnv: Environment = {
                  id: `ENV_JSON_${Math.random().toString(36).substr(2, 9)}`,
                  name: item.name || "Environnement Importé",
                  category: item.category || 'nature',
                  description: item.description || "",
                  palette: item.palette || { dominant: '#ccc', secondary: '#888' },
                  basePrompt: item.basePrompt || item.prompt || "",
                  referenceImages: {}
              };
              onAddEnvironment(newEnv);
          });
          
          setIsJsonModalOpen(false);
          setJsonInput('');
      } catch (e) {
          alert("JSON Invalide");
      }
  };

  return (
    <div className="p-8 bg-gray-50 h-full overflow-y-auto relative">
      {isJsonModalOpen && (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
             <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Code size={20}/>
                    Importer Environnement (JSON)
                </h3>
                <textarea 
                    className="w-full h-48 border border-gray-300 rounded-lg p-3 font-mono text-xs bg-gray-50 mb-4 focus:ring-2 focus:ring-touba-brown focus:outline-none"
                    placeholder='{ "name": "Désert", "basePrompt": "Sable doré..." }'
                    value={jsonInput}
                    onChange={e => setJsonInput(e.target.value)}
                />
                <div className="flex justify-end gap-2">
                    <button onClick={() => setIsJsonModalOpen(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded">Annuler</button>
                    <button onClick={handleImportJson} className="px-4 py-2 bg-touba-brown text-white rounded hover:bg-yellow-700">Importer</button>
                </div>
             </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <div>
            <h2 className="text-3xl font-serif text-gray-800">Environnements</h2>
            <p className="text-gray-500 mt-1">Gérez les lieux et leurs angles de vue (Plan large, Aérien, Intérieur...).</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => setIsJsonModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-700 transition"
            >
                <Code size={18} />
                <span>JSON</span>
            </button>
            <button 
                onClick={handleAddNew}
                className="flex items-center gap-2 bg-touba-brown text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition"
            >
                <Plus size={18} />
                <span>Nouveau Lieu</span>
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
        {environments.map((env) => (
            <EnvironmentCard 
                key={env.id} 
                env={env} 
                isEditing={editingId === env.id}
                onEditStart={() => setEditingId(env.id)}
                onEditCancel={() => setEditingId(null)}
                onSave={(updated) => {
                    onUpdateEnvironment(updated);
                    setEditingId(null);
                }}
                onUpload={(angle, file) => handleFileUpload(env, angle, file)}
                onRemoveImage={(angle) => handleRemoveImage(env, angle)}
            />
        ))}
      </div>
    </div>
  );
};