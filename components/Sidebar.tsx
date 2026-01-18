import React from 'react';
import { ViewState } from '../types';
import { 
  Users, 
  Mountain, 
  Palette, 
  BookOpen, 
  Wand2,
  Settings
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
  const menuItems = [
    { id: 'characters', label: 'Personnages', icon: Users },
    { id: 'environments', label: 'Environnements', icon: Mountain },
    { id: 'composer', label: 'Studio (Création)', icon: Palette },
    { id: 'editor', label: 'Éditeur IA', icon: Wand2 },
    { id: 'storyboard', label: 'Plan BD', icon: BookOpen },
  ];

  return (
    <div className="w-64 bg-touba-dark text-white h-full flex flex-col shadow-xl">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold text-touba-gold tracking-wider">BD GENERATOR</h1>
        <p className="text-xs text-gray-400 mt-1">Serigne Touba Edition</p>
      </div>

      <nav className="flex-1 py-6 space-y-2 px-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id as ViewState)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-touba-brown text-white shadow-md' 
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button className="flex items-center space-x-3 text-gray-400 hover:text-white px-4 py-2 w-full">
          <Settings size={18} />
          <span>Paramètres</span>
        </button>
      </div>
    </div>
  );
};
