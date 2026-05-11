/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Trash2, FileJson, FileText, Settings, Key } from 'lucide-react';
import { useState } from 'react';
import { SettingsModal } from './SettingsModal';

interface HeaderProps {
  onReset: () => void;
  onOpenJSON: () => void;
  isSaving: boolean;
}

export function Header({ onReset, onOpenJSON, isSaving }: HeaderProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <>
      <header className="bg-white px-6 py-3 shadow-sm fixed top-0 left-0 right-0 z-[1000] flex items-center justify-between flex-wrap gap-3">
      <div className="flex items-center gap-4">
        <img 
          src="https://i.ibb.co/hjzWJB5/logo-BV-noir.png" 
          alt="Bureau Veritas" 
          className="h-24"
        />
        <h1 className="text-[#0178d4] m-0 text-xl font-bold tracking-tight">
          Calculateur de prix - CERTIFICATION
        </h1>
      </div>
      <div className="flex gap-2 items-center flex-wrap">
        <span className={`text-[11px] flex items-center gap-1 transition-colors ${isSaving ? 'text-[#0178d4] animate-pulse' : 'text-gray-400'}`}>
          <span className={isSaving ? 'text-[#0178d4]' : 'text-green-500'}>●</span>
          {isSaving ? 'Sauvegarde...' : 'Prêt'}
        </span>
        
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="p-2 text-gray-400 hover:text-[#0178d4] hover:bg-gray-100 rounded-full transition-all"
          title="Paramètres API"
        >
          <Settings size={18} />
        </button>

        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-3 py-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 text-xs font-bold uppercase tracking-widest rounded-md transition-all sm:mr-4"
        >
          <Trash2 size={14} /> Nouveau
        </button>
      </div>
    </header>
    <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
  </>
);
}
