import React, { useState, useEffect } from 'react';
import { Character, Environment, Action, GeneratedImage, StylePreset } from '../types';
import { generateImage } from '../services/geminiService';
import { Loader2, Download, Edit, Palette, Code, X, Image as ImageIcon, Mountain, AlertCircle } from 'lucide-react';

interface ComposerProps {
  characters: Character[];
  environments: Environment[];
  actions: Action[];
  styles: StylePreset[];
  initialPrompt?: string;
  onAddStyle: (style: StylePreset) => void;
  onEditImage: (image: GeneratedImage) => void;
  onImageGenerated: (image: GeneratedImage) => void;
}

const CHAR_POSES = [
    { id: 'default', label: 'Portrait / Défaut' },
    { id: 'standing', label: 'Debout' },
    { id: 'sitting', label: 'Assis' },
    { id: 'praying', label: 'En Prière' },
    { id: 'talking', label: 'Parlant' },
    { id: 'walking', label: 'En Marche' }
];

const ENV_ANGLES = [
    { id: 'default', label: 'Vue Standard' },
    { id: 'wide', label: 'Plan Large' },
    { id: 'aerial', label: 'Vue Aérienne' },
    { id: 'close_up', label: 'Détail' },
    { id: 'interior', label: 'Intérieur' },
    { id: 'low_angle', label: 'Contre-Plongée' }
];

export const Composer: React.FC<ComposerProps> = ({ 
  characters, 
  environments, 
  actions,
  styles,
  initialPrompt,
  onAddStyle,
  onEditImage,
  onImageGenerated
}) => {
  const [selectedChar, setSelectedChar] = useState<string>('');
  const [selectedEnv, setSelectedEnv] = useState<string>('');
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [selectedStyleId, setSelectedStyleId] = useState<string>(styles[0]?.id || '');
  
  // Reference Image Logic - Character
  const [useCharRef, setUseCharRef] = useState<boolean>(true);
  const [selectedCharPose, setSelectedCharPose] = useState<string>('default');

  // Reference Image Logic - Environment
  const [useEnvRef, setUseEnvRef] = useState<boolean>(true);
  const [selectedEnvAngle, setSelectedEnvAngle] = useState<string>('default');

  const [customDetails, setCustomDetails] = useState<string>('');
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Style Import Modal State
  const [isStyleModalOpen, setIsStyleModalOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [newStyleName, setNewStyleName] = useState('');

  // Confirmation Dialog State
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Effect to handle initial prompt from Storyboard
  useEffect(() => {
    if (initialPrompt) {
        setCustomDetails(initialPrompt);
    }
  }, [initialPrompt]);

  const activeChar = characters.find(c => c.id === selectedChar);
  const activeEnv = environments.find(e => e.id === selectedEnv);

  const activeCharRefImage = activeChar ? activeChar.referenceImages[selectedCharPose] : null;
  const activeEnvRefImage = activeEnv ? activeEnv.referenceImages[selectedEnvAngle] : null;

  // Auto-select character pose based on action if possible
  useEffect(() => {
      if (selectedAction) {
          const actionName = actions.find(a => a.id === selectedAction)?.name.toLowerCase() || '';
          if (actionName.includes('pri')) setSelectedCharPose('praying');
          else if (actionName.includes('assi')) setSelectedCharPose('sitting');
          else if (actionName.includes('debout')) setSelectedCharPose('standing');
          else if (actionName.includes('march')) setSelectedCharPose('walking');
      }
  }, [selectedAction, actions]);

  // Auto-compile prompt
  useEffect(() => {
    const char = activeChar;
    const env = activeEnv;
    const action = actions.find(a => a.id === selectedAction);
    const style = styles.find(s => s.id === selectedStyleId) || styles[0];

    let prompt = `[STYLE] ${style ? style.prompt : 'Realistic painting'} `;

    if (char) {
      prompt += `\n\n[CHARACTER] ${char.basePrompt}`;
    }

    if (env) {
      prompt += `\n\n[SCENE/ENV] ${env.basePrompt}`;
      // Add angle note to prompt if using env ref
      if (useEnvRef && selectedEnvAngle !== 'default') {
          const angleLabel = ENV_ANGLES.find(a => a.id === selectedEnvAngle)?.label || '';
          prompt += `\nCamera Angle: ${angleLabel}`;
      }
    }

    if (action) {
      prompt += `\n\n[ACTION] ${action.promptAddition}`;
    }

    if (customDetails) {
      prompt += `\n\n[DETAILS] ${customDetails}`;
    }

    prompt += "\n\n[IMPORTANT] Maintain exact facial features, clothing style. High quality, detailed.";

    setGeneratedPrompt(prompt);
  }, [selectedChar, selectedEnv, selectedAction, selectedStyleId, customDetails, selectedEnvAngle, useEnvRef, characters, environments, actions, styles]);

  const executeGeneration = async () => {
    if (!generatedPrompt) return;
    setIsGenerating(true);
    setError(null);
    try {
      // Collect all active reference images
      const referenceImages: string[] = [];

      if (activeCharRefImage && useCharRef) {
          referenceImages.push(activeCharRefImage);
      }

      if (activeEnvRefImage && useEnvRef) {
          referenceImages.push(activeEnvRefImage);
      }

      const base64Data = await generateImage(generatedPrompt, referenceImages);
      const newImage = {
        id: Date.now().toString(),
        data: base64Data,
        prompt: generatedPrompt,
        timestamp: Date.now()
      };
      
      setResultImage(newImage);
      onImageGenerated(newImage);

    } catch (err: any) {
      setError(err.message || "Failed to generate image");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateClick = () => {
      if (!generatedPrompt) return;
      setShowConfirmation(true);
  };

  const handleImportStyle = () => {
    if (!jsonInput) {
        alert("Veuillez coller le contenu JSON");
        return;
    }

    try {
        const parsed = JSON.parse(jsonInput);
        const items = Array.isArray(parsed) ? parsed : [parsed];
        let importedCount = 0;
        let lastId = "";

        items.forEach((item, idx) => {
            let name = item.name || item.title;
            // For single item, prefer manual input if provided
            if (items.length === 1 && newStyleName) {
                name = newStyleName;
            }
            
            // Fallback name if nothing found
            if (!name) {
                if (items.length === 1) {
                     alert("Veuillez donner un nom au style (champ input ou clé 'name' dans le JSON)");
                     throw new Error("Missing Name");
                }
                name = `Style Importé ${idx + 1}`;
            }
            
            let prompt = "";
            
            if (typeof item === 'string') {
                prompt = item;
            } else if (item.prompt) {
                prompt = item.prompt;
            } else if (item.style) {
                prompt = item.style;
            } else if (item.description) {
                prompt = item.description;
            } else {
                 prompt = Object.values(item)
                    .filter(val => typeof val === 'string' || typeof val === 'number')
                    .join(', ');
            }

            if (name && prompt) {
                const newStyle: StylePreset = {
                    id: `STYLE_IMP_${Date.now()}_${idx}`,
                    name: name,
                    prompt: prompt
                };
                onAddStyle(newStyle);
                lastId = newStyle.id;
                importedCount++;
            }
        });

        if (importedCount > 0) {
            if (lastId) setSelectedStyleId(lastId);
            setIsStyleModalOpen(false);
            setJsonInput('');
            setNewStyleName('');
        } else {
            alert("Aucun style valide trouvé dans le JSON.");
        }
    } catch (e) {
        if ((e as Error).message !== "Missing Name") {
            alert("JSON invalide. Vérifiez la syntaxe.");
        }
    }
  };

  return (
    <div className="flex h-full bg-gray-50 relative">
      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-3 text-touba-brown">
                        <AlertCircle size={28} />
                        <h3 className="text-xl font-serif font-bold text-gray-800">Confirmation</h3>
                    </div>
                    <p className="text-gray-700 font-medium text-lg mb-2">Êtes-vous sûr de vouloir générer cette image ?</p>
                    <p className="text-sm text-gray-500">
                        (Are you sure you want to generate this image?)
                    </p>
                    <p className="text-xs text-gray-400 mt-4 border-t pt-2 border-gray-100">
                        Cette action utilisera les ressources de l'IA et peut prendre quelques secondes.
                    </p>
                </div>
                <div className="bg-gray-50 p-4 flex justify-end gap-3 border-t border-gray-100">
                     <button 
                        onClick={() => setShowConfirmation(false)}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg font-medium transition"
                    >
                        Annuler
                    </button>
                    <button 
                        onClick={() => {
                            setShowConfirmation(false);
                            executeGeneration();
                        }}
                        className="px-4 py-2 bg-touba-brown text-white rounded-lg font-medium hover:bg-yellow-700 shadow-sm transition"
                    >
                        Confirmer
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Style Import Modal */}
      {isStyleModalOpen && (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-serif font-bold text-lg text-gray-800 flex items-center gap-2">
                        <Code size={20} className="text-touba-brown"/>
                        Importer un Style (JSON)
                    </h3>
                    <button onClick={() => setIsStyleModalOpen(false)} className="text-gray-400 hover:text-red-500">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                            Nom du Style 
                            <span className="text-gray-400 font-normal ml-2 text-xs">(Optionnel si défini dans le JSON)</span>
                        </label>
                        <input 
                            type="text" 
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-touba-brown focus:outline-none"
                            placeholder="Ex: Pastel Onirique"
                            value={newStyleName}
                            onChange={e => setNewStyleName(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">JSON Configuration</label>
                        <p className="text-xs text-gray-500 mb-2">
                            Accepte un objet <code>{`{ "name": "...", "prompt": "..." }`}</code> ou un tableau d'objets.
                        </p>
                        <textarea 
                            className="w-full p-3 border border-gray-300 rounded-lg h-48 font-mono text-sm focus:ring-2 focus:ring-touba-brown focus:outline-none bg-gray-50"
                            placeholder='{ "name": "Aquarelle", "prompt": "Style aquarelle douce..." }'
                            value={jsonInput}
                            onChange={e => setJsonInput(e.target.value)}
                        />
                    </div>
                </div>
                <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
                    <button 
                        onClick={() => setIsStyleModalOpen(false)}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg font-medium"
                    >
                        Annuler
                    </button>
                    <button 
                        onClick={handleImportStyle}
                        className="px-4 py-2 bg-touba-brown text-white rounded-lg font-medium hover:bg-yellow-700 shadow-sm"
                    >
                        Importer le(s) Style(s)
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Left Panel: Controls */}
      <div className="w-1/3 bg-white border-r border-gray-200 p-6 overflow-y-auto flex flex-col gap-6 shadow-sm z-10">
        <h2 className="text-2xl font-bold text-gray-800 font-serif">Composition</h2>
        
        {/* Style Selection */}
        <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-touba-brown uppercase tracking-wide flex items-center gap-2">
                <Palette size={16} />
                Style Artistique
            </label>
            <button 
                onClick={() => setIsStyleModalOpen(true)}
                className="text-xs bg-white border border-gray-300 px-2 py-1 rounded hover:bg-gray-100 flex items-center gap-1 text-gray-600 transition"
                title="Importer depuis JSON"
            >
                <Code size={12} />
                <span>JSON</span>
            </button>
          </div>
          <select 
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-touba-brown focus:outline-none transition-shadow bg-white text-sm"
            value={selectedStyleId}
            onChange={(e) => setSelectedStyleId(e.target.value)}
          >
            {styles.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        {/* Character Selection */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Personnage Principal</label>
            <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-touba-brown focus:outline-none transition-shadow bg-gray-50 mt-1"
                value={selectedChar}
                onChange={(e) => setSelectedChar(e.target.value)}
            >
                <option value="">-- Sélectionner --</option>
                {characters.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
                ))}
            </select>
          </div>
          
          {/* Reference Image Selector (Show only if char is selected) */}
          {activeChar && (
             <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 space-y-2">
                <div className="flex items-center justify-between">
                    <label htmlFor="useRef" className="text-sm font-bold text-blue-800 flex items-center gap-2 cursor-pointer select-none">
                        <ImageIcon size={14} />
                        Référence Personnage
                    </label>
                    <input 
                        type="checkbox" 
                        id="useRef"
                        checked={useCharRef}
                        onChange={e => setUseCharRef(e.target.checked)}
                        className="w-4 h-4 text-touba-brown rounded focus:ring-touba-brown"
                    />
                </div>
                
                {useCharRef && (
                    <div className="space-y-2">
                        <select 
                            className="w-full p-2 text-sm border border-blue-200 rounded bg-white text-gray-700 focus:outline-none"
                            value={selectedCharPose}
                            onChange={(e) => setSelectedCharPose(e.target.value)}
                        >
                            {CHAR_POSES.map(p => {
                                const hasImg = !!activeChar.referenceImages[p.id];
                                return (
                                    <option key={p.id} value={p.id}>
                                        {p.label} {hasImg ? '✓' : '(Vide)'}
                                    </option>
                                );
                            })}
                        </select>
                    </div>
                )}
             </div>
          )}
        </div>

        {/* Environment Selection */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Environnement</label>
            <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-touba-brown focus:outline-none transition-shadow bg-gray-50 mt-1"
                value={selectedEnv}
                onChange={(e) => setSelectedEnv(e.target.value)}
            >
                <option value="">-- Sélectionner --</option>
                {environments.map(e => (
                <option key={e.id} value={e.id}>{e.name}</option>
                ))}
            </select>
          </div>

          {/* Environment Angle Selector */}
          {activeEnv && (
             <div className="bg-green-50 p-3 rounded-lg border border-green-100 space-y-2">
                <div className="flex items-center justify-between">
                    <label htmlFor="useEnvRef" className="text-sm font-bold text-green-800 flex items-center gap-2 cursor-pointer select-none">
                        <Mountain size={14} />
                        Référence Lieu & Angle
                    </label>
                    <input 
                        type="checkbox" 
                        id="useEnvRef"
                        checked={useEnvRef}
                        onChange={e => setUseEnvRef(e.target.checked)}
                        className="w-4 h-4 text-touba-brown rounded focus:ring-touba-brown"
                    />
                </div>
                
                {useEnvRef && (
                    <div className="space-y-2">
                        <select 
                            className="w-full p-2 text-sm border border-green-200 rounded bg-white text-gray-700 focus:outline-none"
                            value={selectedEnvAngle}
                            onChange={(e) => setSelectedEnvAngle(e.target.value)}
                        >
                            {ENV_ANGLES.map(a => {
                                const hasImg = !!activeEnv.referenceImages[a.id];
                                return (
                                    <option key={a.id} value={a.id}>
                                        {a.label} {hasImg ? '✓' : '(Vide)'}
                                    </option>
                                );
                            })}
                        </select>
                         {activeEnvRefImage ? (
                            <div className="flex items-center gap-2">
                                <img src={activeEnvRefImage} alt="Ref" className="w-10 h-10 object-cover rounded border border-gray-300"/>
                                <span className="text-xs text-green-600">Image chargée</span>
                            </div>
                        ) : (
                            <p className="text-xs text-red-500 italic">Aucune image pour cet angle.</p>
                        )}
                    </div>
                )}
             </div>
          )}
        </div>

        {/* Action Selection */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Action / Pose</label>
          <select 
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-touba-brown focus:outline-none transition-shadow bg-gray-50"
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
          >
            <option value="">-- Sélectionner --</option>
            {actions.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        {/* Custom Details */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Détails supplémentaires</label>
          <textarea 
            className="w-full p-3 border border-gray-300 rounded-lg h-24 resize-none focus:ring-2 focus:ring-touba-brown focus:outline-none transition-shadow bg-gray-50"
            placeholder="Ex: Lumière divine venant de la droite, pluie légère..."
            value={customDetails}
            onChange={(e) => setCustomDetails(e.target.value)}
          />
        </div>

        {/* Generated Prompt Preview */}
        <div className="space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-200">
          <label className="text-xs font-semibold text-gray-500 uppercase">Prompt Final (Auto)</label>
          <p className="text-xs text-gray-600 line-clamp-6 italic font-mono">{generatedPrompt || "Remplissez le formulaire..."}</p>
        </div>

        <button 
          onClick={handleGenerateClick}
          disabled={isGenerating || !generatedPrompt}
          className="w-full py-4 bg-touba-brown hover:bg-yellow-700 text-white font-bold rounded-lg shadow-lg transform active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="animate-spin" />
              <span>Génération en cours...</span>
            </>
          ) : (
            <span>GÉNÉRER L'ILLUSTRATION</span>
          )}
        </button>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      </div>

      {/* Right Panel: Result */}
      <div className="flex-1 p-10 flex flex-col items-center justify-center bg-gray-100 relative">
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-400 to-transparent"></div>
        {resultImage ? (
          <div className="flex flex-col items-center space-y-6 max-w-4xl w-full z-10">
             <div className="relative group shadow-2xl rounded-sm border-8 border-white bg-white">
                <img 
                  src={resultImage.data} 
                  alt="Generated Scene" 
                  className="max-h-[70vh] object-contain"
                />
             </div>
             <div className="flex space-x-4">
                <a 
                  href={resultImage.data} 
                  download={`bd_scene_${Date.now()}.png`}
                  className="px-6 py-2 bg-white text-gray-800 border border-gray-300 rounded-full font-medium shadow hover:bg-gray-50 flex items-center space-x-2"
                >
                  <Download size={18} />
                  <span>Télécharger</span>
                </a>
                <button 
                  onClick={() => onEditImage(resultImage)}
                  className="px-6 py-2 bg-touba-dark text-white rounded-full font-medium shadow hover:bg-gray-800 flex items-center space-x-2"
                >
                  <Edit size={18} />
                  <span>Éditer avec IA</span>
                </button>
             </div>
          </div>
        ) : (
          <div className="text-center text-gray-400 z-10">
            <div className="w-24 h-24 border-4 border-dashed border-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <Palette size={40} />
            </div>
            <p className="text-xl font-medium">L'atelier est prêt</p>
            <p className="text-sm mt-2">Configurez votre scène à gauche pour commencer.</p>
          </div>
        )}
      </div>
    </div>
  );
};