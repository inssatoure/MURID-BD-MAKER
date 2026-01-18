import React, { useState } from 'react';
import { ComicPage, ComicPanel, GeneratedImage } from '../types';
import { BookOpen, Image as ImageIcon, Wand2, Grid, ChevronDown, ChevronRight, Check } from 'lucide-react';

interface StoryboardProps {
    pages: ComicPage[];
    gallery: GeneratedImage[];
    onAssignImage: (panelId: string, imageId: string) => void;
    onGenerateForPanel: (panel: ComicPanel) => void;
}

export const Storyboard: React.FC<StoryboardProps> = ({ pages, gallery, onAssignImage, onGenerateForPanel }) => {
    const [expandedPageId, setExpandedPageId] = useState<string | null>(pages[0]?.id || null);
    const [assigningPanelId, setAssigningPanelId] = useState<string | null>(null);

    const togglePage = (id: string) => {
        setExpandedPageId(expandedPageId === id ? null : id);
    };

    const handleImageSelect = (imageId: string) => {
        if (assigningPanelId) {
            onAssignImage(assigningPanelId, imageId);
            setAssigningPanelId(null);
        }
    };

    const PanelCard: React.FC<{ panel: ComicPanel }> = ({ panel }) => {
        const assignedImage = gallery.find(img => img.id === panel.assignedImageId);

        return (
            <div className="bg-white border border-gray-200 rounded-lg p-3 flex flex-col gap-3 shadow-sm hover:shadow-md transition">
                <div className="flex justify-between items-start">
                    <span className="bg-touba-gold text-touba-dark text-xs font-bold px-2 py-0.5 rounded">
                        Panel {panel.panelNumber}
                    </span>
                    <button 
                        onClick={() => onGenerateForPanel(panel)}
                        className="text-xs flex items-center gap-1 text-touba-brown hover:text-touba-dark transition"
                        title="Générer avec ce contexte"
                    >
                        <Wand2 size={12} />
                        <span>Générer</span>
                    </button>
                </div>
                
                <p className="text-sm text-gray-700 leading-tight line-clamp-3" title={panel.description}>
                    {panel.description}
                </p>
                {panel.dialogue && (
                    <div className="bg-gray-50 p-2 rounded text-xs italic text-gray-600 border-l-2 border-gray-300">
                        "{panel.dialogue}"
                    </div>
                )}

                {/* Image Slot */}
                <div 
                    onClick={() => setAssigningPanelId(panel.id)}
                    className={`aspect-video w-full rounded-md flex items-center justify-center cursor-pointer transition relative overflow-hidden group ${
                        assignedImage ? 'bg-black' : 'bg-gray-100 hover:bg-gray-200 border-2 border-dashed border-gray-300'
                    }`}
                >
                    {assignedImage ? (
                        <>
                            <img src={assignedImage.data} alt="Panel" className="w-full h-full object-contain" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                                <span className="text-white text-xs font-bold">Changer</span>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center text-gray-400 gap-1">
                            <ImageIcon size={20} />
                            <span className="text-xs">Assigner</span>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="flex h-full bg-gray-100 relative">
            {/* Gallery Modal Overlay */}
            {assigningPanelId && (
                <div className="absolute inset-0 z-50 bg-black/80 flex flex-col p-8">
                     <div className="flex justify-between items-center text-white mb-6">
                         <h3 className="text-2xl font-serif">Choisir une image pour le panneau</h3>
                         <button onClick={() => setAssigningPanelId(null)} className="p-2 bg-white/10 rounded-full hover:bg-white/20">
                             <Check size={24} />
                         </button>
                     </div>
                     <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                         {gallery.length === 0 && (
                             <div className="col-span-full text-center text-gray-400 mt-20">
                                 Aucune image générée. Allez dans le Studio pour en créer.
                             </div>
                         )}
                         {gallery.map(img => (
                             <div 
                                key={img.id} 
                                onClick={() => handleImageSelect(img.id)}
                                className="aspect-square bg-gray-800 rounded-lg cursor-pointer hover:border-4 border-touba-gold overflow-hidden"
                             >
                                 <img src={img.data} alt="Generated" className="w-full h-full object-cover" />
                             </div>
                         ))}
                     </div>
                </div>
            )}

            <div className="w-full h-full overflow-y-auto p-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-serif text-gray-800 flex items-center gap-3">
                        <BookOpen className="text-touba-brown" />
                        Scénarimage (Storyboard)
                    </h2>
                    <p className="text-gray-500 mt-1">32 Pages - Cheikh Ahmadou Bamba</p>
                </div>

                <div className="space-y-6 max-w-6xl mx-auto pb-20">
                    {pages.map(page => (
                        <div key={page.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div 
                                onClick={() => togglePage(page.id)}
                                className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition"
                            >
                                <div className="flex items-center gap-3">
                                    {expandedPageId === page.id ? <ChevronDown size={20} className="text-gray-500" /> : <ChevronRight size={20} className="text-gray-500" />}
                                    <span className="font-bold text-gray-700">PAGE {page.pageNumber}</span>
                                    <span className="text-gray-500 text-sm border-l pl-3 border-gray-300">{page.title}</span>
                                </div>
                                <div className="flex gap-2 text-xs text-gray-400">
                                    <Grid size={14} />
                                    <span>{page.panels.length} panneaux</span>
                                </div>
                            </div>
                            
                            {expandedPageId === page.id && (
                                <div className="p-6 bg-gray-50/50">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                        {page.panels.map(panel => (
                                            <PanelCard key={panel.id} panel={panel} />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};